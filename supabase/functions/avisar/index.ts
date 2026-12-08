// Edge Function "avisar": envia os e-mails da agenda do Espaço Delicatto.
// Chamada pelo banco (pg_net) com { id } de um registro da fila "avisos".
// Segurança:
//  - só o id é aceito; todo o conteúdo vem do banco, pela service_role;
//  - cada aviso é reivindicado uma única vez (enviado_em), e só se for recente;
//  - em homologação, só envia para ajustes.emails_teste;
//  - não registra nome, telefone nem e-mail em log.
// O aviso do estúdio leva um convite (iCalendar): o Google Agenda inclui o horário e o retira no cancelamento.
// Publicar com "Verify JWT" desligado. Segredo necessário: RESEND_API_KEY.

const URL_BASE = Deno.env.get("SUPABASE_URL") ?? "";
// Chave secreta nova; a service_role antiga fica só como reserva até ser desativada pelo Supabase
const CHAVE: string = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}").default ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const RESEND = Deno.env.get("RESEND_API_KEY") ?? "";
const DE = Deno.env.get("EMAIL_FROM") ?? "Espaço Delicatto <nao-responda@pivasolutions.com.br>";
const ENDERECO = "Rua Orlando Fratucelli, 37, Itaquera, São Paulo/SP";
const WHATS = "https://wa.me/5511986838758";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const resposta = (estado: string, status = 200) =>
  new Response(JSON.stringify({ estado }), { status, headers: { "Content-Type": "application/json" } });

const banco = (caminho: string, init: RequestInit = {}) =>
  fetch(`${URL_BASE}/rest/v1/${caminho}`, {
    ...init,
    headers: {
      apikey: CHAVE,
      ...(CHAVE.startsWith("sb_") ? {} : { Authorization: `Bearer ${CHAVE}` }),
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
  });

type Item = { nome: string; preco: number };
type Agendamento = { periodo: string; nome: string; telefone: string; email: string | null; itens: Item[]; valor: number };

const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const reais = (v: number) => "R$ " + Number(v).toFixed(2).replace(".", ",").replace(",00", "");
const fuso = { timeZone: "America/Sao_Paulo" } as const;

const limites = (periodo: string) =>
  periodo.slice(1, -1).split(",").map((x) => new Date(x.replaceAll('"', "").replace(" ", "T").replace(/([+-]\d\d)$/, "$1:00")));

function quando(periodo: string) {
  const [inicio] = limites(periodo);
  const dia = new Intl.DateTimeFormat("pt-BR", { ...fuso, weekday: "long", day: "numeric", month: "long" }).format(inicio);
  const hora = new Intl.DateTimeFormat("pt-BR", { ...fuso, hour: "2-digit", minute: "2-digit" }).format(inicio);
  return `${dia}, às ${hora}`;
}

function corpo(titulo: string, linhas: string[], rodape: string) {
  const html = `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#FEF1F8;font-family:Arial,Helvetica,sans-serif;color:#4A4046">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FEF1F8;padding:32px 16px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#FFFAFC;border-radius:20px;padding:32px;text-align:left">
<tr><td style="font-family:Georgia,serif;font-size:28px;line-height:1.2">${esc(titulo)}</td></tr>
${linhas.map((l) => `<tr><td style="padding-top:14px;font-size:16px;line-height:1.6">${esc(l).replaceAll("\n", "<br>")}</td></tr>`).join("\n")}
<tr><td style="padding-top:26px;font-size:13px;line-height:1.5;color:#6B5C65">${esc(rodape)}</td></tr>
</table></td></tr></table></body></html>`;
  return { html, text: [titulo, ...linhas, rodape].join("\n\n") };
}

// Mesmo UID no convite e no cancelamento: é assim que a agenda sabe qual horário retirar
function convite(uid: string, ag: Agendamento, para: string, cancelado: boolean, demo: boolean) {
  const utc = (d: Date) => d.toISOString().replace(/[-:]|\.\d+/g, "");
  const txt = (t: string) => t.replace(/[\\;,]/g, (c) => "\\" + c).replace(/\r?\n/g, "\\n");
  const [inicio, fim] = limites(ag.periodo), metodo = cancelado ? "CANCEL" : "REQUEST";
  const detalhes = `${ag.itens.map((i) => i.nome).join(", ")}\nValor: ${reais(ag.valor)}\nTelefone: ${ag.telefone}\nPara cancelar, use o painel do site.`;
  const linhas = [
    "BEGIN:VCALENDAR", "PRODID:-//PIVA Solutions//Espaco Delicatto//PT", "VERSION:2.0", "CALSCALE:GREGORIAN", `METHOD:${metodo}`,
    "BEGIN:VEVENT", `UID:${uid}@delicatto.pivasolutions.com.br`, `SEQUENCE:${cancelado ? 1 : 0}`, `STATUS:${cancelado ? "CANCELLED" : "CONFIRMED"}`,
    `DTSTAMP:${utc(new Date())}`, `DTSTART:${utc(inicio)}`, `DTEND:${utc(fim)}`,
    // Os serviços ficam só na descrição: o título aparece na tela bloqueada do celular
    `SUMMARY:${txt((demo ? "[Teste] " : "") + ag.nome)}`, `DESCRIPTION:${txt(detalhes)}`, `LOCATION:${txt(ENDERECO)}`, "TRANSP:OPAQUE",
    `ORGANIZER;CN="Espaço Delicatto":mailto:${DE.replace(/^.*<|>$/g, "")}`,
    `ATTENDEE;CUTYPE=INDIVIDUAL;ROLE=REQ-PARTICIPANT;PARTSTAT=ACCEPTED;RSVP=FALSE:mailto:${para}`,
    "END:VEVENT", "END:VCALENDAR",
  ];
  // O formato pede linhas de até 75 bytes, com a continuação iniciada por espaço
  const dobrar = (l: string) => {
    let saida = "", n = 0;
    for (const c of l) {
      const b = new TextEncoder().encode(c).length;
      if (n + b > 74) { saida += "\r\n "; n = 1; }
      saida += c; n += b;
    }
    return saida;
  };
  const bytes = new TextEncoder().encode(linhas.map(dobrar).join("\r\n") + "\r\n");
  return [{ filename: "convite.ics", content: btoa(String.fromCharCode(...bytes)), content_type: `text/calendar; charset=utf-8; method=${metodo}` }];
}

async function enviar(id: string, para: string, assunto: string, c: { html: string; text: string; attachments?: unknown[] }) {
  if (!RESEND) return "sem_chave";
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND}`, "Content-Type": "application/json", "Idempotency-Key": id },
    body: JSON.stringify({ from: DE, to: [para], subject: assunto, ...c }),
  });
  return String(r.status);
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return resposta("metodo", 405);
  const id = (await req.json().catch(() => null))?.id;
  if (typeof id !== "string" || !UUID.test(id)) return resposta("ignorado", 400);

  const desde = new Date(Date.now() - 15 * 60 * 1000).toISOString();
  const r = await banco(`avisos?id=eq.${id}&enviado_em=is.null&criado_em=gt.${encodeURIComponent(desde)}&select=id,tipo,agendamento_id`, {
    method: "PATCH",
    body: JSON.stringify({ enviado_em: new Date().toISOString() }),
  });
  const aviso = r.ok ? (await r.json())[0] : null;
  if (!aviso) return resposta("ignorado");

  const [a, s] = await Promise.all([
    banco(`agendamentos?id=eq.${aviso.agendamento_id}&select=periodo,nome,telefone,email,itens,valor`).then((x) => x.json()),
    banco("ajustes?id=eq.1&select=ambiente,email_estudio,emails_teste").then((x) => x.json()),
  ]);
  const ag = a[0] as Agendamento, aj = s[0] as { ambiente: string; email_estudio: string | null; emails_teste: string[] };
  const demo = aj.ambiente !== "producao";
  const pode = (e: string | null): e is string => !!e && (!demo || aj.emails_teste.includes(e.toLowerCase()));

  const data = quando(ag.periodo), novo = aviso.tipo === "novo";
  const servicos = ag.itens.map((i) => `${i.nome}: ${reais(i.preco)}`).join("\n") + `\nValor: ${reais(ag.valor)}`;
  const fim = demo ? "Mensagem de teste do site em demonstração. Este horário não vale como atendimento real." : "Espaço Delicatto Beauty Studio";

  const envios: Promise<string>[] = [];
  if (pode(ag.email)) {
    envios.push(enviar(`${id}-cliente`, ag.email, novo ? `Seu horário: ${data}` : `Horário cancelado: ${data}`,
      novo
        ? corpo("Horário agendado", [`Olá, ${ag.nome}! Esperamos você ${data}.`, servicos, `Endereço: ${ENDERECO}`, `Precisa mudar ou cancelar? Fale com a Michelli pelo WhatsApp: ${WHATS}`], fim)
        : corpo("Horário cancelado", [`Olá, ${ag.nome}. O horário de ${data} foi cancelado.`, `Para combinar outro, fale com a Michelli pelo WhatsApp: ${WHATS}`], fim)).then((x) => `cliente:${x}`));
  } else envios.push(Promise.resolve(ag.email ? "cliente:nao_liberado" : "cliente:sem_email"));
  if (pode(aj.email_estudio)) {
    const c = novo
      ? corpo("Novo agendamento", [`${ag.nome}, ${data}.`, servicos, `Telefone: ${ag.telefone}`], fim)
      : corpo("Horário cancelado", [`${ag.nome}, ${data}.`, "O horário voltou a ficar livre no site."], fim);
    envios.push(enviar(`${id}-estudio`, aj.email_estudio, `${novo ? "Novo agendamento" : "Cancelado"}: ${data}`,
      { ...c, attachments: convite(aviso.agendamento_id, ag, aj.email_estudio, !novo, demo) }).then((x) => `estudio:${x}`));
  }
  const resultado = (await Promise.all(envios.map((e) => e.catch(() => "falha_rede")))).join(" | ");
  await banco(`avisos?id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ resultado }) });
  console.log("avisar:", id, resultado);
  return resposta("processado");
});
