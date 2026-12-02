(function (root) {
  'use strict';

  var PERFIS_FALLBACK = ['uniao', 'diversao', 'competitiva', 'exploradora', 'sonho'];

  var ETAPAS = [
    'banco',
    'tecnico',
    'goleiro',
    'zaga',
    'meio',
    'ataque',
    'ponta',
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
      dica: '* Você está no banco! Clique na seta para falar com a Treinadora.'
    },
    tecnico: {
      etapa: 'tecnico',
      nome: 'Treinadora',
      sprite: 'tecnico',
      posicaoNpc: { x: 184, y: 640 },
      destinoJogadora: { x: 154, y: 644 },
      alvo: { x: 184, y: 626, raio: 38 },
      cameraY: 428,
      dica: '* A Treinadora chamou você para começar o treino!'
    },
    goleiro: {
      etapa: 'goleiro',
      nome: 'Goleira',
      sprite: 'goleira',
      posicaoNpc: { x: 160, y: 492 },
      destinoJogadora: { x: 130, y: 496 },
      alvo: { x: 160, y: 478, raio: 38 },
      cameraY: 368,
      dica: '* Agora suba até a área para conversar com a Goleira!'
    },
    zaga: {
      etapa: 'zaga',
      nome: 'Zagueira',
      sprite: 'zagueira',
      posicaoNpc: { x: 94, y: 398 },
      destinoJogadora: { x: 124, y: 402 },
      alvo: { x: 94, y: 384, raio: 38 },
      cameraY: 282,
      dica: '* Boa! Avance pela defesa e fale com a Zagueira.'
    },
    meio: {
      etapa: 'meio',
      nome: 'Meio-campo',
      sprite: 'meia',
      posicaoNpc: { x: 224, y: 308 },
      destinoJogadora: { x: 194, y: 312 },
      alvo: { x: 224, y: 294, raio: 38 },
      cameraY: 192,
      dica: '* Siga para o círculo central e converse com a Meio-campista!'
    },
    ataque: {
      etapa: 'ataque',
      nome: 'Atacante',
      sprite: 'atacante',
      posicaoNpc: { x: 112, y: 214 },
      destinoJogadora: { x: 142, y: 218 },
      alvo: { x: 112, y: 200, raio: 38 },
      cameraY: 102,
      dica: '* Chegando no ataque! Clique na seta para falar com a Atacante.'
    },
    ponta: {
      etapa: 'ponta',
      nome: 'Ponta Direita',
      sprite: 'meia',
      posicaoNpc: { x: 266, y: 144 },
      destinoJogadora: { x: 228, y: 150 },
      alvo: { x: 266, y: 130, raio: 38 },
      cameraY: 20,
      dica: '* Última conversa antes do chute! Vá até a companheira na ponta direita.'
    },
    cruzamento: {
      etapa: 'cruzamento',
      nome: 'Cruzamento',
      sprite: 'bola',
      destinoJogadora: { x: 152, y: 128 },
      origemBola: { x: 256, y: 140 },
      alvoBola: { x: 168, y: 114, raio: 36 },
      cameraY: 0,
      dica: '* Ela vai cruzar na área! Correndo para finalizar...'
    },
    gol: {
      etapa: 'gol',
      nome: 'Gol',
      sprite: 'gol',
      alvoRede: { x: 142, y: 48 },
      cameraY: 0,
      dica: '* GOOOOOL! Que jogada incrível!'
    },
    resultado: {
      etapa: 'resultado',
      nome: 'Resultado',
      cameraY: 0,
      dica: '* Fim do quiz! Escolha o jeito de jogar que tem mais a sua cara.'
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

  function perfilValido(id) {
    var tema = obterTema();
    if (tema && typeof tema.perfilValido === 'function') {
      return tema.perfilValido(id);
    }
    return typeof id === 'string' && PERFIS_FALLBACK.indexOf(id) !== -1;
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

  function responder(estado, perfil) {
    var base = estado && typeof estado === 'object' ? estado : criarEstado();
    var respostasAtuais = Array.isArray(base.respostas) ? base.respostas.slice() : [];
    var etapaAtual = ETAPAS.indexOf(base.etapa) !== -1 ? base.etapa : 'banco';

    if (!perfilValido(perfil)) {
      return {
        etapa: etapaAtual,
        respostas: respostasAtuais,
        cameraY: typeof base.cameraY === 'number' ? base.cameraY : cameraParaEtapa(etapaAtual)
      };
    }

    var proxima = proximaEtapa(etapaAtual);
    return {
      etapa: proxima,
      respostas: respostasAtuais.concat([perfil]),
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

  function buscarInfoPerfil(tema, id) {
    var perfis = tema && Array.isArray(tema.PERFIS) ? tema.PERFIS : [];
    for (var i = 0; i < perfis.length; i += 1) {
      if (perfis[i].id === id) return perfis[i];
    }
    return {
      id: id,
      nome: id,
      motivacao: '',
      tituloResultado: '',
      resumoCurto: '',
      descricao: '',
      imagemBanner: 'assets/banners/00_home.png',
      corPerfil: '#B4E1D8',
      corDestaque: '#46B8A4',
      corCta: '#014054'
    };
  }

  function calcularOpcoesResultado(respostas) {
    var pontuacao = obterPontuacao();
    var tema = obterTema();
    var afinidades = pontuacao && typeof pontuacao.calcularAfinidades === 'function'
      ? pontuacao.calcularAfinidades(respostas)
      : { opcoes: ['uniao', 'diversao'], placar: {}, empateTopo: true };

    var empateTopo = Boolean(afinidades.empateTopo);
    var perfis = afinidades.opcoes.map(function (id, idx) {
      var base = buscarInfoPerfil(tema, id);
      var selo = empateTopo
        ? 'Combina com você'
        : (idx === 0 ? 'Mais combina com você' : 'Também combina com você');
      return Object.assign({}, base, {
        pontos: (afinidades.placar && afinidades.placar[id]) || 0,
        seloAfinidade: selo
      });
    });

    return {
      perfis: perfis,
      empateTopo: empateTopo,
      placar: afinidades.placar || {}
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
    calcularOpcoesResultado: calcularOpcoesResultado
  };

  root.Duda = root.Duda || {};
  root.Duda.Cenas = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
