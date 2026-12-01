'use strict';

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

function criarStorageStub() {
  const mapa = new Map();
  return {
    getItem(chave) {
      return mapa.has(chave) ? mapa.get(chave) : null;
    },
    setItem(chave, valor) {
      mapa.set(chave, String(valor));
    },
    removeItem(chave) {
      mapa.delete(chave);
    },
    clear() {
      mapa.clear();
    }
  };
}

function criarElementoSvgFake(tag, doc) {
  const atributos = new Map();
  const classes = new Set();
  const listeners = new Map();
  const el = {
    tagName: tag,
    namespaceURI: 'http://www.w3.org/2000/svg',
    textContent: '',
    children: [],
    parentNode: null,
    dataset: {},
    style: {},
    classList: {
      add() {
        for (let i = 0; i < arguments.length; i += 1) classes.add(arguments[i]);
      },
      remove() {
        for (let i = 0; i < arguments.length; i += 1) classes.delete(arguments[i]);
      },
      contains(nome) {
        return classes.has(nome);
      }
    },
    set className(v) {
      classes.clear();
      String(v).split(/\s+/).filter(Boolean).forEach((c) => classes.add(c));
    },
    get className() {
      return Array.from(classes).join(' ');
    },
    set innerHTML(v) {
      if (v === '') el.children = [];
      el._innerHTML = v;
    },
    get innerHTML() {
      return el._innerHTML || '';
    },
    appendChild(filho) {
      filho.parentNode = el;
      el.children.push(filho);
      return filho;
    },
    insertBefore(novo, ref) {
      novo.parentNode = el;
      const idx = el.children.indexOf(ref);
      if (idx === -1) el.children.push(novo);
      else el.children.splice(idx, 0, novo);
      return novo;
    },
    setAttribute(nome, valor) {
      atributos.set(nome, String(valor));
    },
    getAttribute(nome) {
      return atributos.has(nome) ? atributos.get(nome) : null;
    },
    removeAttribute(nome) {
      atributos.delete(nome);
    },
    addEventListener(tipo, fn) {
      if (!listeners.has(tipo)) listeners.set(tipo, []);
      listeners.get(tipo).push(fn);
    },
    dispatchEvent(evt) {
      const fns = listeners.get(evt.type) || [];
      for (const fn of fns) fn(evt);
    },
    closest(seletor) {
      let atual = el;
      while (atual) {
        if (seletor.startsWith('[')) {
          const m = seletor.match(/^\[([^=\]]+)(?:=["']?([^"'\]]*)["']?)?\]$/);
          if (m) {
            const attr = atual.getAttribute && atual.getAttribute(m[1]);
            if (m[2] !== undefined ? attr === m[2] : attr !== null) return atual;
          }
        }
        atual = atual.parentNode;
      }
      return null;
    },
    cloneNode(deep) {
      const copia = criarElementoSvgFake(tag, doc);
      atributos.forEach((v, k) => copia.setAttribute(k, v));
      copia.textContent = el.textContent;
      copia.className = el.className;
      copia.dataset = Object.assign({}, el.dataset);
      if (deep) {
        for (const filho of el.children) {
          copia.appendChild(filho.cloneNode(true));
        }
      }
      return copia;
    },
    querySelectorAll(seletor) {
      const resultados = [];
      (function percorrer(no) {
        for (const filho of no.children) {
          if (seletor.startsWith('.')) {
            if (filho.classList.contains(seletor.slice(1))) resultados.push(filho);
          } else if (seletor.startsWith('[')) {
            const m = seletor.match(/^\[([^=\]]+)(?:=["']?([^"'\]]*)["']?)?\]$/);
            if (m) {
              const attr = filho.getAttribute(m[1]);
              if (m[2] !== undefined ? attr === m[2] : attr !== null) resultados.push(filho);
            }
          } else if (filho.tagName.toLowerCase() === seletor.toLowerCase()) {
            resultados.push(filho);
          }
          percorrer(filho);
        }
      })(el);
      return resultados;
    },
    querySelector(seletor) {
      return el.querySelectorAll(seletor)[0] || null;
    },
    serializar() {
      const attrs = [];
      atributos.forEach((v, k) => attrs.push(`${k}="${v}"`));
      const abertura = attrs.length ? `<${tag} ${attrs.join(' ')}>` : `<${tag}>`;
      const corpo = el.children.length
        ? el.children.map((c) => c.serializar()).join('')
        : el.textContent;
      return `${abertura}${corpo}</${tag}>`;
    }
  };
  return el;
}

function criarDocSvgFake() {
  const doc = {
    createElement(tag) {
      return criarElementoSvgFake(tag, doc);
    },
    createElementNS(_ns, tag) {
      return criarElementoSvgFake(tag, doc);
    }
  };
  return doc;
}

describe('Duda.Camisa (modelo)', () => {
  let originalLocalStorage;

  beforeEach(() => {
    originalLocalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    Object.defineProperty(globalThis, 'localStorage', {
      value: criarStorageStub(),
      configurable: true,
      writable: true
    });
  });

  afterEach(() => {
    if (originalLocalStorage) {
      Object.defineProperty(globalThis, 'localStorage', originalLocalStorage);
    } else {
      delete globalThis.localStorage;
    }
  });

  it('expõe ESTILOS (4 cortes), ESTAMPAS (12 opções) e FONTES conforme especificação', () => {
    const Camisa = require('../js/camisa/modelo.js');
    assert.deepEqual(Camisa.ESTILOS, [
      'cropped',
      'boxy',
      'regular',
      'oversized'
    ]);
    assert.deepEqual(Camisa.ESTAMPAS, [
      'lisa',
      'listras-verticais',
      'listras-horizontais',
      'faixa-diagonal',
      'metade',
      'gradiente',
      'chevron',
      'ondas',
      'geometrica',
      'raios',
      'xadrez',
      'pinstripes'
    ]);
    assert.deepEqual(Camisa.FONTES, [
      'Bebas Neue',
      'Permanent Marker',
      'Oswald',
      'Cinzel',
      'Press Start 2P'
    ]);
  });

  it('padrao() retorna estrutura completa com estilo regular, sem logos editáveis e cópias independentes', () => {
    const Camisa = require('../js/camisa/modelo.js');
    const a = Camisa.padrao();
    const b = Camisa.padrao();

    assert.deepEqual(a, b);
    a.frente.texto.x = 15;
    a.costas.nome.valor = 'ALTERADO';
    assert.notEqual(b.frente.texto.x, 15);
    assert.notEqual(b.costas.nome.valor, 'ALTERADO');

    assert.equal(a.estilo, 'regular');
    assert.equal(a.estampa, 'lisa');
    assert.match(a.corBase, /^#[0-9a-fA-F]{6}$/);
    assert.match(a.corDetalhe, /^#[0-9a-fA-F]{6}$/);
    assert.match(a.corGola, /^#[0-9a-fA-F]{6}$/);
    assert.ok(a.frente && a.frente.texto);
    assert.equal(a.frente.logo, undefined);
    assert.equal(a.frente.logoLiga, undefined);
    assert.ok(a.costas && a.costas.nome && a.costas.numero);
    assert.equal(typeof a.costas.posicao, 'string');
  });

  it('normalizar(null), normalizar({}) e payloads legados com logo/logoLiga migram limpos', () => {
    const Camisa = require('../js/camisa/modelo.js');
    assert.deepEqual(Camisa.normalizar(null), Camisa.padrao());
    assert.deepEqual(Camisa.normalizar(undefined), Camisa.padrao());
    assert.deepEqual(Camisa.normalizar({}), Camisa.padrao());

    const migrado = Camisa.normalizar({
      estilo: 'boxy',
      estampa: 'chevron',
      frente: {
        logo: { ativo: false, x: 10, y: 10, escala: 2 },
        logoLiga: { ativo: true, x: 90, y: 10, escala: 0.5 },
        texto: { valor: 'DUDA FC' }
      }
    });
    assert.equal(migrado.estilo, 'boxy');
    assert.equal(migrado.estampa, 'chevron');
    assert.equal(migrado.frente.logo, undefined);
    assert.equal(migrado.frente.logoLiga, undefined);

    const estiloInvalido = Camisa.normalizar({ estilo: 'slim-fit' });
    assert.equal(estiloInvalido.estilo, 'regular');
  });

  it('normalizar corta textos em 12 chars, preserva string vazia e conta emoji como 1 caractere', () => {
    const Camisa = require('../js/camisa/modelo.js');

    const longo = Camisa.normalizar({ costas: { nome: { valor: 'ABCDEFGHIJKLMNOP' } } });
    assert.equal(longo.costas.nome.valor, 'ABCDEFGHIJKL');
    assert.equal(longo.costas.nome.valor.length, 12);

    const frenteLonga = Camisa.normalizar({
      frente: { texto: { valor: 'ESCOLADADUDA2026' } },
      costas: { posicao: 'MEIO-CAMPISTA' }
    });
    assert.equal(Array.from(frenteLonga.frente.texto.valor).length, 12);
    assert.equal(Array.from(frenteLonga.costas.posicao).length, 12);

    const vazios = Camisa.normalizar({
      frente: { texto: { valor: '' } },
      costas: { nome: { valor: '' }, posicao: '' }
    });
    assert.equal(vazios.frente.texto.valor, '');
    assert.equal(vazios.costas.nome.valor, '');
    assert.equal(vazios.costas.posicao, '');

    const emojis = Camisa.normalizar({
      costas: { nome: { valor: '🏆'.repeat(15) } },
      frente: { texto: { valor: '⚽🔥DUDA123456789' } }
    });
    assert.equal(Array.from(emojis.costas.nome.valor).length, 12);
    assert.equal(emojis.costas.nome.valor, '🏆'.repeat(12));
    assert.equal(Array.from(emojis.frente.texto.valor).length, 12);
    assert.equal(emojis.frente.texto.valor, '⚽🔥DUDA123456');
  });

  it('normalizar valida número inteiro 0-99 ou null', () => {
    const Camisa = require('../js/camisa/modelo.js');

    assert.equal(Camisa.normalizar({ costas: { numero: { valor: 150 } } }).costas.numero.valor, 99);
    assert.equal(Camisa.normalizar({ costas: { numero: { valor: -3 } } }).costas.numero.valor, 0);
    assert.equal(Camisa.normalizar({ costas: { numero: { valor: 0 } } }).costas.numero.valor, 0);
    assert.equal(Camisa.normalizar({ costas: { numero: { valor: '42' } } }).costas.numero.valor, 42);
    assert.equal(Camisa.normalizar({ costas: { numero: { valor: 10.6 } } }).costas.numero.valor, 11);
    assert.equal(Camisa.normalizar({ costas: { numero: { valor: 'abc' } } }).costas.numero.valor, null);
    assert.equal(Camisa.normalizar({ costas: { numero: { valor: '' } } }).costas.numero.valor, null);
    assert.equal(Camisa.normalizar({ costas: { numero: { valor: '   ' } } }).costas.numero.valor, null);
    assert.equal(Camisa.normalizar({ costas: { numero: { valor: null } } }).costas.numero.valor, null);
  });

  it('normalizar faz clamp de x/y entre 0 e 100 e valida estilo, estampa, fonte e cores hex', () => {
    const Camisa = require('../js/camisa/modelo.js');
    const base = Camisa.padrao();

    const norm = Camisa.normalizar({
      estilo: 'oversized',
      estampa: 'xyz',
      corBase: 'red',
      corDetalhe: '#abc',
      corGola: 'rgb(0,0,0)',
      frente: {
        texto: { x: -5, y: 120, fonte: 'Comic Sans', cor: '#12345' }
      },
      costas: {
        nome: { y: 200, fonte: 'Oswald', cor: '#00ff88' },
        numero: { y: -1, fonte: 'Desconhecida', cor: 'azul' }
      }
    });

    assert.equal(norm.estilo, 'oversized');
    assert.equal(norm.estampa, 'lisa');
    assert.equal(norm.corBase, base.corBase);
    assert.equal(norm.corDetalhe, '#aabbcc');
    assert.equal(norm.corGola, base.corGola);
    assert.equal(norm.frente.texto.x, 0);
    assert.equal(norm.frente.texto.y, 100);
    assert.equal(norm.frente.texto.fonte, base.frente.texto.fonte);
    assert.equal(norm.frente.texto.cor, base.frente.texto.cor);
    assert.equal(norm.costas.nome.y, 100);
    assert.equal(norm.costas.nome.fonte, 'Oswald');
    assert.equal(norm.costas.nome.cor, '#00ff88');
    assert.equal(norm.costas.numero.y, 0);
    assert.equal(norm.costas.numero.fonte, base.costas.numero.fonte);
    assert.equal(norm.costas.numero.cor, base.costas.numero.cor);
  });

  it('carregar() e salvar() persistem na chave duda.camisa e lidam com JSON inválido', () => {
    const Camisa = require('../js/camisa/modelo.js');

    assert.deepEqual(Camisa.carregar(), Camisa.padrao());

    globalThis.localStorage.setItem('duda.camisa', '{');
    assert.deepEqual(Camisa.carregar(), Camisa.padrao());

    const custom = Camisa.normalizar({
      estilo: 'cropped',
      estampa: 'ondas',
      corBase: '#112233',
      costas: { nome: { valor: 'MARTA' }, numero: { valor: 10 }, posicao: 'Meia' }
    });
    assert.equal(Camisa.salvar(custom), true);

    const bruto = JSON.parse(globalThis.localStorage.getItem('duda.camisa'));
    assert.equal(bruto.estilo, 'cropped');
    assert.equal(bruto.estampa, 'ondas');
    assert.deepEqual(Camisa.carregar(), custom);
  });
});

describe('Duda.CamisaRender — 4 modelagens anatômicas, realismo e logos fixas', () => {
  let originalXMLSerializer;
  let originalImage;

  beforeEach(() => {
    originalXMLSerializer = globalThis.XMLSerializer;
    originalImage = globalThis.Image;
  });

  afterEach(() => {
    if (originalXMLSerializer === undefined) delete globalThis.XMLSerializer;
    else globalThis.XMLSerializer = originalXMLSerializer;

    if (originalImage === undefined) delete globalThis.Image;
    else globalThis.Image = originalImage;
  });

  it('expõe MOLDES anatômicos distintos e proporcionais para cropped, boxy, regular e oversized', () => {
    const Camisa = require('../js/camisa/modelo.js');
    const Render = require('../js/camisa/render.js');

    assert.ok(Render.MOLDES, 'Render.MOLDES deve ser exportado');
    for (const estilo of Camisa.ESTILOS) {
      const m = Render.MOLDES[estilo];
      assert.ok(m, `Molde ausente para ${estilo}`);
      assert.equal(typeof m.silhueta, 'string');
      assert.ok(m.silhueta.length > 80, `Silhueta de ${estilo} deve ter curvas detalhadas`);
      assert.ok(m.area && m.area.largura > 0 && m.area.altura > 0);
    }

    const { cropped, boxy, regular, oversized } = Render.MOLDES;
    // Hierarquia real de comprimento: Cropped < Boxy < Regular < Oversized
    assert.ok(cropped.barraY < boxy.barraY, 'Cropped deve ser mais curta que Boxy');
    assert.ok(boxy.barraY < regular.barraY, 'Boxy deve ser mais curta que Regular');
    assert.ok(regular.barraY < oversized.barraY, 'Regular deve ser mais curta que Oversized');

    // Hierarquia real de largura do tronco: Regular < Boxy < Oversized
    assert.ok(regular.troncoLargura < boxy.troncoLargura, 'Boxy deve ser mais larga que Regular');
    assert.ok(boxy.troncoLargura < oversized.troncoLargura, 'Oversized deve ser mais larga que Boxy');

    // Oversized tem mangas mais longas (queda de ombro até próximo ao cotovelo)
    assert.ok(oversized.mangaFimY > regular.mangaFimY, 'Oversized deve ter manga mais comprida que Regular');

    // Silhuetas distintas (não apenas scale de uma única path)
    const silhuetas = new Set(Camisa.ESTILOS.map((e) => Render.MOLDES[e].silhueta));
    assert.equal(silhuetas.size, 4);
  });

  it('renderiza as duas logos fixas simétricas na frente (Duda no peito direito e LFFSB no peito esquerdo) sem arraste', () => {
    const Camisa = require('../js/camisa/modelo.js');
    const Render = require('../js/camisa/render.js');
    const doc = criarDocSvgFake();

    for (const estilo of Camisa.ESTILOS) {
      const svg = doc.createElement('svg');
      svg.ownerDocument = doc;
      const design = Camisa.normalizar({ estilo, corDetalhe: '#fedcba' });

      Render.renderizar(svg, design, 'frente');
      assert.equal(svg.getAttribute('data-estilo'), estilo);

      const logoDuda = svg.querySelector('[data-camisa-parte="logo-duda"]');
      const logoLffsb = svg.querySelector('[data-camisa-parte="logo-lffsb"]');
      assert.ok(logoDuda, `Logo Duda deve existir sempre na frente (${estilo})`);
      assert.ok(logoLffsb, `Logo LFFSB deve existir sempre na frente (${estilo})`);

      // Nenhuma logo pode ser arrastável
      assert.equal(logoDuda.getAttribute('data-arrastavel'), null);
      assert.equal(logoLffsb.getAttribute('data-arrastavel'), null);
      assert.equal(svg.querySelector('[data-arrastavel="logo"]'), null);
      assert.equal(svg.querySelector('[data-arrastavel="logoLiga"]'), null);
      // Apenas o texto frontal continua arrastável
      assert.ok(svg.querySelector('[data-arrastavel="texto"]'));

      // Peito direito de quem veste = esquerda do visor (x < 200) para Duda
      // Peito esquerdo de quem veste = direita do visor (x > 200) para LFFSB
      const mDuda = (logoDuda.getAttribute('transform') || '').match(/translate\(([-\d.]+)[ ,]+([-\d.]+)\)/);
      const mLiga = (logoLffsb.getAttribute('transform') || '').match(/translate\(([-\d.]+)[ ,]+([-\d.]+)\)/);
      assert.ok(mDuda && mLiga, 'Transforms das logos devem conter translate(x y)');
      const dudaX = Number(mDuda[1]);
      const dudaY = Number(mDuda[2]);
      const ligaX = Number(mLiga[1]);
      const ligaY = Number(mLiga[2]);

      assert.ok(dudaX < 200, `Duda deve ficar no peito direito (x < 200), obteve ${dudaX}`);
      assert.ok(ligaX > 200, `LFFSB deve ficar no peito esquerdo (x > 200), obteve ${ligaX}`);
      assert.equal(Math.round((dudaX + ligaX) * 10) / 10, 400, 'Logos devem ser simétricas em torno de x=200');
      assert.equal(dudaY, ligaY, 'Logos devem estar alinhadas na mesma altura do peito');

      // Costas não devem exibir nenhuma das logos do peito
      Render.renderizar(svg, design, 'costas');
      assert.equal(svg.querySelector('[data-camisa-parte="logo-duda"]'), null);
      assert.equal(svg.querySelector('[data-camisa-parte="logo-lffsb"]'), null);
    }
  });

  it('renderiza frente e costas para todas as 12 estampas x 4 estilos com camadas de realismo e sem colisão de IDs', () => {
    const Camisa = require('../js/camisa/modelo.js');
    const Render = require('../js/camisa/render.js');
    const doc = criarDocSvgFake();

    for (const estilo of Camisa.ESTILOS) {
      for (const estampa of Camisa.ESTAMPAS) {
        const svg = doc.createElement('svg');
        svg.ownerDocument = doc;
        const design = Camisa.normalizar({
          estilo,
          estampa,
          frente: { texto: { valor: 'STREET 10' } },
          costas: { nome: { valor: 'DUDA' }, numero: { valor: 9 }, posicao: 'Atacante' }
        });

        Render.renderizar(svg, design, 'frente');
        const xmlFrente = svg.serializar();
        assert.ok(xmlFrente.includes('STREET 10'), `${estilo}/${estampa} frente deve renderizar texto frontal`);
        assert.ok(svg.querySelector('[data-camisa-parte="malha"]'), 'deve ter textura de malha');
        assert.ok(svg.querySelector('[data-camisa-parte="dobras"]'), 'deve ter camada realista de dobras');
        assert.ok(svg.querySelector('[data-camisa-parte="gola"]'), 'deve ter gola realista');
        assert.ok(!xmlFrente.includes('Atacante'), 'frente não deve exibir posição das costas');

        Render.renderizar(svg, design, 'costas');
        const xmlCostas = svg.serializar();
        assert.ok(xmlCostas.includes('DUDA'), `${estilo}/${estampa} costas deve exibir nome`);
        assert.ok(xmlCostas.includes('>9<'), `${estilo}/${estampa} costas deve exibir número`);
        assert.ok(xmlCostas.includes('Atacante'), `${estilo}/${estampa} costas deve exibir posição`);

        if (estilo === 'cropped') {
          const numEl = svg.querySelector('[data-camisa-parte="numero"]');
          const numY = Number(numEl.getAttribute('y'));
          assert.ok(numY < Render.MOLDES.cropped.barraY - 20, 'Número no corte cropped deve caber acima da barra curta');
        }
      }
    }

    // Verifica ausência de colisão de IDs entre múltiplos SVGs no mesmo documento
    const svgA = doc.createElement('svg');
    const svgB = doc.createElement('svg');
    svgA.ownerDocument = doc;
    svgB.ownerDocument = doc;
    Render.renderizar(svgA, Camisa.padrao(), 'frente');
    Render.renderizar(svgB, Camisa.padrao(), 'frente');
    const idsA = svgA.querySelectorAll('[id]').map((n) => n.getAttribute('id'));
    const idsB = new Set(svgB.querySelectorAll('[id]').map((n) => n.getAttribute('id')));
    assert.ok(idsA.length >= 4);
    for (const id of idsA) {
      assert.ok(!idsB.has(id), `ID duplicado entre instâncias de SVG: ${id}`);
    }

    const svgSemNum = doc.createElement('svg');
    svgSemNum.ownerDocument = doc;
    Render.renderizar(svgSemNum, Camisa.normalizar({ costas: { numero: { valor: null } } }), 'costas');
    assert.equal(svgSemNum.querySelector('[data-camisa-parte="numero"]'), null);
  });

  it('exportarPNG embute as 5 fontes e as 2 logos em base64 sem mix-blend-mode', async () => {
    const Camisa = require('../js/camisa/modelo.js');
    const FontesBase64 = require('../js/camisa/fontes-base64.js');
    const Render = require('../js/camisa/render.js');

    for (const fonte of Camisa.FONTES) {
      assert.ok(
        typeof FontesBase64[fonte] === 'string' && FontesBase64[fonte].startsWith('data:font/woff2;base64,'),
        `Fonte base64 ausente para ${fonte}`
      );
    }

    const doc = criarDocSvgFake();
    const svg = doc.createElement('svg');
    svg.ownerDocument = doc;
    Render.renderizar(svg, Camisa.normalizar({ estilo: 'oversized', estampa: 'geometrica' }), 'frente');

    let svgCapturado = '';
    globalThis.XMLSerializer = class {
      serializeToString(node) {
        return node.serializar();
      }
    };
    globalThis.Image = class {
      set src(valor) {
        this._src = valor;
        svgCapturado = decodeURIComponent(valor.split(',')[1] || '');
        queueMicrotask(() => {
          if (typeof this.onload === 'function') this.onload();
        });
      }
      get src() {
        return this._src;
      }
    };

    const origCreate = doc.createElement.bind(doc);
    doc.createElement = (tag) => {
      if (tag === 'canvas') {
        return {
          width: 0,
          height: 0,
          getContext() {
            return { drawImage() {} };
          },
          toDataURL(mime) {
            return `data:${mime || 'image/png'};base64,iVBORw0KGgo=`;
          }
        };
      }
      return origCreate(tag);
    };

    const dataUrl = await Render.exportarPNG(svg);
    assert.ok(dataUrl.startsWith('data:image/png;base64,'));
    assert.ok(!svgCapturado.includes('mix-blend-mode'), 'Não deve usar mix-blend-mode que falha no canvas');
    assert.ok(svgCapturado.includes('data:image/png;base64,'), 'Deve conter as logos em base64');
    for (const fonte of Camisa.FONTES) {
      assert.ok(svgCapturado.includes(fonte), `SVG exportado deve embutir @font-face de ${fonte}`);
      assert.ok(svgCapturado.includes('data:font/woff2;base64,'));
    }
  });
});

function montarDocCamisaUI() {
  const doc = criarDocSvgFake();
  const ids = new Map();
  const body = criarElementoSvgFake('body', doc);
  body.ownerDocument = doc;
  doc.body = body;

  function prepararNo(el) {
    el.ownerDocument = doc;
    el.scrollTop = 0;
    const origClassList = el.classList;
    el.classList = {
      add: origClassList.add,
      remove: origClassList.remove,
      contains: origClassList.contains,
      toggle(c, force) {
        const ativo = force === undefined ? !origClassList.contains(c) : Boolean(force);
        if (ativo) origClassList.add(c);
        else origClassList.remove(c);
        return ativo;
      }
    };
    const mapaListeners = new Map();
    el.addEventListener = (tipo, fn) => {
      if (!mapaListeners.has(tipo)) mapaListeners.set(tipo, []);
      mapaListeners.get(tipo).push(fn);
    };
    el.dispatchEvent = (evt) => {
      for (const fn of mapaListeners.get(evt.type) || []) fn(evt);
    };
    el.click = () => {
      for (const fn of mapaListeners.get('click') || []) fn({ type: 'click', target: el });
    };
    const origSetAttr = el.setAttribute;
    el.setAttribute = (k, v) => {
      origSetAttr(k, v);
      if (k === 'id') {
        el.id = String(v);
        ids.set(el.id, el);
      }
      if (k.startsWith('data-')) {
        const prop = k.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
        el.dataset[prop] = String(v);
      }
    };
    const origAppend = el.appendChild;
    el.appendChild = (filho) => {
      origAppend(filho);
      if (filho.id) ids.set(filho.id, filho);
      return filho;
    };
    return el;
  }

  prepararNo(body);
  const origCreate = doc.createElement;
  const origCreateNS = doc.createElementNS;
  doc.createElement = (tag) => prepararNo(origCreate(tag));
  doc.createElementNS = (ns, tag) => prepararNo(origCreateNS(ns, tag));
  doc.getElementById = (id) => ids.get(id) || null;
  doc.querySelectorAll = (sel) => body.querySelectorAll(sel);
  doc.querySelector = (sel) => body.querySelector(sel);

  const visor = doc.createElement('div');
  visor.className = 'camisa-visor';
  const visorInner = doc.createElement('div');
  visorInner.setAttribute('id', 'camisa-visor-inner');
  const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('id', 'camisa-svg');
  svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 460 });
  visorInner.appendChild(svg);
  visor.appendChild(visorInner);
  body.appendChild(visor);

  for (const id of ['btn-zoom-mais', 'btn-zoom-menos', 'btn-zoom-reset']) {
    const b = doc.createElement('button');
    b.setAttribute('id', id);
    body.appendChild(b);
  }
  const zoomTexto = doc.createElement('span');
  zoomTexto.setAttribute('id', 'camisa-zoom-texto');
  body.appendChild(zoomTexto);

  const abas = doc.createElement('div');
  abas.className = 'camisa-abas';
  const abaCorpo = doc.createElement('div');
  abaCorpo.className = 'camisa-aba-corpo';
  for (const nome of ['design', 'cores', 'texto']) {
    const btn = doc.createElement('button');
    btn.setAttribute('data-aba-alvo', nome);
    abas.appendChild(btn);
    const painel = doc.createElement('div');
    painel.setAttribute('data-aba-painel', nome);
    if (nome === 'design') {
      const gradeEstilos = doc.createElement('div');
      gradeEstilos.setAttribute('id', 'grade-estilos');
      painel.appendChild(gradeEstilos);
      const gradeEstampas = doc.createElement('div');
      gradeEstampas.setAttribute('id', 'grade-estampas');
      painel.appendChild(gradeEstampas);
    }
    abaCorpo.appendChild(painel);
  }
  body.appendChild(abas);
  body.appendChild(abaCorpo);

  return { doc, svg, visorInner, zoomTexto, abaCorpo, abas };
}

describe('Duda.CamisaUI — estilos, estampas, 3 abas sem logo e layout fixo', () => {
  let originalLocalStorage;

  beforeEach(() => {
    originalLocalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    Object.defineProperty(globalThis, 'localStorage', {
      value: criarStorageStub(),
      configurable: true,
      writable: true
    });
  });

  afterEach(() => {
    if (originalLocalStorage) {
      Object.defineProperty(globalThis, 'localStorage', originalLocalStorage);
    } else {
      delete globalThis.localStorage;
    }
  });

  it('monta os 4 estilos e 12 estampas, sincroniza o corte nas miniaturas e arrasta apenas o texto frontal', () => {
    const CamisaUI = require('../js/camisa/ui.js');
    const Render = require('../js/camisa/render.js');
    const { doc, svg } = montarDocCamisaUI();

    const api = CamisaUI.iniciar(doc);
    const botoesEstilo = doc.querySelectorAll('[data-estilo-opcao]');
    const botoesEstampa = doc.querySelectorAll('[data-estampa-opcao]');
    assert.equal(botoesEstilo.length, 4);
    assert.equal(botoesEstampa.length, 12);
    assert.equal(api.obterDesign().estilo, 'regular');
    assert.equal(svg.getAttribute('data-estilo'), 'regular');

    const btnCropped = botoesEstilo.find((b) => b.dataset.estiloOpcao === 'cropped');
    assert.ok(btnCropped);
    btnCropped.click();
    assert.equal(api.obterDesign().estilo, 'cropped');
    assert.equal(svg.getAttribute('data-estilo'), 'cropped');
    assert.equal(btnCropped.getAttribute('aria-pressed'), 'true');

    // Miniaturas de estampa acompanham o estilo ativo
    const thumbSvg = botoesEstampa[0].querySelector('svg');
    assert.equal(thumbSvg.getAttribute('data-estilo'), 'cropped');

    // Clique em logo fixa NÃO inicia arrasto; clique no texto frontal arrasta dentro da área do corte ativo
    const logoDuda = svg.querySelector('[data-camisa-parte="logo-duda"]');
    const posTextoAntes = Object.assign({}, api.obterDesign().frente.texto);
    svg.dispatchEvent({ type: 'pointerdown', pointerType: 'mouse', button: 0, pointerId: 1, clientX: 155, clientY: 136, target: logoDuda });
    svg.dispatchEvent({ type: 'pointermove', pointerId: 1, clientX: 220, clientY: 200 });
    svg.dispatchEvent({ type: 'pointerup', pointerId: 1 });
    assert.deepEqual(api.obterDesign().frente.texto, posTextoAntes);

    const textoEl = svg.querySelector('[data-arrastavel="texto"]');
    const inicioSvg = Render.percentualParaSvg(posTextoAntes.x, posTextoAntes.y, 'cropped');
    svg.dispatchEvent({ type: 'pointerdown', pointerType: 'mouse', button: 0, pointerId: 2, clientX: inicioSvg.x, clientY: inicioSvg.y, target: textoEl });
    svg.dispatchEvent({ type: 'pointermove', pointerId: 2, clientX: Render.MOLDES.cropped.area.x + Render.MOLDES.cropped.area.largura, clientY: Render.MOLDES.cropped.area.y + Render.MOLDES.cropped.area.altura });
    svg.dispatchEvent({ type: 'pointerup', pointerId: 2 });
    assert.equal(api.obterDesign().frente.texto.x, 100);
    assert.equal(api.obterDesign().frente.texto.y, 100);
  });

  it('camisa.html remove controles e aba de logos e mantém 3 abas (Design, Cores, Texto) com #grade-estilos', () => {
    const html = fs.readFileSync(path.join(__dirname, '..', 'camisa.html'), 'utf8');
    assert.match(html, /id="grade-estilos"/);
    assert.match(html, /id="grade-estampas"/);
    assert.match(html, /data-aba-alvo="design"/);
    assert.match(html, /data-aba-alvo="cores"/);
    assert.match(html, /data-aba-alvo="texto"/);
    assert.doesNotMatch(html, /data-aba-alvo="logo"/);
    assert.doesNotMatch(html, /data-aba-painel="logo"/);
    assert.doesNotMatch(html, /marca-duda-ativa/);
    assert.doesNotMatch(html, /marca-liga-ativa/);
    assert.doesNotMatch(html, /id="logo-escala"/);
  });

  it('zoom (+, -, 1:1) escala #camisa-visor-inner via transform sem alterar width do container', () => {
    const CamisaUI = require('../js/camisa/ui.js');
    const { doc, visorInner, zoomTexto } = montarDocCamisaUI();

    CamisaUI.iniciar(doc);
    assert.equal(visorInner.style.width, undefined);
    assert.equal(visorInner.style.transform, 'scale(1)');
    assert.equal(zoomTexto.textContent, '100%');

    doc.getElementById('btn-zoom-mais').click();
    assert.equal(visorInner.style.width, undefined);
    assert.equal(visorInner.style.transform, 'scale(1.2)');
    assert.equal(zoomTexto.textContent, '120%');

    doc.getElementById('btn-zoom-menos').click();
    doc.getElementById('btn-zoom-menos').click();
    assert.equal(visorInner.style.width, undefined);
    assert.equal(visorInner.style.transform, 'scale(0.8)');
    assert.equal(zoomTexto.textContent, '80%');

    doc.getElementById('btn-zoom-reset').click();
    assert.equal(visorInner.style.width, undefined);
    assert.equal(visorInner.style.transform, 'scale(1)');
    assert.equal(zoomTexto.textContent, '100%');
  });

  it('trocar de aba reseta scrollTop do .camisa-aba-corpo para o topo', () => {
    const CamisaUI = require('../js/camisa/ui.js');
    const { doc, abaCorpo } = montarDocCamisaUI();

    CamisaUI.iniciar(doc);
    const btnTexto = doc.querySelector('[data-aba-alvo="texto"]');
    const btnCores = doc.querySelector('[data-aba-alvo="cores"]');

    btnTexto.click();
    abaCorpo.scrollTop = 240;
    btnCores.click();
    assert.equal(abaCorpo.scrollTop, 0);
  });

  it('CSS mantém palco e painel com altura fixa igual, 3 abas e scroll interno no corpo das abas', () => {
    const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'camisa.css'), 'utf8');

    const blocoAbas = (css.match(/\.camisa-abas\s*\{[^}]*\}/) || [''])[0];
    assert.match(blocoAbas, /repeat\(3,\s*minmax\(0,\s*1fr\)\)/);
    assert.match(css, /\.grade-estilos\s*\{/);
    assert.match(css, /\.estilo-card\s*\{/);

    const blocoVisor = (css.match(/\.camisa-visor\s*\{[^}]*\}/) || [''])[0];
    assert.match(blocoVisor, /overflow:\s*hidden/);
    assert.doesNotMatch(blocoVisor, /overflow:\s*auto/);

    const blocoAbaCorpo = (css.match(/\.camisa-aba-corpo\s*\{[^}]*\}/) || [''])[0];
    assert.match(blocoAbaCorpo, /overflow-y:\s*auto/);

    assert.match(css, /--camisa-palco-altura:/);
    const blocoPalco = (css.match(/\.camisa-palco\s*\{[^}]*\}/) || [''])[0];
    const blocoPainelCol = (css.match(/\.camisa-painel-coluna\s*\{[^}]*\}/) || [''])[0];
    assert.match(blocoPalco, /height:\s*var\(--camisa-palco-altura\)/);
    assert.match(blocoPainelCol, /height:\s*var\(--camisa-palco-altura\)/);
  });
});
