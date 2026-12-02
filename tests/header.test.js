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

function criarElementoFake(tag, doc) {
  const atributos = new Map();
  const classes = new Set();
  const listeners = new Map();
  const el = {
    tagName: tag.toUpperCase(),
    id: '',
    textContent: '',
    href: '',
    type: '',
    style: {},
    children: [],
    parentNode: null,
    dataset: {},
    classList: {
      add() {
        for (let i = 0; i < arguments.length; i += 1) classes.add(arguments[i]);
      },
      remove() {
        for (let i = 0; i < arguments.length; i += 1) classes.delete(arguments[i]);
      },
      toggle(nome, force) {
        if (force === true) {
          classes.add(nome);
          return true;
        }
        if (force === false) {
          classes.delete(nome);
          return false;
        }
        if (classes.has(nome)) {
          classes.delete(nome);
          return false;
        }
        classes.add(nome);
        return true;
      },
      contains(nome) {
        return classes.has(nome);
      }
    },
    set className(valor) {
      classes.clear();
      String(valor)
        .split(/\s+/)
        .filter(Boolean)
        .forEach((c) => classes.add(c));
    },
    get className() {
      return Array.from(classes).join(' ');
    },
    set innerHTML(valor) {
      if (valor === '') {
        el.children = [];
      }
      el._innerHTML = valor;
    },
    get innerHTML() {
      return el._innerHTML || '';
    },
    appendChild(filho) {
      filho.parentNode = el;
      el.children.push(filho);
      if (filho.id && doc && doc._ids) {
        doc._ids.set(filho.id, filho);
      }
      return filho;
    },
    setAttribute(nome, valor) {
      atributos.set(nome, String(valor));
      if (nome === 'id') {
        el.id = String(valor);
        if (doc && doc._ids) doc._ids.set(el.id, el);
      }
      if (nome === 'href') {
        el.href = String(valor);
      }
    },
    getAttribute(nome) {
      return atributos.has(nome) ? atributos.get(nome) : null;
    },
    removeAttribute(nome) {
      atributos.delete(nome);
    },
    addEventListener(evento, fn) {
      if (!listeners.has(evento)) listeners.set(evento, []);
      listeners.get(evento).push(fn);
    },
    dispatchEvent(evt) {
      const lista = listeners.get(evt.type) || [];
      for (const fn of lista) fn(evt);
    },
    click() {
      el.dispatchEvent({
        type: 'click',
        target: el,
        preventDefault() {},
        stopPropagation() {}
      });
    },
    contains(alvo) {
      if (alvo === el) return true;
      return el.children.some((c) => c.contains(alvo));
    },
    querySelectorAll(seletor) {
      const partes = seletor.trim().split(/\s+/);
      let atuais = [el];
      for (const parte of partes) {
        const proximos = [];
        for (const raiz of atuais) {
          (function percorrer(no) {
            for (const filho of no.children) {
              if (casaSeletor(filho, parte)) proximos.push(filho);
              percorrer(filho);
            }
          })(raiz);
        }
        atuais = proximos;
      }
      return atuais;
    },
    querySelector(seletor) {
      return el.querySelectorAll(seletor)[0] || null;
    }
  };
  return el;
}

function casaSeletor(el, seletor) {
  const attrMatch = seletor.match(/^([a-zA-Z0-9_-]*)\[([^=\]]+)(?:=["']?([^"'\]]*)["']?)?\]$/);
  if (attrMatch) {
    const [, tag, chave, esperadoRaw] = attrMatch;
    if (tag && el.tagName.toLowerCase() !== tag.toLowerCase()) return false;
    const esperado = esperadoRaw !== undefined ? esperadoRaw : null;
    if (chave.startsWith('data-')) {
      const prop = chave.slice(5).replace(/-([a-z])/g, (_, l) => l.toUpperCase());
      return esperado === null ? el.dataset[prop] !== undefined : el.dataset[prop] === esperado;
    }
    const atual = el.getAttribute(chave);
    return esperado === null ? atual !== null : atual === esperado;
  }
  if (seletor.startsWith('#')) return el.id === seletor.slice(1);
  if (seletor.startsWith('.')) return el.classList.contains(seletor.slice(1));
  return el.tagName.toLowerCase() === seletor.toLowerCase();
}

function criarDocFake() {
  const ids = new Map();
  const docListeners = new Map();
  const doc = {
    _ids: ids,
    documentElement: {
      dataset: {},
      setAttribute(k, v) { if (k === 'data-profile') this.dataset.profile = v; },
      removeAttribute(k) { if (k === 'data-profile') delete this.dataset.profile; }
    },
    body: null,
    createElement(tag) {
      return criarElementoFake(tag, doc);
    },
    createElementNS(_ns, tag) {
      return criarElementoFake(tag, doc);
    },
    getElementById(id) {
      return ids.get(id) || null;
    },
    addEventListener(evento, fn) {
      if (!docListeners.has(evento)) docListeners.set(evento, []);
      docListeners.get(evento).push(fn);
    },
    dispatchEvent(evt) {
      const lista = docListeners.get(evt.type) || [];
      for (const fn of lista) fn(evt);
    }
  };
  const header = criarElementoFake('header', doc);
  header.setAttribute('id', 'topo');
  doc.body = criarElementoFake('body', doc);
  doc.body.appendChild(header);
  return doc;
}

describe('Duda.Conteudo e Duda.Header — Nova Arquitetura e Perfis', () => {
  let originalLocalStorage;

  beforeEach(() => {
    delete require.cache[require.resolve('../js/conteudo.js')];
    delete require.cache[require.resolve('../js/core/tema.js')];
    delete require.cache[require.resolve('../js/core/header.js')];
    delete globalThis.Duda;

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

  it('PAGINAS remove escolinha/projetos separados, substitui Agendar aula por Inscrições e inclui Unidades e Notícias', () => {
    const Header = require('../js/core/header.js');
    const hrefs = Header.PAGINAS.map((p) => p.href);
    const titulos = Header.PAGINAS.map((p) => p.titulo);

    assert.ok(!hrefs.includes('escolinha.html'), 'escolinha.html não deve existir no menu');
    assert.ok(!hrefs.includes('projetos.html'), 'projetos.html não deve existir no menu');
    assert.ok(!hrefs.includes('agendar.html'), 'agendar.html deve ser substituído por inscricoes.html');

    assert.deepEqual(titulos, ['Início', 'Unidades', 'Inscrições', 'Notícias', 'Minha Camisa', 'Contato']);
    assert.deepEqual(hrefs, ['index.html', 'index.html#unidades', 'inscricoes.html', 'noticias.html', 'camisa.html', 'contato.html']);
  });

  it('linkWhatsApp gera URL wa.me com DDI 55 para inscrição completa ou contato direto', () => {
    const Header = require('../js/core/header.js');
    const url = Header.linkWhatsApp('51 999813693', {
      nome: 'Maria',
      sobrenome: 'Silva',
      email: 'maria@exemplo.com',
      unidade: 'Unidade Zona Sul — Prime Sports',
      mensagem: 'Quero inscrever minha filha no sub-13'
    });
    assert.ok(url.startsWith('https://wa.me/5551999813693?text='), `URL inesperada: ${url}`);
    assert.ok(url.includes(encodeURIComponent('Maria Silva')));
    assert.ok(url.includes(encodeURIComponent('maria@exemplo.com')));
    assert.ok(url.includes(encodeURIComponent('Unidade Zona Sul')));

    assert.equal(Header.linkWhatsApp('51999813693'), 'https://wa.me/5551999813693');
  });

  it('Conteudo contém todas as informações de soccer-school-woman, unidades-ssw, inscricoes-ssw e blog/escola-da-duda com imagens locais', () => {
    const Conteudo = require('../js/conteudo.js');

    // Contatos reais LFFSB / SSW
    assert.equal(Conteudo.escola.whatsapp, '5551999813693');
    assert.equal(Conteudo.escola.email, 'ligadefutebolfemininosulb@gmail.com');
    assert.equal(Conteudo.escola.instagram, 'https://www.instagram.com/escoladaduda.futfeminino/');

    // Escolinha (soccer-school-woman)
    assert.equal(Conteudo.escolinha.objetivos.length, 6);
    assert.equal(Conteudo.escolinha.momentos.length, 4);
    assert.match(Conteudo.escolinha.ods, /Agenda 2030 da ONU/i);

    // Unidades (unidades-ssw)
    assert.ok(Conteudo.unidades && Array.isArray(Conteudo.unidades.principais));
    assert.equal(Conteudo.unidades.principais.length, 3);
    const nomesUnidades = Conteudo.unidades.principais.map((u) => u.subtitulo + ' ' + u.nome).join(' | ');
    assert.match(nomesUnidades, /PRIME SPORTS/i);
    assert.match(nomesUnidades, /HD SPORTS/i);
    assert.match(nomesUnidades, /GRÊMIO NÁUTICO GAÚCHO/i);
    for (const u of Conteudo.unidades.principais) {
      assert.ok(fs.existsSync(path.join(__dirname, '..', u.foto)), `Foto de unidade ausente: ${u.foto}`);
    }
    assert.ok(Array.isArray(Conteudo.unidades.outrosPolos) && Conteudo.unidades.outrosPolos.length >= 6);

    // Inscrições (inscricoes-ssw)
    assert.ok(Conteudo.inscricoes && Array.isArray(Conteudo.inscricoes.diferenciais));
    assert.equal(Conteudo.inscricoes.diferenciais.length, 9);
    assert.ok(Conteudo.inscricoes.diferenciais.some((d) => /2x na semana/i.test(d)));
    assert.ok(Conteudo.inscricoes.diferenciais.some((d) => /goleiras/i.test(d)));
    assert.ok(Conteudo.inscricoes.diferenciais.some((d) => /universidades americanas/i.test(d)));
    assert.ok(Conteudo.inscricoes.diferenciais.some((d) => /base dos clubes/i.test(d)));
    assert.ok(fs.existsSync(path.join(__dirname, '..', Conteudo.inscricoes.foto)));

    // Notícias (blog/categories/escola-da-duda)
    assert.ok(Array.isArray(Conteudo.noticias));
    assert.equal(Conteudo.noticias.length, 4);
    for (const n of Conteudo.noticias) {
      assert.ok(n.titulo && n.resumo && n.data && n.leitura);
      assert.ok(Array.isArray(n.conteudo) && n.conteudo.length > 0);
      assert.ok(fs.existsSync(path.join(__dirname, '..', n.imagem)), `Imagem de notícia ausente: ${n.imagem}`);
    }
  });

  it('montarHeader renderiza nav atualizado, dropdown de Perfil com os 5 perfis + Refazer quiz e atualiza data-profile ao selecionar', () => {
    const Tema = require('../js/core/tema.js');
    const Header = require('../js/core/header.js');
    const doc = criarDocFake();

    Header.montarHeader(doc, 'inscricoes.html');

    const topo = doc.getElementById('topo');
    const linksNav = topo.querySelectorAll('.nav-lista a');
    assert.equal(linksNav.length, 6);
    assert.equal(linksNav[2].getAttribute('aria-current'), 'page');

    const triggerNome = topo.querySelector('.perfil-trigger-nome');
    assert.ok(triggerNome);
    assert.equal(triggerNome.textContent, 'Perfil');

    const itensPerfil = topo.querySelectorAll('[data-perfil-opcao]');
    assert.equal(itensPerfil.length, 5);

    const linkRefazer = topo.querySelector('a[href="index.html#quiz"]');
    assert.ok(linkRefazer, 'deve incluir link Refazer quiz para index.html#quiz');

    const btnDiversao = itensPerfil.find((el) => el.dataset.perfilOpcao === 'diversao');
    assert.ok(btnDiversao);
    btnDiversao.click();

    assert.equal(Tema.obterPerfil(), 'diversao');
    assert.equal(doc.documentElement.dataset.profile, 'diversao');
    assert.equal(triggerNome.textContent, 'Pura Diversão');
  });

  it('dropdown de perfil abre no trigger e fecha em clique fora ou tecla Escape', () => {
    const Header = require('../js/core/header.js');
    const doc = criarDocFake();
    Header.montarHeader(doc, 'index.html');

    const topo = doc.getElementById('topo');
    const dropdown = topo.querySelector('.perfil-dropdown');
    const trigger = topo.querySelector('.perfil-trigger');
    const elementoFora = doc.createElement('div');

    assert.equal(dropdown.classList.contains('aberto'), false);
    trigger.click();
    assert.equal(dropdown.classList.contains('aberto'), true);

    doc.dispatchEvent({ type: 'click', target: elementoFora });
    assert.equal(dropdown.classList.contains('aberto'), false);

    trigger.click();
    assert.equal(dropdown.classList.contains('aberto'), true);
    doc.dispatchEvent({ type: 'keydown', key: 'Escape' });
    assert.equal(dropdown.classList.contains('aberto'), false);
  });

  it('em protocolo file://, links internos do header acompanham o perfil atual (?perfil=...)', () => {
    const originalLocation = Object.getOwnPropertyDescriptor(globalThis, 'location');
    try {
      Object.defineProperty(globalThis, 'location', {
        value: { protocol: 'file:', search: '', pathname: '/noticias.html', hash: '' },
        configurable: true,
        writable: true
      });

      const Tema = require('../js/core/tema.js');
      const Header = require('../js/core/header.js');
      Tema.salvarPerfil('uniao');

      const doc = criarDocFake();
      const linkMain = doc.createElement('a');
      linkMain.setAttribute('href', 'inscricoes.html');
      doc.body.appendChild(linkMain);
      doc.querySelectorAll = (sel) => doc.body.querySelectorAll(sel);

      Header.montarHeader(doc, 'noticias.html');

      const topo = doc.getElementById('topo');
      const linksNav = topo.querySelectorAll('.nav-lista a');
      assert.equal(linksNav[1].getAttribute('href'), 'index.html?perfil=uniao#unidades');
      assert.equal(linksNav[2].getAttribute('href'), 'inscricoes.html?perfil=uniao');
      assert.equal(linkMain.getAttribute('href'), 'inscricoes.html?perfil=uniao');

      const btnSonho = topo.querySelector('[data-perfil-opcao="sonho"]');
      btnSonho.click();

      assert.equal(linksNav[2].getAttribute('href'), 'inscricoes.html?perfil=sonho');
      assert.equal(linkMain.getAttribute('href'), 'inscricoes.html?perfil=sonho');
    } finally {
      if (originalLocation) {
        Object.defineProperty(globalThis, 'location', originalLocation);
      } else {
        delete globalThis.location;
      }
    }
  });
});
