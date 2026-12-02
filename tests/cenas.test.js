'use strict';

const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

const ETAPAS_ESPERADAS = [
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

describe('Duda.Cenas — 6 Estações antes do Cruzamento + Escolha de 2 Perfis', () => {
  beforeEach(() => {
    delete require.cache[require.resolve('../js/core/tema.js')];
    delete require.cache[require.resolve('../js/quiz/perguntas.js')];
    delete require.cache[require.resolve('../js/quiz/pontuacao.js')];
    delete require.cache[require.resolve('../js/game/cenas.js')];
    delete globalThis.Duda;
  });

  it('expõe ETAPAS com as 6 estações de perguntas seguidas de cruzamento, gol e resultado', () => {
    const Cenas = require('../js/game/cenas.js');
    assert.deepEqual(Cenas.ETAPAS, ETAPAS_ESPERADAS);
  });

  it('percorrer proximaEtapa a partir de banco produz exatamente ETAPAS e para em resultado', () => {
    const Cenas = require('../js/game/cenas.js');
    const caminho = ['banco'];
    let atual = 'banco';

    for (let i = 0; i < ETAPAS_ESPERADAS.length - 1; i += 1) {
      atual = Cenas.proximaEtapa(atual);
      caminho.push(atual);
    }

    assert.deepEqual(caminho, ETAPAS_ESPERADAS);
    assert.equal(Cenas.proximaEtapa('resultado'), 'resultado');
    assert.equal(Cenas.proximaEtapa('desconhecida'), 'banco');
  });

  it('responder 6 vezes (tecnico -> ponta) avança para cruzamento com as 6 respostas imutáveis', () => {
    const Cenas = require('../js/game/cenas.js');
    let estado = Object.assign({}, Cenas.criarEstado(), { etapa: 'tecnico' });
    const escolhas = ['uniao', 'exploradora', 'uniao', 'diversao', 'exploradora', 'uniao'];

    for (const escolha of escolhas) {
      const anterior = estado;
      estado = Cenas.responder(estado, escolha);
      assert.notEqual(estado, anterior);
    }

    assert.equal(estado.etapa, 'cruzamento');
    assert.deepEqual(estado.respostas, escolhas);
  });

  it('responder ignora perfil inválido sem corromper o estado', () => {
    const Cenas = require('../js/game/cenas.js');
    const estado = Object.assign({}, Cenas.criarEstado(), { etapa: 'tecnico' });
    const resultado = Cenas.responder(estado, 'invalido');
    assert.equal(resultado.etapa, 'tecnico');
    assert.deepEqual(resultado.respostas, []);
  });

  it('fornece dados das 6 estações e perguntas correspondentes para o campo vertical', () => {
    const Cenas = require('../js/game/cenas.js');
    assert.ok(Cenas.MUNDO && Cenas.MUNDO.altura > 240);

    const estacoesPergunta = ['tecnico', 'goleiro', 'zaga', 'meio', 'ataque', 'ponta'];
    for (const estacao of estacoesPergunta) {
      const est = Cenas.obterEstacao(estacao);
      assert.ok(est && est.posicaoNpc && est.destinoJogadora && est.alvo, `estação incompleta: ${estacao}`);
      const pergunta = Cenas.obterPergunta(estacao);
      assert.ok(pergunta, `pergunta ausente para ${estacao}`);
      assert.equal(pergunta.estacao, estacao);
      assert.equal(pergunta.opcoes.length, 5);
    }
    assert.equal(Cenas.obterPergunta('banco'), null);
    assert.equal(Cenas.obterPergunta('cruzamento'), null);
  });

  it('calcularOpcoesResultado retorna os 2 perfis de maior afinidade com selos corretos em liderança e em empate', () => {
    const Cenas = require('../js/game/cenas.js');

    const comLider = Cenas.calcularOpcoesResultado(['uniao', 'uniao', 'exploradora', 'exploradora', 'uniao', 'diversao']);
    assert.equal(comLider.empateTopo, false);
    assert.equal(comLider.perfis.length, 2);
    assert.equal(comLider.perfis[0].id, 'uniao');
    assert.equal(comLider.perfis[0].seloAfinidade, 'Mais combina com você');
    assert.equal(comLider.perfis[1].id, 'exploradora');
    assert.equal(comLider.perfis[1].seloAfinidade, 'Também combina com você');

    const empatado = Cenas.calcularOpcoesResultado(['sonho', 'competitiva', 'sonho', 'competitiva', 'uniao', 'diversao']);
    assert.equal(empatado.empateTopo, true);
    assert.equal(empatado.perfis.length, 2);
    assert.equal(empatado.perfis[0].seloAfinidade, 'Combina com você');
    assert.equal(empatado.perfis[1].seloAfinidade, 'Combina com você');
  });
});
