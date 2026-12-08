/* O Fio, ornamento da Delicatto: sai do rosto do logo e acompanha a rolagem. */
(function () {
  "use strict";
  var parado = matchMedia("(prefers-reduced-motion: reduce)"), quadro = 0, fios = [];
  function por(onde, svg, antes) {
    var alvo = document.querySelector(onde); if (!alvo) return;
    alvo.insertAdjacentHTML(antes ? "afterbegin" : "beforeend", svg);
  }
  por(".abertura .arte", `<svg class="fio fio-largo" viewBox="0 0 440 610" data-fio="abertura"><path class="cauda" d="M268.4 592.2L265.0 599.4L261.8 606.4L258.6 613.2L255.5 619.9L252.4 626.5L249.3 633.1L246.0 639.8L242.7 646.6L239.2 653.5L235.4 660.6L231.5 667.9L227.2 675.5L228.8 676.5L233.2 668.9L237.3 661.6L241.2 654.6L244.9 647.7L248.4 641.0L251.7 634.4L255.0 627.8L258.3 621.2L261.5 614.5L264.8 607.8L268.1 600.9L271.6 593.8Z"/><path class="traco" pathLength="1" d="M228 676C190 742 96 752-20 722C-150 688-236 660-330 700C-410 734-420 800-368 806C-316 812-312 744-372 722C-520 668-700 800-900 752C-1060 714-1200 700-1400 760"/></svg>
<svg class="fio fio-estreito" viewBox="0 0 440 610" data-fio="abertura"><path class="cauda" d="M268.4 592.2L265.0 599.4L261.7 606.3L258.5 613.1L255.4 619.8L252.2 626.4L249.0 633.0L245.7 639.7L242.4 646.4L238.8 653.3L235.0 660.4L231.0 667.7L226.7 675.2L229.3 676.8L233.7 669.2L237.7 661.8L241.6 654.8L245.2 647.9L248.7 641.1L252.0 634.5L255.2 627.9L258.4 621.3L261.6 614.6L264.9 607.8L268.2 600.9L271.6 593.8Z"/><path class="traco" pathLength="1" d="M228 676C204 716 130 712 60 660C-10 606-60 520-130 520C-190 520-196 596-140 600C-80 604-90 500-190 470C-300 438-420 500-620 440"/></svg>`);
  por(".passos-area", `<svg class="fio fio-largo" viewBox="0 0 1120 120" aria-hidden="true" data-fio><path class="traco" pathLength="1" d="M-400 70C-240 20-120 96 0 78C36 72 62 44 44 26C26 10 2 34 22 62C60 112 250 30 380 74C424 88 448 46 428 28C408 12 386 38 406 64C450 116 630 34 756 76C800 90 826 46 806 28C786 12 762 38 784 64C840 126 1010 20 1140 60C1280 100 1400 40 1560 66"/></svg>
<svg class="fio fio-estreito" viewBox="0 0 60 480" preserveAspectRatio="none" aria-hidden="true" data-fio><path class="traco" pathLength="1" d="M34-30C10 0 12 14 26 22C42 30 48 10 34 6C14 2 10 60 24 100C36 136 16 150 22 176C30 196 48 180 36 168C18 154 10 220 26 262C38 296 14 312 22 336C30 356 48 340 36 328C18 314 12 380 28 430C34 452 24 470 30 500"/></svg>`, true);
  por(".quem-arte[data-arte]", `<svg class="fio" viewBox="0 0 360 460" aria-hidden="true" data-fio><path class="traco" pathLength="1" d="M40 520C70 450 150 440 176 380C190 346 188 320 184 296C150 316 104 306 84 268C128 254 168 268 184 296C182 262 180 226 180 190C150 150 138 96 172 66C206 92 206 148 180 190C196 140 240 104 284 116C286 160 236 190 180 190C230 186 284 208 290 252C248 270 200 236 180 190C176 240 136 276 94 258C92 216 134 188 180 190C130 192 76 168 74 124C116 104 160 142 180 190C172 176 188 164 198 178C208 194 186 206 176 196"/></svg>`);
  fios = [].slice.call(document.querySelectorAll(".fio[data-fio]")).map(function (s) { s.setAttribute("aria-hidden", "true"); return { svg: s, traco: s.querySelector(".traco"), p: 0, abertura: s.dataset.fio === "abertura" }; });
  function alvoDo(f) {
    var alt = innerHeight, r;
    // Na abertura, parte do fio se desenha ao chegar e o resto acompanha a rolagem
    if (f.abertura) return Math.min(1, .45 + scrollY / (alt * .6));
    r = f.svg.getBoundingClientRect(); return Math.max(0, Math.min(1, (alt * .95 - r.top) / Math.max(r.height + alt * .12, alt * .4)));
  }
  function desenhar() {
    quadro = 0; if (parado.matches) return;
    var alvos = fios.map(function (f) { return f.svg.getClientRects().length ? alvoDo(f) : f.p; }), falta = false;
    fios.forEach(function (f, i) {
      var d = alvos[i] - f.p; f.p = Math.abs(d) < .001 ? alvos[i] : f.p + d * .07; if (f.p !== alvos[i]) falta = true;
      f.traco.style.strokeDashoffset = 1 - f.p; f.traco.style.opacity = f.p > .002 ? 1 : 0;
    });
    if (falta) pedir();
  }
  function pedir() { if (!quadro) quadro = requestAnimationFrame(desenhar); }
  function movimento() { if (parado.matches) fios.forEach(function (f) { f.traco.style.strokeDashoffset = 0; f.traco.style.opacity = 1; }); else pedir(); }
  addEventListener("scroll", pedir, { passive: true }); addEventListener("resize", pedir); parado.addEventListener("change", movimento); movimento();
})();
