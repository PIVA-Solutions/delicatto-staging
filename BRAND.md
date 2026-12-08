# Espaço Delicatto: marca no site

Status: **proposta**, até a Michelli aprovar.

## Logo
- Arquivo provisório, recortado de um print do Instagram. Usar como está, sem redesenhar nem vetorizar.
- `logo.webp` e `logo-pequeno.webp`: só o fundo chapado foi retirado.
- `rosto.webp`, favicon e imagem de compartilhamento: rosto em linha recortado do logo. Em `rosto.webp`, as bordas foram limpas para o traço não ficar borrado na tela.
- A escrita cursiva existe só dentro do logo.

## Cores
| Nome | Cor | Uso |
| --- | --- | --- |
| `--fundo` | `#FEF1F8` | Fundo principal |
| `--fundo-claro` | `#FFFAFC` | Gavetas e barra do celular |
| `--realce` | `#FBE1EC` | Estados de toque |
| `--detalhe` | `#D4A0A9` | **Só decorativo.** Nunca em texto nem no fundo de botão |
| `--cor-texto` | `#4A4046` | Texto e traço |
| `--texto-suave` | `#6B5C65` | Texto de apoio |
| `--destaque` | `#9C5664` | Botões e links |
| `--mel-claro`, `--mel` | `#F9D6AC`, `#EFB67C` | Cera: serviço escolhido e poça |
| `--vinho` | `#43232D` | Texto e botões sobre a cera |

A página inicial tem um fundo só, rosa como a parede do estúdio, com a luz mudando aos poucos. Nada de faixas alternadas entre seções.

Todo texto segue contraste WCAG AA.

## Fontes
- Títulos: Cormorant Garamond 500/600, com os títulos de seção inteiros em itálico e em tamanho grande.
- Texto: Mulish 400 a 700. Sem rótulos em maiúsculas espaçadas.
- As duas são OFL e ficam no próprio site.

## O fio de cera
- A linha do rosto do logo desce pelo pescoço, engrossa e vira cera cor de mel. Ela escorre pela página inteira, sem interrupção, e enche a poça do contato. É um fio só: não criar outros.
- Passa ao lado do texto, nunca por cima dele. O caminho fica em `CAMINHO`, em `site/assets/cera.js`, com um traçado para telas largas e outro para o celular.
- A mesma cera responde ao toque: cobre a linha do serviço escolhido e é puxada quando ele sai.
- Com movimento reduzido, aparece pronto e parado. Sem WebGL, o fio não aparece e a poça vira cor lisa.

## Fotos
- Só ambiente, mãos, produtos e procedimento. Nenhum rosto de cliente.
- WebP com até 1600px de largura, cantos arredondados, tratamento quente via CSS.
- Sem foto boa, usar o fio e a paleta. Nada de banco de imagens com rostos.

## Texto
Acolhedor e calmo, com frases curtas. "Horário agendado" só aparece quando o banco gravou o horário. Pelo WhatsApp, o site envia só um **pedido**: nunca dizer que ele já está "agendado", "reservado" ou "confirmado".
