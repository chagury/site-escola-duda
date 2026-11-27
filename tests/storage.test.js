'use strict';

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');

function criarStorageStub() {
  const mapa = new Map();
  return {
    _mapa: mapa,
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

describe('Duda.Storage', () => {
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

  it('retorna o padrão quando a chave não existe', () => {
    const Storage = require('../js/core/storage.js');
    assert.equal(Storage.ler('x', 1), 1);
  });

  it('retorna o padrão quando o JSON está corrompido', () => {
    const Storage = require('../js/core/storage.js');
    globalThis.localStorage.setItem('corrompido', '{');
    assert.deepEqual(Storage.ler('corrompido', { ok: false }), { ok: false });
  });

  it('grava e lê valores serializados em JSON', () => {
    const Storage = require('../js/core/storage.js');
    const salvo = Storage.gravar('teste', { nome: 'Duda', camisa: 10 });
    assert.equal(salvo, true);
    assert.deepEqual(Storage.ler('teste', null), { nome: 'Duda', camisa: 10 });
  });

  it('retorna false quando setItem lança erro', () => {
    const Storage = require('../js/core/storage.js');
    globalThis.localStorage.setItem = () => {
      throw new Error('QuotaExceededError');
    };
    assert.equal(Storage.gravar('x', 42), false);
  });

  it('retorna o padrão quando localStorage está indisponível', () => {
    const Storage = require('../js/core/storage.js');
    Object.defineProperty(globalThis, 'localStorage', {
      get() {
        throw new Error('SecurityError');
      },
      configurable: true
    });
    assert.equal(Storage.ler('x', 'padrao'), 'padrao');
    assert.equal(Storage.gravar('x', 'valor'), false);
  });
});
