(function (root) {
  'use strict';

  var PERFIS_ORDEM = ['uniao', 'diversao', 'competitiva', 'exploradora', 'sonho'];

  function perfilValido(id) {
    if (root.Duda && root.Duda.Tema && typeof root.Duda.Tema.perfilValido === 'function') {
      return root.Duda.Tema.perfilValido(id);
    }
    if (typeof require === 'function') {
      try {
        var tema = require('../core/tema.js');
        if (tema && typeof tema.perfilValido === 'function') {
          return tema.perfilValido(id);
        }
      } catch (_err) {
        // Segue com a lista interna caso o módulo de tema não esteja acessível.
      }
    }
    return typeof id === 'string' && PERFIS_ORDEM.indexOf(id) !== -1;
  }

  /**
   * Calcula a pontuação de cada perfil e retorna os dois resultados de maior afinidade.
   * Cada alternativa selecionada soma 1 ponto ao perfil correspondente.
   * Quando há empate na maior pontuação, `empateTopo` é `true` para evitar prioridade arbitrária.
   */
  function calcularAfinidades(respostas) {
    var placar = Object.create(null);
    var ultimoIndice = Object.create(null);

    for (var p = 0; p < PERFIS_ORDEM.length; p += 1) {
      var chave = PERFIS_ORDEM[p];
      placar[chave] = 0;
      ultimoIndice[chave] = -1;
    }

    if (Array.isArray(respostas)) {
      for (var i = 0; i < respostas.length; i += 1) {
        var item = respostas[i];
        if (Array.isArray(item)) {
          for (var k = 0; k < item.length; k += 1) {
            if (perfilValido(item[k])) {
              placar[item[k]] = (placar[item[k]] || 0) + 1;
              ultimoIndice[item[k]] = i;
            }
          }
        } else if (perfilValido(item)) {
          placar[item] = (placar[item] || 0) + 1;
          ultimoIndice[item] = i;
        }
      }
    }

    var ordenados = PERFIS_ORDEM.slice().sort(function (a, b) {
      if (placar[b] !== placar[a]) {
        return placar[b] - placar[a];
      }
      if (ultimoIndice[b] !== ultimoIndice[a]) {
        return ultimoIndice[b] - ultimoIndice[a];
      }
      return PERFIS_ORDEM.indexOf(a) - PERFIS_ORDEM.indexOf(b);
    });

    var primeiro = ordenados[0];
    var segundo = ordenados[1];
    var empateTopo = placar[primeiro] === placar[segundo];

    return {
      opcoes: [primeiro, segundo],
      placar: placar,
      empateTopo: empateTopo
    };
  }

  function calcularPerfil(respostas) {
    return calcularAfinidades(respostas).opcoes[0];
  }

  var api = {
    PERFIS_ORDEM: PERFIS_ORDEM,
    calcularAfinidades: calcularAfinidades,
    calcularPerfil: calcularPerfil
  };

  root.Duda = root.Duda || {};
  root.Duda.Pontuacao = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
