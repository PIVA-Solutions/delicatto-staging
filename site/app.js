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
    $("[data-whats]").hidden = !n;
    if (foraDaAgenda().length) $("[data-whats]").open = true;
    rodape();
    var resto = servicos.filter(function (s) { return lista.indexOf(s) < 0; });
    mais.hidden = !resto.length;
    $("[data-opcoes]").replaceChildren.apply($("[data-opcoes]"), resto.map(function (s) {
      var b = el("button", "adicionar", [icone(MAIS), el("span", "", s.nome)]); b.type = "button"; b.dataset.incluir = s.id;
      b.setAttribute("aria-label", "Adicionar " + s.nome);
      return b;
    }));
    $$("[data-conta]").forEach(function (c) {
      c.hidden = !n;
      c.replaceChildren(String(n), el("span", "so-leitor", n === 1 ? " serviço escolhido" : " serviços escolhidos"));
    });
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
    mostrar("servicos");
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
    if (enviando || !gaveta.open || gaveta.classList.contains("saindo")) return;
    gaveta.classList.add("saindo");
    setTimeout(function () { gaveta.close(); }, parado.matches ? 0 : 300);
  }
  gaveta.addEventListener("close", function () {
    gaveta.classList.remove("saindo");
    document.body.classList.remove("travado");
    document.body.append(aviso);
    origem.focus({ preventScroll: true });
  });
  gaveta.addEventListener("cancel", function (e) { e.preventDefault(); fechar(); });
  gaveta.addEventListener("click", function (e) { if (e.target === gaveta) fechar(); });
  gaveta.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { e.preventDefault(); fechar(); return; }
    if (e.key !== "Tab") return;
    // O Safari pula links no Tab: a ordem é conduzida aqui para o foco nunca sair da gaveta
    var f = $$("button:not(:disabled):not([tabindex='-1']), a[href], input, summary", gaveta).filter(function (x) { return x.checkVisibility ? x.checkVisibility() : x.getClientRects().length; });
    var i = f.indexOf(document.activeElement), passo = e.shiftKey ? (i < 0 ? f.length - 1 : i - 1) : i + 1;
    e.preventDefault();
    f[(passo + f.length) % f.length].focus();
  });

  document.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-abrir-pedido")) abrir(b);
    else if (b.hasAttribute("data-fechar")) fechar();
    else if (b.hasAttribute("data-avancar")) avancar();
    else if (b.hasAttribute("data-voltar")) ir(etapa === "dados" ? "horario" : "servicos");
    else if (b.hasAttribute("data-recarregar")) buscarHorarios();
    else if (b.dataset.mes) { mes = somarMes(mes, +b.dataset.mes); desenharMes(); }
    else if (b.dataset.dia) { dia = b.dataset.dia; inicio = ""; desenharMes(); $('[data-dia="' + dia + '"]').focus({ preventScroll: true }); $("[data-horas]").scrollIntoView({ block: "nearest" }); }
    else if (b.dataset.inicio) { inicio = b.dataset.inicio; marcarHora(); }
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

  /* ---------- Agendamento: serviços, horário, dados, pronto ---------- */
  var FUSO = "America/Sao_Paulo", TITULOS = { servicos: "Seu pedido", horario: "Dia e horário", dados: "Seus dados", pronto: "Horário agendado" };
  var temAgenda = !!(C.AGENDA.url && C.AGENDA.chave);
  var etapa, dias, mes, dia, inicio, busca, buscaN, tentativa, enviando, form;

  function data(opcoes, quando, fuso) { opcoes.timeZone = fuso || FUSO; return new Intl.DateTimeFormat("pt-BR", opcoes).format(quando); }
  function diaLongo(quando) { return data({ weekday: "long", day: "numeric", month: "long" }, new Date(quando)); }
  function hora(quando) { return data({ hour: "2-digit", minute: "2-digit" }, new Date(quando)); }
  function somarMes(m, n) { return new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1)).toISOString().slice(0, 7); }
  function agendaveis() { return temAgenda ? escolhidos().filter(function (s) { return s.agenda; }) : []; }
  function foraDaAgenda() { return escolhidos().filter(function (s) { return !s.agenda || !temAgenda; }); }
  function ids() { return agendaveis().map(function (s) { return s.id; }); }
  function minutos() { return agendaveis().reduce(function (t, s) { return t + s.duracao; }, 0); }

  function rpc(nome, corpo) {
    var corte = new AbortController(), relogio = setTimeout(function () { corte.abort(); }, 15000);
    return fetch(C.AGENDA.url + "/rest/v1/rpc/" + nome, {
      method: "POST", signal: corte.signal, headers: { apikey: C.AGENDA.chave, "Content-Type": "application/json" }, body: JSON.stringify(corpo)
    }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).finally(function () { clearTimeout(relogio); });
  }

  function rodape() {
    var fora = foraDaAgenda(), n = escolhidos().length, b = $("[data-avancar]"), dica = "";
    $(".gaveta-pe").hidden = !temAgenda || (etapa === "servicos" && n > 0 && !agendaveis().length);
    $("[data-voltar]").hidden = etapa === "servicos" || etapa === "pronto";
    if (etapa === "servicos") dica = !n ? "Escolha pelo menos um serviço." : fora.length ? fora.map(function (s) { return s.nome; }).join(", ") + " não entra neste agendamento: combine pelo WhatsApp." : "";
    if (etapa === "horario" && inicio) dica = diaLongo(inicio) + ", às " + hora(inicio);
    b.textContent = { servicos: "Escolher horário", horario: "Continuar", dados: enviando ? "Agendando…" : "Agendar", pronto: "Concluir" }[etapa];
    b.hidden = etapa === "horario" && $("[data-calendario]").hidden;
    b.disabled = !!enviando;
    $("[data-dica]").textContent = dica;
  }
  function mostrar(nova) {
    etapa = nova;
    $$("[data-etapa]").forEach(function (x) { x.hidden = x.dataset.etapa !== nova; });
    $("#t-pedido").textContent = TITULOS[nova];
    rodape();
  }
  function ir(nova) {
    mostrar(nova);
    $(".gaveta-corpo").scrollTop = 0;
    $("#t-pedido").focus({ preventScroll: true });
    if (nova === "horario") buscarHorarios();
    if (nova === "dados") { $("[data-falha]").hidden = true; resumir($("[data-resumo-dados]"), inicio, agendaveis()); }
  }

  function resumir(dl, quando, lista) {
    function par(t, v, classe) { return el("div", "", [el("dt", "", t), el("dd", classe, v)]); }
    var d = diaLongo(quando);
    dl.replaceChildren(
      par("Quando", d.charAt(0).toUpperCase() + d.slice(1) + ", às " + hora(quando), "quando"),
      par(lista.length === 1 ? "Serviço" : "Serviços", lista.map(function (s) { return s.nome; }).join(", ")),
      par("Valor e tempo", reais(somar(lista)) + ", cerca de " + tempo(lista.reduce(function (t, s) { return t + s.duracao; }, 0))),
      par("Onde", E.rua + ", " + E.bairro));
  }

  // Sem botão = só um aviso de espera
  function estado(texto, botao) {
    $("[data-estado]").hidden = !texto;
    $("[data-estado] p").textContent = texto;
    $("[data-estado] button").hidden = !botao;
    $("[data-estado] a").hidden = !botao;
    $("[data-calendario]").hidden = !!texto;
    if (texto) aviso.textContent = texto;
    rodape();
  }
  function buscarHorarios(recado) {
    var vez = buscaN = (buscaN || 0) + 1, lista = ids(), chave = lista.join();
    if (busca !== chave) { dia = inicio = ""; mes = ""; busca = chave; }
    $("[data-resumo]").textContent = recado || "Horários livres para " + (lista.length === 1 ? "1 serviço" : lista.length + " serviços") + ", cerca de " + tempo(minutos()) + ".";
    estado("Buscando os horários livres…");
    rpc("horarios_livres", { p_servicos: lista }).then(function (r) {
      if (vez !== buscaN) return;
      if (!r.ok) return estado(r.erro === "agenda_fechada" ? "O agendamento pelo site está fechado no momento." : "Um dos serviços não está disponível para agendar agora.", true);
      dias = r.dias;
      if (!dias.length) return estado("Não há horário livre para esse tempo nas próximas semanas.", true);
      var atual = dias.find(function (d) { return d.dia === dia; });
      if (!atual) { atual = dias[0]; dia = atual.dia; }
      if (atual.horarios.indexOf(inicio) < 0) inicio = "";
      mes = dia.slice(0, 7);
      estado("");
      desenharMes();
      aviso.textContent = recado || "Horários carregados.";
    }).catch(function () { if (vez === buscaN) estado("Não foi possível carregar os horários. Verifique sua internet.", true); });
  }
  function desenharMes() {
    var nomeMes = data({ month: "long", year: "numeric" }, new Date(mes + "-01T12:00:00Z"), "UTC");
    var vazios = new Date(mes + "-01T12:00:00Z").getUTCDay(), total = new Date(Date.UTC(+mes.slice(0, 4), +mes.slice(5, 7), 0)).getUTCDate(), caixas = [];
    for (var i = 0; i < vazios; i++) caixas.push(el("span"));
    for (var n = 1; n <= total; n++) {
      var d = mes + "-" + String(n).padStart(2, "0"), livre = dias.find(function (x) { return x.dia === d; }), b = el("button", "", String(n));
      b.type = "button";
      if (livre) {
        b.dataset.dia = d; b.setAttribute("aria-pressed", d === dia);
        b.setAttribute("aria-label", diaLongo(livre.horarios[0]));
      } else b.disabled = true;
      caixas.push(b);
    }
    $("[data-mes-nome]").textContent = nomeMes.charAt(0).toUpperCase() + nomeMes.slice(1);
    $('[data-mes="-1"]').disabled = mes <= dias[0].dia.slice(0, 7);
    $('[data-mes="1"]').disabled = mes >= dias[dias.length - 1].dia.slice(0, 7);
    $("[data-grade]").replaceChildren.apply($("[data-grade]"), caixas);
    if (gaveta.contains(document.activeElement) && document.activeElement.disabled) $("#t-pedido").focus({ preventScroll: true });

    var doDia = dias.find(function (x) { return x.dia === dia; }), partes = [];
    if (doDia && dia.slice(0, 7) === mes) {
      var titulo = diaLongo(doDia.horarios[0]);
      partes.push(el("h3", "", titulo.charAt(0).toUpperCase() + titulo.slice(1)));
      [["Manhã", "00", "12"], ["Tarde", "12", "18"], ["Noite", "18", "24"]].forEach(function (p) {
        var hs = doDia.horarios.filter(function (h) { var x = hora(h); return x >= p[1] && x < p[2]; });
        if (hs.length) partes.push(el("h4", "", p[0]), el("div", "", hs.map(function (h) { var b = el("button", "", hora(h)); b.type = "button"; b.dataset.inicio = h; return b; })));
      });
    } else partes.push(el("p", "nota", "Toque em um dia para ver os horários."));
    $("[data-horas]").replaceChildren.apply($("[data-horas]"), partes);
    marcarHora();
  }
  function marcarHora() {
    $$("[data-inicio]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.inicio === inicio); });
    rodape();
  }

  function avancar() {
    if (etapa === "pronto") return fechar();
    if (etapa === "servicos") {
      if (agendaveis().length) return ir("horario");
      mais.open = true; aviso.textContent = "Escolha pelo menos um serviço."; $("summary", mais).focus();
      return;
    }
    if (etapa === "horario") {
      if (inicio) return ir("dados");
      $("[data-dica]").textContent = aviso.textContent = "Toque em um horário para continuar.";
      return;
    }
    enviarAgendamento();
  }

  form = $("#dados");
  var ERROS = {
    nome: "Escreva o seu nome.", telefone: "Confira o número, com DDD. Exemplo de formato: (11) 90000-0000.",
    email: "Confira o e-mail, ou deixe em branco.", aceite: "Marque para continuar."
  };
  function marcarErro(campo, texto) {
    form.elements[campo].setAttribute("aria-invalid", !!texto);
    $("#e-" + campo).textContent = texto || "";
  }
  function fone() { var t = form.elements.telefone.value.replace(/\D/g, ""); return /^55\d{10,11}$/.test(t) ? t.slice(2) : t; }
  function falhou(texto) { $("[data-falha] p").textContent = aviso.textContent = texto; $("[data-falha]").hidden = false; $("[data-falha]").scrollIntoView({ block: "nearest" }); }

  function enviarAgendamento() {
    if (enviando) return;
    var f = form.elements, email = f.email.value.trim(), ruins = [];
    if (f.nome.value.trim().length < 2) ruins.push("nome");
    if (!/^[1-9][1-9](9\d{8}|[2-5]\d{7})$/.test(fone())) ruins.push("telefone");
    if (email && !/^[^@\s<>",;]+@[^@\s<>",;]+\.[a-z]{2,}$/i.test(email)) ruins.push("email");
    if (!f.aceite.checked) ruins.push("aceite");
    Object.keys(ERROS).forEach(function (c) { marcarErro(c, ruins.indexOf(c) > -1 ? ERROS[c] : ""); });
    $("[data-falha]").hidden = true;
    if (ruins.length) { f[ruins[0]].focus(); return; }

    var lista = agendaveis(), corpo = { p_servicos: ids(), p_inicio: inicio, p_nome: f.nome.value.trim(), p_telefone: fone(), p_email: email || null, p_aceite: true };
    // A mesma tentativa leva sempre a mesma chave: repetir nunca marca duas vezes
    var assinatura = JSON.stringify(corpo);
    if (!tentativa || tentativa.assinatura !== assinatura) tentativa = { assinatura: assinatura, chave: crypto.randomUUID() };
    corpo.p_chave = tentativa.chave;
    enviando = true; rodape();
    rpc("agendar", corpo).then(function (r) {
      enviando = false;
      if (r.ok) return concluir(r, lista, email);
      rodape();
      if (ERROS[r.erro]) { marcarErro(r.erro, ERROS[r.erro]); f[r.erro].focus(); return; }
      if (r.erro === "horario_ocupado") {
        inicio = ""; mostrar("horario"); $("#t-pedido").focus({ preventScroll: true });
        return buscarHorarios("Esse horário acabou de ser preenchido. Escolha outro, por favor.");
      }
      falhou({
        limite_telefone: "Este telefone já tem horários marcados. Para marcar mais um, fale com a Michelli.",
        muitos_pedidos: "Há muitos agendamentos neste momento. Tente de novo daqui a pouco.",
        agenda_fechada: "O agendamento pelo site está fechado no momento."
      }[r.erro] || "Não foi possível agendar. Volte, escolha o horário de novo e tente mais uma vez.");
    }).catch(function () {
      enviando = false; rodape();
      falhou("A conexão falhou antes da resposta. Toque em Agendar de novo: o horário não será marcado duas vezes.");
    });
  }
  function concluir(r, lista, email) {
    resumir($("[data-resumo-pronto]"), r.inicio, lista);
    $("[data-pronto-email]").textContent = !email ? "" : C.AMBIENTE === "staging" ? "Na demonstração, o e-mail de confirmação só chega a endereços de teste." : "A confirmação vai para " + email + ".";
    pedido.ids = pedido.ids.filter(function (id) { return !lista.some(function (s) { return s.id === id; }); });
    tentativa = null; inicio = dia = busca = ""; form.reset();
    ir("pronto");
    atualizar();
    aviso.textContent = "Horário agendado.";
  }
  form.addEventListener("submit", function (e) { e.preventDefault(); enviarAgendamento(); });
  form.addEventListener("input", function (e) { if (e.target.getAttribute("aria-invalid") === "true") marcarErro(e.target.name, ""); });

  $("[data-demo]").hidden = C.AMBIENTE !== "staging" || !temAgenda;
  mostrar("servicos");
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
