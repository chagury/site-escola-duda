(function (root) {
  'use strict';

  // Carrossel acessível e sem dependências.
  // Uso: <div data-carrossel data-intervalo="7000"><div class="carrossel-trilho"><div class="carrossel-slide">...</div></div></div>
  // Para adicionar um banner novo, basta incluir outro .carrossel-slide no index.html.
  function montarCarrossel(el) {
    if (!el || el._dudaCarrossel) return null;
    var doc = el.ownerDocument;
    var trilho = el.querySelector('.carrossel-trilho');
    var slides = trilho ? Array.prototype.slice.call(trilho.children) : [];
    var total = slides.length;
    var atual = 0;
    var timer = null;
    var intervalo = Number(el.getAttribute('data-intervalo')) || 7000;
    var reduzMovimento = Boolean(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);

    el.setAttribute('role', 'region');
    el.setAttribute('aria-roledescription', 'carrossel');
    el.classList.toggle('carrossel--unico', total <= 1);

    slides.forEach(function (s, i) {
      s.setAttribute('role', 'group');
      s.setAttribute('aria-roledescription', 'slide');
      s.setAttribute('aria-label', (i + 1) + ' de ' + total);
    });

    var pontos = [];
    if (total > 1) {
      var controles = doc.createElement('div');
      controles.className = 'carrossel-controles';

      var anterior = criarBotao('carrossel-seta', 'Banner anterior', '‹');
      var proximo = criarBotao('carrossel-seta', 'Próximo banner', '›');
      anterior.addEventListener('click', function () { irPara(atual - 1, true); });
      proximo.addEventListener('click', function () { irPara(atual + 1, true); });

      var lista = doc.createElement('div');
      lista.className = 'carrossel-pontos';
      slides.forEach(function (_s, i) {
        var p = criarBotao('carrossel-ponto', 'Ir para o banner ' + (i + 1), '');
        p.addEventListener('click', function () { irPara(i, true); });
        pontos.push(p);
        lista.appendChild(p);
      });

      controles.appendChild(anterior);
      controles.appendChild(lista);
      controles.appendChild(proximo);
      el.appendChild(controles);

      el.addEventListener('keydown', function (evt) {
        if (evt.key === 'ArrowLeft') irPara(atual - 1, true);
        if (evt.key === 'ArrowRight') irPara(atual + 1, true);
      });
      el.addEventListener('mouseenter', parar);
      el.addEventListener('mouseleave', iniciar);
      el.addEventListener('focusin', parar);
      el.addEventListener('focusout', iniciar);
    }

    function criarBotao(classe, rotulo, texto) {
      var b = doc.createElement('button');
      b.type = 'button';
      b.className = classe;
      b.setAttribute('aria-label', rotulo);
      b.textContent = texto;
      return b;
    }

    function irPara(indice, manual) {
      if (total === 0) return;
      atual = (indice + total) % total;
      if (trilho) trilho.style.transform = 'translateX(' + (-100 * atual) + '%)';
      slides.forEach(function (s, i) {
        var ativo = i === atual;
        s.classList.toggle('ativo', ativo);
        s.setAttribute('aria-hidden', ativo ? 'false' : 'true');
        if (ativo) s.removeAttribute('inert'); else s.setAttribute('inert', '');
      });
      pontos.forEach(function (p, i) {
        p.setAttribute('aria-current', i === atual ? 'true' : 'false');
      });
      if (manual) { parar(); iniciar(); }
    }

    function iniciar() {
      if (total <= 1 || reduzMovimento || timer) return;
      timer = root.setInterval(function () { irPara(atual + 1, false); }, intervalo);
    }

    function parar() {
      if (timer) { root.clearInterval(timer); timer = null; }
    }

    irPara(0, false);
    iniciar();

    var api = { irPara: irPara, iniciar: iniciar, parar: parar, total: total };
    el._dudaCarrossel = api;
    return api;
  }

  function montarTodos(doc) {
    var d = doc || root.document;
    if (!d) return [];
    return Array.prototype.map.call(d.querySelectorAll('[data-carrossel]'), montarCarrossel);
  }

  var api = { montarCarrossel: montarCarrossel, montarTodos: montarTodos };
  root.Duda = root.Duda || {};
  root.Duda.Carrossel = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
