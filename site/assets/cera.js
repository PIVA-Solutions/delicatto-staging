/* Delicatto: o fio de cera e a escolha por grupos.
   O fio sai da linha do rosto, escorre pela página inteira e enche a poça do final.
   WebGL2 puro, sem biblioteca. Sem WebGL2, a página usa as cores do tema.css e segue inteira.
   O núcleo não muda: este arquivo roda antes do site.js e só acrescenta à página pronta. */
(function () {
  "use strict";
  var raiz = document.documentElement, caixa = document.createElement("div"), pulsar = function () {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- Serviços: um grupo por vez ---------- */
  var C = window.SITE, P = window.PIVAPagina, original = P.catalogo, lugar = $("[data-servicos]"), METODOS = "Métodos", aberta = "";
  function esc(t) { return String(t).replace(/[&<>"]/g, function (x) { return "&#" + x.charCodeAt(0) + ";"; }); }
  // As linhas continuam sendo as do núcleo; aqui elas só são repartidas em abas
  P.catalogo = function (C, servicos) {
    var molde = document.createElement("div"), grupos = [], metodos;
    molde.innerHTML = original(C, servicos);
    P.categorias(C, servicos).forEach(function (cat, i) {
      $$(".listas > div", $$(".categoria:not(.destaques)", molde)[i]).forEach(function (d) {
        var h = $("h4", d), nome = h ? h.textContent : cat.nome;
        if (nome !== "Outro método") grupos.push({ nome: nome, texto: h ? "" : cat.texto, lista: $("ul", d).outerHTML });
        else grupos.outro = $("ul", d).outerHTML;
      });
      if (cat.metodos) metodos = ({ nome: METODOS, texto: cat.texto, metodos: cat.metodos });
    });
    if (metodos) grupos.push(metodos);
    if (!grupos.some(function (g) { return g.nome === aberta; })) aberta = grupos[0].nome;
    return '<div class="grupos" role="tablist" aria-label="Tipos de serviço">' + grupos.map(function (g, i) {
      var sim = g.nome === aberta; return '<button type="button" role="tab" id="aba-' + i + '" aria-controls="grupo-' + i + '" aria-selected="' + sim + '" tabindex="' + (sim ? 0 : -1) + '">' + esc(g.nome) + "</button>";
    }).join("") + "</div>" + grupos.map(function (g, i) {
      return '<div class="painel-grupo" role="tabpanel" id="grupo-' + i + '" aria-labelledby="aba-' + i + '"' + (g.nome === aberta ? "" : " hidden") + ">" + (g.texto ? "<p>" + esc(g.texto) + "</p>" : "") + (g.lista || "") +
        (g.metodos ? '<dl class="metodos">' + g.metodos.map(function (m) { return "<div><dt>" + esc(m.nome) + "</dt><dd>" + esc(m.texto) + "</dd></div>"; }).join("") + "</dl>" + (grupos.outro || '<a class="botao botao-leve" target="_blank" rel="noopener" href="' + esc(P.whats(C, C.mensagens.duvida + "\n#SITE")) + '">Perguntar no WhatsApp</a>') : "") + "</div>";
    }).join("");
  };
  function abrir(aba) {
    aberta = aba.textContent; var abas = aba.parentNode;
    $$("button", abas).forEach(function (a) { var sim = a === aba; a.setAttribute("aria-selected", sim); a.tabIndex = sim ? 0 : -1; $("#" + a.getAttribute("aria-controls")).hidden = !sim; });
    // No celular, a aba tocada fica inteira na tela
    abas.scrollTo({ left: aba.offsetLeft - (abas.clientWidth - aba.offsetWidth) / 2, behavior: "smooth" });
  }
  lugar.innerHTML = P.catalogo(C, P.locais(C)); $("#servicos").classList.add("com-abas");
  lugar.addEventListener("keydown", function (e) {
    var l = $$("[role=tab]", lugar), i = l.indexOf(e.target), t = l.length;
    var j = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: t - 1 }[e.key];
    if (i < 0 || j == null) return;
    e.preventDefault(); j = (j + t) % t; abrir(l[j]); l[j].focus();
  });
  // Roda antes do site.js: aria-pressed ainda é o estado anterior ao toque
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.getAttribute("role") === "tab" && lugar.contains(b)) abrir(b);
    if (!b.dataset.codigo) return;
    var tinha = b.getAttribute("aria-pressed") === "true"; b.parentNode.classList.toggle("puxou", tinha); if (!tinha) pulsar();
  });

  /* ---------- O total acompanha a escolha (o núcleo já calcula na gaveta) ---------- */
  var somas = [".topo-pedir", ".barra .botao"].map(function (s) { var p = document.createElement("p"); p.className = "soma"; p.hidden = true; $(s).before(p); return p; });
  function somar() {
    var sub = $("[data-subtotal]"), tem = $$("[data-itens] li, [data-itens-consulta] li").length;
    somas.forEach(function (p) {
      var forte = document.createElement("strong"); forte.textContent = sub.hidden ? "Sob consulta" : $("strong", sub).textContent;
      p.hidden = !tem; p.replaceChildren(forte, sub.hidden ? "valor a confirmar" : $("[data-tempo]").textContent);
    });
  }
  new MutationObserver(somar).observe($(".gaveta-corpo"), { subtree: true, childList: true, attributes: true, attributeFilter: ["hidden"] });

  /* ---------- Caminho do fio: "x,y,raio" em cada seção. y em % da altura, em px, ou em px a partir do fim (-) ---------- */
  var CAMINHO = {
    ".abertura-arte": ["61.8,97.2,1.6 57.6,104,2.6 50,113,9", "61.8,97.2,1 58,104,1.8 63,116,5"],
    ".abertura": ["60,-370px,28 49,-305px,36 36,-225px,38 18,-140px,36 4,-75px,34",
      "98,45,12 101,56,14 99,78,16 80,93,18 45,97,18"],
    ".servicos": ["1,2,33 7,10,32 24,9.5,32 38,15,30 41.5,34,27 40,60,27 41,84,32",
      "8,2,16 -5,10,13 -6,50,12 -6,88,14 6,97,17"],
    ".como": ["50,-8,34 66,-7,36 73,3,36 67,14,36 52,20,34 43,34,34 45,56,34 60,68,34 76,78,36",
      "45,0,17 85,5,17 99,18,16 88,32,16 50,36,16 12,40,16 2,50,15 10,62,15 50,65,15 88,68,16 99,80,15"],
    ".profissionais": ["90,4,36 92,26,34 82,46,30 72,34,30 80,20,32 92,36,36 94,64,38 78,88,38",
      "96,2,16 103,24,13 103,70,13 85,94,16"],
    ".faq": ["48,0,38 14,5,36 3,20,32 2,50,30 6,78,34 26,91,38 50,96,38",
      "40,0,16 4,5,16 -5,20,13 -5,82,13 10,94,16"],
    ".local": ["65,60px,40 71,170px,40 72,330px,40", "50,20px,17 72,80px,18 75,230px,18"]
  };
  Object.keys(CAMINHO).forEach(function (s) {
    var alvo = $("main " + s); if (!alvo) return;
    CAMINHO[s].forEach(function (lista, k) {
      lista.split(" ").forEach(function (x) {
        var v = x.split(","), i = document.createElement("i"), y = v[1]; i.className = k ? "estreito" : "largo"; i.dataset.p = v[2];
        i.style.setProperty("--x", v[0] + "%"); i.style.setProperty("--y", !/px/.test(y) ? y + "%" : y[0] === "-" ? "calc(100% - " + y.slice(1) + ")" : y); alvo.append(i);
      });
    });
  });
  caixa.className = "cera"; caixa.setAttribute("aria-hidden", "true"); document.body.prepend(caixa);

  /* ---------- Cera ---------- */
  // Só começa depois que a página carregou: o texto e os botões vêm primeiro
  function cera() {
    var tela = document.createElement("canvas"), gl = tela.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "low-power" });
    if (!gl) { raiz.classList.add("sem-cera"); return; }
    caixa.append(tela);

    var COMUM = `#version 300 es
    precision highp float;
    uniform float uTempo; uniform vec2 uLuz;
    float acaso(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    float ruido(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(acaso(i),acaso(i+vec2(1,0)),f.x),mix(acaso(i+vec2(0,1)),acaso(i+vec2(1,1)),f.x),f.y); }
    // N: normal da superfície. g: espessura, 0 na borda e 1 no meio
    vec3 mel(vec3 N, float g){
      vec3 L=normalize(vec3(uLuz,.62)), H=normalize(L+vec3(0,0,1));
      vec3 c=mix(vec3(.99,.80,.62),vec3(.94,.65,.42),smoothstep(0.,.75,g));
      c=mix(c,vec3(.88,.52,.33),smoothstep(.6,1.,g)*.4);
      c*=.84+.22*max(dot(N,L),0.);
      // A luz atravessa a cera e acende o lado oposto
      c+=vec3(.20,.19,.12)*pow(max(dot(normalize(-L.xy),N.xy),0.),1.7);
      c+=vec3(.16,.07,.08)*pow(1.-max(N.z,0.),3.);
      float b=dot(N,H);
      return mix(c,vec3(1.,.975,.95),smoothstep(.970,.994,b)*.82+pow(max(b,0.),22.)*.12);
    }`;

    var FIO_V = `#version 300 es
    precision highp float;
    in vec2 aP; in vec2 aN; in vec3 aD; // aD: lado, distância no fio, raio
    uniform vec2 uTela; uniform float uTopo,uPonta,uPulso,uSombra,uTempo,uFim;
    out float vT,vW,vS,vR,vD; out vec2 vN;
    void main(){
      float s=aD.y, r=aD.z, d=uPonta-s, R=max(r*1.3,1.);
      float w=1.;
      float grosso=smoothstep(4.,13.,r), solta=1.-smoothstep(uFim-260.,uFim,uPonta);
      w*=1.+.26*solta*grosso*exp(-pow((d-R*1.2)/(R*1.7),2.));
      w*=1.+grosso*(.15*sin(s*.0083-uTempo*.6)+.07*sin(s*.021-uTempo*.95));
      w*=1.+.42*grosso*exp(-pow((s-uPulso)/75.,2.));
      w*=r;
      float m=uSombra>.5?w*1.25+w*.5*grosso:w+1.;
      vT=aD.x*m/max(w,.01); vW=w; vD=d/R; vS=s; vR=r; vN=aN;
      vec2 p=aP+aN*aD.x*(w<.02?0.:m)+uSombra*vec2(.28,.62)*w*grosso;
      p.y-=uTopo;
      gl_Position=vec4(p.x/uTela.x*2.-1.,1.-p.y/uTela.y*2.,0,1);
    }`;
    var FIO_F = COMUM + `
    in float vT,vW,vS,vR,vD; in vec2 vN; uniform float uSombra; out vec4 cor;
    void main(){
      float k=max(1.-vD,0.), t=length(vec2(vT,k)), grosso=smoothstep(4.,13.,vR);
      if(vD<(uSombra>.5?-.7:-.1)) discard;
      if(uSombra>.5){ float a=(1.-smoothstep(.45,1.7,t))*.24*grosso; cor=vec4(vec3(.62,.27,.22)*a,a); return; }
      float a=clamp((1.-t)*vW+.5,0.,1.); if(a<=0.) discard;
      t=min(t,1.); float e1=pow(t,2.1), z=sqrt(1.-e1*e1); // achatada no meio, redonda na borda
      vec2 q=vec2(vS*.012-uTempo*.16,vT*1.1);
      float e=.35; vec2 o=vec2(ruido(q+vec2(e,0))-ruido(q-vec2(e,0)),ruido(q+vec2(0,e))-ruido(q-vec2(0,e)));
      vec2 tg=vec2(vN.y,-vN.x);
      vec2 lado=(vN*vT+tg*k)/max(t,.001)*e1;
      vec3 N=normalize(vec3(lado+(tg*o.x+vN*o.y)*.34*z,z+.02));
      vec3 c=mel(N,z);
      // Bolhinhas presas na cera
      vec2 b=vec2(vS/30.-uTempo*.22,vT*1.6), cel=floor(b); float h=acaso(cel+7.);
      vec2 f=fract(b)-.5-(vec2(acaso(cel+1.),acaso(cel+3.))-.5)*.5; float rb=.05+.09*fract(h*17.);
      float bo=step(.80,h)*smoothstep(rb,rb*.45,length(f*vec2(1.,vW/48.)))*z;
      c+=vec3(.20,.17,.12)*bo;
      c=mix(vec3(.29,.25,.275),c,grosso);
      cor=vec4(min(c,1.)*a,a);
    }`;

    var POCA_V = `#version 300 es
    precision highp float;
    in vec2 aP; uniform vec2 uTela; uniform float uTopo,uY0,uY1; out vec2 vP;
    void main(){ vP=vec2(aP.x*uTela.x,mix(uY0,uY1,aP.y)); gl_Position=vec4(aP.x*2.-1.,1.-(vP.y-uTopo)/uTela.y*2.,0,1); }`;
    var POCA_F = COMUM + `
    in vec2 vP; uniform float uNivel,uX; uniform vec2 uTela; out vec4 cor;
    float borda(float x){
      float k=min(uTela.x/1440.,1.)*.6+.4;
      return uNivel+k*(26.*sin(x*.0042/k+uTempo*.22)+12.*sin(x*.0097/k-uTempo*.31))-k*46.*exp(-pow((x-uX)/(k*105.),2.));
    }
    void main(){
      float b=borda(vP.x), inc=(borda(vP.x+2.)-borda(vP.x-2.))/4., d=(vP.y-b)/sqrt(1.+inc*inc);
      if(d<-40.) discard;
      float a=clamp(d+.5,0.,1.), g=clamp(d/52.,0.,1.), z=sqrt(1.-(1.-g)*(1.-g));
      vec2 q=vP*vec2(.0032,.0062)+vec2(uTempo*.03,-uTempo*.02); float e=.3;
      vec2 o=vec2(ruido(q+vec2(e,0))-ruido(q-vec2(e,0)),ruido(q+vec2(0,e))-ruido(q-vec2(0,e)));
      vec3 N=normalize(vec3(normalize(vec2(inc,-1.))*(1.-g)+o*(.12*g+.5*(1.-g)),z+.02));
      // Na borda, cera com volume; no meio, um tom claro e calmo para o texto
      vec3 raso=vec3(.945,.725,.505)+(o.x+o.y)*vec3(.035,.045,.05);
      vec3 c=mix(mel(N,z*.55),raso,smoothstep(.2,1.1,d/70.));
      c=mix(c,vec3(.97,.75,.54),.75*exp(-pow((vP.x-uX)/120.,2.))*(1.-smoothstep(20.,90.,d)));
      float s=(1.-a)*exp(d/13.)*.22;
      cor=vec4(min(c,1.)*a+vec3(.62,.27,.22)*s,a+s);
    }`;

    // Nada aqui pergunta o resultado na hora: a placa compila em paralelo e a página segue livre
    function programa(v, f) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1].trim()); gl.compileShader(s); gl.attachShader(p, s); });
      gl.linkProgram(p); return { p: p, u: {} };
    }
    function ligar(x) {
      if (!gl.getProgramParameter(x.p, gl.LINK_STATUS)) return false;
      for (var i = 0, n = gl.getProgramParameter(x.p, gl.ACTIVE_UNIFORMS); i < n; i++) { var nome = gl.getActiveUniform(x.p, i).name; x.u[nome] = gl.getUniformLocation(x.p, nome); }
      return true;
    }
    function preparar() {
      var par = gl.getExtension("KHR_parallel_shader_compile"); pronto = false;
      fio = programa(FIO_V, FIO_F); poca = programa(POCA_V, POCA_F);
      (function esperar() {
        if (gl.isContextLost()) return;
        if (par && ![fio, poca].every(function (x) { return gl.getProgramParameter(x.p, par.COMPLETION_STATUS_KHR); })) return setTimeout(esperar, 40);
        if (!ligar(fio) || !ligar(poca)) return raiz.classList.add("sem-cera");
        montar(); pronto = true; refazer();
      })();
    }

    var pronto = false, fio, poca, vaoFio, vaoPoca, dadosFio;
    function montar() {
      dadosFio = gl.createBuffer(); vaoFio = gl.createVertexArray(); gl.bindVertexArray(vaoFio); gl.bindBuffer(gl.ARRAY_BUFFER, dadosFio);
      [["aP", 2, 0], ["aN", 2, 8], ["aD", 3, 16]].forEach(function (a) { var l = gl.getAttribLocation(fio.p, a[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, a[1], gl.FLOAT, false, 28, a[2]); });
      vaoPoca = gl.createVertexArray(); gl.bindVertexArray(vaoPoca); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
      var l = gl.getAttribLocation(poca.p, "aP"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      gl.enable(gl.BLEND);
    }

    /* ---------- Caminho ---------- */
    var PASSO = 5, n = 0, total = 0, fundoY = [], fimX = 0, nivel = 0, larg = 0, alt = 0, altPagina = 0, topo = 0;
    function curva(a, b, c, d, t) { // Catmull-Rom centrípeta: passa por todos os pontos, sem bicos
      function k(p, q, s) { return s + Math.max(Math.pow(Math.hypot(q[0] - p[0], q[1] - p[1]), .5), .01); }
      var t0 = 0, t1 = k(a, b, t0), t2 = k(b, c, t1), t3 = k(c, d, t2), x = t1 + (t2 - t1) * t;
      function m(p, q, u, v) { return [0, 1].map(function (i) { return (p[i] * (v - x) + q[i] * (x - u)) / (v - u); }); }
      var A = m(a, b, t0, t1), B = m(b, c, t1, t2), D = m(c, d, t2, t3);
      return m(m(A, B, t0, t2), m(B, D, t1, t3), t1, t2);
    }
    function suavizar(l, raio) {
      var sx = [0], sy = [0];
      l.forEach(function (p, i) { sx.push(sx[i] + p[0]); sy.push(sy[i] + p[1]); });
      return l.map(function (p, i) { var k = Math.min(raio, i, l.length - 1 - i), a = i - k, b = i + k + 1; return [(sx[b] - sx[a]) / (b - a), (sy[b] - sy[a]) / (b - a), p[2]]; });
    }
    // Em curva fechada o fio afina: a borda de dentro nunca dobra sobre si mesma
    function afinar(l) {
      var J = 10, lim = l.map(function (p, i) {
        var a = l[Math.max(0, i - J)], b = l[Math.min(l.length - 1, i + J)];
        var g = Math.abs(Math.atan2((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]), (p[0] - a[0]) * (b[0] - p[0]) + (p[1] - a[1]) * (b[1] - p[1])));
        return Math.min(1, J * PASSO / Math.max(g, .001) / 1.5 / p[2]);
      });
      var K = 24, menor = lim.map(function (_, i) { return Math.min.apply(null, lim.slice(Math.max(0, i - K), i + K + 1)); });
      l.forEach(function (p, i) { var t = menor.slice(Math.max(0, i - K), i + K + 1); p[2] *= t.reduce(function (x, y) { return x + y; }, 0) / t.length; });
    }
    function medir() {
      var base = caixa.getBoundingClientRect(), yPonta = n ? fundoY[Math.min(n - 1, Math.floor(ponta / PASSO))] : 0, antes = total;
      larg = base.width; altPagina = base.height;
      var pts = Array.prototype.filter.call(document.querySelectorAll("i[data-p]"), function (i) { return i.getClientRects().length; }).map(function (i) {
        var r = i.getBoundingClientRect(), raios = i.dataset.p.split(" ");
        return [r.left - base.left, r.top - base.top, larg <= 760 ? +(raios[1] || raios[0]) : raios[0] * Math.min(1, Math.max(.6, larg / 1280))];
      });
      var fim = pts[pts.length - 1], bruto = [], i, j;
      nivel = $(".local").getBoundingClientRect().top - base.top + (larg <= 760 ? 130 : 210); fimX = fim[0];
      pts.unshift([2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1], pts[0][2]]);
      pts.push([fim[0], fim[1] + 200, fim[2]]);
      for (i = 1; i < pts.length - 2; i++) for (j = 0; j < 48; j++) {
        var t = j / 48, p = curva(pts[i - 1], pts[i], pts[i + 1], pts[i + 2], t), h = t * t * (3 - 2 * t);
        bruto.push([p[0], p[1], pts[i][2] + (pts[i + 1][2] - pts[i][2]) * h]);
      }
      bruto.push(fim);
      var lista = [bruto[0]], resto = PASSO;
      for (i = 1; i < bruto.length; i++) {
        var a = bruto[i - 1], b = bruto[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), x = resto;
        while (x <= d) { var f = x / d; lista.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]); x += PASSO; }
        resto = x - d;
      }
      // Três passadas de média abrem as curvas: cera não faz quina
      for (var v3 = 0; v3 < 3; v3++) lista = suavizar(lista, larg <= 760 ? 11 : 20);
      afinar(lista);
      n = lista.length; total = (n - 1) * PASSO; fundoY = new Float32Array(n);
      var v = new Float32Array(n * 14), maior = -1e9;
      for (i = 0; i < n; i++) {
        var q = lista[i], o = lista[Math.max(0, i - 1)], s = lista[Math.min(n - 1, i + 1)], dx = s[0] - o[0], dy = s[1] - o[1], c = Math.hypot(dx, dy) || 1;
        fundoY[i] = maior = Math.max(maior, q[1]);
        [-1, 1].forEach(function (lado, z) { v.set([q[0], q[1], -dy / c, dx / c, lado, i * PASSO, q[2]], i * 14 + z * 7); });
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, dadosFio); gl.bufferData(gl.ARRAY_BUFFER, v, gl.DYNAMIC_DRAW);
      // A página mudou de tamanho: a ponta continua na mesma altura da tela
      if (antes) ponta = antes - ponta < 1 ? total : ateY(yPonta);
      var dens = Math.min(window.devicePixelRatio || 1, larg <= 760 ? 2 : 1.5), A = Math.min(Math.round(window.innerHeight * 1.6), altPagina);
      if (tela.width !== Math.round(larg * dens) || Math.abs(A - alt) > 1) {
        alt = A; tela.width = Math.round(larg * dens); tela.height = Math.round(alt * dens);
        tela.style.width = larg + "px"; tela.style.height = alt + "px";
      }
      topo = -1e9;
    }
    function ateY(y) { var a = 0, b = n - 1; while (a < b) { var m = (a + b + 1) >> 1; if (fundoY[m] <= y) a = m; else b = m - 1; } return a * PASSO; }

    /* ---------- Quadro ---------- */
    var parado = window.matchMedia("(prefers-reduced-motion: reduce)");
    var ponta = 0, cheia = 0, pulso = -1e4, luz = [-.45, -.62], alvoLuz = [-.45, -.62], antes = 0, ultimo = 0, nasceu = 0, tempo = 3, pedido = 0, medirJa = true;

    function desenhar(agora) {
      pedido = 0;
      if (!pronto || document.hidden || gl.isContextLost()) return;
      if (medirJa) { medirJa = false; medir(); }
      var rolagem = window.scrollY, vh = window.innerHeight, quieto = parado.matches;
      // Escorrendo sozinha, 30 quadros por segundo bastam; com rolagem, todos
      var mexendo = Math.abs(rolagem - antes) > .5;
      if (!quieto && !mexendo && agora - ultimo < 30 && topo > -1e8) return pedir();
      var dt = Math.min((agora - (ultimo || agora)) / 1000, .05); ultimo = agora; antes = rolagem;
      if (document.querySelector("dialog[open]") && topo > -1e8 && !mexendo) return pedir();

      if (quieto) { ponta = total; cheia = 1; }
      else {
        tempo += dt; if (!nasceu) nasceu = agora;
        var noFim = rolagem + vh > altPagina - vh * .55, alvo = noFim ? total : ateY(rolagem + vh * (.8 + .18 * Math.max(0, 1 - rolagem / vh)));
        if (agora - nasceu > 600 && alvo > ponta) ponta = Math.min(alvo, ponta + Math.max((alvo - ponta) * (1 - Math.exp(-dt * 2.1)), dt * 60));
        cheia += ((ponta > total - 40 ? 1 : 0) - cheia) * (1 - Math.exp(-dt * 1.6));
        pulso += dt * 1500;
        luz[0] += (alvoLuz[0] - luz[0]) * .06; luz[1] += (alvoLuz[1] - luz[1]) * .06;
      }
      // A tela é maior que a janela e rola junto com a página: o fio nunca treme em relação ao texto
      if (rolagem < topo + vh * .05 || rolagem + vh > topo + alt - vh * .05) {
        var novo = Math.round(Math.max(0, Math.min(rolagem - (alt - vh) / 2, altPagina - alt)));
        if (novo !== topo) { topo = novo; tela.style.transform = "translateY(" + topo + "px)"; }
      }

      gl.viewport(0, 0, tela.width, tela.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      var y = nivel + (1 - cheia) * 190, i1 = n;
      function comuns(x) { gl.useProgram(x.p); gl.uniform2f(x.u.uTela, larg, alt); gl.uniform1f(x.u.uTopo, topo); gl.uniform1f(x.u.uTempo, tempo); gl.uniform2f(x.u.uLuz, luz[0], luz[1]); }
      comuns(fio); gl.bindVertexArray(vaoFio);
      gl.uniform1f(fio.u.uPonta, ponta); gl.uniform1f(fio.u.uPulso, pulso); gl.uniform1f(fio.u.uFim, total);
      i1 = Math.min(n, Math.ceil(ponta / PASSO) + 12);
      gl.uniform1f(fio.u.uSombra, 1); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.TRIANGLE_STRIP, 0, i1 * 2);
      gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1f(fio.u.uSombra, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, i1 * 2);
      if (cheia > .002 && y - 120 < topo + alt) {
        comuns(poca); gl.bindVertexArray(vaoPoca);
        gl.uniform1f(poca.u.uY0, y - 130); gl.uniform1f(poca.u.uY1, altPagina); gl.uniform1f(poca.u.uNivel, y); gl.uniform1f(poca.u.uX, fimX);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      if (!quieto) pedir();
    }
    function pedir() { if (!pedido) pedido = requestAnimationFrame(desenhar); }

    pulsar = function () { if (n) pulso = ateY(window.scrollY) - 100; };
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType === "mouse") alvoLuz = [(e.clientX / window.innerWidth - .5) * 1.1 - .12, (e.clientY / window.innerHeight - .5) * .7 - .5];
    }, { passive: true });
    function refazer() { medirJa = true; pedir(); }
    window.addEventListener("scroll", pedir, { passive: true });
    document.addEventListener("visibilitychange", pedir);
    parado.addEventListener("change", pedir);
    tela.addEventListener("webglcontextlost", function (e) { e.preventDefault(); raiz.classList.add("sem-cera"); });
    tela.addEventListener("webglcontextrestored", function () { raiz.classList.remove("sem-cera"); preparar(); });

    preparar();
    new ResizeObserver(refazer).observe(caixa);
    window.addEventListener("resize", refazer);
    if (document.fonts) document.fonts.ready.then(refazer);
    pedir();
  }
  function depois() { if (window.requestIdleCallback) requestIdleCallback(cera, { timeout: 1200 }); else setTimeout(cera, 60); }
  if (document.readyState === "complete") depois(); else window.addEventListener("load", depois);
})();
