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

describe('Duda.Tema — Perfis e Paletas', () => {
  let originalLocalStorage;

  beforeEach(() => {
    delete require.cache[require.resolve('../js/core/tema.js')];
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

  it('expõe exatamente os 5 perfis do quiz com metadados, cores e ilustrações de banner', () => {
    const Tema = require('../js/core/tema.js');
    assert.equal(Array.isArray(Tema.PERFIS), true);
    assert.deepEqual(
      Tema.PERFIS.map((p) => p.id),
      ['uniao', 'diversao', 'competitiva', 'exploradora', 'sonho']
    );
    assert.deepEqual(
      Tema.PERFIS.map((p) => p.nome),
      [
        'Espírito da União',
        'Pura Diversão',
        'Garra Competitiva',
        'Exploradora do Jogo',
        'Sonho de Jogadora'
      ]
    );

    for (const perfil of Tema.PERFIS) {
      assert.equal(typeof perfil.motivacao, 'string');
      assert.ok(perfil.motivacao.length > 0);
      assert.equal(typeof perfil.tituloResultado, 'string');
      assert.ok(perfil.tituloResultado.length > 0);
      assert.equal(typeof perfil.descricao, 'string');
      assert.ok(perfil.descricao.length > 0);
      assert.equal(typeof perfil.resumoCurto, 'string');
      assert.ok(perfil.resumoCurto.length > 0);
      assert.match(perfil.imagemBanner, /^assets\/banners\/0[1-5]_.*\.png$/);
      assert.ok(fs.existsSync(path.join(__dirname, '..', perfil.imagemBanner)), `Banner ausente: ${perfil.imagemBanner}`);
      assert.match(perfil.corPerfil, /^#[0-9A-Fa-f]{6}$/);
      assert.match(perfil.corCta, /^#[0-9A-Fa-f]{6}$/);
    }

    assert.equal(Tema.IMAGEM_BANNER_PADRAO, 'assets/banners/00_home.png');
    assert.ok(fs.existsSync(path.join(__dirname, '..', Tema.IMAGEM_BANNER_PADRAO)));
  });

  it('css/tokens.css declara todos os tokens oficiais de Paletas_e_Perfis_Quiz_Duda.md para :root e os 5 data-profile', () => {
    const tokensCss = fs.readFileSync(path.join(__dirname, '..', 'css', 'tokens.css'), 'utf8');
    assert.match(tokensCss, /--brand:\s*#014054/i);
    assert.match(tokensCss, /--text-primary:\s*#014054/i);
    assert.match(tokensCss, /--text-secondary:\s*#435C66/i);
    assert.match(tokensCss, /--neutral-surface:\s*#FDF9F5/i);
    assert.match(tokensCss, /--on-cta:\s*#FFFFFF/i);
    assert.match(tokensCss, /--page-bg:\s*#F6F8F6/i);

    for (const [id, bg, profileHex, ctaHex] of [
      ['uniao', '#F1FAF7', '#B4E1D8', '#176B5C'],
      ['diversao', '#FFFBEC', '#F1DCA1', '#805707'],
      ['competitiva', '#FFF5ED', '#F1A46C', '#9B3E16'],
      ['exploradora', '#F0F8FC', '#B4D7E8', '#1A6085'],
      ['sonho', '#F7FAEF', '#D9E8AF', '#4D681D']
    ]) {
      const reBloco = new RegExp(`:root\\[data-profile="${id}"\\]\\s*\\{([^}]*)\\}`, 'i');
      const match = tokensCss.match(reBloco);
      assert.ok(match, `bloco :root[data-profile="${id}"] ausente`);
      assert.match(match[1], new RegExp(`--page-bg:\\s*${bg}`, 'i'));
      assert.match(match[1], new RegExp(`--profile:\\s*${profileHex}`, 'i'));
      assert.match(match[1], new RegExp(`--cta:\\s*${ctaHex}`, 'i'));
    }
  });

  it('valida corretamente ids de perfil', () => {
    const Tema = require('../js/core/tema.js');
    for (const id of ['uniao', 'diversao', 'competitiva', 'exploradora', 'sonho']) {
      assert.equal(Tema.perfilValido(id), true);
    }
    assert.equal(Tema.perfilValido('xerifa'), false);
    assert.equal(Tema.perfilValido('padrao'), false);
    assert.equal(Tema.perfilValido(null), false);
    assert.equal(Tema.perfilValido(123), false);
  });

  it('obterPerfil retorna padrao quando storage está vazio ou contém valor inválido', () => {
    const Tema = require('../js/core/tema.js');
    assert.equal(Tema.obterPerfil(), 'padrao');

    globalThis.localStorage.setItem('duda.perfil', JSON.stringify('xyz'));
    assert.equal(Tema.obterPerfil(), 'padrao');

    globalThis.localStorage.setItem('duda.perfil', 'xyz');
    assert.equal(Tema.obterPerfil(), 'padrao');
  });

  it('salvarPerfil persiste perfil válido em duda.perfil e ignora inválidos', () => {
    const Tema = require('../js/core/tema.js');
    Tema.salvarPerfil('exploradora');
    assert.equal(Tema.obterPerfil(), 'exploradora');
    assert.equal(globalThis.localStorage.getItem('duda.perfil'), JSON.stringify('exploradora'));

    Tema.salvarPerfil('invalido');
    assert.equal(Tema.obterPerfil(), 'exploradora');
  });

  it('aplicarTema seta dataset.profile no documentElement (ou remove quando padrao)', () => {
    const Tema = require('../js/core/tema.js');
    const attrs = {};
    const fakeDoc = {
      documentElement: {
        dataset: {},
        setAttribute(k, v) {
          attrs[k] = v;
          if (k === 'data-profile') this.dataset.profile = v;
        },
        removeAttribute(k) {
          delete attrs[k];
          if (k === 'data-profile') delete this.dataset.profile;
        }
      }
    };

    Tema.aplicarTema(fakeDoc);
    assert.equal(fakeDoc.documentElement.dataset.profile, undefined);

    Tema.salvarPerfil('sonho');
    Tema.aplicarTema(fakeDoc);
    assert.equal(fakeDoc.documentElement.dataset.profile, 'sonho');
  });

  it('lê perfil da query string (?perfil=...) mesmo com localStorage vazio e permite trocar depois', () => {
    const originalLocation = Object.getOwnPropertyDescriptor(globalThis, 'location');
    try {
      Object.defineProperty(globalThis, 'location', {
        value: { protocol: 'file:', search: '?perfil=uniao', pathname: '/inscricoes.html', hash: '' },
        configurable: true,
        writable: true
      });

      const Tema = require('../js/core/tema.js');
      const fakeDoc = { documentElement: { dataset: {} } };

      Tema.aplicarTema(fakeDoc);
      assert.equal(Tema.obterPerfil(), 'uniao');
      assert.equal(fakeDoc.documentElement.dataset.profile, 'uniao');
      assert.equal(globalThis.localStorage.getItem('duda.perfil'), JSON.stringify('uniao'));

      Tema.salvarPerfil('competitiva');
      assert.equal(Tema.obterPerfil(), 'competitiva');
    } finally {
      if (originalLocation) {
        Object.defineProperty(globalThis, 'location', originalLocation);
      } else {
        delete globalThis.location;
      }
    }
  });

  it('aplicarPerfilEmUrl propaga perfil apenas em links internos .html preservando hash e outros params', () => {
    const Tema = require('../js/core/tema.js');
    assert.equal(Tema.aplicarPerfilEmUrl('inscricoes.html', 'uniao'), 'inscricoes.html?perfil=uniao');
    assert.equal(Tema.aplicarPerfilEmUrl('index.html#unidades', 'uniao'), 'index.html?perfil=uniao#unidades');
    assert.equal(Tema.aplicarPerfilEmUrl('noticias.html?foo=1#topo', 'diversao'), 'noticias.html?foo=1&perfil=diversao#topo');
    assert.equal(Tema.aplicarPerfilEmUrl('inscricoes.html?perfil=uniao', 'competitiva'), 'inscricoes.html?perfil=competitiva');
    assert.equal(Tema.aplicarPerfilEmUrl('inscricoes.html?perfil=uniao', 'padrao'), 'inscricoes.html');
    assert.equal(Tema.aplicarPerfilEmUrl('#unidades', 'uniao'), '#unidades');
    assert.equal(Tema.aplicarPerfilEmUrl('https://www.lffsb.com.br/', 'uniao'), 'https://www.lffsb.com.br/');
    assert.equal(Tema.aplicarPerfilEmUrl('mailto:ligadefutebolfemininosulb@gmail.com', 'uniao'), 'mailto:ligadefutebolfemininosulb@gmail.com');
  });
});
