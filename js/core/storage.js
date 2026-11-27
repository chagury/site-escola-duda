(function (root) {
  'use strict';

  function obterLocalStorage() {
    try {
      const storage = root.localStorage;
      if (!storage || typeof storage.getItem !== 'function' || typeof storage.setItem !== 'function') {
        return null;
      }
      return storage;
    } catch (_err) {
      return null;
    }
  }

  function ler(chave, padrao) {
    const storage = obterLocalStorage();
    if (!storage) return padrao;

    try {
      const bruto = storage.getItem(chave);
      if (bruto === null || bruto === undefined) return padrao;
      return JSON.parse(bruto);
    } catch (_err) {
      return padrao;
    }
  }

  function gravar(chave, valor) {
    const storage = obterLocalStorage();
    if (!storage) return false;

    try {
      storage.setItem(chave, JSON.stringify(valor));
      return true;
    } catch (_err) {
      return false;
    }
  }

  const api = { ler, gravar };
  root.Duda = root.Duda || {};
  root.Duda.Storage = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
