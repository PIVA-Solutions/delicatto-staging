/* Espaço Delicatto: dados que dependem da Michelli.
   Tudo o que muda com a validação dela fica aqui. Não é preciso mexer no layout. */
window.DELICATTO = {
  // "staging" mostra "Número em configuração" enquanto o WhatsApp estiver vazio.
  // Em "producao", sem número, os botões de WhatsApp ficam ocultos.
  AMBIENTE: "staging",

  // Só números, com país e DDD. Exemplo de formato: 55 + DDD + número. Vazio = pendente.
  WHATSAPP_NUMBER: "5511986838758",

  // Agenda própria (Supabase). A chave é a "publishable": pública por natureza, só enxerga horários livres.
  // Vazio = o agendamento pelo site fica desligado e sobra o WhatsApp.
  AGENDA: { url: "https://iqhbzfcpcrusrcoeeopn.supabase.co", chave: "sb_publishable_Y4Bn5NwQBDB1Oz6M637G5Q_JQxMZdIN" },

  INSTAGRAM: "espaco.delicatto",

  ENDERECO: {
    rua: "Rua Orlando Fratucelli, 37",
    bairro: "Itaquera",
    cidade: "São Paulo",
    uf: "SP",
    cep: "08230-520"
  },
  AREAS_ATENDIDAS: ["Itaquera", "Itaim Paulista"],

  GOOGLE_RATING: { nota: "5,0", avaliacoes: 18 },
  GOOGLE_RATING_VISIVEL: true,
  GOOGLE_PROFILE_URL: "",

  // Serviços, preços e durações. Mudou aqui, mude também na tabela "servicos" do banco:
  // é ela que vale na hora de agendar.
  // preco: número em reais, ou null = "sob consulta". duracao: minutos, ou null.
  // agenda: false = não dá para agendar pelo site, só pelo WhatsApp. ativo: false esconde o item.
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
    { id: "buco-cera", categoria: "depilacao", grupo: "Rosto", nome: "Buço", duracao: 30, preco: 35, agenda: true, ativo: true },
    { id: "buco-linha", categoria: "depilacao", grupo: "Rosto", nome: "Buço com linha (egípcia)", duracao: 30, preco: 45, agenda: true, ativo: true },
    { id: "nariz", categoria: "depilacao", grupo: "Rosto", nome: "Nariz", duracao: 15, preco: 35, agenda: true, ativo: true },
    { id: "orelha", categoria: "depilacao", grupo: "Rosto", nome: "Orelha", duracao: 30, preco: 35, agenda: true, ativo: true },
    { id: "queixo", categoria: "depilacao", grupo: "Rosto", nome: "Queixo", duracao: 10, preco: 20, agenda: true, ativo: true },
    { id: "rosto", categoria: "depilacao", grupo: "Rosto", nome: "Rosto", duracao: 30, preco: 50, agenda: true, ativo: true },
    { id: "axilas", categoria: "depilacao", grupo: "Corpo", nome: "Axilas", duracao: 30, preco: 40, agenda: true, ativo: true },
    { id: "braco", categoria: "depilacao", grupo: "Corpo", nome: "Braço", duracao: 30, preco: 50, agenda: true, ativo: true },
    { id: "costas", categoria: "depilacao", grupo: "Corpo", nome: "Costas", duracao: 30, preco: 40, agenda: true, ativo: true },
    { id: "lombar", categoria: "depilacao", grupo: "Corpo", nome: "Lombar", duracao: 15, preco: 20, agenda: true, ativo: true },
    { id: "faixa-barriga", categoria: "depilacao", grupo: "Corpo", nome: "Faixa da barriga", duracao: 30, preco: 20, agenda: true, ativo: true },
    { id: "linha-alba", categoria: "depilacao", grupo: "Corpo", nome: "Linha alba", duracao: 10, preco: 20, agenda: true, ativo: true },
    { id: "nadega", categoria: "depilacao", grupo: "Corpo", nome: "Nádega", duracao: 20, preco: 35, agenda: true, ativo: true },
    { id: "coxa", categoria: "depilacao", grupo: "Corpo", nome: "Coxa", duracao: 30, preco: 45, agenda: true, ativo: true },
    { id: "meia-perna", categoria: "depilacao", grupo: "Corpo", nome: "Meia perna", duracao: 30, preco: 55, agenda: true, ativo: true },
    { id: "perna-inteira", categoria: "depilacao", grupo: "Corpo", nome: "Perna inteira", duracao: 60, preco: 75, agenda: true, ativo: true },
    { id: "virilha-cavada", categoria: "depilacao", grupo: "Íntima", nome: "Virilha cavada (somente biquíni)", duracao: 30, preco: 85, agenda: true, ativo: true },
    { id: "virilha-completa", categoria: "depilacao", grupo: "Íntima", nome: "Virilha completa", duracao: 60, preco: 95, agenda: true, ativo: true },
    { id: "intima", categoria: "depilacao", grupo: "Íntima", nome: "Íntima", duracao: 60, preco: 100, agenda: true, ativo: true },
    { id: "perianal", categoria: "depilacao", grupo: "Íntima", nome: "Perianal", duracao: 10, preco: 40, agenda: true, ativo: true },
    { id: "intima-axilas", categoria: "depilacao", grupo: "Combinados", nome: "Íntima + axilas", duracao: 65, preco: 130, agenda: true, ativo: true },
    { id: "intima-meia-perna", categoria: "depilacao", grupo: "Combinados", nome: "Íntima + meia perna", duracao: 90, preco: 140, agenda: true, ativo: true },
    { id: "intima-perna", categoria: "depilacao", grupo: "Combinados", nome: "Íntima + perna inteira", duracao: 120, preco: 163, agenda: true, ativo: true },
    { id: "intima-perna-axilas", categoria: "depilacao", grupo: "Combinados", nome: "Íntima + perna inteira + axilas", duracao: 130, preco: 195, agenda: true, ativo: true },
    { id: "cera-quente", categoria: "depilacao", grupo: "Outro método", nome: "Depilação com cera quente", duracao: null, preco: null, agenda: false, ativo: true },
    { id: "design", categoria: "sobrancelhas", grupo: "", nome: "Design de sobrancelhas", duracao: 40, preco: 45, agenda: true, ativo: true },
    { id: "henna", categoria: "sobrancelhas", grupo: "", nome: "Design com henna", duracao: 30, preco: 55, agenda: true, ativo: true },
    { id: "limpeza", categoria: "pele", grupo: "", nome: "Limpeza de pele", duracao: 120, preco: 150, agenda: true, ativo: true },
    { id: "revitalizacao", categoria: "pele", grupo: "", nome: "Revitalização facial", duracao: 60, preco: 80, agenda: true, ativo: true },
    { id: "massagem", categoria: "pele", grupo: "", nome: "Massagem relaxante", duracao: 60, preco: 100, agenda: true, ativo: true },
    { id: "lips", categoria: "pele", grupo: "", nome: "Delicatto Lips", duracao: null, preco: null, agenda: false, ativo: false }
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
