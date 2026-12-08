# Pendências do Espaço Delicatto

Os dados ficam em `site/config.js`. As perguntas e respostas ficam em `site/index.html`.

## Confirmar primeiro
- [ ] **Endereço.** O site usa Rua Benedito Gianelli, 291 (perfil do Google). No catálogo do WhatsApp há um card "Estou em novo endereço" que parece citar outra rua ("Rua Orlando…", ilegível no print). Qual é o atual?
- [ ] **Número do WhatsApp comercial.** Sem ele, os botões mostram "Número em configuração". Preencher `WHATSAPP_NUMBER`.

## Serviços e valores
- [ ] Lista completa das áreas de depilação, com valores e duração (a lista do MinhaAgenda está cortada no print). Enquanto isso existe "Outra área de depilação", sob consulta.
- [ ] Confirmar os valores vindos só do MinhaAgenda: axilas R$ 40, braço R$ 50, buço com cera R$ 35, costas R$ 40, coxa R$ 45.
- [ ] Confirmar os valores do catálogo do WhatsApp: design R$ 35, henna R$ 45, limpeza de pele R$ 130, massagem R$ 80, buço com linha R$ 35.
- [ ] Os valores por área valem para qual cera? E quanto custa a cera quente?
- [ ] Delicatto Lips: existe como serviço? Qual o valor? (pronto no config, desligado)
- Nenhum conflito de preço entre as fontes: o buço custa R$ 35 nas duas.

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
- [ ] Criar o registro DNS no Registro.br: `delicatto` CNAME `piva-solutions.github.io`
- [ ] Depois do DNS, ligar o domínio no GitHub Pages e ativar o HTTPS. Ligar antes tiraria o endereço provisório do ar.
- [ ] Na produção: remover o `noindex` do `index.html`, trocar `AMBIENTE` para `"producao"` e atualizar o domínio nos metadados.
