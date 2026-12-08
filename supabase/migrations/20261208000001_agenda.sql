-- =====================================================================
-- Espaço Delicatto: agenda própria (homologação)
-- Aplicar uma vez, em projeto novo, pelo SQL Editor do Supabase.
--
-- Segurança:
--  * RLS ligado em tudo e nenhuma policy: ninguém lê tabela pela API.
--  * A cliente só chama horarios_livres() e agendar().
--  * O painel exige login (Supabase Auth) E cadastro em administradoras.
--  * Horário duplicado é impossível: restrição de exclusão no banco.
-- =====================================================================
begin;

create extension if not exists pg_net;
create schema if not exists interno;
revoke all on schema interno from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- Tabelas
-- ---------------------------------------------------------------------
create table public.ajustes (
  id                smallint primary key default 1 check (id = 1),
  ambiente          text    not null default 'homologacao' check (ambiente in ('homologacao', 'producao')),
  agenda_aberta     boolean not null default true,
  antecedencia_min  integer not null default 120 check (antecedencia_min between 0 and 10080),
  janela_dias       integer not null default 60  check (janela_dias between 1 and 180),
  passo_min         integer not null default 30  check (passo_min in (10, 15, 20, 30, 60)),
  max_por_telefone  integer not null default 2   check (max_por_telefone between 1 and 20),
  max_por_hora      integer not null default 20  check (max_por_hora between 1 and 1000),
  email_estudio     text,                          -- quem recebe o aviso de novo agendamento
  emails_teste      text[]  not null default '{}', -- em homologação, só estes recebem e-mail
  funcao_avisar_url text                           -- endereço da Edge Function "avisar"
);
insert into public.ajustes (id) values (1);

create table public.administradoras (
  usuario_id uuid primary key references auth.users (id) on delete cascade,
  criado_em  timestamptz not null default now()
);

create table public.servicos (
  id      text primary key,
  nome    text not null,
  duracao integer not null check (duracao between 5 and 600),
  preco   numeric(8, 2) not null check (preco >= 0),
  ativo   boolean not null default true,
  ordem   integer not null
);

create table public.expediente (
  id         bigint generated always as identity primary key,
  dia_semana smallint not null check (dia_semana between 0 and 6), -- 0 = domingo
  inicio     time not null,
  fim        time not null,
  check (fim > inicio)
);

create table public.agendamentos (
  id         uuid primary key default gen_random_uuid(),
  chave      uuid not null unique,                 -- evita duplicar quando a cliente toca duas vezes
  periodo    tstzrange not null check (not isempty(periodo)),
  nome       text not null check (length(nome) between 2 and 80),
  telefone   text not null check (telefone ~ '^[1-9][1-9](9[0-9]{8}|[2-5][0-9]{7})$'),
  email      text check (email is null or length(email) <= 254),
  itens      jsonb not null,                       -- nome, preço e duração no momento do pedido
  valor      numeric(8, 2) not null,
  status     text not null default 'agendado' check (status in ('agendado', 'cancelado')),
  aceite_em  timestamptz not null,
  criado_em  timestamptz not null default now(),
  cancelado_em timestamptz,
  constraint sem_horario_duplicado exclude using gist (periodo with &&) where (status = 'agendado')
);
create index agendamentos_criado_idx on public.agendamentos (criado_em);

create table public.bloqueios (
  id        uuid primary key default gen_random_uuid(),
  periodo   tstzrange not null check (not isempty(periodo)),
  motivo    text not null default '' check (length(motivo) <= 120),
  criado_em timestamptz not null default now()
);
create index bloqueios_periodo_idx on public.bloqueios using gist (periodo);

-- Fila de e-mails. A função "avisar" só envia o que está aqui, uma única vez.
create table public.avisos (
  id             uuid primary key default gen_random_uuid(),
  agendamento_id uuid not null references public.agendamentos (id) on delete cascade,
  tipo           text not null check (tipo in ('novo', 'cancelado')),
  enviado_em     timestamptz,
  resultado      text,
  criado_em      timestamptz not null default now(),
  unique (agendamento_id, tipo)
);

alter table public.ajustes         enable row level security;
alter table public.administradoras enable row level security;
alter table public.servicos        enable row level security;
alter table public.expediente      enable row level security;
alter table public.agendamentos    enable row level security;
alter table public.bloqueios       enable row level security;
alter table public.avisos          enable row level security;
revoke all on all tables    in schema public from public, anon, authenticated;
revoke all on all sequences in schema public from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- Funções internas (fora da API)
-- ---------------------------------------------------------------------
create function interno.e_administradora() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.administradoras a where a.usuario_id = auth.uid());
$$;

-- Inícios possíveis para uma duração, dentro do expediente e sem conflito.
create function interno.horarios(p_duracao integer, p_de date, p_ate date) returns table (inicio timestamptz)
language sql stable security definer set search_path = '' as $$
  select h.inicio
    from public.ajustes a
   cross join lateral generate_series(p_de::timestamp, p_ate::timestamp, interval '1 day') as d(dia)
    join public.expediente e on e.dia_semana = extract(dow from d.dia)
   cross join lateral generate_series(d.dia + e.inicio,
                                      d.dia + e.fim - make_interval(mins => p_duracao),
                                      make_interval(mins => a.passo_min)) as s(local)
   cross join lateral (select s.local at time zone 'America/Sao_Paulo' as inicio) h
   where a.id = 1
     and a.agenda_aberta
     and h.inicio >= now() + make_interval(mins => a.antecedencia_min)
     and h.inicio <  now() + make_interval(days => a.janela_dias)
     and not exists (select 1 from public.agendamentos g
                      where g.status = 'agendado'
                        and g.periodo && tstzrange(h.inicio, h.inicio + make_interval(mins => p_duracao)))
     and not exists (select 1 from public.bloqueios b
                      where b.periodo && tstzrange(h.inicio, h.inicio + make_interval(mins => p_duracao)));
$$;

-- Soma os serviços. Nulo quando a lista é vazia, repetida ou tem item fora da agenda.
create function interno.somar(p_servicos text[]) returns table (duracao integer, valor numeric, itens jsonb)
language sql stable security definer set search_path = '' as $$
  select sum(s.duracao)::integer, sum(s.preco),
         jsonb_agg(jsonb_build_object('id', s.id, 'nome', s.nome, 'preco', s.preco, 'duracao', s.duracao) order by s.ordem)
    from public.servicos s
   where s.ativo and s.id = any (p_servicos)
  having count(*) = cardinality(p_servicos) and count(*) between 1 and 12;
$$;

create function interno.enfileirar_aviso() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.avisos (agendamento_id, tipo) values (new.id, 'novo');
  elsif new.status = 'cancelado' and old.status = 'agendado' then
    insert into public.avisos (agendamento_id, tipo) values (new.id, 'cancelado') on conflict do nothing;
  end if;
  return null;
end $$;
create trigger enfileirar_aviso after insert or update of status on public.agendamentos
  for each row execute function interno.enfileirar_aviso();

-- Chama a Edge Function. Falha de rede nunca derruba o agendamento (pg_net é assíncrono).
create function interno.disparar_aviso() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_url text;
begin
  select a.funcao_avisar_url into v_url from public.ajustes a where a.id = 1;
  if v_url is not null then
    perform net.http_post(url := v_url, body := jsonb_build_object('id', new.id),
                          headers := '{"Content-Type": "application/json"}'::jsonb);
  end if;
  return null;
end $$;
create trigger disparar_aviso after insert on public.avisos
  for each row execute function interno.disparar_aviso();

-- ---------------------------------------------------------------------
-- API da cliente
-- ---------------------------------------------------------------------
create function public.horarios_livres(p_servicos text[]) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_aj   public.ajustes%rowtype;
  v_soma record;
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  v_dias jsonb;
begin
  select * into v_aj from public.ajustes where id = 1;
  if not v_aj.agenda_aberta then return jsonb_build_object('ok', false, 'erro', 'agenda_fechada'); end if;
  select * into v_soma from interno.somar(p_servicos);
  if not found then return jsonb_build_object('ok', false, 'erro', 'servicos_invalidos'); end if;

  select coalesce(jsonb_agg(jsonb_build_object('dia', x.dia, 'horarios', x.horarios) order by x.dia), '[]'::jsonb)
    into v_dias
    from (select (h.inicio at time zone 'America/Sao_Paulo')::date as dia,
                 jsonb_agg(h.inicio order by h.inicio) as horarios
            from interno.horarios(v_soma.duracao, v_hoje, v_hoje + v_aj.janela_dias) h
           group by 1) x;

  return jsonb_build_object('ok', true, 'ambiente', v_aj.ambiente, 'duracao', v_soma.duracao,
                            'valor', v_soma.valor, 'dias', v_dias);
end $$;

create function public.agendar(p_chave uuid, p_servicos text[], p_inicio timestamptz,
                               p_nome text, p_telefone text, p_email text, p_aceite boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_aj    public.ajustes%rowtype;
  v_soma  record;
  v_nome  text := trim(regexp_replace(coalesce(p_nome, ''), '[[:cntrl:][:space:]]+', ' ', 'g'));
  v_fone  text := regexp_replace(coalesce(p_telefone, ''), '[^0-9]', '', 'g');
  v_email text := nullif(lower(trim(coalesce(p_email, ''))), '');
  v_dia   date := (p_inicio at time zone 'America/Sao_Paulo')::date;
  v_feito public.agendamentos%rowtype;
begin
  -- Barra nulo, passado e datas absurdas (inclusive "infinity") antes de calcular horários
  if p_chave is null or p_inicio is null or p_inicio < now() or p_inicio > now() + interval '181 days' then return jsonb_build_object('ok', false, 'erro', 'dados_invalidos'); end if;
  if length(v_fone) in (12, 13) and left(v_fone, 2) = '55' then v_fone := substr(v_fone, 3); end if;
  if length(v_nome) not between 2 and 80 then return jsonb_build_object('ok', false, 'erro', 'nome'); end if;
  if v_fone !~ '^[1-9][1-9](9[0-9]{8}|[2-5][0-9]{7})$' then return jsonb_build_object('ok', false, 'erro', 'telefone'); end if;
  if v_email is not null and (length(v_email) > 254 or v_email !~ '^[^@[:space:]<>",;]+@[^@[:space:]<>",;]+\.[a-z]{2,}$') then
    return jsonb_build_object('ok', false, 'erro', 'email');
  end if;
  if p_aceite is distinct from true then return jsonb_build_object('ok', false, 'erro', 'aceite'); end if;

  -- Um agendamento de cada vez: a conferência e a gravação não se cruzam.
  perform pg_advisory_xact_lock(20261208);

  -- Mesmo pedido repetido (toque duplo, rede instável): devolve o que já foi feito.
  select * into v_feito from public.agendamentos g where g.chave = p_chave;
  if found then
    if v_feito.telefone <> v_fone or lower(v_feito.periodo) <> p_inicio or v_feito.status <> 'agendado' then
      return jsonb_build_object('ok', false, 'erro', 'dados_invalidos');
    end if;
    return jsonb_build_object('ok', true, 'inicio', lower(v_feito.periodo), 'fim', upper(v_feito.periodo), 'valor', v_feito.valor);
  end if;

  select * into v_aj from public.ajustes where id = 1;
  if not v_aj.agenda_aberta then return jsonb_build_object('ok', false, 'erro', 'agenda_fechada'); end if;
  select * into v_soma from interno.somar(p_servicos);
  if not found then return jsonb_build_object('ok', false, 'erro', 'servicos_invalidos'); end if;

  if (select count(*) from public.agendamentos g
       where g.telefone = v_fone and g.status = 'agendado' and upper(g.periodo) > now()) >= v_aj.max_por_telefone then
    return jsonb_build_object('ok', false, 'erro', 'limite_telefone');
  end if;
  if (select count(*) from public.agendamentos g where g.criado_em > now() - interval '1 hour') >= v_aj.max_por_hora then
    return jsonb_build_object('ok', false, 'erro', 'muitos_pedidos');
  end if;
  if not exists (select 1 from interno.horarios(v_soma.duracao, v_dia, v_dia) h where h.inicio = p_inicio) then
    return jsonb_build_object('ok', false, 'erro', 'horario_ocupado');
  end if;

  insert into public.agendamentos (chave, periodo, nome, telefone, email, itens, valor, aceite_em)
  values (p_chave, tstzrange(p_inicio, p_inicio + make_interval(mins => v_soma.duracao)),
          v_nome, v_fone, v_email, v_soma.itens, v_soma.valor, now())
  returning * into v_feito;

  return jsonb_build_object('ok', true, 'inicio', lower(v_feito.periodo), 'fim', upper(v_feito.periodo), 'valor', v_feito.valor);
exception
  when exclusion_violation then return jsonb_build_object('ok', false, 'erro', 'horario_ocupado');
end $$;

-- ---------------------------------------------------------------------
-- API do painel (login + cadastro em administradoras)
-- ---------------------------------------------------------------------
create function public.painel_agenda(p_de date, p_dias integer) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_janela tstzrange;
begin
  if not interno.e_administradora() then raise exception 'sem acesso' using errcode = '42501'; end if;
  v_janela := tstzrange(p_de::timestamp at time zone 'America/Sao_Paulo',
                        (p_de + least(greatest(p_dias, 1), 62))::timestamp at time zone 'America/Sao_Paulo');
  return jsonb_build_object(
    'ambiente', (select a.ambiente from public.ajustes a where a.id = 1),
    'aberta',   (select a.agenda_aberta from public.ajustes a where a.id = 1),
    'agendamentos', (select coalesce(jsonb_agg(jsonb_build_object(
                        'id', g.id, 'inicio', lower(g.periodo), 'fim', upper(g.periodo), 'nome', g.nome,
                        'telefone', g.telefone, 'email', g.email, 'itens', g.itens, 'valor', g.valor, 'status', g.status)
                        order by lower(g.periodo)), '[]'::jsonb)
                       from public.agendamentos g where g.periodo && v_janela),
    'bloqueios', (select coalesce(jsonb_agg(jsonb_build_object(
                        'id', b.id, 'inicio', lower(b.periodo), 'fim', upper(b.periodo), 'motivo', b.motivo)
                        order by lower(b.periodo)), '[]'::jsonb)
                       from public.bloqueios b where b.periodo && v_janela),
    'expediente', (select coalesce(jsonb_agg(jsonb_build_object(
                        'dia', e.dia_semana, 'inicio', to_char(e.inicio, 'HH24:MI'), 'fim', to_char(e.fim, 'HH24:MI'))
                        order by e.dia_semana, e.inicio), '[]'::jsonb)
                       from public.expediente e));
end $$;

create function public.painel_cancelar(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not interno.e_administradora() then raise exception 'sem acesso' using errcode = '42501'; end if;
  update public.agendamentos set status = 'cancelado', cancelado_em = now() where id = p_id and status = 'agendado';
  return jsonb_build_object('ok', found);
end $$;

create function public.painel_bloquear(p_dia date, p_inicio time, p_fim time, p_motivo text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_p tstzrange;
begin
  if not interno.e_administradora() then raise exception 'sem acesso' using errcode = '42501'; end if;
  if p_dia is null or p_inicio is null or p_fim is null or p_fim <= p_inicio then
    return jsonb_build_object('ok', false, 'erro', 'horario_invalido');
  end if;
  v_p := tstzrange((p_dia + p_inicio) at time zone 'America/Sao_Paulo', (p_dia + p_fim) at time zone 'America/Sao_Paulo');
  perform pg_advisory_xact_lock(20261208);
  if exists (select 1 from public.agendamentos g where g.status = 'agendado' and g.periodo && v_p) then
    return jsonb_build_object('ok', false, 'erro', 'tem_agendamento');
  end if;
  insert into public.bloqueios (periodo, motivo) values (v_p, left(trim(coalesce(p_motivo, '')), 120));
  return jsonb_build_object('ok', true);
end $$;

create function public.painel_desbloquear(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not interno.e_administradora() then raise exception 'sem acesso' using errcode = '42501'; end if;
  delete from public.bloqueios where id = p_id;
  return jsonb_build_object('ok', found);
end $$;

-- p_turnos: [{"dia": 1, "inicio": "10:00", "fim": "20:00"}, ...]. Substitui a semana inteira.
create function public.painel_salvar_expediente(p_turnos jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not interno.e_administradora() then raise exception 'sem acesso' using errcode = '42501'; end if;
  if jsonb_typeof(p_turnos) is distinct from 'array' or jsonb_array_length(p_turnos) > 28 then
    return jsonb_build_object('ok', false, 'erro', 'horario_invalido');
  end if;
  if exists (with t as (select row_number() over () as n, x.dia, x.inicio, x.fim
                          from jsonb_to_recordset(p_turnos) as x(dia smallint, inicio time, fim time))
             select 1 from t a left join t b on b.dia = a.dia and b.n <> a.n and b.inicio < a.fim and b.fim > a.inicio
              where b.n is not null or a.dia is null or a.dia not between 0 and 6
                 or a.inicio is null or a.fim is null or a.fim <= a.inicio) then
    return jsonb_build_object('ok', false, 'erro', 'horario_invalido');
  end if;
  perform pg_advisory_xact_lock(20261208);
  delete from public.expediente where true;
  insert into public.expediente (dia_semana, inicio, fim)
  select x.dia, x.inicio, x.fim from jsonb_to_recordset(p_turnos) as x(dia smallint, inicio time, fim time);
  return jsonb_build_object('ok', true);
end $$;

-- ---------------------------------------------------------------------
-- Permissões: nada por padrão, só o que cada lado usa
-- ---------------------------------------------------------------------
revoke all on all functions in schema interno from public, anon, authenticated;
revoke all on all functions in schema public  from public, anon, authenticated;
grant execute on function public.horarios_livres(text[]) to anon, authenticated;
grant execute on function public.agendar(uuid, text[], timestamptz, text, text, text, boolean) to anon, authenticated;
grant execute on function public.painel_agenda(date, integer) to authenticated;
grant execute on function public.painel_cancelar(uuid) to authenticated;
grant execute on function public.painel_bloquear(date, time, time, text) to authenticated;
grant execute on function public.painel_desbloquear(uuid) to authenticated;
grant execute on function public.painel_salvar_expediente(jsonb) to authenticated;
-- A Edge Function "avisar" usa a service_role
grant select on public.ajustes, public.agendamentos to service_role;
grant select, update on public.avisos to service_role;

-- ---------------------------------------------------------------------
-- Dados iniciais: iguais à agenda online dela em 08/12/2026 e ao config.js
-- ---------------------------------------------------------------------
insert into public.servicos (ordem, id, nome, duracao, preco) values
  ( 1, 'buco-cera', 'Buço', 30, 35),
  ( 2, 'buco-linha', 'Buço com linha (egípcia)', 30, 45),
  ( 3, 'nariz', 'Nariz', 15, 35),
  ( 4, 'orelha', 'Orelha', 30, 35),
  ( 5, 'queixo', 'Queixo', 10, 20),
  ( 6, 'rosto', 'Rosto', 30, 50),
  ( 7, 'axilas', 'Axilas', 30, 40),
  ( 8, 'braco', 'Braço', 30, 50),
  ( 9, 'costas', 'Costas', 30, 40),
  (10, 'lombar', 'Lombar', 15, 20),
  (11, 'faixa-barriga', 'Faixa da barriga', 30, 20),
  (12, 'linha-alba', 'Linha alba', 10, 20),
  (13, 'nadega', 'Nádega', 20, 35),
  (14, 'coxa', 'Coxa', 30, 45),
  (15, 'meia-perna', 'Meia perna', 30, 55),
  (16, 'perna-inteira', 'Perna inteira', 60, 75),
  (17, 'virilha-cavada', 'Virilha cavada (somente biquíni)', 30, 85),
  (18, 'virilha-completa', 'Virilha completa', 60, 95),
  (19, 'intima', 'Íntima', 60, 100),
  (20, 'perianal', 'Perianal', 10, 40),
  (21, 'intima-axilas', 'Íntima + axilas', 65, 130),
  (22, 'intima-meia-perna', 'Íntima + meia perna', 90, 140),
  (23, 'intima-perna', 'Íntima + perna inteira', 120, 163),
  (24, 'intima-perna-axilas', 'Íntima + perna inteira + axilas', 130, 195),
  (25, 'design', 'Design de sobrancelhas', 40, 45),
  (26, 'henna', 'Design com henna', 30, 55),
  (27, 'limpeza', 'Limpeza de pele', 120, 150),
  (28, 'revitalizacao', 'Revitalização facial', 60, 80),
  (29, 'massagem', 'Massagem relaxante', 60, 100);

insert into public.expediente (dia_semana, inicio, fim) values
  (1, '10:00', '20:00'), (2, '10:00', '20:00'), (3, '10:00', '20:00'), (4, '10:00', '20:00'), (5, '10:00', '20:00'),
  (6, '10:00', '12:00'), (6, '13:00', '17:00'), (0, '10:00', '13:00');

commit;
