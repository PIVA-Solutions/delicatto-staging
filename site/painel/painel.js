/* Painel da agenda. O acesso é conferido no banco a cada chamada; esta tela não guarda dados de clientes. */
(function () {
  "use strict";
  var A = window.DELICATTO.AGENDA, FUSO = "America/Sao_Paulo", CHAVE = "delicatto-painel";
  var DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var sessao = null, renovando = null, dia = hoje(), mes = dia.slice(0, 7), dados = null, vez = 0;
  try { sessao = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) { /* sem armazenamento: pede a senha a cada visita */ }

  function el(tag, classe, conteudo) {
    var n = document.createElement(tag);
    if (classe) n.className = classe;
    [].concat(conteudo == null ? [] : conteudo).forEach(function (c) { n.append(c); });
    return n;
  }
  function formato(o, q) { o.timeZone = FUSO; return new Intl.DateTimeFormat("pt-BR", o).format(new Date(q)); }
  function hora(q) { return formato({ hour: "2-digit", minute: "2-digit" }, q); }
  function diaDe(q) { return new Intl.DateTimeFormat("en-CA", { timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(q)); }
  function hoje() { return diaDe(Date.now()); }
  function somarMes(m, n) { return new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1)).toISOString().slice(0, 7); }
  function diasDoMes(m) { return new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).getUTCDate(); }
  function maiuscula(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function nomeDia(d) { var t = formato({ weekday: "long", day: "numeric", month: "long" }, d + "T15:00:00Z"); return (d === hoje() ? "Hoje, " + t : maiuscula(t)); }
  function reais(v) { return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v); }
  function recado(t) { $("[data-recado]").textContent = t; }

  /* ---------- Acesso ---------- */
  function guardar(s) {
    sessao = s && { acesso: s.access_token, renovar: s.refresh_token, ate: Date.now() + (s.expires_in - 60) * 1000 };
    try { if (sessao) localStorage.setItem(CHAVE, JSON.stringify(sessao)); else localStorage.removeItem(CHAVE); } catch (e) { /* idem */ }
  }
  function token(tipo, corpo) {
    return fetch(A.url + "/auth/v1/token?grant_type=" + tipo, { method: "POST", headers: { apikey: A.chave, "Content-Type": "application/json" }, body: JSON.stringify(corpo) })
      .then(function (r) { if (!r.ok) { var e = new Error("acesso"); e.status = r.status; throw e; } return r.json(); }).then(guardar);
  }
  function emDia() {
    if (!sessao) return Promise.reject(Object.assign(new Error("acesso"), { status: 401 }));
    if (Date.now() < sessao.ate) return Promise.resolve();
    renovando = renovando || token("refresh_token", { refresh_token: sessao.renovar }).finally(function () { renovando = null; });
    return renovando;
  }
  function rpc(nome, corpo) {
    return emDia().then(function () {
      return fetch(A.url + "/rest/v1/rpc/" + nome, { method: "POST", headers: { apikey: A.chave, Authorization: "Bearer " + sessao.acesso, "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
    }).then(function (r) { if (!r.ok) { var e = new Error("rpc"); e.status = r.status; throw e; } return r.json(); });
  }
  function tela(dentro) {
    $("#entrar").hidden = dentro; $("[data-agenda]").hidden = !dentro; $("[data-sair]").hidden = !dentro;
    if (!dentro) { dados = null; $("[data-cal]").replaceChildren(); $("[data-do-dia]").replaceChildren(); }
  }
  function sair(texto) { guardar(null); tela(false); $("[data-erro-entrar]").textContent = texto || ""; }
  function problema(e) {
    if (e.status === 400 && e.message === "acesso" || e.status === 401) return sair("Entre de novo para continuar.");
    if (e.status === 403) return sair("Este usuário não tem acesso à agenda.");
    recado("Não foi possível falar com a agenda. Verifique a internet e tente de novo.");
  }

  $("#entrar").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var f = ev.target, b = $("button", f), erro = $("[data-erro-entrar]");
    erro.textContent = "";
    if (!f.elements.email.value || !f.elements.senha.value) { erro.textContent = "Preencha o e-mail e a senha."; return; }
    b.disabled = true;
    token("password", { email: f.elements.email.value.trim(), password: f.elements.senha.value }).then(function () {
      f.reset(); tela(true); $("[data-agenda] h1").focus(); return carregar();
    }).catch(function (e) { erro.textContent = e.status === 400 ? "E-mail ou senha não conferem." : e.status === 429 ? "Muitas tentativas. Espere alguns minutos." : "Não foi possível entrar agora. Tente de novo."; })
      .finally(function () { b.disabled = false; });
  });
  $("[data-sair]").addEventListener("click", function () {
    if (sessao) fetch(A.url + "/auth/v1/logout?scope=local", { method: "POST", headers: { apikey: A.chave, Authorization: "Bearer " + sessao.acesso } }).catch(function () { /* a sessão local já foi apagada */ });
    sair();
  });

  /* ---------- Agenda ---------- */
  function carregar(texto) {
    var n = ++vez;
    recado("Carregando…");
    return rpc("painel_agenda", { p_de: mes + "-01", p_dias: diasDoMes(mes) }).then(function (r) {
      if (n !== vez) return;
      $("[data-demo]").hidden = r.ambiente === "producao";
      dados = r; desenhar(); desenharTurnos(r.expediente);
      recado(texto || "");
    }).catch(problema);
  }
  function botao(texto, rotulo, acao) {
    var b = el("button", "remover", texto); b.type = "button"; b.setAttribute("aria-label", rotulo);
    b.addEventListener("click", function () { acao(b); });
    return b;
  }
  function cartaoAgendamento(g) {
    var quando = el("p", "horario", [hora(g.inicio), el("small", "", "até " + hora(g.fim))]), fora = g.status === "cancelado";
    var corpo = el("div", "", [el("strong", "", g.nome), el("p", "", g.itens.map(function (i) { return i.nome; }).join(", ")), el("p", "", reais(g.valor) + (g.email ? " · " + g.email : ""))]);
    if (fora) corpo.append(el("p", "", "Cancelado"));
    else {
      var w = el("a", "ligacao", "WhatsApp"); w.href = "https://wa.me/55" + g.telefone; w.target = "_blank"; w.rel = "noopener noreferrer";
      w.setAttribute("aria-label", "Abrir conversa com " + g.nome + " no WhatsApp");
      corpo.append(el("div", "opcoes-cartao", [w, botao("Cancelar horário", "Cancelar horário de " + g.nome, function (b) {
        if (!window.confirm("Cancelar o horário de " + g.nome + ", " + nomeDia(diaDe(g.inicio)) + ", às " + hora(g.inicio) + "?" + (g.email ? " O aviso vai para o e-mail informado." : " Não há e-mail: avise pelo WhatsApp."))) return;
        b.disabled = true;
        rpc("painel_cancelar", { p_id: g.id }).then(function () { return carregar("Horário de " + g.nome + " cancelado."); }).catch(function (e) { b.disabled = false; problema(e); });
      })]));
    }
    return el("article", "cartao" + (fora ? " cancelado" : ""), [quando, corpo]);
  }
  function cartaoBloqueio(b) {
    return el("article", "cartao bloqueio", [el("p", "horario", [hora(b.inicio), el("small", "", "até " + hora(b.fim))]),
      el("div", "", [el("strong", "", "Bloqueado"), b.motivo ? el("p", "", b.motivo) : "", el("div", "opcoes-cartao", botao("Liberar", "Liberar o horário das " + hora(b.inicio), function (x) {
        x.disabled = true;
        rpc("painel_desbloquear", { p_id: b.id }).then(function () { return carregar("Horário liberado."); }).catch(function (e) { x.disabled = false; problema(e); });
      }))])]);
  }
  function marcadas(d) { return dados ? dados.agendamentos.filter(function (g) { return g.status === "agendado" && diaDe(g.inicio) === d; }).length : 0; }
  function clientes(n) { return n === 1 ? "1 cliente marcada" : n + " clientes marcadas"; }
  function desenhar() {
    var caixas = [], vazios = new Date(mes + "-01T12:00:00Z").getUTCDay(), agora = hoje();
    for (var i = 0; i < vazios; i++) caixas.push(el("span"));
    for (var n = 1; n <= diasDoMes(mes); n++) {
      var d = mes + "-" + String(n).padStart(2, "0"), q = marcadas(d);
      var b = el("button", (q ? "tem" : "") + (d === agora ? " hoje" : "") + (d < agora ? " passou" : ""), el("span", "", String(n)));
      b.type = "button"; b.dataset.dia = d; b.setAttribute("aria-pressed", d === dia);
      b.setAttribute("aria-label", nomeDia(d) + (q ? ", " + clientes(q) : ""));
      caixas.push(b);
    }
    $("[data-mes-nome]").textContent = maiuscula(formato({ month: "long", year: "numeric" }, mes + "-01T15:00:00Z"));
    $("[data-cal]").replaceChildren.apply($("[data-cal]"), caixas);
    desenharDia();
  }
  function desenharDia() {
    var total = marcadas(dia), partes = [el("h2", "", nomeDia(dia))];
    if (dados) {
      var itens = dados.agendamentos.filter(function (g) { return diaDe(g.inicio) === dia; }).map(function (g) { return { q: g.inicio, n: cartaoAgendamento(g) }; })
        .concat(dados.bloqueios.filter(function (b) { return diaDe(b.inicio) === dia; }).map(function (b) { return { q: b.inicio, n: cartaoBloqueio(b) }; }))
        .sort(function (a, b) { return new Date(a.q) - new Date(b.q); });
      partes.push(el("p", "", total ? clientes(total) : "Nenhuma cliente marcada."));
      itens.forEach(function (x) { partes.push(x.n); });
    }
    $("[data-do-dia]").replaceChildren.apply($("[data-do-dia]"), partes);
    // Só acompanha o dia tocado: não apaga uma data que ela já digitou
    var campo = $("#b-dia");
    if (campo.dataset.de !== dia || !campo.value) { campo.value = dia; campo.dataset.de = dia; }
  }
  function verMes(m) {
    mes = m; dados = null;
    dia = m === hoje().slice(0, 7) ? hoje() : m + "-01";
    desenhar(); carregar();
  }
  document.querySelectorAll("[data-mes]").forEach(function (b) { b.addEventListener("click", function () { verMes(somarMes(mes, +b.dataset.mes)); }); });
  $("[data-hoje]").addEventListener("click", function () { verMes(hoje().slice(0, 7)); });
  $("[data-cal]").addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-dia]");
    if (!b) return;
    dia = b.dataset.dia;
    this.querySelectorAll("[data-dia]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
    desenharDia();
    $("[data-do-dia]").scrollIntoView({ block: "nearest" });
  });

  $("#bloquear").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var f = ev.target, c = f.elements, erro = $("[data-erro-bloquear]"), b = $("button", f);
    erro.textContent = "";
    if (!c.dia.value || !c.inicio.value || !c.fim.value || c.fim.value <= c.inicio.value) { erro.textContent = "Informe o dia e um horário final depois do inicial."; return; }
    b.disabled = true;
    rpc("painel_bloquear", { p_dia: c.dia.value, p_inicio: c.inicio.value, p_fim: c.fim.value, p_motivo: c.motivo.value }).then(function (r) {
      if (!r.ok) { erro.textContent = r.erro === "tem_agendamento" ? "Já existe cliente marcada nesse período. Cancele ou combine outro horário antes." : "Confira o dia e os horários."; return; }
      dia = c.dia.value; mes = dia.slice(0, 7); dados = null; f.reset(); desenhar();
      return carregar("Horário bloqueado.");
    }).catch(problema).finally(function () { b.disabled = false; });
  });

  /* ---------- Horário de atendimento ---------- */
  function desenharTurnos(lista) {
    if ($("#expediente").dataset.mexido) return;
    $("[data-turnos]").replaceChildren.apply($("[data-turnos]"), [1, 2, 3, 4, 5, 6, 0].map(function (d) {
      var t = lista.filter(function (x) { return x.dia === d; }), campos = [];
      [0, 1].forEach(function (n) {
        [["inicio", "início"], ["fim", "fim"]].forEach(function (p) {
          var i = el("input"); i.type = "time"; i.name = d + "-" + n + "-" + p[0]; i.value = t[n] ? t[n][p[0]] : "";
          i.setAttribute("aria-label", DIAS[d] + ", " + (n + 1) + "º turno, " + p[1]);
          campos.push(i);
        });
      });
      return el("div", "turno", [el("b", "", DIAS[d])].concat(campos));
    }));
  }
  $("#expediente").addEventListener("input", function () { this.dataset.mexido = "1"; });
  $("#expediente").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var f = ev.target, erro = $("[data-erro-expediente]"), b = $("button", f), turnos = [], ruim = "";
    for (var d = 0; d < 7; d++) for (var n = 0; n < 2; n++) {
      var i = f.elements[d + "-" + n + "-inicio"].value, x = f.elements[d + "-" + n + "-fim"].value;
      if (!i && !x) continue;
      if (!i || !x || x <= i) ruim = ruim || DIAS[d];
      turnos.push({ dia: d, inicio: i, fim: x });
    }
    erro.textContent = ruim ? ruim + ": confira o início e o fim do turno." : "";
    if (ruim) return;
    if (!turnos.length && !window.confirm("Sem nenhum turno, ninguém consegue agendar. Salvar assim?")) return;
    b.disabled = true;
    rpc("painel_salvar_expediente", { p_turnos: turnos }).then(function (r) {
      if (!r.ok) { erro.textContent = "Dois turnos do mesmo dia se cruzam. Confira os horários."; return; }
      delete f.dataset.mexido;
      erro.textContent = "";
      return carregar("Horário de atendimento salvo.");
    }).catch(problema).finally(function () { b.disabled = false; });
  });

  if (!A.url) { tela(false); $("[data-erro-entrar]").textContent = "A agenda ainda não foi ligada."; $("#entrar button").disabled = true; return; }
  tela(!!sessao);
  if (sessao) carregar();
  // Voltou para a aba: busca o que entrou de novo
  document.addEventListener("visibilitychange", function () { if (!document.hidden && sessao && !$("[data-agenda]").hidden) carregar(); });
})();
