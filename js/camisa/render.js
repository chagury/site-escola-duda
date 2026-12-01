(function (root) {
  'use strict';

  function obterModelo() {
    if (root.Duda && root.Duda.Camisa) return root.Duda.Camisa;
    if (typeof require === 'function') return require('./modelo.js');
    return null;
  }

  function obterFontesBase64() {
    if (root.Duda && root.Duda.FontesBase64) return root.Duda.FontesBase64;
    if (typeof require === 'function') {
      try {
        return require('./fontes-base64.js');
      } catch (_err) {
        return {};
      }
    }
    return {};
  }

  function obterLogosBase64() {
    if (root.Duda && root.Duda.LogosBase64) return root.Duda.LogosBase64;
    if (typeof require === 'function') {
      try {
        return require('./logos-base64.js');
      } catch (_err) {
        return {};
      }
    }
    return {};
  }

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var VIEWBOX_W = 400;
  var VIEWBOX_H = 460;
  var EXPORT_W = 800;
  var EXPORT_H = 920;

  // Moldes anatômicos em flat-lay para cada estilo de camiseta:
  // - cropped: barra alta na linha da cintura, proporção compacta e moderna
  // - boxy: tronco largo e reto (quadrado estruturado), barra no topo do quadril, mangas largas
  // - regular: camisa de futebol clássica, ombro no lugar, leve contorno atlético no torso
  // - oversized: volume amplo, comprimento alongado, costura de ombro caída e mangas até perto do cotovelo
  var MOLDES = {
    cropped: {
      id: 'cropped',
      rotulo: 'CROPPED',
      barraY: 294,
      troncoLargura: 196,
      mangaFimY: 186,
      peitoY: 136,
      peitoOffsetX: 45,
      logoTam: 33,
      fatorTexto: 0.78,
      area: { x: 124, y: 120, largura: 152, altura: 146 },
      golaEsqX: 155,
      golaDirX: 245,
      golaTopoY: 54,
      golaFrenteY: 108,
      golaCostasY: 72,
      silhueta:
        'M 155 54 ' +
        'C 132 61 106 70 86 80 ' +
        'C 66 104 49 129 36 156 ' +
        'L 78 186 ' +
        'C 88 173 96 162 103 154 ' +
        'C 103 198 101 246 102 288 ' +
        'Q 200 299 298 288 ' +
        'C 299 246 297 198 297 154 ' +
        'C 304 162 312 173 322 186 ' +
        'L 364 156 ' +
        'C 351 129 334 104 314 80 ' +
        'C 294 70 268 61 245 54 ' +
        'Q 200 69 155 54 Z',
      punhoEsq: 'M 36 156 L 44 143 L 86 173 L 78 186 Z',
      punhoDir: 'M 364 156 L 356 143 L 314 173 L 322 186 Z',
      cavaEsq: 'M 86 80 C 103 108 107 132 103 154',
      cavaDir: 'M 314 80 C 297 108 293 132 297 154',
      ombroEsq: 'M 155 56 C 132 63 107 72 86 82',
      ombroDir: 'M 245 56 C 268 63 293 72 314 82',
      palaCostas: 'M 104 102 Q 200 113 296 102',
      barraCostura: 'M 103 280 Q 200 291 297 280',
      barraCostura2: 'M 103 283.5 Q 200 294.5 297 283.5',
      jockTag: { x: 256, y: 264 },
      dobras: [
        { d: 'M 104 150 C 122 162 140 182 152 210', largura: 11, opSombra: 0.14, opLuz: 0.09 },
        { d: 'M 296 150 C 278 162 260 182 248 210', largura: 11, opSombra: 0.14, opLuz: 0.09 },
        { d: 'M 94 114 C 76 132 62 150 52 166', largura: 8, opSombra: 0.12, opLuz: 0.08 },
        { d: 'M 306 114 C 324 132 338 150 348 166', largura: 8, opSombra: 0.12, opLuz: 0.08 },
        { d: 'M 142 224 C 146 250 148 270 146 289', largura: 13, opSombra: 0.1, opLuz: 0.07 },
        { d: 'M 254 220 C 250 248 248 268 251 289', largura: 12, opSombra: 0.1, opLuz: 0.07 },
        { d: 'M 196 188 C 199 224 202 256 200 292', largura: 15, opSombra: 0.07, opLuz: 0.06 }
      ]
    },

    boxy: {
      id: 'boxy',
      rotulo: 'BOXY',
      barraY: 368,
      troncoLargura: 224,
      mangaFimY: 214,
      peitoY: 142,
      peitoOffsetX: 50,
      logoTam: 35,
      fatorTexto: 0.92,
      area: { x: 114, y: 126, largura: 172, altura: 210 },
      golaEsqX: 154,
      golaDirX: 246,
      golaTopoY: 54,
      golaFrenteY: 110,
      golaCostasY: 73,
      silhueta:
        'M 154 54 ' +
        'C 126 62 96 73 72 86 ' +
        'C 52 114 33 142 18 172 ' +
        'L 68 214 ' +
        'L 88 182 ' +
        'C 88 242 88 304 88 362 ' +
        'Q 200 373 312 362 ' +
        'C 312 304 312 242 312 182 ' +
        'L 332 214 ' +
        'L 382 172 ' +
        'C 367 142 348 114 328 86 ' +
        'C 304 73 274 62 246 54 ' +
        'Q 200 70 154 54 Z',
      punhoEsq: 'M 18 172 L 28 158 L 78 200 L 68 214 Z',
      punhoDir: 'M 382 172 L 372 158 L 322 200 L 332 214 Z',
      cavaEsq: 'M 72 86 C 88 120 91 152 88 182',
      cavaDir: 'M 328 86 C 312 120 309 152 312 182',
      ombroEsq: 'M 154 56 C 126 64 97 75 72 88',
      ombroDir: 'M 246 56 C 274 64 303 75 328 88',
      palaCostas: 'M 90 108 Q 200 120 310 108',
      barraCostura: 'M 89 353 Q 200 364 311 353',
      barraCostura2: 'M 89 356.5 Q 200 367.5 311 356.5',
      jockTag: { x: 270, y: 336 },
      dobras: [
        { d: 'M 89 176 C 114 192 136 220 148 260', largura: 13, opSombra: 0.15, opLuz: 0.09 },
        { d: 'M 311 176 C 286 192 264 220 252 260', largura: 13, opSombra: 0.15, opLuz: 0.09 },
        { d: 'M 78 118 C 58 144 44 168 34 188', largura: 10, opSombra: 0.13, opLuz: 0.08 },
        { d: 'M 322 118 C 342 144 356 168 366 188', largura: 10, opSombra: 0.13, opLuz: 0.08 },
        { d: 'M 124 252 C 128 292 126 328 124 364', largura: 15, opSombra: 0.11, opLuz: 0.07 },
        { d: 'M 276 248 C 272 290 274 326 277 364', largura: 15, opSombra: 0.11, opLuz: 0.07 },
        { d: 'M 188 214 C 194 268 196 318 193 366', largura: 17, opSombra: 0.08, opLuz: 0.06 }
      ]
    },

    regular: {
      id: 'regular',
      rotulo: 'REGULAR',
      barraY: 422,
      troncoLargura: 192,
      mangaFimY: 198,
      peitoY: 140,
      peitoOffsetX: 45,
      logoTam: 35,
      fatorTexto: 1,
      area: { x: 124, y: 128, largura: 152, altura: 252 },
      golaEsqX: 156,
      golaDirX: 244,
      golaTopoY: 54,
      golaFrenteY: 112,
      golaCostasY: 72,
      silhueta:
        'M 156 54 ' +
        'C 132 62 106 71 86 82 ' +
        'C 65 109 45 137 28 166 ' +
        'L 80 198 ' +
        'C 90 183 98 171 105 162 ' +
        'C 108 232 108 294 104 414 ' +
        'Q 200 429 296 414 ' +
        'C 292 294 292 232 295 162 ' +
        'C 302 171 310 183 320 198 ' +
        'L 372 166 ' +
        'C 355 137 335 109 314 82 ' +
        'C 294 71 268 62 244 54 ' +
        'Q 200 70 156 54 Z',
      punhoEsq: 'M 28 166 L 37 152 L 89 184 L 80 198 Z',
      punhoDir: 'M 372 166 L 363 152 L 311 184 L 320 198 Z',
      cavaEsq: 'M 86 82 C 106 112 109 138 105 162',
      cavaDir: 'M 314 82 C 294 112 291 138 295 162',
      ombroEsq: 'M 156 56 C 132 64 107 73 86 84',
      ombroDir: 'M 244 56 C 268 64 293 73 314 84',
      palaCostas: 'M 106 105 Q 200 117 294 105',
      barraCostura: 'M 105 405 Q 200 420 295 405',
      barraCostura2: 'M 105 408.5 Q 200 423.5 295 408.5',
      jockTag: { x: 256, y: 388 },
      dobras: [
        { d: 'M 106 158 C 126 176 144 208 154 252', largura: 12, opSombra: 0.14, opLuz: 0.09 },
        { d: 'M 294 158 C 274 176 256 208 246 252', largura: 12, opSombra: 0.14, opLuz: 0.09 },
        { d: 'M 92 116 C 72 140 56 160 44 178', largura: 9, opSombra: 0.12, opLuz: 0.08 },
        { d: 'M 308 116 C 328 140 344 160 356 178', largura: 9, opSombra: 0.12, opLuz: 0.08 },
        { d: 'M 136 286 C 142 332 138 374 134 416', largura: 14, opSombra: 0.11, opLuz: 0.07 },
        { d: 'M 264 280 C 258 328 262 372 266 416', largura: 14, opSombra: 0.11, opLuz: 0.07 },
        { d: 'M 192 240 C 198 304 202 362 198 420', largura: 16, opSombra: 0.08, opLuz: 0.06 }
      ]
    },

    oversized: {
      id: 'oversized',
      rotulo: 'OVERSIZED',
      barraY: 444,
      troncoLargura: 236,
      mangaFimY: 248,
      peitoY: 146,
      peitoOffsetX: 52,
      logoTam: 37,
      fatorTexto: 1.04,
      area: { x: 110, y: 132, largura: 180, altura: 272 },
      golaEsqX: 154,
      golaDirX: 246,
      golaTopoY: 52,
      golaFrenteY: 110,
      golaCostasY: 72,
      silhueta:
        'M 154 52 ' +
        'C 122 62 88 76 62 94 ' +
        'C 42 126 24 162 10 202 ' +
        'L 66 248 ' +
        'L 84 210 ' +
        'C 84 282 82 362 82 436 ' +
        'Q 200 451 318 436 ' +
        'C 318 362 316 282 316 210 ' +
        'L 334 248 ' +
        'L 390 202 ' +
        'C 376 162 358 126 338 94 ' +
        'C 312 76 278 62 246 52 ' +
        'Q 200 69 154 52 Z',
      punhoEsq: 'M 10 202 L 19 186 L 75 232 L 66 248 Z',
      punhoDir: 'M 390 202 L 381 186 L 325 232 L 334 248 Z',
      cavaEsq: 'M 62 94 C 78 134 86 174 84 210',
      cavaDir: 'M 338 94 C 322 134 314 174 316 210',
      ombroEsq: 'M 154 54 C 122 64 89 78 62 96',
      ombroDir: 'M 246 54 C 278 64 311 78 338 96',
      palaCostas: 'M 84 114 Q 200 128 316 114',
      barraCostura: 'M 83 427 Q 200 442 317 427',
      barraCostura2: 'M 83 430.5 Q 200 445.5 317 430.5',
      jockTag: { x: 276, y: 410 },
      dobras: [
        { d: 'M 84 204 C 112 224 136 258 148 308', largura: 15, opSombra: 0.16, opLuz: 0.1 },
        { d: 'M 316 204 C 288 224 264 258 252 308', largura: 15, opSombra: 0.16, opLuz: 0.1 },
        { d: 'M 68 126 C 48 160 34 190 24 216', largura: 12, opSombra: 0.15, opLuz: 0.09 },
        { d: 'M 332 126 C 352 160 366 190 376 216', largura: 12, opSombra: 0.15, opLuz: 0.09 },
        { d: 'M 54 152 C 44 178 38 202 48 226', largura: 9, opSombra: 0.11, opLuz: 0.07 },
        { d: 'M 346 152 C 356 178 362 202 352 226', largura: 9, opSombra: 0.11, opLuz: 0.07 },
        { d: 'M 118 286 C 124 342 120 392 116 438', largura: 17, opSombra: 0.12, opLuz: 0.08 },
        { d: 'M 282 282 C 276 340 280 390 284 438', largura: 17, opSombra: 0.12, opLuz: 0.08 },
        { d: 'M 188 252 C 196 320 202 382 197 442', largura: 19, opSombra: 0.09, opLuz: 0.06 }
      ]
    }
  };

  var AREA = MOLDES.regular.area;

  var contadorUid = 0;

  function obterUid(svgEl) {
    if (!svgEl._dudaUid) {
      contadorUid += 1;
      svgEl._dudaUid = 'camisa-uid-' + contadorUid;
    }
    return svgEl._dudaUid;
  }

  function obterMolde(estilo) {
    return (estilo && MOLDES[estilo]) ? MOLDES[estilo] : MOLDES.regular;
  }

  function criarNo(doc, tag, attrs) {
    var el = doc.createElementNS(SVG_NS, tag);
    if (attrs) {
      var chaves = Object.keys(attrs);
      for (var i = 0; i < chaves.length; i += 1) {
        var k = chaves[i];
        if (attrs[k] !== undefined && attrs[k] !== null) {
          el.setAttribute(k, String(attrs[k]));
        }
      }
    }
    return el;
  }

  function percentualParaSvg(pctX, pctY, estilo) {
    var area = obterMolde(estilo).area;
    return {
      x: area.x + (pctX / 100) * area.largura,
      y: area.y + (pctY / 100) * area.altura
    };
  }

  function svgParaPercentual(svgX, svgY, estilo) {
    var area = obterMolde(estilo).area;
    var x = ((svgX - area.x) / area.largura) * 100;
    var y = ((svgY - area.y) / area.altura) * 100;
    return {
      x: Math.min(100, Math.max(0, x)),
      y: Math.min(100, Math.max(0, y))
    };
  }

  function pesoFonte(fonte) {
    return fonte === 'Oswald' || fonte === 'Cinzel' ? '700' : '400';
  }

  function calcularTamanhoFonte(texto, fonte, tamanhoBase, larguraMax) {
    var chars = Array.from(String(texto || '')).length || 1;
    var fatorLargura = 0.58;
    if (fonte === 'Press Start 2P') fatorLargura = 0.96;
    else if (fonte === 'Permanent Marker') fatorLargura = 0.66;
    else if (fonte === 'Cinzel') fatorLargura = 0.72;
    else if (fonte === 'Bebas Neue') fatorLargura = 0.5;

    var ajustado = tamanhoBase;
    if (fonte === 'Press Start 2P') ajustado = tamanhoBase * 0.66;
    else if (fonte === 'Cinzel') ajustado = tamanhoBase * 0.88;
    else if (fonte === 'Permanent Marker') ajustado = tamanhoBase * 0.92;

    var estimado = chars * ajustado * fatorLargura;
    if (estimado > larguraMax) {
      ajustado = ajustado * (larguraMax / estimado);
    }
    return Math.max(9, Math.round(ajustado * 10) / 10);
  }

  function desenharPunhosDetalhe(doc, grupo, molde, corEsq, corDir) {
    grupo.appendChild(criarNo(doc, 'path', { d: molde.punhoEsq, fill: corEsq }));
    grupo.appendChild(criarNo(doc, 'path', { d: molde.punhoDir, fill: corDir !== undefined ? corDir : corEsq }));
  }

  function desenharEstampa(doc, grupo, design, molde, uid) {
    grupo.appendChild(criarNo(doc, 'rect', {
      x: 0,
      y: 0,
      width: VIEWBOX_W,
      height: VIEWBOX_H,
      fill: design.corBase
    }));

    var estampa = design.estampa;
    var det = design.corDetalhe;

    if (estampa === 'listras-verticais') {
      var listrasX = [104, 160, 216, 272];
      for (var i = 0; i < listrasX.length; i += 1) {
        grupo.appendChild(criarNo(doc, 'rect', {
          x: listrasX[i],
          y: 44,
          width: 26,
          height: 410,
          fill: det
        }));
      }
      desenharPunhosDetalhe(doc, grupo, molde, det);
      return;
    }

    if (estampa === 'listras-horizontais') {
      for (var yH = 104; yH < 440; yH += 56) {
        grupo.appendChild(criarNo(doc, 'rect', {
          x: 8,
          y: yH,
          width: 384,
          height: 26,
          fill: det
        }));
      }
      desenharPunhosDetalhe(doc, grupo, molde, det);
      return;
    }

    if (estampa === 'faixa-diagonal') {
      grupo.appendChild(criarNo(doc, 'polygon', {
        points: '94,48 160,48 326,450 260,450',
        fill: det
      }));
      grupo.appendChild(criarNo(doc, 'polygon', {
        points: '166,48 176,48 342,450 332,450',
        fill: det,
        opacity: '0.45'
      }));
      desenharPunhosDetalhe(doc, grupo, molde, det);
      return;
    }

    if (estampa === 'metade') {
      grupo.appendChild(criarNo(doc, 'rect', {
        x: 200,
        y: 0,
        width: 200,
        height: VIEWBOX_H,
        fill: det
      }));
      desenharPunhosDetalhe(doc, grupo, molde, det, design.corBase);
      return;
    }

    if (estampa === 'gradiente') {
      grupo.appendChild(criarNo(doc, 'rect', {
        x: 0,
        y: 0,
        width: VIEWBOX_W,
        height: VIEWBOX_H,
        fill: 'url(#' + uid + '-grad)'
      }));
      desenharPunhosDetalhe(doc, grupo, molde, det);
      return;
    }

    if (estampa === 'chevron') {
      var chevYs = [132, 198, 264, 330];
      for (var c = 0; c < chevYs.length; c += 1) {
        var cy = chevYs[c];
        grupo.appendChild(criarNo(doc, 'path', {
          d: 'M 60 ' + (cy - 34) + ' L 200 ' + (cy + 26) + ' L 340 ' + (cy - 34) +
             ' L 340 ' + (cy - 6) + ' L 200 ' + (cy + 54) + ' L 60 ' + (cy - 6) + ' Z',
          fill: det,
          opacity: c % 2 === 0 ? '0.92' : '0.35'
        }));
      }
      desenharPunhosDetalhe(doc, grupo, molde, det);
      return;
    }

    if (estampa === 'ondas') {
      for (var w = 0; w < 6; w += 1) {
        var wy = 98 + w * 58;
        grupo.appendChild(criarNo(doc, 'path', {
          d: 'M 0 ' + wy +
             ' C 95 ' + (wy - 30) + ', 150 ' + (wy + 30) + ', 220 ' + wy +
             ' C 285 ' + (wy - 28) + ', 340 ' + (wy + 26) + ', 400 ' + (wy - 6) +
             ' L 400 ' + (wy + 24) +
             ' C 340 ' + (wy + 50) + ', 285 ' + (wy - 4) + ', 220 ' + (wy + 24) +
             ' C 150 ' + (wy + 54) + ', 95 ' + (wy - 6) + ', 0 ' + (wy + 24) + ' Z',
          fill: det,
          opacity: w % 2 === 0 ? '0.85' : '0.32'
        }));
      }
      desenharPunhosDetalhe(doc, grupo, molde, det);
      return;
    }

    if (estampa === 'geometrica') {
      var prismas = [
        { pts: '80,60 200,118 128,196 42,138', op: '0.22' },
        { pts: '200,118 320,60 358,138 272,196', op: '0.38' },
        { pts: '128,196 200,118 272,196 200,276', op: '0.62' },
        { pts: '68,244 128,196 200,276 134,358', op: '0.34' },
        { pts: '272,196 332,244 266,358 200,276', op: '0.18' },
        { pts: '134,358 200,276 266,358 200,446', op: '0.48' },
        { pts: '72,380 134,358 200,446 96,456', op: '0.24' },
        { pts: '266,358 328,380 304,456 200,446', op: '0.36' }
      ];
      for (var p = 0; p < prismas.length; p += 1) {
        grupo.appendChild(criarNo(doc, 'polygon', {
          points: prismas[p].pts,
          fill: det,
          opacity: prismas[p].op
        }));
      }
      desenharPunhosDetalhe(doc, grupo, molde, det);
      return;
    }

    if (estampa === 'raios') {
      grupo.appendChild(criarNo(doc, 'polygon', {
        points: '76,58 142,58 198,196 154,196 236,348 186,348 272,452 212,452 132,318 176,318 96,174 138,174',
        fill: det,
        opacity: '0.88'
      }));
      grupo.appendChild(criarNo(doc, 'polygon', {
        points: '254,58 302,58 238,204 274,204 196,382 224,230 190,230',
        fill: det,
        opacity: '0.36'
      }));
      desenharPunhosDetalhe(doc, grupo, molde, det);
      return;
    }

    if (estampa === 'xadrez') {
      var tamBloco = 42;
      for (var linha = 0; linha < 10; linha += 1) {
        for (var col = 0; col < 10; col += 1) {
          if ((linha + col) % 2 === 0) {
            grupo.appendChild(criarNo(doc, 'rect', {
              x: col * tamBloco,
              y: 44 + linha * tamBloco,
              width: tamBloco,
              height: tamBloco,
              fill: det,
              opacity: '0.78'
            }));
          }
        }
      }
      desenharPunhosDetalhe(doc, grupo, molde, det);
      return;
    }

    if (estampa === 'pinstripes') {
      for (var px = 92; px <= 308; px += 24) {
        grupo.appendChild(criarNo(doc, 'rect', {
          x: px,
          y: 48,
          width: 3,
          height: 404,
          fill: det,
          opacity: '0.88'
        }));
        grupo.appendChild(criarNo(doc, 'rect', {
          x: px + 6,
          y: 48,
          width: 1.4,
          height: 404,
          fill: det,
          opacity: '0.42'
        }));
      }
      desenharPunhosDetalhe(doc, grupo, molde, det);
      return;
    }

    // Estampa 'lisa': punhos destacados na cor de detalhe
    desenharPunhosDetalhe(doc, grupo, molde, det);
  }

  function desenharDobrasTecido(doc, destino, molde) {
    var gDobras = criarNo(doc, 'g', {
      'data-camisa-parte': 'dobras',
      'pointer-events': 'none'
    });

    for (var i = 0; i < molde.dobras.length; i += 1) {
      var dobra = molde.dobras[i];
      // Vale suave da dobra (sombra)
      gDobras.appendChild(criarNo(doc, 'path', {
        d: dobra.d,
        fill: 'none',
        stroke: 'rgba(0, 0, 0, ' + dobra.opSombra + ')',
        'stroke-width': String(dobra.largura),
        'stroke-linecap': 'round'
      }));
      // Núcleo mais fundo da dobra
      gDobras.appendChild(criarNo(doc, 'path', {
        d: dobra.d,
        fill: 'none',
        stroke: 'rgba(0, 0, 0, ' + Math.round(dobra.opSombra * 65) / 100 + ')',
        'stroke-width': String(Math.max(2.5, dobra.largura * 0.36)),
        'stroke-linecap': 'round'
      }));
      // Crista iluminada adjacente ao vinco para criar relevo 3D realista
      gDobras.appendChild(criarNo(doc, 'path', {
        d: dobra.d,
        fill: 'none',
        stroke: 'rgba(255, 255, 255, ' + dobra.opLuz + ')',
        'stroke-width': String(Math.max(2, dobra.largura * 0.42)),
        'stroke-linecap': 'round',
        transform: 'translate(2.4 -1.6)'
      }));
    }

    // Sombra suave acumulada junto à bainha inferior
    gDobras.appendChild(criarNo(doc, 'path', {
      d: molde.barraCostura,
      fill: 'none',
      stroke: 'rgba(0, 0, 0, 0.16)',
      'stroke-width': '10',
      'stroke-linecap': 'round'
    }));

    destino.appendChild(gDobras);
  }

  // Logos institucionais fixas na frente:
  // - Peito direito de quem veste (esquerda do visor, x < 200): monograma "D" da Duda em corDetalhe
  // - Peito esquerdo de quem veste (direita do visor, x > 200): escudo oficial colorido da LFFSB
  function desenharLogosFixasFrente(doc, destino, design, molde, uid) {
    var logos = obterLogosBase64();
    var tam = molde.logoTam;
    var dudaX = 200 - molde.peitoOffsetX;
    var ligaX = 200 + molde.peitoOffsetX;
    var peitoY = molde.peitoY;

    // 1) Monograma "D" da Escola da Duda — Peito Direito
    var gDuda = criarNo(doc, 'g', {
      'data-camisa-parte': 'logo-duda',
      transform: 'translate(' + dudaX + ' ' + peitoY + ')',
      color: design.corDetalhe,
      'pointer-events': 'none'
    });

    var d = logos.dudaD;
    var altDuda = tam;
    var largDuda = d ? Math.round((d.largura / d.altura) * altDuda * 10) / 10 : Math.round(tam * 0.9 * 10) / 10;

    if (d) {
      var idMascara = uid + '-duda-mask';
      var defsMask = criarNo(doc, 'defs');
      var mascara = criarNo(doc, 'mask', {
        id: idMascara,
        maskUnits: 'userSpaceOnUse',
        x: -largDuda / 2 - 2,
        y: -altDuda / 2 - 2,
        width: largDuda + 4,
        height: altDuda + 4
      });
      mascara.appendChild(criarNo(doc, 'image', {
        href: d.src,
        x: -largDuda / 2,
        y: -altDuda / 2,
        width: largDuda,
        height: altDuda,
        preserveAspectRatio: 'xMidYMid meet'
      }));
      defsMask.appendChild(mascara);
      gDuda.appendChild(defsMask);

      // Sombra de contato bordada sob o "D" para leitura nítida sobre qualquer estampa
      gDuda.appendChild(criarNo(doc, 'rect', {
        x: -largDuda / 2,
        y: -altDuda / 2,
        width: largDuda,
        height: altDuda,
        fill: 'rgba(0, 0, 0, 0.34)',
        mask: 'url(#' + idMascara + ')',
        transform: 'translate(0.9 1.3)'
      }));

      gDuda.appendChild(criarNo(doc, 'rect', {
        x: -largDuda / 2,
        y: -altDuda / 2,
        width: largDuda,
        height: altDuda,
        fill: 'currentColor',
        mask: 'url(#' + idMascara + ')'
      }));
    } else {
      var fallbackD = criarNo(doc, 'text', {
        x: 0,
        y: Math.round(altDuda * 0.34),
        'text-anchor': 'middle',
        'font-size': String(altDuda),
        'font-weight': '700',
        fill: 'currentColor'
      });
      fallbackD.textContent = 'D';
      gDuda.appendChild(fallbackD);
    }

    destino.appendChild(gDuda);

    // 2) Escudo LFFSB — Peito Esquerdo
    var gLiga = criarNo(doc, 'g', {
      'data-camisa-parte': 'logo-lffsb',
      transform: 'translate(' + ligaX + ' ' + peitoY + ')',
      'pointer-events': 'none'
    });

    var raioSombra = Math.round(tam * 0.48 * 10) / 10;
    gLiga.appendChild(criarNo(doc, 'circle', {
      cx: 0.8,
      cy: 1.4,
      r: raioSombra,
      fill: 'rgba(0, 0, 0, 0.28)'
    }));

    var l = logos.lffsb;
    if (l) {
      gLiga.appendChild(criarNo(doc, 'image', {
        href: l.src,
        x: -tam / 2,
        y: -tam / 2,
        width: tam,
        height: tam,
        preserveAspectRatio: 'xMidYMid meet'
      }));
    } else {
      gLiga.appendChild(criarNo(doc, 'circle', {
        cx: 0,
        cy: 0,
        r: tam / 2,
        fill: '#ffffff',
        stroke: '#2c838c',
        'stroke-width': 3
      }));
    }

    destino.appendChild(gLiga);
  }

  function desenharGolaECosturas(doc, raiz, design, molde, lado, uid) {
    var gGola = criarNo(doc, 'g', {
      'data-camisa-parte': 'gola',
      'pointer-events': 'none'
    });

    var esqX = molde.golaEsqX;
    var dirX = molde.golaDirX;
    var topoY = molde.golaTopoY;

    if (lado === 'frente') {
      // Cavidade interna traseira da gola com gradiente realista de profundidade
      gGola.appendChild(criarNo(doc, 'path', {
        d: 'M ' + esqX + ' ' + topoY +
           ' Q 200 ' + (topoY + 16) + ' ' + dirX + ' ' + topoY +
           ' Q 200 ' + (molde.golaFrenteY + 2) + ' ' + esqX + ' ' + topoY + ' Z',
        fill: 'url(#' + uid + '-gola-int)'
      }));

      // Fita cobre-gola interna (neck tape) de acabamento esportivo
      gGola.appendChild(criarNo(doc, 'path', {
        d: 'M ' + (esqX + 6) + ' ' + (topoY + 4) + ' Q 200 ' + (topoY + 19) + ' ' + (dirX - 6) + ' ' + (topoY + 4),
        fill: 'none',
        stroke: design.corDetalhe,
        'stroke-width': '2.4',
        opacity: '0.55'
      }));

      // Etiqueta interna estampada com a modelagem escolhida
      gGola.appendChild(criarNo(doc, 'rect', {
        x: 183,
        y: topoY + 12,
        width: 34,
        height: 12,
        rx: 2,
        fill: 'rgba(255, 255, 255, 0.16)',
        stroke: design.corGola,
        'stroke-width': '0.7',
        opacity: '0.9'
      }));
      var txtTag = criarNo(doc, 'text', {
        x: 200,
        y: topoY + 18.5,
        fill: '#ffffff',
        'font-family': 'system-ui, sans-serif',
        'font-size': '4.6',
        'font-weight': '700',
        'letter-spacing': '0.5',
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
        opacity: '0.85'
      });
      txtTag.textContent = molde.rotulo;
      gGola.appendChild(txtTag);

      // Sombra projetada da ribana sobre o peito
      gGola.appendChild(criarNo(doc, 'path', {
        d: 'M ' + (esqX - 5) + ' ' + (topoY + 4) + ' Q 200 ' + (molde.golaFrenteY + 14) + ' ' + (dirX + 5) + ' ' + (topoY + 4),
        fill: 'none',
        stroke: 'rgba(0, 0, 0, 0.24)',
        'stroke-width': '12',
        'stroke-linecap': 'round'
      }));

      // Faixa principal da gola em ribana
      gGola.appendChild(criarNo(doc, 'path', {
        d: 'M ' + (esqX - 4) + ' ' + (topoY + 2) + ' Q 200 ' + (molde.golaFrenteY + 10) + ' ' + (dirX + 4) + ' ' + (topoY + 2),
        fill: 'none',
        stroke: design.corGola,
        'stroke-width': '11.5',
        'stroke-linecap': 'round'
      }));

      // Brilho superior e textura canelada sutil na ribana
      gGola.appendChild(criarNo(doc, 'path', {
        d: 'M ' + (esqX - 2) + ' ' + (topoY + 1) + ' Q 200 ' + (molde.golaFrenteY + 7) + ' ' + (dirX + 2) + ' ' + (topoY + 1),
        fill: 'none',
        stroke: 'rgba(255, 255, 255, 0.22)',
        'stroke-width': '2',
        'stroke-dasharray': '1.5 2.5'
      }));

      // Pesponto duplo de cobertura ao redor da gola
      gGola.appendChild(criarNo(doc, 'path', {
        d: 'M ' + (esqX - 7) + ' ' + (topoY + 5) + ' Q 200 ' + (molde.golaFrenteY + 17) + ' ' + (dirX + 7) + ' ' + (topoY + 5),
        fill: 'none',
        stroke: 'rgba(0, 0, 0, 0.26)',
        'stroke-width': '1',
        'stroke-dasharray': '3 2'
      }));
    } else {
      // Sombra sob a gola traseira
      gGola.appendChild(criarNo(doc, 'path', {
        d: 'M ' + (esqX - 4) + ' ' + (topoY + 4) + ' Q 200 ' + (molde.golaCostasY + 8) + ' ' + (dirX + 4) + ' ' + (topoY + 4),
        fill: 'none',
        stroke: 'rgba(0, 0, 0, 0.22)',
        'stroke-width': '11.5',
        'stroke-linecap': 'round'
      }));
      // Gola traseira alta em ribana
      gGola.appendChild(criarNo(doc, 'path', {
        d: 'M ' + (esqX - 4) + ' ' + (topoY + 2) + ' Q 200 ' + (molde.golaCostasY + 5) + ' ' + (dirX + 4) + ' ' + (topoY + 2),
        fill: 'none',
        stroke: design.corGola,
        'stroke-width': '11',
        'stroke-linecap': 'round'
      }));
      gGola.appendChild(criarNo(doc, 'path', {
        d: 'M ' + (esqX - 2) + ' ' + (topoY + 1) + ' Q 200 ' + (molde.golaCostasY + 3) + ' ' + (dirX + 2) + ' ' + (topoY + 1),
        fill: 'none',
        stroke: 'rgba(255, 255, 255, 0.22)',
        'stroke-width': '1.8',
        'stroke-dasharray': '1.5 2.5'
      }));
      // Costura de pala esportiva nas costas
      gGola.appendChild(criarNo(doc, 'path', {
        d: molde.palaCostas,
        fill: 'none',
        stroke: 'rgba(0, 0, 0, 0.2)',
        'stroke-width': '1.2'
      }));
      gGola.appendChild(criarNo(doc, 'path', {
        d: molde.palaCostas,
        fill: 'none',
        stroke: 'rgba(255, 255, 255, 0.14)',
        'stroke-width': '1',
        'stroke-dasharray': '3 2.5',
        transform: 'translate(0 2)'
      }));
    }

    // Costuras de ombro e cavas (posicionadas de acordo com a queda de ombro do estilo)
    gGola.appendChild(criarNo(doc, 'path', {
      d: molde.ombroEsq + ' ' + molde.ombroDir,
      fill: 'none',
      stroke: 'rgba(255, 255, 255, 0.16)',
      'stroke-width': '1.1',
      'stroke-dasharray': '3 2'
    }));
    gGola.appendChild(criarNo(doc, 'path', {
      d: molde.cavaEsq + ' ' + molde.cavaDir,
      fill: 'none',
      stroke: 'rgba(0, 0, 0, 0.26)',
      'stroke-width': '1.6'
    }));
    gGola.appendChild(criarNo(doc, 'path', {
      d: molde.cavaEsq + ' ' + molde.cavaDir,
      fill: 'none',
      stroke: 'rgba(255, 255, 255, 0.12)',
      'stroke-width': '0.9',
      'stroke-dasharray': '3 2'
    }));

    // Bainha dupla pespontada na barra inferior
    gGola.appendChild(criarNo(doc, 'path', {
      d: molde.barraCostura,
      fill: 'none',
      stroke: 'rgba(0, 0, 0, 0.24)',
      'stroke-width': '1',
      'stroke-dasharray': '3.5 2.5'
    }));
    gGola.appendChild(criarNo(doc, 'path', {
      d: molde.barraCostura2,
      fill: 'none',
      stroke: 'rgba(255, 255, 255, 0.18)',
      'stroke-width': '1',
      'stroke-dasharray': '3.5 2.5'
    }));

    // Acabamento dos punhos
    gGola.appendChild(criarNo(doc, 'path', {
      d: molde.punhoEsq + ' ' + molde.punhoDir,
      fill: 'none',
      stroke: 'rgba(0, 0, 0, 0.22)',
      'stroke-width': '1'
    }));

    // Contorno externo nítido da silhueta
    gGola.appendChild(criarNo(doc, 'path', {
      d: molde.silhueta,
      fill: 'none',
      stroke: 'rgba(0, 0, 0, 0.38)',
      'stroke-width': '1.8',
      'stroke-linejoin': 'round'
    }));

    raiz.appendChild(gGola);
  }

  function criarTextoSvg(doc, opts) {
    var tamanho = calcularTamanhoFonte(opts.valor, opts.fonte, opts.tamanhoBase, opts.larguraMax);
    var familia = "'" + opts.fonte + "', system-ui, sans-serif";
    var textoEl = criarNo(doc, 'text', {
      x: opts.x.toFixed(1),
      y: opts.y.toFixed(1),
      fill: opts.cor,
      'font-family': familia,
      'font-weight': pesoFonte(opts.fonte),
      'font-size': String(tamanho),
      'text-anchor': 'middle',
      'dominant-baseline': 'central',
      'letter-spacing': opts.espacamento || '1',
      stroke: 'rgba(0, 0, 0, 0.35)',
      'stroke-width': opts.contorno || '1.4',
      'paint-order': 'stroke fill'
    });
    if (opts.parte) textoEl.setAttribute('data-camisa-parte', opts.parte);
    if (opts.arrastavel) {
      textoEl.setAttribute('data-arrastavel', opts.arrastavel);
      textoEl.setAttribute('cursor', 'grab');
    }
    textoEl.textContent = opts.valor;
    return textoEl;
  }

  function renderizar(svgEl, designInput, ladoInput) {
    if (!svgEl) return;
    var doc = svgEl.ownerDocument || (typeof document !== 'undefined' ? document : null);
    if (!doc) return;

    var Modelo = obterModelo();
    var design = Modelo ? Modelo.normalizar(designInput) : designInput;
    var lado = ladoInput === 'costas' ? 'costas' : 'frente';
    var molde = obterMolde(design.estilo);
    var uid = obterUid(svgEl);

    svgEl.setAttribute('viewBox', '0 0 ' + VIEWBOX_W + ' ' + VIEWBOX_H);
    svgEl.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svgEl.setAttribute('data-lado', lado);
    svgEl.setAttribute('data-estilo', molde.id);
    svgEl.innerHTML = '';

    var defs = criarNo(doc, 'defs');

    var clip = criarNo(doc, 'clipPath', { id: uid + '-clip' });
    clip.appendChild(criarNo(doc, 'path', { d: molde.silhueta }));
    defs.appendChild(clip);

    var gradEstampa = criarNo(doc, 'linearGradient', {
      id: uid + '-grad',
      x1: '0',
      y1: '0',
      x2: '0',
      y2: '1'
    });
    gradEstampa.appendChild(criarNo(doc, 'stop', { offset: '0%', 'stop-color': design.corBase }));
    gradEstampa.appendChild(criarNo(doc, 'stop', { offset: '100%', 'stop-color': design.corDetalhe }));
    defs.appendChild(gradEstampa);

    // Volume cilíndrico lateral do tronco e mangas
    var gradVolume = criarNo(doc, 'linearGradient', {
      id: uid + '-volume',
      x1: '0',
      y1: '0',
      x2: '1',
      y2: '0'
    });
    gradVolume.appendChild(criarNo(doc, 'stop', { offset: '0%', 'stop-color': 'rgba(0, 0, 0, 0.28)' }));
    gradVolume.appendChild(criarNo(doc, 'stop', { offset: '14%', 'stop-color': 'rgba(0, 0, 0, 0.08)' }));
    gradVolume.appendChild(criarNo(doc, 'stop', { offset: '34%', 'stop-color': 'rgba(255, 255, 255, 0.07)' }));
    gradVolume.appendChild(criarNo(doc, 'stop', { offset: '50%', 'stop-color': 'rgba(255, 255, 255, 0.11)' }));
    gradVolume.appendChild(criarNo(doc, 'stop', { offset: '66%', 'stop-color': 'rgba(255, 255, 255, 0.07)' }));
    gradVolume.appendChild(criarNo(doc, 'stop', { offset: '86%', 'stop-color': 'rgba(0, 0, 0, 0.08)' }));
    gradVolume.appendChild(criarNo(doc, 'stop', { offset: '100%', 'stop-color': 'rgba(0, 0, 0, 0.28)' }));
    defs.appendChild(gradVolume);

    // Luz difusa vinda de cima sobre os ombros e o peito
    var gradLuzTopo = criarNo(doc, 'radialGradient', {
      id: uid + '-luz-topo',
      cx: '50%',
      cy: '22%',
      r: '58%'
    });
    gradLuzTopo.appendChild(criarNo(doc, 'stop', { offset: '0%', 'stop-color': 'rgba(255, 255, 255, 0.14)' }));
    gradLuzTopo.appendChild(criarNo(doc, 'stop', { offset: '62%', 'stop-color': 'rgba(255, 255, 255, 0.02)' }));
    gradLuzTopo.appendChild(criarNo(doc, 'stop', { offset: '100%', 'stop-color': 'rgba(0, 0, 0, 0.14)' }));
    defs.appendChild(gradLuzTopo);

    // Profundidade interna da gola
    var gradGolaInt = criarNo(doc, 'linearGradient', {
      id: uid + '-gola-int',
      x1: '0',
      y1: '0',
      x2: '0',
      y2: '1'
    });
    gradGolaInt.appendChild(criarNo(doc, 'stop', { offset: '0%', 'stop-color': 'rgba(0, 0, 0, 0.34)' }));
    gradGolaInt.appendChild(criarNo(doc, 'stop', { offset: '100%', 'stop-color': 'rgba(0, 0, 0, 0.62)' }));
    defs.appendChild(gradGolaInt);

    // Textura sutil de malha respirável dry-fit (micromesh esportivo)
    var padraoMalha = criarNo(doc, 'pattern', {
      id: uid + '-malha',
      width: '5',
      height: '5',
      patternUnits: 'userSpaceOnUse'
    });
    padraoMalha.appendChild(criarNo(doc, 'circle', {
      cx: '1.2',
      cy: '1.2',
      r: '0.55',
      fill: 'rgba(0, 0, 0, 0.07)'
    }));
    padraoMalha.appendChild(criarNo(doc, 'circle', {
      cx: '3.7',
      cy: '3.7',
      r: '0.5',
      fill: 'rgba(255, 255, 255, 0.05)'
    }));
    defs.appendChild(padraoMalha);

    svgEl.appendChild(defs);

    // Sombra de contato realista da peça apoiada em flat-lay
    svgEl.appendChild(criarNo(doc, 'path', {
      d: molde.silhueta,
      fill: 'rgba(0, 0, 0, 0.18)',
      transform: 'translate(0 6)',
      'pointer-events': 'none'
    }));

    var corpoClip = criarNo(doc, 'g', {
      'clip-path': 'url(#' + uid + '-clip)'
    });

    desenharEstampa(doc, corpoClip, design, molde, uid);

    // Textura de malha esportiva sobre a estampa
    corpoClip.appendChild(criarNo(doc, 'rect', {
      x: 0,
      y: 0,
      width: VIEWBOX_W,
      height: VIEWBOX_H,
      fill: 'url(#' + uid + '-malha)',
      'data-camisa-parte': 'malha',
      'pointer-events': 'none'
    }));

    // Volume 3D e iluminação superior
    corpoClip.appendChild(criarNo(doc, 'rect', {
      x: 0,
      y: 0,
      width: VIEWBOX_W,
      height: VIEWBOX_H,
      fill: 'url(#' + uid + '-volume)',
      'pointer-events': 'none'
    }));
    corpoClip.appendChild(criarNo(doc, 'rect', {
      x: 0,
      y: 0,
      width: VIEWBOX_W,
      height: VIEWBOX_H,
      fill: 'url(#' + uid + '-luz-topo)',
      'pointer-events': 'none'
    }));

    // Dobras orgânicas do tecido conforme o corte
    desenharDobrasTecido(doc, corpoClip, molde);

    if (lado === 'frente') {
      // As duas logos institucionais fixas sempre visíveis no peito
      desenharLogosFixasFrente(doc, corpoClip, design, molde, uid);

      if (design.frente.texto.valor !== '') {
        var posTexto = percentualParaSvg(design.frente.texto.x, design.frente.texto.y, molde.id);
        corpoClip.appendChild(criarTextoSvg(doc, {
          valor: design.frente.texto.valor,
          fonte: design.frente.texto.fonte,
          cor: design.frente.texto.cor,
          x: posTexto.x,
          y: posTexto.y,
          tamanhoBase: Math.round(29 * molde.fatorTexto),
          larguraMax: molde.area.largura + 6,
          espacamento: '1.5',
          contorno: '1.8',
          parte: 'texto-frente',
          arrastavel: 'texto'
        }));
      }

      // Etiqueta tecida de autenticidade (jock tag) na barra frontal
      corpoClip.appendChild(criarNo(doc, 'rect', {
        x: molde.jockTag.x,
        y: molde.jockTag.y,
        width: 24,
        height: 11,
        rx: 2,
        fill: design.corGola,
        stroke: 'rgba(0, 0, 0, 0.25)',
        'stroke-width': '0.6',
        opacity: '0.9',
        'pointer-events': 'none'
      }));
      corpoClip.appendChild(criarNo(doc, 'rect', {
        x: molde.jockTag.x + 4,
        y: molde.jockTag.y + 4,
        width: 16,
        height: 3,
        rx: 1,
        fill: design.corDetalhe,
        'pointer-events': 'none'
      }));
    } else {
      if (design.costas.posicao !== '') {
        corpoClip.appendChild(criarTextoSvg(doc, {
          valor: design.costas.posicao,
          fonte: design.costas.nome.fonte,
          cor: design.costas.nome.cor,
          x: VIEWBOX_W / 2,
          y: molde.area.y - 6,
          tamanhoBase: Math.round(12 * molde.fatorTexto),
          larguraMax: molde.area.largura - 12,
          espacamento: '2.5',
          contorno: '1',
          parte: 'posicao'
        }));
      }

      if (design.costas.nome.valor !== '') {
        var posNome = percentualParaSvg(50, design.costas.nome.y, molde.id);
        corpoClip.appendChild(criarTextoSvg(doc, {
          valor: design.costas.nome.valor,
          fonte: design.costas.nome.fonte,
          cor: design.costas.nome.cor,
          x: VIEWBOX_W / 2,
          y: posNome.y,
          tamanhoBase: Math.round(30 * molde.fatorTexto),
          larguraMax: molde.area.largura + 8,
          espacamento: '2',
          contorno: '1.8',
          parte: 'nome'
        }));
      }

      if (design.costas.numero.valor !== null && design.costas.numero.valor !== undefined) {
        var posNumero = percentualParaSvg(50, design.costas.numero.y, molde.id);
        corpoClip.appendChild(criarTextoSvg(doc, {
          valor: String(design.costas.numero.valor),
          fonte: design.costas.numero.fonte,
          cor: design.costas.numero.cor,
          x: VIEWBOX_W / 2,
          y: posNumero.y,
          tamanhoBase: Math.round(100 * molde.fatorTexto),
          larguraMax: molde.area.largura,
          espacamento: '2',
          contorno: '2.6',
          parte: 'numero'
        }));
      }
    }

    svgEl.appendChild(corpoClip);
    desenharGolaECosturas(doc, svgEl, design, molde, lado, uid);
  }

  function gerarCssFontesExportacao() {
    var fontes = obterFontesBase64();
    var regras = [];
    var nomes = Object.keys(fontes);
    for (var i = 0; i < nomes.length; i += 1) {
      var nome = nomes[i];
      var uri = fontes[nome];
      if (!uri) continue;
      if (nome === 'Oswald' || nome === 'Cinzel') {
        regras.push(
          "@font-face{font-family:'" + nome + "';font-style:normal;font-weight:700;src:url('" + uri + "') format('woff2');}"
        );
        regras.push(
          "@font-face{font-family:'" + nome + "';font-style:normal;font-weight:400;src:url('" + uri + "') format('woff2');}"
        );
      } else {
        regras.push(
          "@font-face{font-family:'" + nome + "';font-style:normal;font-weight:400;src:url('" + uri + "') format('woff2');}"
        );
      }
    }
    return regras.join('\n');
  }

  function prepararSvgExportacao(svgEl) {
    var doc = svgEl.ownerDocument || (typeof document !== 'undefined' ? document : null);
    var clone = svgEl.cloneNode(true);
    clone.setAttribute('xmlns', SVG_NS);
    clone.setAttribute('width', String(EXPORT_W));
    clone.setAttribute('height', String(EXPORT_H));
    clone.setAttribute('viewBox', '0 0 ' + VIEWBOX_W + ' ' + VIEWBOX_H);

    var cssFontes = gerarCssFontesExportacao();
    if (cssFontes && doc) {
      var defs = clone.querySelector('defs');
      if (!defs) {
        defs = criarNo(doc, 'defs');
        if (typeof clone.insertBefore === 'function' && clone.children && clone.children.length > 0) {
          clone.insertBefore(defs, clone.children[0]);
        } else {
          clone.appendChild(defs);
        }
      }
      var styleEl = criarNo(doc, 'style', { type: 'text/css' });
      styleEl.textContent = cssFontes;
      defs.appendChild(styleEl);
    }

    var Serializer = root.XMLSerializer || (typeof XMLSerializer !== 'undefined' ? XMLSerializer : null);
    if (Serializer) {
      return new Serializer().serializeToString(clone);
    }
    return clone.outerHTML || '';
  }

  function exportarPNG(svgEl) {
    return new Promise(function (resolve, reject) {
      if (!svgEl) {
        reject(new Error('SVG não encontrado para exportação.'));
        return;
      }
      var doc = svgEl.ownerDocument || (typeof document !== 'undefined' ? document : null);
      var ImgCtor = root.Image || (typeof Image !== 'undefined' ? Image : null);
      if (!doc || !ImgCtor) {
        reject(new Error('Ambiente gráfico indisponível para gerar PNG.'));
        return;
      }

      var xml = prepararSvgExportacao(svgEl);
      var src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
      var img = new ImgCtor();

      img.onload = function () {
        try {
          var canvas = doc.createElement('canvas');
          canvas.width = EXPORT_W;
          canvas.height = EXPORT_H;
          var ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, EXPORT_W, EXPORT_H);
          resolve(canvas.toDataURL('image/png'));
        } catch (err) {
          reject(err);
        }
      };

      img.onerror = function () {
        reject(new Error('Não foi possível rasterizar a camisa para PNG.'));
      };

      img.src = src;
    });
  }

  var api = {
    VIEWBOX_W: VIEWBOX_W,
    VIEWBOX_H: VIEWBOX_H,
    AREA: AREA,
    MOLDES: MOLDES,
    percentualParaSvg: percentualParaSvg,
    svgParaPercentual: svgParaPercentual,
    renderizar: renderizar,
    prepararSvgExportacao: prepararSvgExportacao,
    exportarPNG: exportarPNG
  };

  root.Duda = root.Duda || {};
  root.Duda.CamisaRender = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
