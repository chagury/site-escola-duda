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

  var ESTILOS = [
    'cropped',
    'boxy',
    'regular',
    'oversized'
  ];

  var ESTAMPAS = [
    'lisa',
    'listras-verticais',
    'listras-horizontais',
    'faixa-diagonal',
    'metade',
    'gradiente',
    'chevron',
    'ondas',
    'geometrica',
    'raios',
    'xadrez',
    'pinstripes'
  ];

  var FONTES = [
    'Bebas Neue',
    'Permanent Marker',
    'Oswald',
    'Cinzel',
    'Press Start 2P'
  ];

  var PALETAS = [
    { nome: 'Azul-petróleo Duda', corBase: '#014054', corDetalhe: '#fdf9f5', corGola: '#46b8a4' },
    { nome: 'Verde Escolinha', corBase: '#1f4d33', corDetalhe: '#fdf9f5', corGola: '#f1dca1' },
    { nome: 'Espírito da União', corBase: '#176b5c', corDetalhe: '#b4e1d8', corGola: '#fdf9f5' },
    { nome: 'Pura Diversão', corBase: '#ebc24b', corDetalhe: '#014054', corGola: '#fdf9f5' },
    { nome: 'Garra Competitiva', corBase: '#e87b3f', corDetalhe: '#fdf9f5', corGola: '#014054' },
    { nome: 'Exploradora do Jogo', corBase: '#1a6085', corDetalhe: '#b4d7e8', corGola: '#fdf9f5' },
    { nome: 'Sonho de Jogadora', corBase: '#4d681d', corDetalhe: '#d9e8af', corGola: '#fdf9f5' },
    { nome: 'Branco Clássico', corBase: '#fdf9f5', corDetalhe: '#014054', corGola: '#2c838c' }
  ];

  function padrao() {
    return {
      estilo: 'regular',
      estampa: 'lisa',
      corBase: '#1f4d33',
      corDetalhe: '#f3f8f4',
      corGola: '#6fd0c3',
      frente: {
        texto: {
          valor: 'DUDA FC',
          fonte: 'Bebas Neue',
          cor: '#f5f5fa',
          x: 50,
          y: 56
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

  function normalizarPercentual(valor, valorPadrao) {
    if (valor === undefined || valor === null || typeof valor === 'boolean') return valorPadrao;
    if (typeof valor === 'string' && valor.trim() === '') return valorPadrao;
    var n = Number(valor);
    if (!Number.isFinite(n)) return valorPadrao;
    return Math.min(100, Math.max(0, n));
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
    var textoRaw = ehObjeto(frenteRaw.texto) ? frenteRaw.texto : {};

    var costasRaw = ehObjeto(obj.costas) ? obj.costas : {};
    var nomeRaw = ehObjeto(costasRaw.nome) ? costasRaw.nome : {};
    var numeroRaw = ehObjeto(costasRaw.numero) ? costasRaw.numero : {};

    return {
      estilo: normalizarItemLista(obj.estilo, ESTILOS, base.estilo),
      estampa: normalizarItemLista(obj.estampa, ESTAMPAS, base.estampa),
      corBase: normalizarCor(obj.corBase, base.corBase),
      corDetalhe: normalizarCor(obj.corDetalhe, base.corDetalhe),
      corGola: normalizarCor(obj.corGola, base.corGola),
      frente: {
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
    ESTILOS: ESTILOS,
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
