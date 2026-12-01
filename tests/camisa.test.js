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

  it('expõe ESTAMPAS e FONTES exatamente conforme especificação', () => {
    const Camisa = require('../js/camisa/modelo.js');
    assert.deepEqual(Camisa.ESTAMPAS, [
      'lisa',
      'listras-verticais',
      'listras-horizontais',
      'faixa-diagonal',
      'metade',
      'gradiente'
    ]);
    assert.deepEqual(Camisa.FONTES, [
      'Bebas Neue',
      'Permanent Marker',
      'Oswald',
      'Cinzel',
      'Press Start 2P'
    ]);
  });

  it('padrao() retorna estrutura completa e cópias independentes', () => {
    const Camisa = require('../js/camisa/modelo.js');
    const a = Camisa.padrao();
    const b = Camisa.padrao();

    assert.deepEqual(a, b);
    a.frente.logo.x = 10;
    a.costas.nome.valor = 'ALTERADO';
    assert.notEqual(b.frente.logo.x, 10);
    assert.notEqual(b.costas.nome.valor, 'ALTERADO');

    assert.equal(typeof a.estampa, 'string');
    assert.match(a.corBase, /^#[0-9a-fA-F]{6}$/);
    assert.match(a.corDetalhe, /^#[0-9a-fA-F]{6}$/);
    assert.match(a.corGola, /^#[0-9a-fA-F]{6}$/);
    assert.ok(a.frente && a.frente.logo && a.frente.texto);
    assert.ok(a.costas && a.costas.nome && a.costas.numero);
    assert.equal(typeof a.costas.posicao, 'string');
  });

  it('normalizar(null) e normalizar({}) são deep-equal a padrao()', () => {
    const Camisa = require('../js/camisa/modelo.js');
    assert.deepEqual(Camisa.normalizar(null), Camisa.padrao());
    assert.deepEqual(Camisa.normalizar(undefined), Camisa.padrao());
    assert.deepEqual(Camisa.normalizar({}), Camisa.padrao());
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

  it('normalizar faz clamp de x/y entre 0 e 100 e valida estampa, fonte e cores hex', () => {
    const Camisa = require('../js/camisa/modelo.js');
    const base = Camisa.padrao();

    const norm = Camisa.normalizar({
      estampa: 'xyz',
      corBase: 'red',
      corDetalhe: '#abc',
      corGola: 'rgb(0,0,0)',
      frente: {
        logo: { x: 140, y: -20, escala: 10 },
        texto: { x: -5, y: 120, fonte: 'Comic Sans', cor: '#12345' }
      },
      costas: {
        nome: { y: 200, fonte: 'Oswald', cor: '#00ff88' },
        numero: { y: -1, fonte: 'Desconhecida', cor: 'azul' }
      }
    });

    assert.equal(norm.estampa, 'lisa');
    assert.equal(norm.corBase, base.corBase);
    assert.equal(norm.corDetalhe, '#aabbcc');
    assert.equal(norm.corGola, base.corGola);
    assert.equal(norm.frente.logo.x, 100);
    assert.equal(norm.frente.logo.y, 0);
    assert.ok(norm.frente.logo.escala <= 2 && norm.frente.logo.escala >= 0.4);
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
      estampa: 'faixa-diagonal',
      corBase: '#112233',
      costas: { nome: { valor: 'MARTA' }, numero: { valor: 10 }, posicao: 'Meia' }
    });
    assert.equal(Camisa.salvar(custom), true);

    const bruto = JSON.parse(globalThis.localStorage.getItem('duda.camisa'));
    assert.equal(bruto.estampa, 'faixa-diagonal');
    assert.deepEqual(Camisa.carregar(), custom);
  });
});

describe('Duda.CamisaRender', () => {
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

  it('renderizar desenha frente e costas para todas as estampas e omite número null', () => {
    const Camisa = require('../js/camisa/modelo.js');
    const Render = require('../js/camisa/render.js');
    const doc = criarDocSvgFake();

    for (const estampa of Camisa.ESTAMPAS) {
      const svg = doc.createElement('svg');
      svg.ownerDocument = doc;
      const design = Camisa.normalizar({
        estampa,
        frente: { texto: { valor: 'STREET 10' } },
        costas: { nome: { valor: 'DUDA' }, numero: { valor: 9 }, posicao: 'Atacante' }
      });

      Render.renderizar(svg, design, 'frente');
      const xmlFrente = svg.serializar();
      assert.ok(xmlFrente.includes('STREET 10'), `${estampa} frente deve renderizar texto frontal`);
      assert.ok(svg.querySelector('[data-arrastavel="logo"]'), `${estampa} frente deve incluir logo arrastável`);
      assert.ok(!xmlFrente.includes('Atacante'), 'frente não deve exibir posição das costas');

      Render.renderizar(svg, design, 'costas');
      const xmlCostas = svg.serializar();
      assert.ok(xmlCostas.includes('DUDA'), `${estampa} costas deve exibir nome`);
      assert.ok(xmlCostas.includes('>9<'), `${estampa} costas deve exibir número`);
      assert.ok(xmlCostas.includes('Atacante'), `${estampa} costas deve exibir posição`);
      assert.equal(svg.querySelector('[data-arrastavel="logo"]'), null);
    }

    const svgSemNum = doc.createElement('svg');
    svgSemNum.ownerDocument = doc;
    Render.renderizar(svgSemNum, Camisa.normalizar({ costas: { numero: { valor: null } } }), 'costas');
    assert.equal(svgSemNum.querySelector('[data-camisa-parte="numero"]'), null);
  });

  it('exportarPNG embute as 5 fontes em base64 no SVG e gera PNG dataURL', async () => {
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
    Render.renderizar(svg, Camisa.padrao(), 'frente');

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
    for (const fonte of Camisa.FONTES) {
      assert.ok(svgCapturado.includes(fonte), `SVG exportado deve embutir @font-face de ${fonte}`);
      assert.ok(svgCapturado.includes('data:font/woff2;base64,'));
    }
  });
});

describe('Duda.Camisa — logos Duda e LFFSB', () => {
  it('normaliza logoLiga e flags ativo, com Duda ligado e LFFSB desligado por padrão', () => {
    const Camisa = require('../js/camisa/modelo.js');
    const base = Camisa.padrao();
    assert.equal(base.frente.logo.ativo, true);
    assert.equal(base.frente.logoLiga.ativo, false);

    const n = Camisa.normalizar({ frente: { logo: { ativo: 'sim' }, logoLiga: { ativo: true, x: 150, escala: 9 } } });
    assert.equal(n.frente.logo.ativo, true);
    assert.equal(n.frente.logoLiga.ativo, true);
    assert.equal(n.frente.logoLiga.x, 100);
    assert.ok(n.frente.logoLiga.escala <= Camisa.ESCALA_MAX);
  });

  it('renderiza um, os dois ou nenhum logo conforme as flags', () => {
    const Camisa = require('../js/camisa/modelo.js');
    const Render = require('../js/camisa/render.js');
    const doc = criarDocSvgFake();
    const casos = [
      [true, false], [false, true], [true, true], [false, false]
    ];
    for (const [duda, liga] of casos) {
      const svg = doc.createElement('svg');
      svg.ownerDocument = doc;
      Render.renderizar(svg, Camisa.normalizar({ frente: { logo: { ativo: duda }, logoLiga: { ativo: liga } } }), 'frente');
      assert.equal(Boolean(svg.querySelector('[data-arrastavel="logo"]')), duda);
      assert.equal(Boolean(svg.querySelector('[data-arrastavel="logoLiga"]')), liga);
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
  for (const nome of ['design', 'cores', 'texto', 'logo']) {
    const btn = doc.createElement('button');
    btn.setAttribute('data-aba-alvo', nome);
    abas.appendChild(btn);
    const painel = doc.createElement('div');
    painel.setAttribute('data-aba-painel', nome);
    abaCorpo.appendChild(painel);
  }
  body.appendChild(abas);
  body.appendChild(abaCorpo);

  return { doc, visorInner, zoomTexto, abaCorpo, abas };
}

describe('Duda.CamisaUI — zoom fixo e painel com scroll interno', () => {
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

  it('CSS mantém palco e painel com altura fixa igual e scroll interno no corpo das abas', () => {
    const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'camisa.css'), 'utf8');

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
