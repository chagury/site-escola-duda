'use strict';

const { describe, it } = require('node:test');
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

describe('Duda.Carrossel, Duda.Home e identidade verde sem preto no minigame', () => {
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
    assert.equal(unico.querySelector('.carrossel-controles'), null);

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
    assert.equal(multi.classList.contains('carrossel--unico'), false);
    assert.equal(s1.getAttribute('aria-hidden'), 'false');
    assert.equal(s2.getAttribute('aria-hidden'), 'true');

    api2.irPara(1, true);
    assert.equal(trilho2.style.transform, 'translateX(-100%)');
    assert.equal(s2.getAttribute('aria-hidden'), 'false');
    api2.irPara(2, true);
    assert.equal(trilho2.style.transform, 'translateX(0%)');
    api2.parar();
  });

  it('Duda.Home renderiza escolinha (4 momentos + objetivos) e idealizadora Duda a partir de Conteudo', () => {
    globalThis.Duda = globalThis.Duda || {};
    globalThis.Duda.Conteudo = require('../js/conteudo.js');
    const Home = require('../js/core/home.js');
    const doc = criarDoc();

    const secEsc = doc.createElement('div');
    secEsc.setAttribute('id', 'home-escolinha');
    const secIdeal = doc.createElement('div');
    secIdeal.setAttribute('id', 'home-idealizadora');
    doc.body.appendChild(secEsc);
    doc.body.appendChild(secIdeal);

    Home.montarHome(doc);

    assert.equal(secEsc.querySelectorAll('.momento').length, 4);
    assert.ok(secEsc.querySelectorAll('.numero').length >= 3);
    assert.ok(secIdeal.querySelector('.ideal-logo'));
    assert.ok(secIdeal.querySelectorAll('.numero').length >= 3);
  });

  it('CSS alinha .numero pelo topo (flex-start) para manter os valores no mesmo nível mesmo com rótulos de 1 ou 2 linhas', () => {
    const homeCss = fs.readFileSync(path.join(__dirname, '..', 'css', 'home.css'), 'utf8');
    const m = homeCss.match(/^\s*\.numero\s*\{([^}]*)\}/m);
    assert.ok(m, 'deve definir .numero em css/home.css');
    assert.match(m[1], /display\s*:\s*flex/);
    assert.match(m[1], /flex-direction\s*:\s*column/);
    assert.match(m[1], /justify-content\s*:\s*flex-start/);
    assert.doesNotMatch(m[1], /justify-content\s*:\s*center/);
  });

  it('minigame e sprites não usam cor preta (#000000 / black)', () => {
    const Sprites = require('../js/game/sprites.js');
    const tokensCss = fs.readFileSync(path.join(__dirname, '..', 'css', 'tokens.css'), 'utf8');

    assert.ok(!/--cor-jogo-fundo:\s*#000/i.test(tokensCss));
    assert.match(tokensCss, /--cor-jogo-fundo:\s*#0f2e1f/i);
    assert.match(tokensCss, /--cor-jogo-palco:\s*#0a2015/i);

    for (const [nome, sprite] of Object.entries(Sprites.SPRITES)) {
      for (const [chave, cor] of Object.entries(sprite.paleta)) {
        assert.notEqual(cor.toLowerCase(), '#000000', `${nome}.${chave} não pode ser preto`);
        assert.notEqual(cor.toLowerCase(), '#000', `${nome}.${chave} não pode ser preto`);
        assert.notEqual(cor.toLowerCase(), 'black', `${nome}.${chave} não pode ser preto`);
        assert.notEqual(cor.toLowerCase(), '#181824', `${nome}.${chave} deve usar contorno verde escuro`);
      }
    }
  });
});
