(function (root) {
  'use strict';

  // Renderiza as seções "A escolinha" e "Idealizadora" da página inicial
  // a partir de js/conteudo.js (a dona edita só os textos lá).
  function el(doc, tag, classe, texto) {
    var n = doc.createElement(tag);
    if (classe) n.className = classe;
    if (texto !== undefined) n.textContent = texto;
    return n;
  }

  function lista(doc, itens, classe) {
    var ul = el(doc, 'ul', classe);
    (itens || []).forEach(function (t) { ul.appendChild(el(doc, 'li', '', t)); });
    return ul;
  }

  function numeros(doc, itens) {
    var dl = el(doc, 'dl', 'numeros');
    (itens || []).forEach(function (n) {
      var item = el(doc, 'div', 'numero');
      item.appendChild(el(doc, 'dt', 'numero-valor', n.valor));
      item.appendChild(el(doc, 'dd', 'numero-rotulo', n.rotulo));
      dl.appendChild(item);
    });
    return dl;
  }

  function montarEscolinha(doc, dados) {
    var alvo = doc.getElementById('home-escolinha');
    if (!alvo || !dados) return;

    var topo = el(doc, 'div', 'escolinha-topo');
    var texto = el(doc, 'div', 'escolinha-texto');
    texto.appendChild(el(doc, 'p', 'eyebrow', 'A ESCOLINHA'));
    var h2 = el(doc, 'h2', '', dados.titulo);
    h2.id = 'escolinha-titulo';
    texto.appendChild(h2);
    texto.appendChild(el(doc, 'p', 'escolinha-intro', dados.intro));
    topo.appendChild(texto);
    topo.appendChild(numeros(doc, dados.numeros));
    alvo.appendChild(topo);

    var grade = el(doc, 'div', 'escolinha-grade');
    var obj = el(doc, 'article', 'bloco bloco-objetivos');
    obj.appendChild(el(doc, 'h3', '', 'Objetivos do projeto'));
    obj.appendChild(lista(doc, dados.objetivos, 'lista-check'));
    grade.appendChild(obj);

    var met = el(doc, 'article', 'bloco bloco-metodologia');
    met.appendChild(el(doc, 'h3', '', 'Metodologia integrada'));
    (dados.metodologia || []).forEach(function (t) { met.appendChild(el(doc, 'p', '', t)); });
    grade.appendChild(met);
    alvo.appendChild(grade);

    var momentosTopo = el(doc, 'div', 'momentos-topo');
    momentosTopo.appendChild(el(doc, 'h3', '', 'Os 4 momentos do jogo'));
    momentosTopo.appendChild(el(doc, 'p', '', 'Princípios que guiam cada treino — e os sub-princípios que trabalhamos com as atletas.'));
    alvo.appendChild(momentosTopo);

    var momentos = el(doc, 'ol', 'momentos');
    (dados.momentos || []).forEach(function (m, i) {
      var li = el(doc, 'li', 'momento');
      li.appendChild(el(doc, 'span', 'momento-num', String(i + 1).padStart(2, '0')));
      li.appendChild(el(doc, 'h4', '', m.titulo));
      li.appendChild(el(doc, 'p', 'momento-rotulo', 'Princípios'));
      li.appendChild(lista(doc, m.principios, 'momento-lista'));
      li.appendChild(el(doc, 'p', 'momento-rotulo', 'Sub-princípios'));
      li.appendChild(lista(doc, m.subprincipios, 'momento-lista momento-lista--sub'));
      momentos.appendChild(li);
    });
    alvo.appendChild(momentos);

    var rodape = el(doc, 'div', 'escolinha-rodape');
    rodape.appendChild(el(doc, 'p', 'ods', dados.ods));
    var acoes = el(doc, 'div', 'acoes-linha');
    var a1 = el(doc, 'a', 'btn btn-primario', 'Agendar aula experimental');
    a1.href = 'agendar.html';
    var a2 = el(doc, 'a', 'btn btn-contorno', 'Conhecer a escolinha');
    a2.href = 'escolinha.html';
    acoes.appendChild(a1);
    acoes.appendChild(a2);
    rodape.appendChild(acoes);
    alvo.appendChild(rodape);
  }

  function montarIdealizadora(doc, dados) {
    var alvo = doc.getElementById('home-idealizadora');
    if (!alvo || !dados) return;

    var grade = el(doc, 'div', 'ideal-grade');

    var selo = el(doc, 'div', 'ideal-selo');
    var img = el(doc, 'img', 'ideal-logo');
    img.src = 'assets/logos/duda-d.png';
    img.alt = '';
    selo.appendChild(img);
    selo.appendChild(numeros(doc, dados.destaques));
    grade.appendChild(selo);

    var texto = el(doc, 'div', 'ideal-texto');
    texto.appendChild(el(doc, 'p', 'eyebrow', 'QUEM IDEALIZOU'));
    var h2 = el(doc, 'h2', '');
    h2.appendChild(doc.createTextNode(dados.nome + ' '));
    h2.appendChild(el(doc, 'span', 'ideal-apelido', '(' + dados.apelido + ')'));
    texto.appendChild(h2);
    (dados.resumo || []).forEach(function (t) { texto.appendChild(el(doc, 'p', '', t)); });
    texto.appendChild(el(doc, 'h3', '', 'Formação e trajetória'));
    texto.appendChild(lista(doc, dados.formacao, 'lista-check lista-check--2col'));
    if (dados.saibaMais) {
      var a = el(doc, 'a', 'btn btn-contorno', 'Saiba mais na LFFSB');
      a.href = dados.saibaMais;
      a.target = '_blank';
      a.rel = 'noopener';
      texto.appendChild(a);
    }
    grade.appendChild(texto);
    alvo.appendChild(grade);
  }

  function montarHome(doc) {
    var d = doc || root.document;
    var C = (root.Duda && root.Duda.Conteudo) || {};
    montarEscolinha(d, C.escolinha);
    montarIdealizadora(d, C.idealizadora);
  }

  var api = { montarHome: montarHome };
  root.Duda = root.Duda || {};
  root.Duda.Home = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
