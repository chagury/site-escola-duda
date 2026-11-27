'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const CLASSES_ESPERADAS = ['paredao', 'xerifa', 'maestra', 'artilheira'];
const ESTACOES_ESPERADAS = ['tecnico', 'goleiro', 'zaga', 'meio', 'ataque'];

describe('Duda.Perguntas', () => {
  it('expõe 5 estações na ordem exata do fluxo', () => {
    const Perguntas = require('../js/quiz/perguntas.js');
    assert.equal(Array.isArray(Perguntas), true);
    assert.equal(Perguntas.length, 5);
    assert.deepEqual(
      Perguntas.map((p) => p.estacao),
      ESTACOES_ESPERADAS
    );
  });

  it('cada pergunta tem fala não vazia e 4 opções curtas cobrindo as 4 classes exatamente uma vez', () => {
    const Perguntas = require('../js/quiz/perguntas.js');
    for (const pergunta of Perguntas) {
      assert.equal(typeof pergunta.fala, 'string');
      assert.ok(pergunta.fala.trim().length > 0);
      assert.equal(Array.isArray(pergunta.opcoes), true);
      assert.equal(pergunta.opcoes.length, 4);

      for (const opcao of pergunta.opcoes) {
        assert.equal(typeof opcao.texto, 'string');
        assert.ok(opcao.texto.trim().length > 0);
        assert.ok(
          opcao.texto.length <= 40,
          `opção "${opcao.texto}" excedeu 40 caracteres (${opcao.texto.length})`
        );
      }

      const classes = pergunta.opcoes.map((o) => o.classe).slice().sort();
      assert.deepEqual(classes, CLASSES_ESPERADAS.slice().sort());
    }
  });
});

describe('Duda.Pontuacao', () => {
  it('retorna a classe com maior contagem', () => {
    const Pontuacao = require('../js/quiz/pontuacao.js');
    assert.equal(
      Pontuacao.calcularClasse(['xerifa', 'xerifa', 'maestra', 'paredao', 'artilheira']),
      'xerifa'
    );
  });

  it('desempata escolhendo a classe empatada respondida por último', () => {
    const Pontuacao = require('../js/quiz/pontuacao.js');
    assert.equal(
      Pontuacao.calcularClasse(['paredao', 'xerifa', 'paredao', 'xerifa', 'maestra']),
      'xerifa'
    );
  });

  it('retorna artilheira para array vazio ou entrada inválida', () => {
    const Pontuacao = require('../js/quiz/pontuacao.js');
    assert.equal(Pontuacao.calcularClasse([]), 'artilheira');
    assert.equal(Pontuacao.calcularClasse(null), 'artilheira');
    assert.equal(Pontuacao.calcularClasse(['invalida']), 'artilheira');
  });
});
