(function (root) {
  'use strict';

  var SPRITES = {
    jogadora: {
      paleta: {
        O: '#181824',
        H: '#3d2314',
        S: '#e8a87c',
        E: '#181824',
        J: '#4a5af5',
        A: '#e5b84b',
        C: '#1c2246',
        W: '#f5f5fa',
        B: '#262638'
      },
      matriz: [
        '....OOOO....',
        '.OOOHHHHO...',
        'OHAHHHHHHO..',
        'OHOSSSSSSO..',
        '.OOSESSESO..',
        '..OSSSSSSO..',
        '...OOOOOO...',
        '..OOJAAJOO..',
        '.OSOJJJJOSO.',
        '.OOOJAAJOOO.',
        '...OJJJJO...',
        '...OCCCCO...',
        '...OCOOCO...',
        '...OWOOWO...',
        '..OBBOOBBO..'
      ]
    },

    jogadora_2: {
      paleta: {
        O: '#181824',
        H: '#3d2314',
        S: '#e8a87c',
        E: '#181824',
        J: '#4a5af5',
        A: '#e5b84b',
        C: '#1c2246',
        W: '#f5f5fa',
        B: '#262638'
      },
      matriz: [
        '....OOOO....',
        '.OOOHHHHO...',
        'OHAHHHHHHO..',
        'OHOSSSSSSO..',
        '.OOSESSESO..',
        '..OSSSSSSO..',
        '...OOOOOO...',
        '.OSOOJAAJO..',
        '.OOOJJJJOSO.',
        '...OJAAJOOO.',
        '...OJJJJO...',
        '...OCCCCO...',
        '..OCOOOCO...',
        '..OBBOOWO...',
        '.....OOBBO..'
      ]
    },

    tecnico: {
      paleta: {
        O: '#181824',
        V: '#18a974',
        A: '#e5b84b',
        H: '#3b241b',
        S: '#dfa379',
        E: '#181824',
        J: '#243b6b',
        C: '#1a2038',
        B: '#f5f5fa'
      },
      matriz: [
        '....OOOO....',
        '...OVVVVO...',
        '..OVVVVVVO..',
        '..OAAAAAOO..',
        '..OSSSSSSO..',
        '..OSESSESO..',
        '..OHSSSSHO..',
        '...OOOOOO...',
        '..OOJAAJOO..',
        '.OSOJAJJOSO.',
        '.OOOJJJJOOO.',
        '...OCCCCO...',
        '...OCOOCO...',
        '...OCOOCO...',
        '..OBBOOBBO..'
      ]
    },

    goleira: {
      paleta: {
        O: '#181824',
        H: '#2b1b17',
        A: '#f2c94c',
        S: '#c6865c',
        E: '#181824',
        J: '#18a974',
        G: '#eefaf6',
        C: '#162420',
        W: '#eefaf6',
        B: '#1e2422'
      },
      matriz: [
        '....OOOO....',
        '...OHHHHO...',
        '...OAAAAO...',
        '..OHHHHHHO..',
        '..OSSSSSSO..',
        '..OSESSESO..',
        '..OSSSSSSO..',
        '...OOOOOO...',
        '..OOJAAJOO..',
        '.OGOJJJJOGO.',
        '.OGGOJJOGGO.',
        '...OCCCCO...',
        '...OCOOCO...',
        '...OWOOWO...',
        '..OBBOOBBO..'
      ]
    },

    zagueira: {
      paleta: {
        O: '#181824',
        H: '#261822',
        A: '#f0b95b',
        S: '#8d5534',
        E: '#181824',
        J: '#c93b5b',
        C: '#2a101b',
        W: '#fbf2f4',
        B: '#22141a'
      },
      matriz: [
        '...OOOOOO...',
        '..OHHHHHHO..',
        '.OHAAAAAAHO.',
        '.OHSSSSSSHO.',
        '.OHSESSESHO.',
        '.OOHSSSSHOO.',
        '...OOOOOO...',
        '..OOJAAJOO..',
        '.OSOJAAJOSO.',
        '.OOOJJJJOOO.',
        '...OJJJJO...',
        '...OCCCCO...',
        '...OCOOCO...',
        '...OWOOWO...',
        '..OBBOOBBO..'
      ]
    },

    meia: {
      paleta: {
        O: '#181824',
        H: '#9e472a',
        S: '#f4c2a1',
        E: '#181824',
        J: '#8b5cf6',
        A: '#38bdf8',
        C: '#231747',
        W: '#f5f2fc',
        B: '#201836'
      },
      matriz: [
        '....OOOO....',
        '...OHHHHO...',
        '..OHHHHHHO..',
        '.OHSSSSSSHO.',
        '.OHSESSESHO.',
        '.OHSSSSSSHO.',
        '.OHOOOOOOHO.',
        '..OOJAAJOO..',
        '.OSOJJJJOSO.',
        '.OOOJAAJOOO.',
        '...OJJJJO...',
        '...OCCCCO...',
        '...OCOOCO...',
        '...OWOOWO...',
        '..OBBOOBBO..'
      ]
    },

    atacante: {
      paleta: {
        O: '#181824',
        H: '#1f1b2e',
        A: '#ffd166',
        S: '#d9986b',
        E: '#181824',
        J: '#f26419',
        C: '#2e160c',
        W: '#fcf5f0',
        B: '#261610'
      },
      matriz: [
        '.OO......OO.',
        'OHHOOOOOOHHO',
        '.OAOHHHHOAO.',
        '..OHHHHHHO..',
        '..OSSSSSSO..',
        '..OSESSESO..',
        '..OSSSSSSO..',
        '...OOOOOO...',
        '..OOJAAJOO..',
        '.OSOJAAJOSO.',
        '.OOOJJJJOOO.',
        '...OCCCCO...',
        '...OCOOCO...',
        '...OWOOWO...',
        '..OBBOOBBO..'
      ]
    },

    bola: {
      paleta: {
        O: '#181824',
        W: '#f5f5fa',
        B: '#242438',
        G: '#c4c8e0'
      },
      matriz: [
        '..OOOO..',
        '.OWWWWO.',
        'OWBWWBWO',
        'OWWBBWWO',
        'OWWBBWWO',
        'OWGWWGWO',
        '.OGWWGO.',
        '..OOOO..'
      ]
    },

    seta: {
      paleta: {
        O: '#181824',
        G: '#e5b84b',
        H: '#fff3b0'
      },
      matriz: [
        '...OOO...',
        '..OGHGO..',
        '..OGGGO..',
        'OOOGGGOOO',
        'OGGGHGGGO',
        '.OGGGGGO.',
        '..OGGGO..',
        '...OGO...',
        '....O....'
      ]
    },

    banco: {
      paleta: {
        O: '#181824',
        W: '#b56537',
        D: '#7c3f1d',
        M: '#8a94b8',
        G: '#18a974',
        A: '#e5b84b'
      },
      matriz: [
        '.OOOOOOOOOOOOOOOO.',
        'OWWWWWWWWWWWWWWWWO',
        'ODDDDDDDDDDDDDDDDO',
        '.OOOOOOOOOOOOOOOO.',
        '.OMWAAWWWWWWAAWMO.',
        'OOMGGGGGGGGGGGGMOO',
        'OMGGGGGGGGGGGGGGMO',
        'OOOOOOOOOOOOOOOOOO',
        '.OM............MO.',
        '.OM............MO.',
        '.OM............MO.',
        '.OO............OO.'
      ]
    },

    gol: {
      paleta: {
        O: '#181824',
        W: '#f5f5fa',
        S: '#c8cee6',
        N: '#dce2f2'
      },
      matriz: [
        'OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO',
        'OWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWO',
        'OSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSO',
        'OWO.N.N.N.N.N.N.N.N.N.N.N.N.N.WO',
        'OWO.N.N.N.N.N.N.N.N.N.N.N.N.N.WO',
        'OWO.N.N.N.N.N.N.N.N.N.N.N.N.N.WO',
        'OWO.N.N.N.N.N.N.N.N.N.N.N.N.N.WO',
        'OWO.N.N.N.N.N.N.N.N.N.N.N.N.N.WO',
        'OWO.N.N.N.N.N.N.N.N.N.N.N.N.N.WO',
        'OWO.N.N.N.N.N.N.N.N.N.N.N.N.N.WO',
        'OWO.N.N.N.N.N.N.N.N.N.N.N.N.N.WO',
        'OWO.N.N.N.N.N.N.N.N.N.N.N.N.N.WO',
        'OWO.N.N.N.N.N.N.N.N.N.N.N.N.N.WO',
        'OWO.N.N.N.N.N.N.N.N.N.N.N.N.N.WO',
        'OSO.N.N.N.N.N.N.N.N.N.N.N.N.N.SO',
        'OOO............................O'
      ]
    }
  };

  function desenhar(ctx, nome, x, y, escala) {
    if (!ctx || typeof ctx.fillRect !== 'function') return;
    var sprite = SPRITES[nome];
    if (!sprite) return;

    var fator = typeof escala === 'number' && escala > 0 ? escala : 3;
    var ox = Math.round(x);
    var oy = Math.round(y);
    var matriz = sprite.matriz;
    var paleta = sprite.paleta;

    for (var linha = 0; linha < matriz.length; linha++) {
      var texto = matriz[linha];
      for (var coluna = 0; coluna < texto.length; coluna++) {
        var ch = texto.charAt(coluna);
        if (ch === '.') continue;
        var cor = paleta[ch];
        if (!cor) continue;
        ctx.fillStyle = cor;
        ctx.fillRect(ox + coluna * fator, oy + linha * fator, fator, fator);
      }
    }
  }

  var PALETA_CAMPO = {
    gramadoClaro: '#2e7d47',
    gramadoEscuro: '#25693b',
    areaTecnica: '#1b4a2b',
    linha: '#eef5ee',
    sombra: '#12261a',
    arquibancada: '#182436'
  };

  var api = {
    SPRITES: SPRITES,
    PALETA_CAMPO: PALETA_CAMPO,
    desenhar: desenhar
  };

  root.Duda = root.Duda || {};
  root.Duda.Sprites = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
