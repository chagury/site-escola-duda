'use strict';

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');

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
    documentElement: { dataset: {} },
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

describe('Duda.Conteudo e Duda.Header', () => {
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

  it('PAGINAS contém as 5 subpáginas na ordem exata da spec', () => {
    const Header = require('../js/core/header.js');
    assert.deepEqual(
      Header.PAGINAS.map((p) => p.titulo),
      ['A escolinha', 'Agendar aula', 'Minha Camisa', 'Contato', 'Outros Projetos']
    );
    assert.deepEqual(
      Header.PAGINAS.map((p) => p.href),
      ['escolinha.html', 'agendar.html', 'camisa.html', 'contato.html', 'projetos.html']
    );
  });

  it('linkWhatsApp gera URL wa.me com DDI 55 e dados codificados', () => {
    const Header = require('../js/core/header.js');
    const url = Header.linkWhatsApp('11999998888', {
      nome: 'Maria Eduarda',
      idade: '14',
      dia: 'Terça e Quinta',
      horario: '18:30'
    });
    assert.ok(url.startsWith('https://wa.me/55'), `URL inesperada: ${url}`);
    assert.ok(url.includes(encodeURIComponent('Maria Eduarda')));
    assert.ok(url.includes(encodeURIComponent('14')));
    assert.ok(url.includes(encodeURIComponent('Terça e Quinta')));
    assert.ok(url.includes(encodeURIComponent('18:30')));

    const urlComDdi = Header.linkWhatsApp('+55 (11) 99999-8888', {
      nome: 'Ana',
      idade: '12',
      dia: 'Sábado',
      horario: '09:00'
    });
    assert.ok(urlComDdi.startsWith('https://wa.me/5511999998888?text='));
    assert.ok(!urlComDdi.startsWith('https://wa.me/5555'));

    assert.equal(Header.linkWhatsApp('11999998888'), 'https://wa.me/5511999998888');
  });

  it('Conteudo expõe dados da escola, Instagram oficial, horários e projeto LFFSB', () => {
    const Conteudo = require('../js/conteudo.js');
    assert.equal(typeof Conteudo.escola.nome, 'string');
    assert.equal(Conteudo.escola.instagram, 'https://www.instagram.com/escoladaduda.futfeminino/');
    assert.equal(Conteudo.escola.instagramHandle, '@escoladaduda.futfeminino');
    assert.ok(Array.isArray(Conteudo.escola.diasDisponiveis) && Conteudo.escola.diasDisponiveis.length > 0);
    assert.ok(Array.isArray(Conteudo.escola.horariosDisponiveis) && Conteudo.escola.horariosDisponiveis.length > 0);
    assert.ok(Array.isArray(Conteudo.escola.sobre) && Conteudo.escola.sobre.length > 0);
    assert.ok(Conteudo.projetos.some((p) => p.url === 'https://www.lffsb.com.br/'));
    assert.ok(Conteudo.redes.some((r) => r.url === 'https://www.instagram.com/escoladaduda.futfeminino/'));
  });

  it('montarHeader renderiza nav, dropdown com 4 classes + Refazer quiz e atualiza tema ao selecionar', () => {
    const Tema = require('../js/core/tema.js');
    const Header = require('../js/core/header.js');
    const doc = criarDocFake();

    Header.montarHeader(doc, 'escolinha.html');

    const topo = doc.getElementById('topo');
    const linksNav = topo.querySelectorAll('.nav-lista a');
    assert.equal(linksNav.length, 5);
    assert.equal(linksNav[0].getAttribute('aria-current'), 'page');
    assert.equal(linksNav[1].getAttribute('aria-current'), null);

    const itensClasse = topo.querySelectorAll('[data-classe-opcao]');
    assert.equal(itensClasse.length, 4);

    const linkRefazer = topo.querySelector('a[href="index.html#quiz"]');
    assert.ok(linkRefazer, 'deve incluir link Refazer quiz para index.html#quiz');

    const btnMaestra = itensClasse.find((el) => el.dataset.classeOpcao === 'maestra');
    assert.ok(btnMaestra);
    btnMaestra.click();

    assert.equal(Tema.obterClasse(), 'maestra');
    assert.equal(doc.documentElement.dataset.classe, 'maestra');
  });

  it('menu-toggle alterna .nav-principal.aberto e aria-expanded', () => {
    const Header = require('../js/core/header.js');
    const doc = criarDocFake();
    Header.montarHeader(doc, 'index.html');

    const topo = doc.getElementById('topo');
    const btnMenu = topo.querySelector('.menu-toggle');
    const nav = topo.querySelector('.nav-principal');

    assert.equal(nav.classList.contains('aberto'), false);
    assert.equal(btnMenu.getAttribute('aria-expanded'), 'false');

    btnMenu.click();
    assert.equal(nav.classList.contains('aberto'), true);
    assert.equal(btnMenu.getAttribute('aria-expanded'), 'true');

    btnMenu.click();
    assert.equal(nav.classList.contains('aberto'), false);
    assert.equal(btnMenu.getAttribute('aria-expanded'), 'false');
  });

  it('dropdown abre no trigger e fecha em clique fora ou tecla Escape', () => {
    const Header = require('../js/core/header.js');
    const doc = criarDocFake();
    Header.montarHeader(doc, 'index.html');

    const topo = doc.getElementById('topo');
    const dropdown = topo.querySelector('.classe-dropdown');
    const trigger = topo.querySelector('.classe-trigger');
    const elementoFora = doc.createElement('div');

    assert.equal(dropdown.classList.contains('aberto'), false);
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');

    trigger.click();
    assert.equal(dropdown.classList.contains('aberto'), true);
    assert.equal(trigger.getAttribute('aria-expanded'), 'true');

    doc.dispatchEvent({ type: 'click', target: elementoFora });
    assert.equal(dropdown.classList.contains('aberto'), false);
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');

    trigger.click();
    assert.equal(dropdown.classList.contains('aberto'), true);
    doc.dispatchEvent({ type: 'keydown', key: 'Escape' });
    assert.equal(dropdown.classList.contains('aberto'), false);
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');
  });

  it('montarHeader inicia com a classe já salva no localStorage', () => {
    const Tema = require('../js/core/tema.js');
    const Header = require('../js/core/header.js');
    Tema.salvarClasse('paredao');

    const doc = criarDocFake();
    Header.montarHeader(doc, 'index.html');

    const topo = doc.getElementById('topo');
    assert.equal(topo.querySelector('.classe-trigger-icone'), null);
    assert.equal(topo.querySelector('.classe-trigger-nome').textContent, 'Paredão');

    const opcaoParedao = topo.querySelector('[data-classe-opcao="paredao"]');
    assert.equal(opcaoParedao.querySelector('.classe-opcao-icone'), null);
    assert.equal(opcaoParedao.querySelector('.classe-opcao-texto').textContent, 'Paredão (Goleira)');
    assert.equal(opcaoParedao.classList.contains('ativo'), true);
    assert.equal(opcaoParedao.getAttribute('aria-current'), 'true');
  });

  it('em protocolo file://, links internos do header acompanham a classe atual ao montar e ao trocar', () => {
    const originalLocation = Object.getOwnPropertyDescriptor(globalThis, 'location');
    try {
      Object.defineProperty(globalThis, 'location', {
        value: { protocol: 'file:', search: '', pathname: '/escolinha.html', hash: '' },
        configurable: true,
        writable: true
      });

      const Tema = require('../js/core/tema.js');
      const Header = require('../js/core/header.js');
      Tema.salvarClasse('paredao');

      const doc = criarDocFake();
      const linkMain = doc.createElement('a');
      linkMain.setAttribute('href', 'agendar.html');
      doc.body.appendChild(linkMain);
      doc.querySelectorAll = (sel) => doc.body.querySelectorAll(sel);

      Header.montarHeader(doc, 'escolinha.html');

      const topo = doc.getElementById('topo');
      const linksNav = topo.querySelectorAll('.nav-lista a');
      assert.equal(linksNav[1].getAttribute('href'), 'agendar.html?classe=paredao');
      assert.equal(linkMain.getAttribute('href'), 'agendar.html?classe=paredao');

      const btnXerifa = topo.querySelector('[data-classe-opcao="xerifa"]');
      btnXerifa.click();

      assert.equal(linksNav[1].getAttribute('href'), 'agendar.html?classe=xerifa');
      assert.equal(linkMain.getAttribute('href'), 'agendar.html?classe=xerifa');
      const linkRefazer = topo.querySelector('.classe-refazer');
      assert.equal(linkRefazer.getAttribute('href'), 'index.html?classe=xerifa#quiz');
    } finally {
      if (originalLocation) {
        Object.defineProperty(globalThis, 'location', originalLocation);
      } else {
        delete globalThis.location;
      }
    }
  });
});
