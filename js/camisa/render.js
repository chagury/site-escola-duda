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

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var VIEWBOX_W = 400;
  var VIEWBOX_H = 460;
  var EXPORT_W = 800;
  var EXPORT_H = 920;

  var AREA = {
    x: 122,
    y: 128,
    largura: 156,
    altura: 244
  };

  var SILHUETA_CAMISA =
    'M 156 56 L 84 82 L 26 164 L 82 204 L 106 166 ' +
    'C 106 250 100 342 100 420 ' +
    'Q 200 434 300 420 ' +
    'C 300 342 294 250 294 166 ' +
    'L 318 204 L 374 164 L 316 82 L 244 56 ' +
    'Q 200 72 156 56 Z';

  var PUNHO_ESQUERDO = 'M 26 164 L 36 150 L 92 190 L 82 204 Z';
  var PUNHO_DIREITO = 'M 374 164 L 364 150 L 308 190 L 318 204 Z';

  var contadorUid = 0;

  function obterUid(svgEl) {
    if (!svgEl._dudaUid) {
      contadorUid += 1;
      svgEl._dudaUid = 'camisa-uid-' + contadorUid;
    }
    return svgEl._dudaUid;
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

  function percentualParaSvg(pctX, pctY) {
    return {
      x: AREA.x + (pctX / 100) * AREA.largura,
      y: AREA.y + (pctY / 100) * AREA.altura
    };
  }

  function svgParaPercentual(svgX, svgY) {
    var x = ((svgX - AREA.x) / AREA.largura) * 100;
    var y = ((svgY - AREA.y) / AREA.altura) * 100;
    return {
      x: Math.min(100, Math.max(0, x)),
      y: Math.min(100, Math.max(0, y))
    };
  }

  function corEscura(hex) {
    if (typeof hex !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(hex)) return true;
    var r = parseInt(hex.slice(1, 3), 16);
    var g = parseInt(hex.slice(3, 5), 16);
    var b = parseInt(hex.slice(5, 7), 16);
    var lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return lum < 0.45;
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

  function desenharEstampa(doc, grupo, design, uid) {
    grupo.appendChild(criarNo(doc, 'rect', {
      x: 0,
      y: 0,
      width: VIEWBOX_W,
      height: VIEWBOX_H,
      fill: design.corBase
    }));

    var estampa = design.estampa;

    if (estampa === 'listras-verticais') {
      var listrasX = [126, 183, 240];
      for (var i = 0; i < listrasX.length; i += 1) {
        grupo.appendChild(criarNo(doc, 'rect', {
          x: listrasX[i],
          y: 45,
          width: 34,
          height: 395,
          fill: design.corDetalhe
        }));
      }
      grupo.appendChild(criarNo(doc, 'path', { d: PUNHO_ESQUERDO, fill: design.corDetalhe }));
      grupo.appendChild(criarNo(doc, 'path', { d: PUNHO_DIREITO, fill: design.corDetalhe }));
      return;
    }

    if (estampa === 'listras-horizontais') {
      var listrasY = [118, 182, 246, 310, 374];
      for (var j = 0; j < listrasY.length; j += 1) {
        grupo.appendChild(criarNo(doc, 'rect', {
          x: 20,
          y: listrasY[j],
          width: 360,
          height: 28,
          fill: design.corDetalhe
        }));
      }
      return;
    }

    if (estampa === 'faixa-diagonal') {
      grupo.appendChild(criarNo(doc, 'polygon', {
        points: '108,52 174,52 318,434 250,434',
        fill: design.corDetalhe
      }));
      grupo.appendChild(criarNo(doc, 'path', { d: PUNHO_ESQUERDO, fill: design.corDetalhe }));
      grupo.appendChild(criarNo(doc, 'path', { d: PUNHO_DIREITO, fill: design.corDetalhe }));
      return;
    }

    if (estampa === 'metade') {
      grupo.appendChild(criarNo(doc, 'rect', {
        x: 200,
        y: 0,
        width: 200,
        height: VIEWBOX_H,
        fill: design.corDetalhe
      }));
      grupo.appendChild(criarNo(doc, 'path', { d: PUNHO_ESQUERDO, fill: design.corDetalhe }));
      grupo.appendChild(criarNo(doc, 'path', { d: PUNHO_DIREITO, fill: design.corBase }));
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
      return;
    }

    // Estampa 'lisa': punhos sutis com a cor de detalhe para estilo street
    grupo.appendChild(criarNo(doc, 'path', { d: PUNHO_ESQUERDO, fill: design.corDetalhe }));
    grupo.appendChild(criarNo(doc, 'path', { d: PUNHO_DIREITO, fill: design.corDetalhe }));
  }

  function desenharGolaECosturas(doc, raiz, design, lado) {
    if (lado === 'frente') {
      // Interior escuro do decote traseiro visto pela frente
      raiz.appendChild(criarNo(doc, 'path', {
        d: 'M 156 56 Q 200 72 244 56 Q 200 116 156 56 Z',
        fill: 'rgba(0, 0, 0, 0.38)'
      }));
      // Etiqueta interna discreta no decote
      raiz.appendChild(criarNo(doc, 'rect', {
        x: 188,
        y: 66,
        width: 24,
        height: 8,
        rx: 2,
        fill: design.corGola,
        opacity: '0.75'
      }));
      // Gola frontal em ribana
      raiz.appendChild(criarNo(doc, 'path', {
        d: 'M 151 58 Q 200 120 249 58',
        fill: 'none',
        stroke: design.corGola,
        'stroke-width': '11',
        'stroke-linecap': 'round'
      }));
      raiz.appendChild(criarNo(doc, 'path', {
        d: 'M 156 56 Q 200 114 244 56',
        fill: 'none',
        stroke: 'rgba(0, 0, 0, 0.2)',
        'stroke-width': '1.5'
      }));
    } else {
      // Gola traseira mais alta
      raiz.appendChild(criarNo(doc, 'path', {
        d: 'M 152 57 Q 200 78 248 57',
        fill: 'none',
        stroke: design.corGola,
        'stroke-width': '11',
        'stroke-linecap': 'round'
      }));
      raiz.appendChild(criarNo(doc, 'path', {
        d: 'M 156 56 Q 200 72 244 56',
        fill: 'none',
        stroke: 'rgba(0, 0, 0, 0.2)',
        'stroke-width': '1.5'
      }));
      // Costura de pala nas costas
      raiz.appendChild(criarNo(doc, 'path', {
        d: 'M 108 104 Q 200 116 292 104',
        fill: 'none',
        stroke: 'rgba(255, 255, 255, 0.1)',
        'stroke-width': '1.2',
        'stroke-dasharray': '3 3'
      }));
    }

    // Costuras dos ombros, cavas e barra
    raiz.appendChild(criarNo(doc, 'path', {
      d: 'M 84 82 Q 112 126 106 166 M 316 82 Q 288 126 294 166',
      fill: 'none',
      stroke: 'rgba(0, 0, 0, 0.22)',
      'stroke-width': '1.5'
    }));
    raiz.appendChild(criarNo(doc, 'path', {
      d: 'M 102 412 Q 200 426 298 412',
      fill: 'none',
      stroke: 'rgba(255, 255, 255, 0.14)',
      'stroke-width': '1.2',
      'stroke-dasharray': '4 3'
    }));
    // Contorno externo sutil da camisa
    raiz.appendChild(criarNo(doc, 'path', {
      d: SILHUETA_CAMISA,
      fill: 'none',
      stroke: 'rgba(0, 0, 0, 0.35)',
      'stroke-width': '2'
    }));
  }

  function criarEscudoLogo(doc, design) {
    var logo = design.frente.logo;
    var pos = percentualParaSvg(logo.x, logo.y);
    var escalaFinal = Math.round(logo.escala * 0.72 * 1000) / 1000;

    var g = criarNo(doc, 'g', {
      'data-arrastavel': 'logo',
      'data-camisa-parte': 'logo',
      transform: 'translate(' + pos.x.toFixed(1) + ' ' + pos.y.toFixed(1) + ') scale(' + escalaFinal + ')',
      color: design.corDetalhe,
      cursor: 'grab'
    });

    // Área invisível ampla para facilitar clique/toque ao arrastar
    g.appendChild(criarNo(doc, 'rect', {
      x: -34,
      y: -34,
      width: 68,
      height: 68,
      fill: 'transparent'
    }));

    var fundoEscudo = corEscura(design.corDetalhe)
      ? 'rgba(255, 255, 255, 0.88)'
      : 'rgba(10, 12, 24, 0.76)';

    var escudoInterno = criarNo(doc, 'g', {
      transform: 'translate(-32 -32)'
    });

    // Base do escudo para contraste em qualquer estampa
    escudoInterno.appendChild(criarNo(doc, 'path', {
      d: 'M32 4L54 12V30C54 44.5 44.4 55.3 32 60C19.6 55.3 10 44.5 10 30V12L32 4Z',
      fill: fundoEscudo
    }));
    // Escudo oficial da Escola da Duda (assets/logo.svg embutido para compatibilidade file://)
    escudoInterno.appendChild(criarNo(doc, 'path', {
      d: 'M32 4L54 12V30C54 44.5 44.4 55.3 32 60C19.6 55.3 10 44.5 10 30V12L32 4Z',
      stroke: 'currentColor',
      'stroke-width': '2.5',
      fill: 'currentColor',
      'fill-opacity': '0.12'
    }));
    escudoInterno.appendChild(criarNo(doc, 'path', {
      d: 'M32 9L49 15.2V30C49 41.6 41.5 50.3 32 54.4C22.5 50.3 15 41.6 15 30V15.2L32 9Z',
      stroke: 'currentColor',
      'stroke-width': '1.5',
      fill: 'none'
    }));
    escudoInterno.appendChild(criarNo(doc, 'circle', {
      cx: '32',
      cy: '30',
      r: '10.5',
      stroke: 'currentColor',
      'stroke-width': '2',
      fill: 'none'
    }));
    escudoInterno.appendChild(criarNo(doc, 'polygon', {
      points: '32,22.5 36.2,26.8 34.6,32.5 29.4,32.5 27.8,26.8',
      fill: 'currentColor'
    }));
    escudoInterno.appendChild(criarNo(doc, 'path', {
      d: 'M32 19.5V22.5M42 27L36.2 26.8M38.5 38.5L34.6 32.5M25.5 38.5L29.4 32.5M22 27L27.8 26.8',
      stroke: 'currentColor',
      'stroke-width': '1.5',
      fill: 'none'
    }));
    escudoInterno.appendChild(criarNo(doc, 'path', {
      d: 'M24 14L26.5 11.5L29.5 13.5L32 10L34.5 13.5L37.5 11.5L40 14',
      stroke: 'currentColor',
      'stroke-width': '1.8',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      fill: 'none'
    }));

    g.appendChild(escudoInterno);
    return g;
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
    var uid = obterUid(svgEl);

    svgEl.setAttribute('viewBox', '0 0 ' + VIEWBOX_W + ' ' + VIEWBOX_H);
    svgEl.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svgEl.setAttribute('data-lado', lado);
    svgEl.innerHTML = '';

    var defs = criarNo(doc, 'defs');

    var clip = criarNo(doc, 'clipPath', { id: uid + '-clip' });
    clip.appendChild(criarNo(doc, 'path', { d: SILHUETA_CAMISA }));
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

    var gradSombra = criarNo(doc, 'linearGradient', {
      id: uid + '-sombra',
      x1: '0',
      y1: '0',
      x2: '1',
      y2: '0'
    });
    gradSombra.appendChild(criarNo(doc, 'stop', { offset: '0%', 'stop-color': 'rgba(0, 0, 0, 0.22)' }));
    gradSombra.appendChild(criarNo(doc, 'stop', { offset: '18%', 'stop-color': 'rgba(0, 0, 0, 0.04)' }));
    gradSombra.appendChild(criarNo(doc, 'stop', { offset: '50%', 'stop-color': 'rgba(255, 255, 255, 0.09)' }));
    gradSombra.appendChild(criarNo(doc, 'stop', { offset: '82%', 'stop-color': 'rgba(0, 0, 0, 0.04)' }));
    gradSombra.appendChild(criarNo(doc, 'stop', { offset: '100%', 'stop-color': 'rgba(0, 0, 0, 0.22)' }));
    defs.appendChild(gradSombra);

    svgEl.appendChild(defs);

    var corpoClip = criarNo(doc, 'g', {
      'clip-path': 'url(#' + uid + '-clip)'
    });

    desenharEstampa(doc, corpoClip, design, uid);

    // Sombreamento sutil para dar volume ao tecido
    corpoClip.appendChild(criarNo(doc, 'rect', {
      x: 0,
      y: 0,
      width: VIEWBOX_W,
      height: VIEWBOX_H,
      fill: 'url(#' + uid + '-sombra)',
      'pointer-events': 'none'
    }));

    if (lado === 'frente') {
      if (design.frente.texto.valor !== '') {
        var posTexto = percentualParaSvg(design.frente.texto.x, design.frente.texto.y);
        corpoClip.appendChild(criarTextoSvg(doc, {
          valor: design.frente.texto.valor,
          fonte: design.frente.texto.fonte,
          cor: design.frente.texto.cor,
          x: posTexto.x,
          y: posTexto.y,
          tamanhoBase: 30,
          larguraMax: 162,
          espacamento: '1.5',
          contorno: '1.8',
          parte: 'texto-frente',
          arrastavel: 'texto'
        }));
      }

      corpoClip.appendChild(criarEscudoLogo(doc, design));

      // Etiqueta street discreta na barra inferior
      corpoClip.appendChild(criarNo(doc, 'rect', {
        x: 258,
        y: 394,
        width: 24,
        height: 11,
        rx: 2,
        fill: design.corGola,
        opacity: '0.85'
      }));
      corpoClip.appendChild(criarNo(doc, 'rect', {
        x: 262,
        y: 398,
        width: 16,
        height: 3,
        rx: 1,
        fill: design.corDetalhe
      }));
    } else {
      if (design.costas.posicao !== '') {
        corpoClip.appendChild(criarTextoSvg(doc, {
          valor: design.costas.posicao,
          fonte: design.costas.nome.fonte,
          cor: design.costas.nome.cor,
          x: VIEWBOX_W / 2,
          y: 108,
          tamanhoBase: 12,
          larguraMax: 140,
          espacamento: '2.5',
          contorno: '1',
          parte: 'posicao'
        }));
      }

      if (design.costas.nome.valor !== '') {
        var posNome = percentualParaSvg(50, design.costas.nome.y);
        corpoClip.appendChild(criarTextoSvg(doc, {
          valor: design.costas.nome.valor,
          fonte: design.costas.nome.fonte,
          cor: design.costas.nome.cor,
          x: VIEWBOX_W / 2,
          y: posNome.y,
          tamanhoBase: 30,
          larguraMax: 166,
          espacamento: '2',
          contorno: '1.8',
          parte: 'nome'
        }));
      }

      if (design.costas.numero.valor !== null && design.costas.numero.valor !== undefined) {
        var posNumero = percentualParaSvg(50, design.costas.numero.y);
        corpoClip.appendChild(criarTextoSvg(doc, {
          valor: String(design.costas.numero.valor),
          fonte: design.costas.numero.fonte,
          cor: design.costas.numero.cor,
          x: VIEWBOX_W / 2,
          y: posNumero.y,
          tamanhoBase: 102,
          larguraMax: 158,
          espacamento: '2',
          contorno: '2.6',
          parte: 'numero'
        }));
      }
    }

    svgEl.appendChild(corpoClip);
    desenharGolaECosturas(doc, svgEl, design, lado);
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
