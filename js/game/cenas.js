(function (root) {
  'use strict';

  var CLASSES_FALLBACK = ['paredao', 'xerifa', 'maestra', 'artilheira'];

  var ETAPAS = [
    'banco',
    'tecnico',
    'goleiro',
    'zaga',
    'meio',
    'ataque',
    'cruzamento',
    'gol',
    'resultado'
  ];

  var MUNDO = {
    largura: 320,
    altura: 740,
    cameraMax: 500
  };

  var ESTACOES = {
    banco: {
      etapa: 'banco',
      nome: 'Banco de Reservas',
      sprite: 'banco',
      posicaoJogadora: { x: 96, y: 688 },
      destinoJogadora: { x: 154, y: 644 },
      alvo: { x: 184, y: 626, raio: 38 },
      cameraY: 500,
      dica: '* Você está no banco! Clique na seta para falar com o Técnico.'
    },
    tecnico: {
      etapa: 'tecnico',
      nome: 'Técnico',
      sprite: 'tecnico',
      posicaoNpc: { x: 184, y: 640 },
      destinoJogadora: { x: 154, y: 644 },
      alvo: { x: 184, y: 626, raio: 38 },
      cameraY: 424,
      dica: '* O Técnico chamou você para a conversa tática.'
    },
    goleiro: {
      etapa: 'goleiro',
      nome: 'Goleira',
      sprite: 'goleira',
      posicaoNpc: { x: 160, y: 476 },
      destinoJogadora: { x: 130, y: 480 },
      alvo: { x: 160, y: 462, raio: 38 },
      cameraY: 360,
      dica: '* O Técnico mandou você ir falar com a Goleira!'
    },
    zaga: {
      etapa: 'zaga',
      nome: 'Zagueira',
      sprite: 'zagueira',
      posicaoNpc: { x: 94, y: 382 },
      destinoJogadora: { x: 124, y: 386 },
      alvo: { x: 94, y: 368, raio: 38 },
      cameraY: 270,
      dica: '* Agora suba para conversar com a Zagueira!'
    },
    meio: {
      etapa: 'meio',
      nome: 'Meio-campo',
      sprite: 'meia',
      posicaoNpc: { x: 224, y: 294 },
      destinoJogadora: { x: 194, y: 298 },
      alvo: { x: 224, y: 280, raio: 38 },
      cameraY: 180,
      dica: '* Avance para o círculo central e fale com a Maestra!'
    },
    ataque: {
      etapa: 'ataque',
      nome: 'Ataque',
      sprite: 'atacante',
      posicaoNpc: { x: 118, y: 198 },
      destinoJogadora: { x: 148, y: 202 },
      alvo: { x: 118, y: 184, raio: 38 },
      cameraY: 85,
      dica: '* Hora do ataque! Corra até a Atacante.'
    },
    cruzamento: {
      etapa: 'cruzamento',
      nome: 'Cruzamento',
      sprite: 'bola',
      destinoJogadora: { x: 148, y: 128 },
      origemBola: { x: 268, y: 136 },
      alvoBola: { x: 170, y: 114, raio: 36 },
      cameraY: 0,
      dica: '* Ataque rápido! Correndo para a área...'
    },
    gol: {
      etapa: 'gol',
      nome: 'Gol',
      sprite: 'gol',
      alvoRede: { x: 142, y: 48 },
      cameraY: 0,
      dica: '* GOOOOOL! Que finalização decisiva!'
    },
    resultado: {
      etapa: 'resultado',
      nome: 'Resultado',
      cameraY: 0,
      dica: '* Partida encerrada! Veja sua classe em campo.'
    }
  };

  function obterTema() {
    if (root.Duda && root.Duda.Tema) return root.Duda.Tema;
    if (typeof require === 'function') {
      try {
        return require('../core/tema.js');
      } catch (_err) {
        return null;
      }
    }
    return null;
  }

  function obterPerguntasLista() {
    if (root.Duda && Array.isArray(root.Duda.Perguntas)) return root.Duda.Perguntas;
    if (typeof require === 'function') {
      try {
        return require('../quiz/perguntas.js');
      } catch (_err) {
        return [];
      }
    }
    return [];
  }

  function obterPontuacao() {
    if (root.Duda && root.Duda.Pontuacao) return root.Duda.Pontuacao;
    if (typeof require === 'function') {
      try {
        return require('../quiz/pontuacao.js');
      } catch (_err) {
        return null;
      }
    }
    return null;
  }

  function classeValida(id) {
    var tema = obterTema();
    if (tema && typeof tema.classeValida === 'function') {
      return tema.classeValida(id);
    }
    return typeof id === 'string' && CLASSES_FALLBACK.indexOf(id) !== -1;
  }

  function proximaEtapa(etapa) {
    var idx = ETAPAS.indexOf(etapa);
    if (idx === -1) return ETAPAS[0];
    if (idx >= ETAPAS.length - 1) return ETAPAS[ETAPAS.length - 1];
    return ETAPAS[idx + 1];
  }

  function cameraParaEtapa(etapa) {
    var cfg = ESTACOES[etapa];
    return cfg ? cfg.cameraY : ESTACOES.banco.cameraY;
  }

  function criarEstado() {
    return {
      etapa: 'banco',
      respostas: [],
      cameraY: ESTACOES.banco.cameraY
    };
  }

  function responder(estado, classe) {
    var base = estado && typeof estado === 'object' ? estado : criarEstado();
    var respostasAtuais = Array.isArray(base.respostas) ? base.respostas.slice() : [];
    var etapaAtual = ETAPAS.indexOf(base.etapa) !== -1 ? base.etapa : 'banco';

    if (!classeValida(classe)) {
      return {
        etapa: etapaAtual,
        respostas: respostasAtuais,
        cameraY: typeof base.cameraY === 'number' ? base.cameraY : cameraParaEtapa(etapaAtual)
      };
    }

    var proxima = proximaEtapa(etapaAtual);
    return {
      etapa: proxima,
      respostas: respostasAtuais.concat([classe]),
      cameraY: cameraParaEtapa(proxima)
    };
  }

  function obterEstacao(etapa) {
    return ESTACOES[etapa] || null;
  }

  function obterPergunta(etapa) {
    var lista = obterPerguntasLista();
    for (var i = 0; i < lista.length; i += 1) {
      if (lista[i] && lista[i].estacao === etapa) {
        return lista[i];
      }
    }
    return null;
  }

  function calcularResultado(respostas) {
    var pontuacao = obterPontuacao();
    var id = pontuacao && typeof pontuacao.calcularClasse === 'function'
      ? pontuacao.calcularClasse(respostas)
      : 'artilheira';
    var tema = obterTema();
    var classes = tema && Array.isArray(tema.CLASSES) ? tema.CLASSES : [];

    for (var i = 0; i < classes.length; i += 1) {
      if (classes[i].id === id) return classes[i];
    }
    return {
      id: id,
      nome: id,
      posicao: '',
      icone: '⚽',
      descricao: ''
    };
  }

  var api = {
    ETAPAS: ETAPAS,
    MUNDO: MUNDO,
    ESTACOES: ESTACOES,
    proximaEtapa: proximaEtapa,
    criarEstado: criarEstado,
    responder: responder,
    obterEstacao: obterEstacao,
    obterPergunta: obterPergunta,
    calcularResultado: calcularResultado
  };

  root.Duda = root.Duda || {};
  root.Duda.Cenas = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
