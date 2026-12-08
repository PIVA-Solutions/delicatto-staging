/* Espaço Delicatto: monta a página a partir do config.js e cuida do pedido de horário. */
(function () {
  "use strict";
  var C = window.DELICATTO;
  var CHAVE = "delicatto-pedido";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Cria elemento com texto seguro (nada de innerHTML com dados)
  function el(tag, classe, conteudo) {
    var n = document.createElement(tag);
    if (classe) n.className = classe;
    [].concat(conteudo == null ? [] : conteudo).forEach(function (c) { n.append(c); });
    return n;
  }
  function icone(d, caixa) {
    var ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg"), p = document.createElementNS(ns, "path");
    s.setAttribute("viewBox", caixa || "0 0 14 14"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", d); s.append(p);
    return s;
  }
  var MAIS = "M7 1.5v11M1.5 7h11", FEITO = "M2 7.5l3.5 3.5L12 3.5";
  var ESTRELA = "M12 2l3 6.6 7 .8-5.200 4.800 1.400 7L12 17.700 5.800 21.200l1.400-7L2 9.400l7-.8z";

  function reais(v) {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(v);
  }
  function tempo(min) {
    var h = Math.floor(min / 60), m = min % 60;
    return [h ? h + " h" : "", m ? m + " min" : ""].filter(Boolean).join(" ");
  }
  var servicos = C.SERVICOS.filter(function (s) { return s.ativo; });

  /* ---------- Estado do pedido ---------- */
  var pedido = { ids: [], periodos: [], dias: "" };
  try {
    var salvo = JSON.parse(localStorage.getItem(CHAVE));
    if (salvo && Array.isArray(salvo.ids)) {
      pedido.ids = salvo.ids.filter(function (id) { return servicos.some(function (s) { return s.id === id; }); });
      pedido.periodos = Array.isArray(salvo.periodos) ? salvo.periodos : [];
      pedido.dias = typeof salvo.dias === "string" ? salvo.dias : "";
    }
  } catch (e) { /* sem armazenamento: o pedido vale só nesta visita */ }
  function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(pedido)); } catch (e) { /* idem */ } }
  function escolhidos() { return servicos.filter(function (s) { return pedido.ids.indexOf(s.id) > -1; }); }
  function somar(lista) { return lista.reduce(function (t, s) { return t + s.preco; }, 0); }
  function temPreco(s) { return s.preco !== null; }

  function mensagem() {
    var lista = escolhidos(), comPreco = lista.filter(temPreco);
    var pref = [pedido.dias.trim(), pedido.periodos.join(" ou ")].filter(Boolean).join(", ") || "sem preferência";
    // Só texto simples: o wa.me quebra emojis, e o WhatsApp transforma linhas com "- " em lista
    var linhas = ["Olá, Michelli! Vim pelo site e gostaria de pedir um horário.", "", "Serviços:"];
    lista.forEach(function (s) { linhas.push(s.nome + ": " + (temPreco(s) ? reais(s.preco) : "valor a confirmar")); });
    linhas.push("");
    if (comPreco.length) linhas.push("Subtotal dos serviços com preço: " + reais(somar(comPreco)));
    linhas.push("Preferência: " + pref, "#SITE");
    return linhas.join("\n").replace(/ /g, " ");
  }

  /* ---------- WhatsApp ---------- */
  var numero = String(C.WHATSAPP_NUMBER || "").replace(/\D/g, "");
  function ligarWhats(a, texto) {
    if (!numero) {
      if (C.AMBIENTE !== "staging") { a.hidden = true; return; }
      a.textContent = "Número em configuração";
      a.setAttribute("role", "link"); a.setAttribute("aria-disabled", "true");
      return;
    }
    a.href = "https://wa.me/" + numero + "?text=" + encodeURIComponent(texto);
    a.target = "_blank"; a.rel = "noopener";
  }
  $$("[data-duvida]").forEach(function (a) { ligarWhats(a, "Olá, Michelli! Vim pelo site e queria tirar uma dúvida.\n#SITE"); });

  /* ---------- Agenda online ---------- */
  $$("[data-agenda]").forEach(function (a) {
    if (!C.AGENDA_URL) { a.hidden = true; return; }
    a.href = C.AGENDA_URL; a.target = "_blank"; a.rel = "noopener";
  });

  /* ---------- Conteúdo do config ---------- */
  var caixa = $("[data-servicos]");
  C.CATEGORIAS.forEach(function (cat) {
    var itens = servicos.filter(function (s) { return s.categoria === cat.id; });
    if (!itens.length) return;
    var texto = el("div", "categoria-texto", [el("h3", "", cat.nome), el("p", "", cat.texto)]);
    if (cat.metodos.length) {
      texto.append(el("dl", "metodos", cat.metodos.map(function (m) { return el("div", "", [el("dt", "", m.nome), el("dd", "", m.texto)]); })));
    }
    function linha(s) {
      var preco = el("span", "preco" + (temPreco(s) ? "" : " sob"), temPreco(s) ? reais(s.preco) : "sob consulta");
      var nome = el("span", "nome", s.nome);
      if (s.duracao) nome.append(" ", el("span", "tempo", tempo(s.duracao)));
      var b = el("button", "adicionar"); b.type = "button"; b.dataset.id = s.id;
      return el("li", "", [nome, preco, b]);
    }
    var grupos = itens.map(function (s) { return s.grupo; }).filter(function (g, i, t) { return t.indexOf(g) === i; });
    var listas = el("div", "listas", grupos.map(function (g) {
      var ul = el("ul", "lista", itens.filter(function (s) { return s.grupo === g; }).map(linha));
      return el("div", "", g ? [el("h4", "", g), ul] : ul);
    }));
    caixa.append(el("div", "categoria", [texto, listas]));
  });

  if (C.GOOGLE_RATING_VISIVEL) {
    var selo = $("[data-selo]"), frase = C.GOOGLE_RATING.nota + " no Google · " + C.GOOGLE_RATING.avaliacoes + " avaliações", alvo = el("span", "", frase);
    if (C.GOOGLE_PROFILE_URL) { alvo = el("a", "", frase); alvo.href = C.GOOGLE_PROFILE_URL; alvo.target = "_blank"; alvo.rel = "noopener"; }
    selo.append(icone(ESTRELA, "0 0 24 24"), alvo); selo.hidden = false;
  }

  var E = C.ENDERECO, cidade = E.cidade + "/" + E.uf;
  $("[data-endereco]").append(E.rua, el("br"), E.bairro + ", " + cidade);
  if (E.cep) $("[data-endereco]").append(el("br"), E.cep);
  $("[data-mapa]").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([E.rua, E.bairro, cidade, E.cep].filter(Boolean).join(", "));
  var insta = "https://www.instagram.com/" + C.INSTAGRAM + "/";
  $$("[data-instagram]").forEach(function (a) { a.href = insta; a.textContent = "@" + C.INSTAGRAM; });

  function foto(f) {
    var i = el("img"); i.loading = "lazy"; i.width = f.largura; i.height = f.altura; i.alt = f.alt; i.src = f.src;
    return i;
  }
  if (C.FOTO_MICHELLI) $("[data-foto-michelli]").replaceChildren(foto(C.FOTO_MICHELLI));
  if (C.FOTOS_ESPACO.length >= 4) { $("[data-galeria]").append.apply($("[data-galeria]"), C.FOTOS_ESPACO.map(foto)); $("#espaco").hidden = false; }
  if (C.DEPOIMENTOS_VISIVEIS && C.DEPOIMENTOS.length) {
    C.DEPOIMENTOS.forEach(function (d) {
      $("[data-depoimentos]").append(el("figure", "", [el("blockquote", "", "“" + d.texto + "”"), el("figcaption", "", d.autoria)]));
    });
    $("#depoimentos").hidden = false;
  }

  var dados = el("script"); dados.type = "application/ld+json";
  dados.textContent = JSON.stringify({
    "@context": "https://schema.org", "@type": "BeautySalon", name: "Espaço Delicatto",
    description: $('meta[name="description"]').content,
    url: $('link[rel="canonical"]').href, image: $('meta[property="og:image"]').content,
    address: { "@type": "PostalAddress", streetAddress: E.rua + " - " + E.bairro, addressLocality: E.cidade, addressRegion: E.uf, postalCode: E.cep || undefined, addressCountry: "BR" },
    areaServed: C.AREAS_ATENDIDAS.map(function (n) { return { "@type": "Place", name: n + ", " + cidade }; }),
    telephone: numero ? "+" + numero : undefined,
    sameAs: [insta]
  });
  document.head.append(dados);

  /* ---------- Gaveta ---------- */
  var gaveta = $("#pedido"), aviso = $("[data-aviso]"), origem = null;
  var mais = $("[data-mais]");

  function item(s) {
    var b = el("button", "remover", "Remover"); b.type = "button"; b.dataset.remover = s.id;
    b.setAttribute("aria-label", "Remover " + s.nome);
    return el("li", "", [el("span", "nome", s.nome), temPreco(s) ? el("span", "preco", reais(s.preco)) : "", b]);
  }
  function atualizarMensagem() {
    var enviar = $("[data-enviar]"), texto = mensagem();
    $("[data-mensagem]").textContent = texto;
    ligarWhats(enviar, texto);
  }
  function atualizar() {
    var lista = escolhidos(), com = lista.filter(temPreco), sem = lista.filter(function (s) { return !temPreco(s); }), n = lista.length;
    $$(".adicionar[data-id]").forEach(function (b) {
      var s = servicos.find(function (x) { return x.id === b.dataset.id; }), sim = pedido.ids.indexOf(s.id) > -1;
      b.setAttribute("aria-pressed", sim);
      b.replaceChildren(icone(sim ? FEITO : MAIS), sim ? "adicionado" : "adicionar", el("span", "so-leitor", " " + s.nome));
    });
    $("[data-itens]").replaceChildren.apply($("[data-itens]"), com.map(item));
    $("[data-itens]").hidden = !com.length;
    $("[data-itens-consulta]").replaceChildren.apply($("[data-itens-consulta]"), sem.map(item));
    $("[data-consulta]").hidden = !sem.length;
    $("[data-subtotal]").hidden = !com.length;
    $("[data-subtotal] strong").textContent = reais(somar(com));
    $("[data-vazio]").hidden = n > 0;
    var minutos = com.reduce(function (t, s) { return t + (s.duracao || 0); }, 0);
    $("[data-tempo]").textContent = minutos ? "cerca de " + tempo(minutos) : "";
    // O que não existe na agenda online só pode ser pedido pelo WhatsApp
    var fora = lista.filter(function (s) { return !s.agenda || !C.AGENDA_URL; }), soFora = n > 0 && fora.length === n;
    $("[data-whats]").hidden = !n;
    if (fora.length) $("[data-whats]").open = true;
    $(".gaveta-pe").hidden = !C.AGENDA_URL || soFora;
    $("[data-dica]").textContent = fora.length
      ? fora.map(function (s) { return s.nome; }).join(", ") + ": só pelo WhatsApp, fora da agenda online."
      : n ? "Na agenda, selecione de novo estes serviços." : "A agenda abre em outra aba.";
    var resto = servicos.filter(function (s) { return lista.indexOf(s) < 0; });
    mais.hidden = !resto.length;
    $("[data-opcoes]").replaceChildren.apply($("[data-opcoes]"), resto.map(function (s) {
      var b = el("button", "adicionar", [icone(MAIS), el("span", "", s.nome)]); b.type = "button"; b.dataset.incluir = s.id;
      b.setAttribute("aria-label", "Adicionar " + s.nome);
      return b;
    }));
    $$("[data-com-itens]").forEach(function (b) { b.hidden = !n; });
    $("[data-conta]").replaceChildren(String(n), el("span", "so-leitor", n === 1 ? " serviço escolhido" : " serviços escolhidos"));
    $("[data-barra-conta]").textContent = n + (n === 1 ? " serviço" : " serviços");
    atualizarMensagem();
    salvar();
  }
  function alternar(id) {
    var i = pedido.ids.indexOf(id), s = servicos.find(function (x) { return x.id === id; });
    if (i > -1) pedido.ids.splice(i, 1); else pedido.ids.push(id);
    atualizar();
    aviso.textContent = s.nome + (i > -1 ? " saiu do pedido." : " entrou no pedido.");
  }

  function abrir(botao) {
    origem = botao;
    mais.open = !pedido.ids.length;
    gaveta.classList.remove("saindo");
    // O leitor de tela só anuncia avisos de dentro do diálogo aberto
    gaveta.append(aviso);
    gaveta.showModal();
    document.body.classList.add("travado");
    $(".gaveta-corpo").scrollTop = 0;
    $("#t-pedido").focus();
  }
  var parado = window.matchMedia("(prefers-reduced-motion: reduce)");
  function fechar() {
    if (!gaveta.open || gaveta.classList.contains("saindo")) return;
    gaveta.classList.add("saindo");
    setTimeout(function () { gaveta.close(); }, parado.matches ? 0 : 300);
  }
  gaveta.addEventListener("close", function () {
    gaveta.classList.remove("saindo");
    document.body.classList.remove("travado");
    document.body.append(aviso);
    // Pedido esvaziado: o botão de origem some, e o foco vai para a lista de serviços
    (origem && !origem.hidden ? origem : $("#t-servicos")).focus({ preventScroll: true });
  });
  gaveta.addEventListener("cancel", function (e) { e.preventDefault(); fechar(); });
  gaveta.addEventListener("click", function (e) { if (e.target === gaveta) fechar(); });
  gaveta.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { e.preventDefault(); fechar(); return; }
    if (e.key !== "Tab") return;
    // O Safari pula links no Tab: a ordem é conduzida aqui para o foco nunca sair da gaveta
    var f = $$("button, a[href], input, summary", gaveta).filter(function (x) { return x.checkVisibility ? x.checkVisibility() : x.getClientRects().length; });
    var i = f.indexOf(document.activeElement), passo = e.shiftKey ? (i < 0 ? f.length - 1 : i - 1) : i + 1;
    e.preventDefault();
    f[(passo + f.length) % f.length].focus();
  });

  document.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-abrir-pedido")) abrir(b);
    else if (b.hasAttribute("data-fechar")) fechar();
    else if (b.dataset.id) alternar(b.dataset.id);
    else if (b.dataset.remover || b.dataset.incluir) {
      alternar(b.dataset.remover || b.dataset.incluir);
      if (!pedido.ids.length) mais.open = true;
      // O botão tocado some: o foco vai para o título, sem sair da gaveta
      $("#t-pedido").focus({ preventScroll: true });
    }
  });

  var campoDias = $("#dias"), periodos = $$('input[name="periodo"]');
  campoDias.value = pedido.dias;
  periodos.forEach(function (p) {
    p.checked = pedido.periodos.indexOf(p.value) > -1;
    p.addEventListener("change", function () {
      pedido.periodos = periodos.filter(function (x) { return x.checked; }).map(function (x) { return x.value; });
      atualizarMensagem(); salvar();
    });
  });
  campoDias.addEventListener("input", function () { pedido.dias = campoDias.value; atualizarMensagem(); salvar(); });
  atualizar();

  /* ---------- Menu do celular ---------- */
  var menu = $("#menu"), menuBotao = $(".menu-botao");
  function abrirMenu(sim) { menu.classList.toggle("aberto", sim); menuBotao.setAttribute("aria-expanded", sim); menuBotao.textContent = sim ? "Fechar" : "Menu"; }
  menuBotao.addEventListener("click", function () { abrirMenu(!menu.classList.contains("aberto")); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) abrirMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("aberto")) { abrirMenu(false); menuBotao.focus(); } });

  /* ---------- Movimento ---------- */
  var topo = $(".topo");
  var fios = $$(".fio[data-fio]").map(function (s) { return { svg: s, traco: $(".traco", s), p: 0, abertura: s.dataset.fio === "abertura" }; });
  var quadro = 0;
  function alvoDo(f) {
    var alt = window.innerHeight;
    // Na abertura, parte do fio se desenha ao chegar e o resto acompanha a rolagem
    if (f.abertura) return Math.min(1, .45 + window.scrollY / (alt * .6));
    var r = f.svg.getBoundingClientRect();
    return Math.max(0, Math.min(1, (alt * .95 - r.top) / Math.max(r.height + alt * .12, alt * .4)));
  }
  function desenhar() {
    quadro = 0;
    if (parado.matches) return;
    var alvos = fios.map(function (f) { return f.svg.getClientRects().length ? alvoDo(f) : f.p; }), falta = false;
    fios.forEach(function (f, i) {
      var d = alvos[i] - f.p;
      f.p = Math.abs(d) < .001 ? alvos[i] : f.p + d * .07;
      if (f.p !== alvos[i]) falta = true;
      f.traco.style.strokeDashoffset = 1 - f.p;
      f.traco.style.opacity = f.p > .002 ? 1 : 0;
    });
    if (falta) pedirQuadro();
  }
  function pedirQuadro() { if (!quadro) quadro = requestAnimationFrame(desenhar); }
  function aoRolar() { topo.classList.toggle("rolou", window.scrollY > 8); pedirQuadro(); }
  window.addEventListener("scroll", aoRolar, { passive: true });
  window.addEventListener("resize", pedirQuadro);

  var revelar = $$(".cabeca, .categoria, .como h2, .passos li, .quem-texto, .contato-grade > div");
  function movimento() {
    var anima = !parado.matches && "IntersectionObserver" in window;
    document.documentElement.classList.toggle("anima", anima);
    if (!anima) fios.forEach(function (f) { f.traco.style.strokeDashoffset = 0; f.traco.style.opacity = 1; });
    aoRolar();
  }
  if ("IntersectionObserver" in window) {
    var olho = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visto"); olho.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    revelar.forEach(function (n) { n.classList.add("revela"); olho.observe(n); });
  }
  if (parado.addEventListener) parado.addEventListener("change", movimento);
  movimento();
})();
