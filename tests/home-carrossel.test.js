'use strict';

const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

function criarNo(tag, doc) {
  const attrs = new Map();
  const classes = new Set();
  const listeners = new Map();
  const el = {
    ownerDocument: doc,
    tagName: tag.toUpperCase(),
    textContent: '',
    hidden: false,
    children: [],
    style: {},
    dataset: {},
    classList: {
      add(...cs) { cs.forEach((c) => classes.add(c)); },
      remove(...cs) { cs.forEach((c) => classes.delete(c)); },
      toggle(c, force) {
        const ativo = force === undefined ? !classes.has(c) : Boolean(force);
        if (ativo) classes.add(c); else classes.delete(c);
        return ativo;
      },
      contains(c) { return classes.has(c); }
    },
    set className(v) {
      classes.clear();
      String(v).split(/\s+/).filter(Boolean).forEach((c) => classes.add(c));
    },
    get className() { return Array.from(classes).join(' '); },
    set innerHTML(v) {
      if (v === '') el.children = [];
      el._innerHTML = v;
    },
    get innerHTML() { return el._innerHTML || ''; },
    appendChild(child) {
      el.children.push(child);
      if (child.id && doc) doc._ids.set(child.id, child);
      return child;
    },
    setAttribute(k, v) {
      attrs.set(k, String(v));
      if (k === 'id') {
        el.id = String(v);
        if (doc) doc._ids.set(el.id, el);
      }
    },
    getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
    removeAttribute(k) { attrs.delete(k); },
    addEventListener(t, fn) {
      if (!listeners.has(t)) listeners.set(t, []);
      listeners.get(t).push(fn);
    },
    dispatchEvent(evt) {
      for (const fn of listeners.get(evt.type) || []) fn(evt);
    },
    querySelectorAll(sel) {
      const out = [];
      (function walk(n) {
        for (const c of n.children) {
          if (!c.classList) continue;
          if (sel.startsWith('.') && c.classList.contains(sel.slice(1))) out.push(c);
          else if (sel === '[data-carrossel]' && c.getAttribute('data-carrossel') !== null) out.push(c);
          else if (c.tagName && c.tagName.toLowerCase() === sel.toLowerCase()) out.push(c);
          walk(c);
        }
      })(el);
      return out;
    },
    querySelector(sel) { return el.querySelectorAll(sel)[0] || null; }
  };
  return el;
}

function criarDoc() {
  const doc = {
    _ids: new Map(),
    body: null,
    createElement(tag) { return criarNo(tag, doc); },
    createTextNode(txt) { return { textContent: String(txt), children: [] }; },
    getElementById(id) { return doc._ids.get(id) || null; },
    querySelectorAll(sel) { return doc.body.querySelectorAll(sel); }
  };
  doc.body = criarNo('body', doc);
  return doc;
}

describe('Duda.Carrossel, Duda.Home (Escolinha + Unidades + Idealizadora) e Sprites', () => {
  beforeEach(() => {
    delete require.cache[require.resolve('../js/conteudo.js')];
    delete require.cache[require.resolve('../js/core/home.js')];
    delete globalThis.Duda;
  });

  it('carrossel com 1 slide marca .carrossel--unico e com múltiplos slides navega e cicla', () => {
    const Carrossel = require('../js/core/carrossel.js');
    const doc = criarDoc();

    const unico = doc.createElement('div');
    unico.setAttribute('data-carrossel', '');
    const trilho1 = doc.createElement('div');
    trilho1.className = 'carrossel-trilho';
    trilho1.appendChild(doc.createElement('div'));
    unico.appendChild(trilho1);
    doc.body.appendChild(unico);

    const api1 = Carrossel.montarCarrossel(unico);
    assert.equal(api1.total, 1);
    assert.equal(unico.classList.contains('carrossel--unico'), true);

    const multi = doc.createElement('div');
    multi.setAttribute('data-carrossel', '');
    multi.setAttribute('data-intervalo', '60000');
    const trilho2 = doc.createElement('div');
    trilho2.className = 'carrossel-trilho';
    const s1 = doc.createElement('div');
    const s2 = doc.createElement('div');
    trilho2.appendChild(s1);
    trilho2.appendChild(s2);
    multi.appendChild(trilho2);
    doc.body.appendChild(multi);

    const api2 = Carrossel.montarCarrossel(multi);
    assert.equal(api2.total, 2);
    api2.irPara(1, true);
    assert.equal(trilho2.style.transform, 'translateX(-100%)');
    api2.parar();
  });

  it('Duda.Home renderiza banner institucional, escolinha (4 momentos + ODS), 3 unidades + polos e idealizadora', () => {
    globalThis.Duda = globalThis.Duda || {};
    globalThis.Duda.Conteudo = require('../js/conteudo.js');
    const Home = require('../js/core/home.js');
    const doc = criarDoc();

    for (const id of ['hero-escolinha-conteudo', 'home-escolinha', 'home-unidades', 'home-idealizadora']) {
      const div = doc.createElement('div');
      div.setAttribute('id', id);
      doc.body.appendChild(div);
    }

    Home.montarHome(doc);

    const secBannerEsc = doc.getElementById('hero-escolinha-conteudo');
    const secEsc = doc.getElementById('home-escolinha');
    const secUni = doc.getElementById('home-unidades');
    const secIdeal = doc.getElementById('home-idealizadora');

    assert.ok(secBannerEsc.children.length > 0, 'deve preencher o banner institucional de A Escolinha na Home');
    assert.equal(secEsc.querySelectorAll('.momento').length, 4);
    assert.equal(secUni.querySelectorAll('.unidade-card').length, 3);
    assert.ok(secUni.querySelectorAll('.polo-item').length >= 6);
    assert.ok(secIdeal.querySelector('.ideal-foto'));
    assert.equal(secIdeal.querySelector('.numeros'), null, 'idealizadora mostra só a foto, sem cards de números');
  });

  it('minigame e sprites não usam cor preta (#000000 / black)', () => {
    const Sprites = require('../js/game/sprites.js');
    const tokensCss = fs.readFileSync(path.join(__dirname, '..', 'css', 'tokens.css'), 'utf8');

    assert.ok(!/--cor-jogo-fundo:\s*#000/i.test(tokensCss));
    assert.match(tokensCss, /--cor-jogo-fundo:\s*#0f2e1f/i);

    for (const [nome, sprite] of Object.entries(Sprites.SPRITES)) {
      for (const [chave, cor] of Object.entries(sprite.paleta)) {
        assert.notEqual(cor.toLowerCase(), '#000000', `${nome}.${chave} não pode ser preto`);
        assert.notEqual(cor.toLowerCase(), '#000', `${nome}.${chave} não pode ser preto`);
        assert.notEqual(cor.toLowerCase(), 'black', `${nome}.${chave} não pode ser preto`);
      }
    }
  });
});
