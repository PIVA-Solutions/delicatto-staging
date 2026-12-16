# Pendências do Espaço Delicatto

O site usa o PIVA Serviços: textos, dados, perguntas e respostas ficam em `site/config.js`. Não edite `site/nucleo/`.

## Confirmar primeiro
- [ ] **Endereço.** O site usa Rua Orlando Fratucelli, 37 (agenda online dela, que combina com o card "Estou em novo endereço"). Confirmar, inclusive o CEP 08230-520 (consulta pública). O Google ainda mostra Rua Benedito Gianelli, 291: pedir para ela corrigir o perfil.
- [ ] **Troca de agenda.** O agendamento online é pela PIVA Agenda (empresa `delicatto`), hoje só com dados de teste. Ela **não conversa com o MinhaAgenda**: com as duas abertas, o mesmo horário pode ser vendido duas vezes. Só abrir para clientes quando a Michelli trocar de agenda (ver "Abrir a agenda").
- [ ] Regras da agenda para ela confirmar: segunda a sexta 10h às 20h, sábado 10h às 12h e 13h às 17h, domingo 10h às 13h; antecedência mínima de 2 horas; até 60 dias à frente; início a cada 30 minutos; sem intervalo entre clientes; até 2 horários futuros por telefone.
- [ ] **Sinal de R$ 40.** O post da agenda de dezembro no Instagram dela pede sinal de R$ 40 (PIX ou link), sem devolução em caso de falta ou de cancelamento fora do prazo. O site não cita nem cobra. Perguntar se vale sempre e qual é o prazo.
- [x] Número do WhatsApp comercial configurado (08/12/2026). Falta um envio real de teste pelo celular.

## Serviços e valores
Tudo segue o MinhaAgenda dela (conferido em 08/12/2026). Preço e duração se mudam no painel da PIVA Agenda; repita em `site/config.js`, que vale se a agenda estiver fora do ar.
- [ ] Confirmar os preços que divergem do catálogo do WhatsApp e atualizar o catálogo:

| Serviço | Site e agenda | Catálogo |
| --- | --- | --- |
| Design de sobrancelhas | R$ 45 | R$ 35 |
| Design com henna | R$ 55 | R$ 45 |
| Limpeza de pele | R$ 150, com revitalização à parte (R$ 80) | R$ 130 com revitalização |
| Massagem relaxante | R$ 100 | R$ 80 |
| Buço com linha | R$ 45 | R$ 35 |

- [ ] "Buço egípcia" da agenda é o mesmo "Buço com linha" do catálogo? O site tratou como o mesmo serviço.
- [ ] Os valores por área valem para qual cera? E quanto custa a cera quente? Ela não está na PIVA Agenda, então aparece só no grupo "Métodos", com o botão do WhatsApp. Para dar para escolher, cadastre-a lá.
- [ ] Microagulhamento aparece no Instagram dela e não está na lista. Ela oferece? Qual o valor?
- [ ] Delicatto Lips: existe como serviço? Qual o valor? (pronto no config, desligado)

## Textos para a Michelli revisar
- [ ] As seis respostas de "Cuidados antes e depois".
- [ ] A descrição dos métodos de depilação.
- [ ] "Quem cuida de você": confirmar se é ela quem responde o WhatsApp e quem atende. Enviar experiência e formação, se quiser incluir.

## Marca e fotos
- [ ] Aprovar paleta e visual.
- [ ] Logo original (vetor ou PNG sem fundo).
- [ ] Foto dela em boa resolução (`profissionais[0].foto`).
- [ ] Pelo menos 4 fotos boas do espaço, sem rosto de cliente (`fotos` da seção `galeria`). Até lá, a galeria fica oculta.

## Depoimentos e Google
- [ ] Autorização para publicar os depoimentos. Depois, mudar `autorizados` para `true` na seção `depoimentos`. O terceiro não tem data visível.
- [ ] Confirmar nota e número de avaliações (5,0 e 18) e enviar o link do perfil (`google.link`).

## Abrir a agenda
A agenda própria saiu do site em 08/12/2026. O painel agora é o da PIVA Agenda, em https://agenda.pivasolutions.com.br/painel/; no site da Delicatto, `/painel/` abre esse mesmo painel com o visual dela (`site/painel/`, copiado de `piva-agenda/clientes/delicatto/painel/`; mude lá e copie de novo). A pasta `supabase/` é o histórico da agenda antiga.
- [ ] Criar o acesso da Michelli no painel da PIVA Agenda.
- [ ] Levar os horários já marcados no MinhaAgenda e fechar o agendamento online de lá.
- [ ] Passar a empresa para produção (passo a passo no README da PIVA Agenda), com OK do Paulo.
- [ ] Definir por quanto tempo guardar os dados.

## Publicação
- Enviar para `main` monta as páginas e publica. Testes e atualização do núcleo: README de `piva-servicos`.
- [x] Criar o registro DNS no Registro.br: `delicatto` CNAME `piva-solutions.github.io`
- [x] Domínio e HTTPS ligados no GitHub Pages (08/12/2026).
- [ ] Na produção: em `site/config.js`, mudar `indexar` para `true` e `dominio` para o endereço final.
