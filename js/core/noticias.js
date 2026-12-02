(function (root) {
  'use strict';

  function el(doc, tag, classe, texto) {
    var n = doc.createElement(tag);
    if (classe) n.className = classe;
    if (texto !== undefined) n.textContent = texto;
    return n;
  }

  function montarNoticias(doc, opcoes) {
    var d = doc || (typeof document !== 'undefined' ? document : null);
    if (!d) return;

    var cfg = opcoes || {};
    var idAlvo = cfg.containerId || 'lista-noticias';
    var alvo = d.getElementById(idAlvo);
    if (!alvo) return;

    var C = (root.Duda && root.Duda.Conteudo) || (typeof require === 'function' ? require('../conteudo.js') : {});
    var lista = Array.isArray(C.noticias) ? C.noticias : [];
    var limite = typeof cfg.limite === 'number' && cfg.limite > 0 ? cfg.limite : lista.length;

    alvo.innerHTML = '';

    for (var i = 0; i < Math.min(limite, lista.length); i += 1) {
      (function (item) {
        var card = el(d, 'article', 'card noticia-card');
        if (item.id) card.setAttribute('id', 'noticia-' + item.id);

        var midia = el(d, 'div', 'noticia-midia');
        var img = el(d, 'img', 'noticia-img');
        img.setAttribute('src', item.imagem);
        img.setAttribute('alt', item.imagemAlt || item.titulo);
        img.setAttribute('loading', 'lazy');
        midia.appendChild(img);
        card.appendChild(midia);

        var corpo = el(d, 'div', 'noticia-corpo');

        var meta = el(d, 'div', 'noticia-meta');
        meta.appendChild(el(d, 'span', 'noticia-tag', item.categoria || 'Escola da Duda'));
        meta.appendChild(el(d, 'span', 'noticia-data', item.data + ' • ' + item.leitura));
        corpo.appendChild(meta);

        corpo.appendChild(el(d, 'h3', 'noticia-titulo', item.titulo));
        corpo.appendChild(el(d, 'p', 'noticia-resumo', item.resumo));

        var completo = el(d, 'div', 'noticia-completo');
        completo.hidden = true;
        var paragrafos = Array.isArray(item.conteudo) ? item.conteudo : [];
        for (var pIdx = 0; pIdx < paragrafos.length; pIdx += 1) {
          completo.appendChild(el(d, 'p', 'noticia-paragrafo', paragrafos[pIdx]));
        }
        if (item.urlOriginal) {
          var linkFonte = el(d, 'a', 'noticia-fonte-link', 'Ver publicação original no portal LFFSB ↗');
          linkFonte.setAttribute('href', item.urlOriginal);
          linkFonte.setAttribute('target', '_blank');
          linkFonte.setAttribute('rel', 'noopener noreferrer');
          completo.appendChild(linkFonte);
        }
        corpo.appendChild(completo);

        var acoes = el(d, 'div', 'noticia-acoes');
        var btnToggle = el(d, 'button', 'btn btn-contorno noticia-toggle', 'Ler matéria completa');
        btnToggle.type = 'button';
        btnToggle.setAttribute('aria-expanded', 'false');
        btnToggle.addEventListener('click', function () {
          var abriu = completo.hidden;
          completo.hidden = !abriu;
          btnToggle.setAttribute('aria-expanded', abriu ? 'true' : 'false');
          btnToggle.textContent = abriu ? 'Recolher matéria' : 'Ler matéria completa';
          card.classList.toggle('noticia-card--aberta', abriu);
        });
        acoes.appendChild(btnToggle);
        corpo.appendChild(acoes);

        card.appendChild(corpo);
        alvo.appendChild(card);
      })(lista[i]);
    }
  }

  var api = { montarNoticias: montarNoticias };
  root.Duda = root.Duda || {};
  root.Duda.Noticias = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
