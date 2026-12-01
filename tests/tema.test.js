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

describe('Duda.Tema', () => {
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

  it('expõe exatamente as 4 classes esperadas com metadados completos', () => {
    const Tema = require('../js/core/tema.js');
    assert.equal(Array.isArray(Tema.CLASSES), true);
    assert.deepEqual(
      Tema.CLASSES.map((c) => c.id),
      ['paredao', 'xerifa', 'maestra', 'artilheira']
    );
    for (const classe of Tema.CLASSES) {
      assert.equal(typeof classe.nome, 'string');
      assert.ok(classe.nome.length > 0);
      assert.equal(typeof classe.posicao, 'string');
      assert.ok(classe.posicao.length > 0);
      assert.equal(classe.icone, undefined);
      assert.equal(typeof classe.descricao, 'string');
      assert.ok(classe.descricao.length > 0);
    }
  });

  it('valida corretamente ids de classe', () => {
    const Tema = require('../js/core/tema.js');
    assert.equal(Tema.classeValida('xerifa'), true);
    assert.equal(Tema.classeValida('paredao'), true);
    assert.equal(Tema.classeValida('maestra'), true);
    assert.equal(Tema.classeValida('artilheira'), true);
    assert.equal(Tema.classeValida('xyz'), false);
    assert.equal(Tema.classeValida('padrao'), false);
    assert.equal(Tema.classeValida(null), false);
    assert.equal(Tema.classeValida(123), false);
  });

  it('obterClasse retorna padrao quando storage contém valor inválido', () => {
    const Tema = require('../js/core/tema.js');
    globalThis.localStorage.setItem('duda.classe', JSON.stringify('xyz'));
    assert.equal(Tema.obterClasse(), 'padrao');
  });

  it('obterClasse retorna padrao quando storage contém texto cru inválido', () => {
    const Tema = require('../js/core/tema.js');
    globalThis.localStorage.setItem('duda.classe', 'xyz');
    assert.equal(Tema.obterClasse(), 'padrao');
  });

  it('salvarClasse persiste classe válida em duda.classe e ignora inválidas', () => {
    const Tema = require('../js/core/tema.js');
    Tema.salvarClasse('maestra');
    assert.equal(Tema.obterClasse(), 'maestra');
    assert.equal(globalThis.localStorage.getItem('duda.classe'), JSON.stringify('maestra'));

    Tema.salvarClasse('invalida');
    assert.equal(Tema.obterClasse(), 'maestra');
  });

  it('aplicarTema seta dataset.classe no documentElement do documento passado', () => {
    const Tema = require('../js/core/tema.js');
    const fakeDoc = { documentElement: { dataset: {} } };

    Tema.aplicarTema(fakeDoc);
    assert.equal(fakeDoc.documentElement.dataset.classe, 'padrao');

    Tema.salvarClasse('artilheira');
    Tema.aplicarTema(fakeDoc);
    assert.equal(fakeDoc.documentElement.dataset.classe, 'artilheira');
  });

  it('lê classe da query string (?classe=...) mesmo com localStorage vazio e permite trocar depois', () => {
    const originalLocation = Object.getOwnPropertyDescriptor(globalThis, 'location');
    try {
      Object.defineProperty(globalThis, 'location', {
        value: { protocol: 'file:', search: '?classe=paredao', pathname: '/agendar.html', hash: '' },
        configurable: true,
        writable: true
      });

      const Tema = require('../js/core/tema.js');
      const fakeDoc = { documentElement: { dataset: {} } };

      Tema.aplicarTema(fakeDoc);
      assert.equal(Tema.obterClasse(), 'paredao');
      assert.equal(fakeDoc.documentElement.dataset.classe, 'paredao');
      assert.equal(globalThis.localStorage.getItem('duda.classe'), JSON.stringify('paredao'));

      // Trocar de classe na mesma página não pode ser sobrescrito pelo ?classe= antigo
      Tema.salvarClasse('xerifa');
      assert.equal(Tema.obterClasse(), 'xerifa');
    } finally {
      if (originalLocation) {
        Object.defineProperty(globalThis, 'location', originalLocation);
      } else {
        delete globalThis.location;
      }
    }
  });

  it('aplicarClasseEmUrl propaga classe apenas em links internos .html preservando hash e outros params', () => {
    const Tema = require('../js/core/tema.js');
    assert.equal(Tema.aplicarClasseEmUrl('agendar.html', 'paredao'), 'agendar.html?classe=paredao');
    assert.equal(Tema.aplicarClasseEmUrl('index.html#quiz', 'paredao'), 'index.html?classe=paredao#quiz');
    assert.equal(Tema.aplicarClasseEmUrl('agendar.html?foo=1#topo', 'maestra'), 'agendar.html?foo=1&classe=maestra#topo');
    assert.equal(Tema.aplicarClasseEmUrl('agendar.html?classe=paredao', 'xerifa'), 'agendar.html?classe=xerifa');
    assert.equal(Tema.aplicarClasseEmUrl('agendar.html?classe=paredao', 'padrao'), 'agendar.html');
    assert.equal(Tema.aplicarClasseEmUrl('#conteudo', 'paredao'), '#conteudo');
    assert.equal(Tema.aplicarClasseEmUrl('https://www.lffsb.com.br/', 'paredao'), 'https://www.lffsb.com.br/');
    assert.equal(Tema.aplicarClasseEmUrl('mailto:teste@escola.com', 'paredao'), 'mailto:teste@escola.com');
  });
});
