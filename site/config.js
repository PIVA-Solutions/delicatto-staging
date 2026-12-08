/* Espaço Delicatto: dados que dependem da Michelli (ver PENDENCIAS.md). */
window.SITE = {
  dominio: "delicatto.pivasolutions.com.br",
  origem: "publica-a-confirmar", // "confirmado" só depois do OK da Michelli
  indexar: false,
  ornamento: "assets/fio.js",

  negocio: { nome: "Espaço Delicatto", tipo: "BeautySalon", ano: 2026, areas: ["Itaquera", "Itaim Paulista"] },
  pagina: {
    titulo: "Espaço Delicatto | Depilação e cuidados com a pele em Itaquera", corTema: "#FEF1F8",
    descricao: "Depilação, sobrancelhas e cuidados com a pele em Itaquera, São Paulo. Atendimento só para mulheres, com hora marcada. Veja os valores e agende online.",
    tituloCompartilhar: "Espaço Delicatto | Cuidado que se sente na pele", descricaoCompartilhar: "Depilação e cuidados com a pele em Itaquera, só para mulheres e com hora marcada.",
    imagem: { src: "assets/compartilhar.png", largura: 1200, altura: 630, alt: "Rosto feminino desenhado em uma linha contínua, do logo do Espaço Delicatto" },
    fontes: ["assets/fontes/cormorant-garamond.woff2", "assets/fontes/cormorant-garamond-italico.woff2", "assets/fontes/mulish.woff2"]
  },
  marca: {
    logo: { src: "assets/logo-pequeno.webp", largura: 420, altura: 253, alt: "Espaço Delicatto Beauty Studio, início" },
    logoRodape: { src: "assets/logo.webp", largura: 1070, altura: 645, alt: "Espaço Delicatto Beauty Studio" },
    favicon: "assets/favicon.png", icone: "assets/icone-180.png"
  },

  whatsapp: "5511986838758", // só números, com 55 e DDD
  instagram: "espaco.delicatto",
  mensagens: { pedido: "Olá, Michelli! Vim pelo site e gostaria de pedir um horário.", duvida: "Olá, Michelli! Vim pelo site e queria tirar uma dúvida." },
  endereco: { rua: "Rua Orlando Fratucelli, 37", bairro: "Itaquera", cidade: "São Paulo", uf: "SP", cep: "08230-520" },
  google: { visivel: true, nota: "5,0", avaliacoes: 18, link: "" },

  // foto: { src: "assets/michelli.webp", alt: "...", largura: 1200, altura: 1500 }. Sem foto, entra o desenho do fio.
  profissionais: [{
    nome: "Michelli Cordeiro", frase: "Michelli Cordeiro é a dona do Espaço Delicatto, e é com ela que você fala no WhatsApp.", foto: null,
    texto: "O estúdio fica em Itaquera e recebe só mulheres, sempre com hora marcada. Se for a sua primeira vez, ou se bater vergonha ou medo de doer, conte para ela. Essa conversa também faz parte do cuidado."
  }],

  // Texto com { agenda, pedido }: o primeiro vale com a PIVA Agenda no ar; o segundo, no pedido pelo WhatsApp.
  acao: { agenda: "Agendar online", pedido: "Pedir horário" },
  secoes: [
    { tipo: "abertura", titulo: "Cuidado que se sente *na pele.*", texto: "Depilação e cuidados com a pele em Itaquera, só para mulheres, com hora marcada e atenção só para você.", imagem: { src: "assets/rosto.webp", largura: 880, altura: 1220, alt: "" } },
    { tipo: "servicos", menu: "Serviços e valores", titulo: "Serviços e valores", texto: { agenda: "Adicione o que você quer fazer, veja o valor e o tempo, e escolha o horário aqui mesmo.", pedido: "Adicione o que você quer fazer e envie o pedido pelo WhatsApp. O horário é combinado na conversa." } },
    { tipo: "como", ancora: "como-funciona", menu: "Como funciona", titulo: "Como funciona", passos: [
      { titulo: "Escolha os serviços", texto: "Vá adicionando e veja na hora o valor e o tempo de tudo junto." },
      { titulo: { agenda: "Marque o dia e a hora", pedido: "Conte quando fica melhor" }, texto: { agenda: "Só aparecem os horários livres que cabem no que você escolheu. Informe nome e telefone, e o e-mail se quiser a confirmação.", pedido: "Diga os dias e os períodos que você prefere e envie o pedido pelo WhatsApp." } },
      { titulo: { agenda: "Ficou com dúvida? Chame a Michelli", pedido: "Combine com a Michelli" }, texto: { agenda: "Pelo WhatsApp, ela também combina o que não dá para agendar pelo site, como a cera quente.", pedido: "A confirmação de horário e valores é feita na conversa." } }
    ] },
    { tipo: "profissionais", ancora: "michelli", menu: "Quem cuida de você", soNoTopo: true, titulo: "Quem cuida de você", arte: true, botao: true },
    // Trechos literais. Só ligar com a autorização das clientes.
    { tipo: "depoimentos", titulo: "O que elas contam", autorizados: false, itens: [
        { texto: "Pra todas as mulheradas que tem medo é só um tabu, vc tem mão de fada", autoria: "Cliente · mar/2023" },
        { texto: "Meninaaa, acredita que só agora tá nascendo pelinho kkkk tá delícia", autoria: "Cliente · fev/2023" },
        { texto: "Tu tem a mão muito boa pra isso, fora que os melhores papos até esqueci do processo todo kkk ameniza qualquer dor!", autoria: "Cliente" }
    ] },
    { tipo: "galeria", ancora: "espaco", titulo: "O espaço", fotos: [] }, // só aparece com 4 fotos ou mais
    { tipo: "faq", ancora: "cuidados", menu: "Cuidados", titulo: "Cuidados antes e depois", texto: "Orientações gerais para a depilação com cera. Cada pele é uma, então conte sobre a sua na conversa.", duvida: true, perguntas: [
      ["Depilação com cera dói?", "Costuma incomodar um pouco, e isso varia com a região, a sensibilidade e o momento do ciclo. Muitas mulheres se sentem mais sensíveis perto da menstruação. Se puder, escolha outros dias."],
      ["Qual o tamanho ideal do pelo?", "Cerca de meio centímetro. Depois da lâmina, isso costuma levar de duas a três semanas. Se estiver em dúvida, pergunte antes de vir e evite aparar em casa."],
      ["Como me preparar para o dia?", "Venha com a pele limpa e seca, sem creme, óleo ou desodorante na região. Uma esfoliação leve um ou dois dias antes ajuda. Roupas soltas deixam a volta para casa mais confortável."],
      ["Posso tomar sol depois?", "Espere pelo menos 48 horas e só volte ao sol se a pele já estiver calma, com protetor solar. Nesse período, evite também banho muito quente, piscina, mar, sauna e atrito na região."],
      ["Qual a diferença entre cera morna e cera quente?", "A hidrossolúvel é usada morna, em camada fina, e o que sobra sai com água. A quente é aplicada em camada mais grossa, que endurece na pele antes de ser retirada, e costuma ser escolhida para pelos mais grossos. A Michelli ajuda você a decidir."],
      ["O que preciso avisar antes?", "Conte se você está grávida, tem alergias, varizes, feridas ou irritação na pele, ou se usa ácidos, isotretinoína ou outro medicamento que deixe a pele sensível. Em alguns casos, o melhor é falar primeiro com a sua médica ou o seu médico."]
    ] },
    { tipo: "local", ancora: "contato", menu: "Contato", titulo: "Venha se cuidar", avisos: ["Somente com hora marcada", "Atendimento exclusivo feminino"], instagram: "Novidades e bastidores no Instagram" }
  ],
  modulos: { agenda: { ativo: true, base: "https://agenda.pivasolutions.com.br/v1", empresa: "delicatto" } },

  // Com a PIVA Agenda no ar, nome, preço e duração vêm do painel dela, e o que não estiver lá não aparece.
  // Esta lista vale no pedido pelo WhatsApp. preco null = sob consulta. ativo: false esconde.
  catalogo: { recolher: false },
  categorias: [
    { id: "depilacao", nome: "Depilação", texto: "Três métodos, cada um com seu jeito de cuidar. Na conversa, vocês combinam qual usar.", metodos: [
      { nome: "Cera hidrossolúvel", texto: "A cera morna, que sai da pele com água." },
      { nome: "Cera quente", texto: "Valores sob consulta." },
      { nome: "Linha", texto: "Para o buço, sem cera." }
    ] },
    { id: "sobrancelhas", nome: "Sobrancelhas", texto: "Só o design, ou o design com henna." },
    { id: "pele", nome: "Pele e bem-estar", texto: "Para cuidar do rosto ou descansar o corpo." }
  ],
  servicos: [
    { codigo: "buco-cera", categoria: "depilacao", grupo: "Rosto", nome: "Buço", duracao: 30, preco: 35 },
    { codigo: "buco-linha", categoria: "depilacao", grupo: "Rosto", nome: "Buço com linha (egípcia)", duracao: 30, preco: 45 },
    { codigo: "nariz", categoria: "depilacao", grupo: "Rosto", nome: "Nariz", duracao: 15, preco: 35 },
    { codigo: "orelha", categoria: "depilacao", grupo: "Rosto", nome: "Orelha", duracao: 30, preco: 35 },
    { codigo: "queixo", categoria: "depilacao", grupo: "Rosto", nome: "Queixo", duracao: 10, preco: 20 },
    { codigo: "rosto", categoria: "depilacao", grupo: "Rosto", nome: "Rosto", duracao: 30, preco: 50 },
    { codigo: "axilas", categoria: "depilacao", grupo: "Corpo", nome: "Axilas", duracao: 30, preco: 40 },
    { codigo: "braco", categoria: "depilacao", grupo: "Corpo", nome: "Braço", duracao: 30, preco: 50 },
    { codigo: "costas", categoria: "depilacao", grupo: "Corpo", nome: "Costas", duracao: 30, preco: 40 },
    { codigo: "lombar", categoria: "depilacao", grupo: "Corpo", nome: "Lombar", duracao: 15, preco: 20 },
    { codigo: "faixa-barriga", categoria: "depilacao", grupo: "Corpo", nome: "Faixa da barriga", duracao: 30, preco: 20 },
    { codigo: "linha-alba", categoria: "depilacao", grupo: "Corpo", nome: "Linha alba", duracao: 10, preco: 20 },
    { codigo: "nadega", categoria: "depilacao", grupo: "Corpo", nome: "Nádega", duracao: 20, preco: 35 },
    { codigo: "coxa", categoria: "depilacao", grupo: "Corpo", nome: "Coxa", duracao: 30, preco: 45 },
    { codigo: "meia-perna", categoria: "depilacao", grupo: "Corpo", nome: "Meia perna", duracao: 30, preco: 55 },
    { codigo: "perna-inteira", categoria: "depilacao", grupo: "Corpo", nome: "Perna inteira", duracao: 60, preco: 75 },
    { codigo: "virilha-cavada", categoria: "depilacao", grupo: "Íntima", nome: "Virilha cavada (somente biquíni)", duracao: 30, preco: 85 },
    { codigo: "virilha-completa", categoria: "depilacao", grupo: "Íntima", nome: "Virilha completa", duracao: 60, preco: 95 },
    { codigo: "intima", categoria: "depilacao", grupo: "Íntima", nome: "Íntima", duracao: 60, preco: 100 },
    { codigo: "perianal", categoria: "depilacao", grupo: "Íntima", nome: "Perianal", duracao: 10, preco: 40 },
    { codigo: "intima-axilas", categoria: "depilacao", grupo: "Combinados", nome: "Íntima + axilas", duracao: 65, preco: 130 },
    { codigo: "intima-meia-perna", categoria: "depilacao", grupo: "Combinados", nome: "Íntima + meia perna", duracao: 90, preco: 140 },
    { codigo: "intima-perna", categoria: "depilacao", grupo: "Combinados", nome: "Íntima + perna inteira", duracao: 120, preco: 163 },
    { codigo: "intima-perna-axilas", categoria: "depilacao", grupo: "Combinados", nome: "Íntima + perna inteira + axilas", duracao: 130, preco: 195 },
    { codigo: "cera-quente", categoria: "depilacao", grupo: "Outro método", nome: "Depilação com cera quente", duracao: null, preco: null },
    { codigo: "design", categoria: "sobrancelhas", nome: "Design de sobrancelhas", duracao: 40, preco: 45 },
    { codigo: "henna", categoria: "sobrancelhas", nome: "Design com henna", duracao: 30, preco: 55 },
    { codigo: "limpeza", categoria: "pele", nome: "Limpeza de pele", duracao: 120, preco: 150 },
    { codigo: "revitalizacao", categoria: "pele", nome: "Revitalização facial", duracao: 60, preco: 80 },
    { codigo: "massagem", categoria: "pele", nome: "Massagem relaxante", duracao: 60, preco: 100 },
    { codigo: "lips", categoria: "pele", nome: "Delicatto Lips", duracao: null, preco: null, ativo: false }
  ]
};
