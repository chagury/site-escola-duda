'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const ETAPAS_ESPERADAS = [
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

describe('Duda.Cenas', () => {
  it('expõe ETAPAS na ordem exata do fluxo do jogo', () => {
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

  it('criarEstado retorna estado inicial no banco com respostas vazias e cameraY numérico', () => {
    const Cenas = require('../js/game/cenas.js');
    const estado = Cenas.criarEstado();
    assert.equal(estado.etapa, 'banco');
    assert.deepEqual(estado.respostas, []);
    assert.equal(typeof estado.cameraY, 'number');
    assert.ok(Number.isFinite(estado.cameraY));
  });

  it('responder não muta o estado original nem o array de respostas', () => {
    const Cenas = require('../js/game/cenas.js');
    const inicial = Cenas.criarEstado();
    const aposBanco = Object.assign({}, inicial, { etapa: 'tecnico' });
    const snapshotRespostas = aposBanco.respostas.slice();

    const proximo = Cenas.responder(aposBanco, 'maestra');

    assert.notEqual(proximo, aposBanco);
    assert.equal(aposBanco.etapa, 'tecnico');
    assert.deepEqual(aposBanco.respostas, snapshotRespostas);
    assert.equal(proximo.etapa, 'goleiro');
    assert.deepEqual(proximo.respostas, ['maestra']);
  });

  it('responder 5 vezes com classes conhecidas e calcularClasse produzem o resultado esperado', () => {
    const Cenas = require('../js/game/cenas.js');
    const Pontuacao = require('../js/quiz/pontuacao.js');

    let estado = Object.assign({}, Cenas.criarEstado(), { etapa: 'tecnico' });
    const escolhas = ['xerifa', 'xerifa', 'maestra', 'paredao', 'artilheira'];
    for (const escolha of escolhas) {
      estado = Cenas.responder(estado, escolha);
    }

    assert.equal(estado.etapa, 'cruzamento');
    assert.deepEqual(estado.respostas, escolhas);
    assert.equal(Pontuacao.calcularClasse(estado.respostas), 'xerifa');

    let estadoEmpate = Cenas.criarEstado();
    const escolhasEmpate = ['paredao', 'xerifa', 'paredao', 'xerifa', 'maestra'];
    for (const escolha of escolhasEmpate) {
      estadoEmpate = Cenas.responder(estadoEmpate, escolha);
    }
    assert.equal(estadoEmpate.etapa, 'ataque');
    assert.equal(Pontuacao.calcularClasse(estadoEmpate.respostas), 'xerifa');
  });

  it('responder ignora classe inválida sem corromper o estado', () => {
    const Cenas = require('../js/game/cenas.js');
    const estado = Object.assign({}, Cenas.criarEstado(), { etapa: 'tecnico' });
    const resultado = Cenas.responder(estado, 'invalida');
    assert.equal(resultado.etapa, 'tecnico');
    assert.deepEqual(resultado.respostas, []);
  });

  it('fornece dados das estações e perguntas correspondentes para o campo vertical', () => {
    const Cenas = require('../js/game/cenas.js');
    assert.ok(Cenas.MUNDO && Cenas.MUNDO.altura > 240);

    const estacaoBanco = Cenas.obterEstacao('banco');
    const estacaoTecnico = Cenas.obterEstacao('tecnico');
    const estacaoGoleiro = Cenas.obterEstacao('goleiro');
    assert.ok(estacaoBanco.cameraY > estacaoTecnico.cameraY);
    assert.ok(estacaoTecnico.cameraY >= estacaoGoleiro.cameraY);

    for (const estacao of ['tecnico', 'goleiro', 'zaga', 'meio', 'ataque']) {
      const pergunta = Cenas.obterPergunta(estacao);
      assert.ok(pergunta, `pergunta ausente para ${estacao}`);
      assert.equal(pergunta.estacao, estacao);
    }
    assert.equal(Cenas.obterPergunta('banco'), null);
  });

  it('calcularResultado retorna metadados completos da classe vencedora, desempate e fallback padrão', () => {
    const Cenas = require('../js/game/cenas.js');
    const Tema = require('../js/core/tema.js');

    const paredao = Cenas.calcularResultado(['paredao', 'paredao', 'maestra', 'xerifa', 'artilheira']);
    assert.deepEqual(paredao, Tema.CLASSES.find((c) => c.id === 'paredao'));

    const empate = Cenas.calcularResultado(['paredao', 'xerifa', 'paredao', 'xerifa', 'maestra']);
    assert.equal(empate.id, 'xerifa');
    assert.equal(empate.nome, 'Xerifa');
    assert.equal(empate.posicao, 'Zagueira');
    assert.equal(empate.icone, undefined);
    assert.ok(empate.descricao);

    const vazio = Cenas.calcularResultado([]);
    assert.equal(vazio.id, 'artilheira');
    assert.equal(vazio.nome, 'Artilheira');

    const invalido = Cenas.calcularResultado(['desconhecida']);
    assert.equal(invalido.id, 'artilheira');
  });
});
