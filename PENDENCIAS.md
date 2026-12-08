# Pendências do Espaço Delicatto

Os dados ficam em `site/config.js`. As perguntas e respostas ficam em `site/index.html`.

## Confirmar primeiro
- [ ] **Endereço.** O site usa Rua Orlando Fratucelli, 37 (agenda online dela, que combina com o card "Estou em novo endereço"). Confirmar, inclusive o CEP 08230-520 (consulta pública). O Google ainda mostra Rua Benedito Gianelli, 291: pedir para ela corrigir o perfil.
- [ ] **Troca de agenda.** O site tem agenda própria, hoje só com dados de teste. Ela **não conversa com o MinhaAgenda**: com as duas abertas, o mesmo horário pode ser vendido duas vezes. Só abrir para clientes quando a Michelli trocar de agenda (ver "Abrir a agenda").
- [ ] Regras da agenda para ela confirmar: segunda a sexta 10h às 20h, sábado 10h às 12h e 13h às 17h, domingo 10h às 13h; antecedência mínima de 2 horas; até 60 dias à frente; início a cada 30 minutos; sem intervalo entre clientes; até 2 horários futuros por telefone.
- [x] Número do WhatsApp comercial configurado (08/12/2026). Falta um envio real de teste pelo celular.

## Serviços e valores
Tudo segue o MinhaAgenda dela (conferido em 08/12/2026). Para mudar preço ou duração: `site/config.js` **e** a tabela `servicos` no Supabase.
- [ ] Confirmar os preços que divergem do catálogo do WhatsApp e atualizar o catálogo:

| Serviço | Site e agenda | Catálogo |
| --- | --- | --- |
| Design de sobrancelhas | R$ 45 | R$ 35 |
| Design com henna | R$ 55 | R$ 45 |
| Limpeza de pele | R$ 150, com revitalização à parte (R$ 80) | R$ 130 com revitalização |
| Massagem relaxante | R$ 100 | R$ 80 |
| Buço com linha | R$ 45 | R$ 35 |

- [ ] "Buço egípcia" da agenda é o mesmo "Buço com linha" do catálogo? O site tratou como o mesmo serviço.
- [ ] Os valores por área valem para qual cera? E quanto custa a cera quente? Hoje ela é pedida só pelo WhatsApp.
- [ ] Delicatto Lips: existe como serviço? Qual o valor? (pronto no config, desligado)

## Textos para a Michelli revisar
- [ ] As seis respostas de "Cuidados antes e depois".
- [ ] A descrição dos métodos de depilação.
- [ ] "Quem cuida de você": confirmar se é ela quem responde o WhatsApp e quem atende. Enviar experiência e formação, se quiser incluir.

## Marca e fotos
- [ ] Aprovar paleta e visual.
- [ ] Logo original (vetor ou PNG sem fundo).
- [ ] Foto dela em boa resolução (`FOTO_MICHELLI`).
- [ ] Pelo menos 4 fotos boas do espaço, sem rosto de cliente (`FOTOS_ESPACO`). Até lá, a galeria fica oculta.

## Depoimentos e Google
- [ ] Autorização para publicar os depoimentos. Depois, ligar `DEPOIMENTOS_VISIVEIS`. O terceiro não tem data visível.
- [ ] Confirmar nota e número de avaliações (5,0 e 18) e enviar o link do perfil (`GOOGLE_PROFILE_URL`).

## Abrir a agenda
Banco em `supabase/`, projeto `delicatto-homologacao` (São Paulo). Painel dela em `/painel/`.
- [ ] Levar para o banco os horários já marcados no MinhaAgenda e fechar o agendamento online de lá.
- [ ] Apagar os agendamentos de teste.
- [ ] Na tabela `ajustes`: `ambiente` = `producao` e `email_estudio` = e-mail dela.
- [ ] Criar o acesso dela: usuário no Supabase Auth e linha em `administradoras`.
- [ ] **Agenda do celular (Android).** `email_estudio` precisa ser a conta Google que ela usa no celular. Com ela, fazer um agendamento de teste, abrir o e-mail "Novo agendamento" no Gmail e tocar **uma vez** em "Adicionar à agenda", na faixa do topo (não usar "Sim / Talvez / Não"). Os próximos entram sozinhos (testado com a conta do Paulo em 08/12/2026). Conferir também se o cancelamento pelo painel retira o horário.
- [ ] Definir por quanto tempo guardar os dados e revisar `site/privacidade.html` (tirar o aviso de demonstração).
- [ ] O plano gratuito pausa o projeto depois de 7 dias sem uso. Decidir antes de abrir para clientes.

## Publicação
- Ao mudar CSS ou JS, trocar o `?v=` nos três HTML (`index`, `privacidade`, `painel/index`). Sem isso, o navegador mistura arquivos antigos e novos por até 10 minutos.
- [x] Criar o registro DNS no Registro.br: `delicatto` CNAME `piva-solutions.github.io`
- [x] Domínio e HTTPS ligados no GitHub Pages (08/12/2026).
- [ ] Na produção: remover o `noindex` do `index.html`, trocar `AMBIENTE` para `"producao"` e atualizar o domínio nos metadados.
