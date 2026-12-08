/* Espaço Delicatto: dados que dependem da Michelli.
   Tudo o que muda com a validação dela fica aqui. Não é preciso mexer no layout. */
window.DELICATTO = {
  // "staging" mostra "Número em configuração" enquanto o WhatsApp estiver vazio.
  // Em "producao", sem número, os botões de WhatsApp ficam ocultos.
  AMBIENTE: "staging",

  // Só números, com país e DDD. Exemplo de formato: 55 + DDD + número. Vazio = pendente.
  WHATSAPP_NUMBER: "5511986838758",

  INSTAGRAM: "espaco.delicatto",

  ENDERECO: {
    rua: "Rua Benedito Gianelli, 291",
    bairro: "Itaquera",
    cidade: "São Paulo",
    uf: "SP",
    cep: "08210-750"
  },
  AREAS_ATENDIDAS: ["Itaquera", "Itaim Paulista"],

  GOOGLE_RATING: { nota: "5,0", avaliacoes: 18 },
  GOOGLE_RATING_VISIVEL: true,
  GOOGLE_PROFILE_URL: "",

  // preco: número em reais, ou null = "sob consulta".
  // duracao: minutos, ou null. ativo: false esconde o item.
  CATEGORIAS: [
    {
      id: "depilacao",
      nome: "Depilação",
      texto: "Três métodos, cada um com seu jeito de cuidar. Na conversa, vocês combinam qual usar.",
      metodos: [
        { nome: "Cera hidrossolúvel", texto: "A cera morna, que sai da pele com água." },
        { nome: "Cera quente", texto: "Valores sob consulta." },
        { nome: "Linha", texto: "Para o buço, sem cera." }
      ]
    },
    { id: "sobrancelhas", nome: "Sobrancelhas", texto: "Só o design, ou o design com henna.", metodos: [] },
    { id: "pele", nome: "Pele e bem-estar", texto: "Para cuidar do rosto ou descansar o corpo.", metodos: [] }
  ],
  SERVICOS: [
    { id: "axilas", categoria: "depilacao", nome: "Axilas", metodo: "", duracao: 30, preco: 40, ativo: true },
    { id: "braco", categoria: "depilacao", nome: "Braço", metodo: "", duracao: 30, preco: 50, ativo: true },
    { id: "buco-cera", categoria: "depilacao", nome: "Buço com cera", metodo: "cera", duracao: 30, preco: 35, ativo: true },
    { id: "buco-linha", categoria: "depilacao", nome: "Buço com linha", metodo: "linha", duracao: null, preco: 35, ativo: true },
    { id: "costas", categoria: "depilacao", nome: "Costas", metodo: "", duracao: 30, preco: 40, ativo: true },
    { id: "coxa", categoria: "depilacao", nome: "Coxa", metodo: "", duracao: 30, preco: 45, ativo: true },
    { id: "cera-quente", categoria: "depilacao", nome: "Depilação com cera quente", metodo: "cera quente", duracao: null, preco: null, ativo: true },
    { id: "outra-area", categoria: "depilacao", nome: "Outra área de depilação", metodo: "", duracao: null, preco: null, ativo: true },
    { id: "design", categoria: "sobrancelhas", nome: "Design de sobrancelhas", metodo: "", duracao: null, preco: 35, ativo: true },
    { id: "henna", categoria: "sobrancelhas", nome: "Design com henna", metodo: "henna", duracao: null, preco: 45, ativo: true },
    { id: "limpeza", categoria: "pele", nome: "Limpeza de pele profunda + revitalização", metodo: "", duracao: null, preco: 130, ativo: true },
    { id: "massagem", categoria: "pele", nome: "Massagem relaxante", metodo: "", duracao: null, preco: 80, ativo: true },
    // Citado no Instagram. Só ativar depois que a Michelli confirmar.
    { id: "lips", categoria: "pele", nome: "Delicatto Lips", metodo: "", duracao: null, preco: null, ativo: false }
  ],

  // Trechos literais. Só ligar com a autorização das clientes.
  DEPOIMENTOS_VISIVEIS: false,
  DEPOIMENTOS: [
    { texto: "Pra todas as mulheradas que tem medo é só um tabu, vc tem mão de fada", autoria: "Cliente · mar/2023" },
    { texto: "Meninaaa, acredita que só agora tá nascendo pelinho kkkk tá delícia", autoria: "Cliente · fev/2023" },
    { texto: "Tu tem a mão muito boa pra isso, fora que os melhores papos até esqueci do processo todo kkk ameniza qualquer dor!", autoria: "Cliente" }
  ],

  // Foto da Michelli: { src: "img/michelli.webp", alt: "...", largura: 1200, altura: 1500 } ou null.
  FOTO_MICHELLI: null,
  // Galeria: mesma estrutura. A seção só aparece com 4 fotos ou mais.
  FOTOS_ESPACO: []
};
