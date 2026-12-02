'use strict';

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const SPRITES_OBRIGATORIOS = [
  'jogadora',
  'tecnico',
  'goleira',
  'zagueira',
  'meia',
  'atacante',
  'bola',
  'seta',
  'banco',
  'gol'
];

describe('Duda.Engine', () => {
  let originalRaf;
  let originalCaf;

  beforeEach(() => {
    originalRaf = globalThis.requestAnimationFrame;
    originalCaf = globalThis.cancelAnimationFrame;
  });

  afterEach(() => {
    if (originalRaf === undefined) {
      delete globalThis.requestAnimationFrame;
    } else {
      globalThis.requestAnimationFrame = originalRaf;
    }
    if (originalCaf === undefined) {
      delete globalThis.cancelAnimationFrame;
    } else {
      globalThis.cancelAnimationFrame = originalCaf;
    }
  });

  it('pode ser importado no Node sem requestAnimationFrame definido', () => {
    delete globalThis.requestAnimationFrame;
    const Engine = require('../js/game/engine.js');
    assert.equal(typeof Engine.mover, 'function');
    assert.equal(typeof Engine.cliqueNoAlvo, 'function');
    assert.equal(typeof Engine.lerpCamera, 'function');
    assert.equal(typeof Engine.criarLoop, 'function');
  });

  it('mover avança na direção do alvo sem ultrapassá-lo', () => {
    const Engine = require('../js/game/engine.js');
    assert.deepEqual(
      Engine.mover({ x: 0, y: 0 }, { x: 10, y: 0 }, 5, 1),
      { x: 5, y: 0, chegou: false }
    );
    assert.deepEqual(
      Engine.mover({ x: 0, y: 0 }, { x: 10, y: 0 }, 5, 3),
      { x: 10, y: 0, chegou: true }
    );
  });

  it('mover funciona em diagonal e quando já está no alvo', () => {
    const Engine = require('../js/game/engine.js');
    const passo = Engine.mover({ x: 0, y: 0 }, { x: 3, y: 4 }, 2.5, 1);
    assert.equal(passo.chegou, false);
    assert.ok(Math.abs(passo.x - 1.5) < 1e-9);
    assert.ok(Math.abs(passo.y - 2) < 1e-9);

    assert.deepEqual(
      Engine.mover({ x: 4, y: 7 }, { x: 4, y: 7 }, 10, 0.5),
      { x: 4, y: 7, chegou: true }
    );
  });

  it('cliqueNoAlvo verifica distância euclidiana <= raio', () => {
    const Engine = require('../js/game/engine.js');
    assert.equal(Engine.cliqueNoAlvo({ x: 3, y: 4 }, { x: 0, y: 0, raio: 5 }), true);
    assert.equal(Engine.cliqueNoAlvo({ x: 3, y: 4 }, { x: 0, y: 0, raio: 4 }), false);
    assert.equal(Engine.cliqueNoAlvo({ x: 10, y: 20 }, { x: 10, y: 20, raio: 0 }), true);
  });

  it('lerpCamera interpola suavemente entre posição atual e destino', () => {
    const Engine = require('../js/game/engine.js');
    assert.equal(Engine.lerpCamera(0, 100, 0.5), 50);
    assert.equal(Engine.lerpCamera(100, 0, 0.25), 75);
    assert.equal(Engine.lerpCamera(10, 90, 0), 10);
    assert.equal(Engine.lerpCamera(10, 90, 1), 90);
    assert.equal(Engine.lerpCamera(10, 90, 2), 90);
    assert.equal(Engine.lerpCamera(10, 90, -1), 10);
  });

  it('criarLoop configura canvas 320x240 pixelated, chama atualizar/desenhar e para no parar()', () => {
    const callbacks = [];
    const cancelados = [];
    globalThis.requestAnimationFrame = (cb) => {
      callbacks.push(cb);
      return callbacks.length;
    };
    globalThis.cancelAnimationFrame = (id) => {
      cancelados.push(id);
    };

    const Engine = require('../js/game/engine.js');
    const ctxStub = { imageSmoothingEnabled: true };
    const canvasStub = {
      width: 0,
      height: 0,
      style: {},
      getContext(tipo) {
        assert.equal(tipo, '2d');
        return ctxStub;
      }
    };

    const atualizacoes = [];
    const desenhos = [];
    const loop = Engine.criarLoop(
      canvasStub,
      (dt) => atualizacoes.push(dt),
      (ctx) => desenhos.push(ctx)
    );

    assert.equal(canvasStub.width, 320);
    assert.equal(canvasStub.height, 240);
    assert.equal(canvasStub.style.imageRendering, 'pixelated');
    assert.equal(ctxStub.imageSmoothingEnabled, false);
    assert.equal(callbacks.length, 1);

    callbacks[0](1000);
    callbacks[1](1016);

    assert.equal(atualizacoes.length, 2);
    assert.equal(atualizacoes[0], 0);
    assert.ok(Math.abs(atualizacoes[1] - 0.016) < 1e-6);
    assert.equal(desenhos.length, 2);
    assert.equal(desenhos[0], ctxStub);

    loop.parar();
    assert.equal(cancelados.length, 1);
    assert.equal(cancelados[0], 3);

    callbacks[2](1032);
    assert.equal(atualizacoes.length, 2);
    assert.equal(desenhos.length, 2);
  });
});

describe('Duda.Sprites', () => {
  it('expõe todos os sprites obrigatórios com matriz retangular e paleta hex válida', () => {
    const Sprites = require('../js/game/sprites.js');
    assert.equal(typeof Sprites.desenhar, 'function');
    assert.ok(Sprites.SPRITES && typeof Sprites.SPRITES === 'object');

    for (const nome of SPRITES_OBRIGATORIOS) {
      assert.ok(Sprites.SPRITES[nome], `Sprite obrigatório ausente: ${nome}`);
    }

    const todosOsNomes = Object.keys(Sprites.SPRITES);
    assert.ok(todosOsNomes.length >= SPRITES_OBRIGATORIOS.length);

    for (const nome of todosOsNomes) {
      const sprite = Sprites.SPRITES[nome];
      assert.ok(Array.isArray(sprite.matriz) && sprite.matriz.length > 0, `${nome}: matriz vazia`);
      assert.ok(sprite.paleta && typeof sprite.paleta === 'object', `${nome}: paleta ausente`);

      const largura = sprite.matriz[0].length;
      assert.ok(largura > 0, `${nome}: largura zero`);

      for (const cor of Object.values(sprite.paleta)) {
        assert.match(cor, /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, `${nome}: cor inválida ${cor}`);
      }

      for (let r = 0; r < sprite.matriz.length; r++) {
        const linha = sprite.matriz[r];
        assert.equal(typeof linha, 'string', `${nome} linha ${r}: deve ser string`);
        assert.equal(linha.length, largura, `${nome} linha ${r}: largura inconsistente (${linha.length} !== ${largura})`);
        for (let c = 0; c < linha.length; c++) {
          const ch = linha[c];
          assert.ok(
            ch === '.' || Object.prototype.hasOwnProperty.call(sprite.paleta, ch),
            `${nome} (${r},${c}): caractere '${ch}' não está na paleta`
          );
        }
      }
    }
  });

  it('desenhar renderiza pixels não transparentes na escala padrão 3 e escala customizada', () => {
    const Sprites = require('../js/game/sprites.js');
    const chamadas = [];
    const ctxStub = {
      _fillStyle: '',
      set fillStyle(v) {
        this._fillStyle = v;
      },
      get fillStyle() {
        return this._fillStyle;
      },
      fillRect(x, y, w, h) {
        chamadas.push({ cor: this._fillStyle, x, y, w, h });
      }
    };

    Sprites.desenhar(ctxStub, 'bola', 10, 20);
    const bola = Sprites.SPRITES.bola;
    const pixelsVisiveis = bola.matriz.join('').replace(/\./g, '').length;
    assert.equal(chamadas.length, pixelsVisiveis);
    assert.ok(chamadas.every((c) => c.w === 3 && c.h === 3));
    assert.ok(chamadas.every((c) => c.x >= 10 && c.y >= 20));

    chamadas.length = 0;
    Sprites.desenhar(ctxStub, 'seta', 0, 0, 2);
    const seta = Sprites.SPRITES.seta;
    const setaVisiveis = seta.matriz.join('').replace(/\./g, '').length;
    assert.equal(chamadas.length, setaVisiveis);
    assert.ok(chamadas.every((c) => c.w === 2 && c.h === 2));

    assert.doesNotThrow(() => Sprites.desenhar(ctxStub, 'inexistente', 0, 0));
  });
});
