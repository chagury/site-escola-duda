(function (root) {
  'use strict';

  function obterStorage() {
    if (root.Duda && root.Duda.Storage) {
      return root.Duda.Storage;
    }
    if (typeof require === 'function') {
      return require('./storage.js');
    }
    return {
      ler: function (_chave, padrao) { return padrao; },
      gravar: function () { return false; }
    };
  }

  const CHAVE_CLASSE = 'duda.classe';
  const CLASSE_PADRAO = 'padrao';

  const CLASSES = [
    {
      id: 'paredao',
      nome: 'Paredão',
      posicao: 'Goleira',
      icone: '🧤',
      descricao: 'Defesa impenetrável: fecha o gol, lê o jogo antes de todo mundo e transmite segurança para o time inteiro.'
    },
    {
      id: 'xerifa',
      nome: 'Xerifa',
      posicao: 'Zagueira',
      icone: '🛡️',
      descricao: 'Dona da área: firme na marcação, corajosa nas divididas e voz de liderança na defesa.'
    },
    {
      id: 'maestra',
      nome: 'Maestra',
      posicao: 'Meio-campista',
      icone: '🎯',
      descricao: 'Cérebro do time: enxerga passes que ninguém vê, dita o ritmo do jogo e conecta defesa e ataque.'
    },
    {
      id: 'artilheira',
      nome: 'Artilheira',
      posicao: 'Atacante',
      icone: '⚡',
      descricao: 'Faro de gol: velocidade, ousadia no um contra um e frieza na hora de decidir a partida.'
    }
  ];

  function classeValida(id) {
    return typeof id === 'string' && CLASSES.some(function (classe) {
      return classe.id === id;
    });
  }

  function obterClasse() {
    const valor = obterStorage().ler(CHAVE_CLASSE, CLASSE_PADRAO);
    return classeValida(valor) ? valor : CLASSE_PADRAO;
  }

  function salvarClasse(id) {
    if (!classeValida(id)) return;
    obterStorage().gravar(CHAVE_CLASSE, id);
  }

  function aplicarTema(doc) {
    const alvo = doc || (typeof document !== 'undefined' ? document : null);
    if (!alvo || !alvo.documentElement || !alvo.documentElement.dataset) return;
    alvo.documentElement.dataset.classe = obterClasse();
  }

  const api = {
    CLASSES: CLASSES,
    classeValida: classeValida,
    obterClasse: obterClasse,
    salvarClasse: salvarClasse,
    aplicarTema: aplicarTema
  };

  root.Duda = root.Duda || {};
  root.Duda.Tema = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
