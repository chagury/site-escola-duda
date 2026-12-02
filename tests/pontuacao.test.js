'use strict';

const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

const PERFIS_ESPERADOS = ['uniao', 'diversao', 'competitiva', 'exploradora', 'sonho'];
const ESTACOES_ESPERADAS = ['tecnico', 'goleiro', 'zaga', 'meio', 'ataque', 'ponta'];

describe('Duda.Perguntas — Gabarito Oficial de 6 Perguntas', () => {
  beforeEach(() => {
    delete require.cache[require.resolve('../js/quiz/perguntas.js')];
  });

  it('expõe 6 estações na ordem exata do fluxo (incluindo a 6ª pergunta antes do chute)', () => {
    const Perguntas = require('../js/quiz/perguntas.js');
    assert.equal(Array.isArray(Perguntas), true);
    assert.equal(Perguntas.length, 6);
    assert.deepEqual(
      Perguntas.map((p) => p.estacao),
      ESTACOES_ESPERADAS
    );
  });

  it('cada pergunta traz o enunciado oficial e 5 alternativas (A–E) cobrindo os 5 perfis uma vez', () => {
    const Perguntas = require('../js/quiz/perguntas.js');
    const enunciadosEsperados = [
      'O que mais te dá vontade de entrar em campo?',
      'Como seria o seu treino perfeito?',
      'Se você pudesse escolher uma lembrança do futebol, qual seria?',
      'Qual desses convites você aceitaria primeiro?',
      'O que faria você voltar para o próximo treino?',
      'Para você, o futebol pode ser...'
    ];

    Perguntas.forEach((pergunta, idx) => {
      assert.ok(
        pergunta.fala.includes(enunciadosEsperados[idx]),
        `Pergunta ${idx + 1} deve conter "${enunciadosEsperados[idx]}", recebeu "${pergunta.fala}"`
      );
      assert.equal(Array.isArray(pergunta.opcoes), true);
      assert.equal(pergunta.opcoes.length, 5);
      assert.deepEqual(
        pergunta.opcoes.map((o) => o.letra),
        ['A', 'B', 'C', 'D', 'E']
      );

      for (const opcao of pergunta.opcoes) {
        assert.equal(typeof opcao.texto, 'string');
        assert.ok(opcao.texto.trim().length > 0);
      }

      const perfis = pergunta.opcoes.map((o) => o.perfil).slice().sort();
      assert.deepEqual(perfis, PERFIS_ESPERADOS.slice().sort());
    });

    // Verifica gabarito exato da pergunta 1 e da pergunta 6
    assert.deepEqual(
      Perguntas[0].opcoes.map((o) => o.perfil),
      ['uniao', 'diversao', 'competitiva', 'exploradora', 'sonho']
    );
    assert.deepEqual(
      Perguntas[5].opcoes.map((o) => o.perfil),
      ['diversao', 'uniao', 'exploradora', 'sonho', 'competitiva']
    );
  });
});

describe('Duda.Pontuacao — Afinidades Top 2 e Empates', () => {
  beforeEach(() => {
    delete require.cache[require.resolve('../js/quiz/pontuacao.js')];
  });

  it('retorna os dois perfis mais pontuados e empateTopo=false quando há liderança clara', () => {
    const Pontuacao = require('../js/quiz/pontuacao.js');
    // Exemplo: uniao=3, exploradora=2, diversao=1
    const res = Pontuacao.calcularAfinidades([
      'uniao',
      'exploradora',
      'uniao',
      'diversao',
      'exploradora',
      'uniao'
    ]);
    assert.deepEqual(res.opcoes, ['uniao', 'exploradora']);
    assert.equal(res.empateTopo, false);
    assert.equal(res.placar.uniao, 3);
    assert.equal(res.placar.exploradora, 2);
    assert.equal(res.placar.diversao, 1);
  });

  it('suporta múltiplas alternativas ou empates no topo marcando empateTopo=true sem prioridade arbitrária', () => {
    const Pontuacao = require('../js/quiz/pontuacao.js');
    const res = Pontuacao.calcularAfinidades([
      'competitiva',
      'sonho',
      'competitiva',
      'sonho',
      'competitiva',
      'sonho'
    ]);
    assert.equal(res.opcoes.length, 2);
    assert.deepEqual(res.opcoes.slice().sort(), ['competitiva', 'sonho']);
    assert.equal(res.empateTopo, true);
  });

  it('desempata o 2º lugar quando um perfil lidera (ex.: 2-1-1-1-1) e garante 2 perfis distintos até para entrada vazia', () => {
    const Pontuacao = require('../js/quiz/pontuacao.js');
    const res21111 = Pontuacao.calcularAfinidades([
      'diversao',
      'uniao',
      'competitiva',
      'exploradora',
      'sonho',
      'diversao'
    ]);
    assert.equal(res21111.opcoes[0], 'diversao');
    assert.equal(res21111.opcoes[1], 'sonho'); // último pontuado entre os empatados com 1 ponto
    assert.equal(res21111.empateTopo, false);

    const vazio = Pontuacao.calcularAfinidades([]);
    assert.equal(vazio.opcoes.length, 2);
    assert.notEqual(vazio.opcoes[0], vazio.opcoes[1]);
    assert.equal(vazio.empateTopo, true);
  });
});
