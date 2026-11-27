(function (root) {
  'use strict';

  var CLASSES_FALLBACK = ['paredao', 'xerifa', 'maestra', 'artilheira'];
  var CLASSE_PADRAO_QUIZ = 'artilheira';

  function classeValida(id) {
    if (root.Duda && root.Duda.Tema && typeof root.Duda.Tema.classeValida === 'function') {
      return root.Duda.Tema.classeValida(id);
    }
    if (typeof require === 'function') {
      try {
        var tema = require('../core/tema.js');
        if (tema && typeof tema.classeValida === 'function') {
          return tema.classeValida(id);
        }
      } catch (_err) {
        // Segue com a lista interna caso o módulo de tema não esteja acessível.
      }
    }
    return typeof id === 'string' && CLASSES_FALLBACK.indexOf(id) !== -1;
  }

  /**
   * Calcula a classe predominante a partir das respostas do quiz.
   * Em caso de empate, vence a classe empatada respondida por último.
   */
  function calcularClasse(respostas) {
    if (!Array.isArray(respostas) || respostas.length === 0) {
      return CLASSE_PADRAO_QUIZ;
    }

    var contagem = Object.create(null);
    var ultimoIndice = Object.create(null);

    for (var i = 0; i < respostas.length; i += 1) {
      var classe = respostas[i];
      if (!classeValida(classe)) continue;
      contagem[classe] = (contagem[classe] || 0) + 1;
      ultimoIndice[classe] = i;
    }

    var melhorClasse = null;
    var melhorContagem = 0;
    var melhorIndice = -1;
    var ids = Object.keys(contagem);

    for (var j = 0; j < ids.length; j += 1) {
      var id = ids[j];
      var qtd = contagem[id];
      var idx = ultimoIndice[id];
      if (qtd > melhorContagem || (qtd === melhorContagem && idx > melhorIndice)) {
        melhorClasse = id;
        melhorContagem = qtd;
        melhorIndice = idx;
      }
    }

    return melhorClasse || CLASSE_PADRAO_QUIZ;
  }

  var api = {
    calcularClasse: calcularClasse
  };

  root.Duda = root.Duda || {};
  root.Duda.Pontuacao = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
