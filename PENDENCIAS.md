# Pendências do Espaço Delicatto

Os dados ficam em `site/config.js`. As perguntas e respostas ficam em `site/index.html`.

## Confirmar primeiro
- [ ] **Endereço.** O site usa Rua Orlando Fratucelli, 37 (agenda online dela, que combina com o card "Estou em novo endereço"). Confirmar, inclusive o CEP 08230-520 (consulta pública). O Google ainda mostra Rua Benedito Gianelli, 291: pedir para ela corrigir o perfil.
- [ ] **Agendamento online.** Os botões abrem a agenda dela no MinhaAgenda. Confirmar que os horários liberados lá estão certos e que ela recebe os avisos.
- [x] Número do WhatsApp comercial configurado (08/12/2026). Falta um envio real de teste pelo celular.

## Serviços e valores
Tudo segue a agenda online (conferida em 08/12/2026). Se ela mudar lá, é preciso mudar no `config.js`.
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

## Publicação
- [x] Criar o registro DNS no Registro.br: `delicatto` CNAME `piva-solutions.github.io`
- [x] Domínio e HTTPS ligados no GitHub Pages (08/12/2026).
- [ ] Na produção: remover o `noindex` do `index.html`, trocar `AMBIENTE` para `"producao"` e atualizar o domínio nos metadados.
