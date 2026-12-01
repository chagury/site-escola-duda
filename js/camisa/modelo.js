(function (root) {
  'use strict';

  function obterStorage() {
    if (root.Duda && root.Duda.Storage) return root.Duda.Storage;
    if (typeof require === 'function') return require('../core/storage.js');
    return {
      ler: function (_chave, padrao) { return padrao; },
      gravar: function () { return false; }
    };
  }

  var CHAVE_STORAGE = 'duda.camisa';
  var MAX_TEXTO = 12;
  var ESCALA_MIN = 0.5;
  var ESCALA_MAX = 2;

  var ESTAMPAS = [
    'lisa',
    'listras-verticais',
    'listras-horizontais',
    'faixa-diagonal',
    'metade',
    'gradiente'
  ];

  var FONTES = [
    'Bebas Neue',
    'Permanent Marker',
    'Oswald',
    'Cinzel',
    'Press Start 2P'
  ];

  var PALETAS = [
    { nome: 'Verde Duda', corBase: '#1f4d33', corDetalhe: '#f3f8f4', corGola: '#6fd0c3' },
    { nome: 'Teal LFFSB', corBase: '#2c838c', corDetalhe: '#f3f8f4', corGola: '#1f4d33' },
    { nome: 'Rua Preta & Ouro', corBase: '#16161d', corDetalhe: '#f2c94c', corGola: '#ffffff' },
    { nome: 'Branco Clássico', corBase: '#f4f8f5', corDetalhe: '#1f4d33', corGola: '#2c838c' },
    { nome: 'Paredão Esmeralda', corBase: '#0d2e28', corDetalhe: '#18a974', corGola: '#eefaf6' },
    { nome: 'Xerifa Bordô', corBase: '#30101c', corDetalhe: '#f0b95b', corGola: '#fbf2f4' },
    { nome: 'Artilheira Fogo', corBase: '#291810', corDetalhe: '#f26419', corGola: '#ffd166' }
  ];

  function padrao() {
    return {
      estampa: 'lisa',
      corBase: '#1f4d33',
      corDetalhe: '#f3f8f4',
      corGola: '#6fd0c3',
      frente: {
        // logo = "D" da Escola da Duda; logoLiga = escudo LFFSB. Pode usar um, os dois ou nenhum.
        logo: {
          ativo: true,
          x: 68,
          y: 26,
          escala: 1
        },
        logoLiga: {
          ativo: false,
          x: 32,
          y: 26,
          escala: 1
        },
        texto: {
          valor: 'DUDA FC',
          fonte: 'Bebas Neue',
          cor: '#f5f5fa',
          x: 50,
          y: 54
        }
      },
      costas: {
        nome: {
          valor: 'DUDA',
          fonte: 'Bebas Neue',
          cor: '#f5f5fa',
          y: 22
        },
        numero: {
          valor: 10,
          fonte: 'Bebas Neue',
          cor: '#6fd0c3',
          y: 58
        },
        posicao: 'Atacante'
      }
    };
  }

  function ehObjeto(valor) {
    return Boolean(valor && typeof valor === 'object' && !Array.isArray(valor));
  }

  function normalizarTexto(valor, valorPadrao) {
    if (typeof valor !== 'string') return valorPadrao;
    return Array.from(valor).slice(0, MAX_TEXTO).join('');
  }

  function normalizarItemLista(valor, lista, valorPadrao) {
    return typeof valor === 'string' && lista.indexOf(valor) !== -1 ? valor : valorPadrao;
  }

  function normalizarCor(valor, valorPadrao) {
    if (typeof valor !== 'string') return valorPadrao;
    var limpa = valor.trim();
    var m3 = limpa.match(/^#([0-9a-fA-F]{3})$/);
    if (m3) {
      var c = m3[1];
      return ('#' + c[0] + c[0] + c[1] + c[1] + c[2] + c[2]).toLowerCase();
    }
    if (/^#[0-9a-fA-F]{6}$/.test(limpa)) {
      return limpa.toLowerCase();
    }
    return valorPadrao;
  }

  function normalizarBooleano(valor, valorPadrao) {
    return typeof valor === 'boolean' ? valor : valorPadrao;
  }

  function normalizarPercentual(valor, valorPadrao) {
    if (valor === undefined || valor === null || typeof valor === 'boolean') return valorPadrao;
    if (typeof valor === 'string' && valor.trim() === '') return valorPadrao;
    var n = Number(valor);
    if (!Number.isFinite(n)) return valorPadrao;
    return Math.min(100, Math.max(0, n));
  }

  function normalizarEscala(valor, valorPadrao) {
    if (valor === undefined || valor === null || typeof valor === 'boolean') return valorPadrao;
    if (typeof valor === 'string' && valor.trim() === '') return valorPadrao;
    var n = Number(valor);
    if (!Number.isFinite(n)) return valorPadrao;
    var limitado = Math.min(ESCALA_MAX, Math.max(ESCALA_MIN, n));
    return Math.round(limitado * 100) / 100;
  }

  function normalizarNumero(valor, valorPadrao) {
    if (valor === undefined) return valorPadrao;
    if (valor === null || typeof valor === 'boolean') return null;
    if (typeof valor === 'string' && valor.trim() === '') return null;
    var n = Number(valor);
    if (!Number.isFinite(n)) return null;
    return Math.min(99, Math.max(0, Math.round(n)));
  }

  function normalizar(obj) {
    var base = padrao();
    if (!ehObjeto(obj)) return base;

    var frenteRaw = ehObjeto(obj.frente) ? obj.frente : {};
    var logoRaw = ehObjeto(frenteRaw.logo) ? frenteRaw.logo : {};
    var logoLigaRaw = ehObjeto(frenteRaw.logoLiga) ? frenteRaw.logoLiga : {};
    var textoRaw = ehObjeto(frenteRaw.texto) ? frenteRaw.texto : {};

    var costasRaw = ehObjeto(obj.costas) ? obj.costas : {};
    var nomeRaw = ehObjeto(costasRaw.nome) ? costasRaw.nome : {};
    var numeroRaw = ehObjeto(costasRaw.numero) ? costasRaw.numero : {};

    return {
      estampa: normalizarItemLista(obj.estampa, ESTAMPAS, base.estampa),
      corBase: normalizarCor(obj.corBase, base.corBase),
      corDetalhe: normalizarCor(obj.corDetalhe, base.corDetalhe),
      corGola: normalizarCor(obj.corGola, base.corGola),
      frente: {
        logo: {
          ativo: normalizarBooleano(logoRaw.ativo, base.frente.logo.ativo),
          x: normalizarPercentual(logoRaw.x, base.frente.logo.x),
          y: normalizarPercentual(logoRaw.y, base.frente.logo.y),
          escala: normalizarEscala(logoRaw.escala, base.frente.logo.escala)
        },
        logoLiga: {
          ativo: normalizarBooleano(logoLigaRaw.ativo, base.frente.logoLiga.ativo),
          x: normalizarPercentual(logoLigaRaw.x, base.frente.logoLiga.x),
          y: normalizarPercentual(logoLigaRaw.y, base.frente.logoLiga.y),
          escala: normalizarEscala(logoLigaRaw.escala, base.frente.logoLiga.escala)
        },
        texto: {
          valor: normalizarTexto(textoRaw.valor, base.frente.texto.valor),
          fonte: normalizarItemLista(textoRaw.fonte, FONTES, base.frente.texto.fonte),
          cor: normalizarCor(textoRaw.cor, base.frente.texto.cor),
          x: normalizarPercentual(textoRaw.x, base.frente.texto.x),
          y: normalizarPercentual(textoRaw.y, base.frente.texto.y)
        }
      },
      costas: {
        nome: {
          valor: normalizarTexto(nomeRaw.valor, base.costas.nome.valor),
          fonte: normalizarItemLista(nomeRaw.fonte, FONTES, base.costas.nome.fonte),
          cor: normalizarCor(nomeRaw.cor, base.costas.nome.cor),
          y: normalizarPercentual(nomeRaw.y, base.costas.nome.y)
        },
        numero: {
          valor: normalizarNumero(numeroRaw.valor, base.costas.numero.valor),
          fonte: normalizarItemLista(numeroRaw.fonte, FONTES, base.costas.numero.fonte),
          cor: normalizarCor(numeroRaw.cor, base.costas.numero.cor),
          y: normalizarPercentual(numeroRaw.y, base.costas.numero.y)
        },
        posicao: normalizarTexto(costasRaw.posicao, base.costas.posicao)
      }
    };
  }

  function carregar() {
    var bruto = obterStorage().ler(CHAVE_STORAGE, null);
    return normalizar(bruto);
  }

  function salvar(design) {
    var normalizado = normalizar(design);
    return obterStorage().gravar(CHAVE_STORAGE, normalizado);
  }

  var api = {
    CHAVE_STORAGE: CHAVE_STORAGE,
    MAX_TEXTO: MAX_TEXTO,
    ESCALA_MIN: ESCALA_MIN,
    ESCALA_MAX: ESCALA_MAX,
    ESTAMPAS: ESTAMPAS,
    FONTES: FONTES,
    PALETAS: PALETAS,
    padrao: padrao,
    normalizar: normalizar,
    carregar: carregar,
    salvar: salvar
  };

  root.Duda = root.Duda || {};
  root.Duda.Camisa = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
