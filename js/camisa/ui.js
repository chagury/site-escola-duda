(function (root) {
  'use strict';

  function obterModelo() {
    if (root.Duda && root.Duda.Camisa) return root.Duda.Camisa;
    if (typeof require === 'function') return require('./modelo.js');
    return null;
  }

  function obterRender() {
    if (root.Duda && root.Duda.CamisaRender) return root.Duda.CamisaRender;
    if (typeof require === 'function') return require('./render.js');
    return null;
  }

  var NOMES_ESTAMPAS = {
    'lisa': 'Lisa Street',
    'listras-verticais': 'Listras Verticais',
    'listras-horizontais': 'Listras Horizontais',
    'faixa-diagonal': 'Faixa Diagonal',
    'metade': 'Meio a Meio',
    'gradiente': 'Degradê'
  };

  function limitarEntradaTexto(inputEl, modelo) {
    var chars = Array.from(inputEl.value);
    if (chars.length > modelo.MAX_TEXTO) {
      inputEl.value = chars.slice(0, modelo.MAX_TEXTO).join('');
    }
    return inputEl.value;
  }

  function iniciar(doc) {
    var d = doc || (typeof document !== 'undefined' ? document : null);
    if (!d) return null;

    var Modelo = obterModelo();
    var Render = obterRender();
    if (!Modelo || !Render) return null;

    var svgEl = d.getElementById('camisa-svg');
    if (!svgEl) return null;

    var visorInner = d.getElementById('camisa-visor-inner');
    var statusEl = d.getElementById('camisa-status');
    var dicaPalcoEl = d.getElementById('camisa-dica');
    var ladoBadgeEl = d.getElementById('camisa-lado-badge');
    var zoomTextoEl = d.getElementById('camisa-zoom-texto');

    var btnZoomMais = d.getElementById('btn-zoom-mais');
    var btnZoomMenos = d.getElementById('btn-zoom-menos');
    var btnZoomReset = d.getElementById('btn-zoom-reset');
    var btnGirar = d.getElementById('btn-girar');
    var btnLadoFrente = d.getElementById('btn-lado-frente');
    var btnLadoCostas = d.getElementById('btn-lado-costas');

    var btnSalvar = d.getElementById('btn-salvar');
    var btnBaixar = d.getElementById('btn-baixar');
    var btnRestaurar = d.getElementById('btn-restaurar');

    var gradeEstampas = d.getElementById('grade-estampas');
    var gradePaletas = d.getElementById('grade-paletas');

    var inputCorBase = d.getElementById('cor-base');
    var inputCorDetalhe = d.getElementById('cor-detalhe');
    var inputCorGola = d.getElementById('cor-gola');
    var leituraCorBase = d.getElementById('leitura-cor-base');
    var leituraCorDetalhe = d.getElementById('leitura-cor-detalhe');
    var leituraCorGola = d.getElementById('leitura-cor-gola');

    var inputFrenteTexto = d.getElementById('frente-texto-valor');
    var selectFrenteFonte = d.getElementById('frente-texto-fonte');
    var inputFrenteCor = d.getElementById('frente-texto-cor');
    var rangeFrenteX = d.getElementById('frente-texto-x');
    var rangeFrenteY = d.getElementById('frente-texto-y');

    var inputCostasNome = d.getElementById('costas-nome-valor');
    var selectCostasNomeFonte = d.getElementById('costas-nome-fonte');
    var inputCostasNomeCor = d.getElementById('costas-nome-cor');
    var rangeCostasNomeY = d.getElementById('costas-nome-y');

    var inputCostasNumero = d.getElementById('costas-numero-valor');
    var selectCostasNumeroFonte = d.getElementById('costas-numero-fonte');
    var inputCostasNumeroCor = d.getElementById('costas-numero-cor');
    var rangeCostasNumeroY = d.getElementById('costas-numero-y');

    var inputCostasPosicao = d.getElementById('costas-posicao');

    var rangeLogoEscala = d.getElementById('logo-escala');
    var leituraLogoEscala = d.getElementById('leitura-logo-escala');
    var rangeLogoX = d.getElementById('logo-x');
    var rangeLogoY = d.getElementById('logo-y');
    var botoesPosicaoLogo = d.querySelectorAll('[data-logo-preset]');
    var checkMarcaDuda = d.getElementById('marca-duda-ativa');
    var checkMarcaLiga = d.getElementById('marca-liga-ativa');
    var botoesMarcaAlvo = d.querySelectorAll('[data-marca-alvo]');
    // Qual logo os controles de tamanho/posição ajustam: 'logo' (Duda) ou 'logoLiga' (LFFSB)
    var marcaAlvo = 'logo';

    function marcaAtual() {
      return design.frente[marcaAlvo];
    }

    var botoesAba = d.querySelectorAll('[data-aba-alvo]');
    var paineisAba = d.querySelectorAll('[data-aba-painel]');
    var abaCorpo = typeof d.querySelector === 'function' ? d.querySelector('.camisa-aba-corpo') : null;

    var design = Modelo.carregar();
    if (!design.frente.logo.ativo && design.frente.logoLiga.ativo) marcaAlvo = 'logoLiga';
    var lado = 'frente';
    var zoom = 1;
    var miniaturas = [];

    function anunciar(msg) {
      if (statusEl) statusEl.textContent = msg;
    }

    function preencherSelectFontes(selectEl) {
      if (!selectEl) return;
      selectEl.innerHTML = '';
      for (var i = 0; i < Modelo.FONTES.length; i += 1) {
        var nome = Modelo.FONTES[i];
        var opt = d.createElement('option');
        opt.value = nome;
        opt.textContent = nome;
        opt.style.fontFamily = "'" + nome + "', sans-serif";
        selectEl.appendChild(opt);
      }
    }

    preencherSelectFontes(selectFrenteFonte);
    preencherSelectFontes(selectCostasNomeFonte);
    preencherSelectFontes(selectCostasNumeroFonte);

    function montarGradeEstampas() {
      if (!gradeEstampas) return;
      gradeEstampas.innerHTML = '';
      miniaturas = [];

      for (var i = 0; i < Modelo.ESTAMPAS.length; i += 1) {
        (function (idEstampa) {
          var btn = d.createElement('button');
          btn.type = 'button';
          btn.className = 'estampa-card';
          btn.dataset.estampaOpcao = idEstampa;
          btn.setAttribute('aria-pressed', 'false');

          var svgThumb = d.createElementNS('http://www.w3.org/2000/svg', 'svg');
          svgThumb.setAttribute('class', 'estampa-thumb');
          svgThumb.setAttribute('aria-hidden', 'true');

          var rotulo = d.createElement('span');
          rotulo.className = 'estampa-nome';
          rotulo.textContent = NOMES_ESTAMPAS[idEstampa] || idEstampa;

          btn.appendChild(svgThumb);
          btn.appendChild(rotulo);
          btn.addEventListener('click', function () {
            design.estampa = idEstampa;
            aplicarAlteracao(true);
            anunciar('Estampa alterada para ' + (NOMES_ESTAMPAS[idEstampa] || idEstampa) + '.');
          });

          gradeEstampas.appendChild(btn);
          miniaturas.push({ id: idEstampa, btn: btn, svg: svgThumb });
        })(Modelo.ESTAMPAS[i]);
      }
    }

    function montarPaletas() {
      if (!gradePaletas || !Array.isArray(Modelo.PALETAS)) return;
      gradePaletas.innerHTML = '';
      for (var i = 0; i < Modelo.PALETAS.length; i += 1) {
        (function (paleta) {
          var btn = d.createElement('button');
          btn.type = 'button';
          btn.className = 'paleta-btn';
          btn.title = paleta.nome;

          var amostras = d.createElement('span');
          amostras.className = 'paleta-amostras';
          var cores = [paleta.corBase, paleta.corDetalhe, paleta.corGola];
          for (var c = 0; c < cores.length; c += 1) {
            var bolinha = d.createElement('span');
            bolinha.className = 'paleta-bolinha';
            bolinha.style.backgroundColor = cores[c];
            amostras.appendChild(bolinha);
          }

          var texto = d.createElement('span');
          texto.className = 'paleta-nome';
          texto.textContent = paleta.nome;

          btn.appendChild(amostras);
          btn.appendChild(texto);
          btn.addEventListener('click', function () {
            design.corBase = paleta.corBase;
            design.corDetalhe = paleta.corDetalhe;
            design.corGola = paleta.corGola;
            aplicarAlteracao(true);
            anunciar('Paleta "' + paleta.nome + '" aplicada.');
          });

          gradePaletas.appendChild(btn);
        })(Modelo.PALETAS[i]);
      }
    }

    function atualizarMiniaturas() {
      for (var i = 0; i < miniaturas.length; i += 1) {
        var item = miniaturas[i];
        var ativo = design.estampa === item.id;
        item.btn.classList.toggle('ativo', ativo);
        item.btn.setAttribute('aria-pressed', ativo ? 'true' : 'false');

        var modeloThumb = Modelo.normalizar({
          estampa: item.id,
          corBase: design.corBase,
          corDetalhe: design.corDetalhe,
          corGola: design.corGola,
          frente: { texto: { valor: '' }, logo: { ativo: design.frente.logo.ativo, x: 68, y: 26, escala: 0.9 }, logoLiga: { ativo: design.frente.logoLiga.ativo, x: 32, y: 26, escala: 0.9 } }
        });
        Render.renderizar(item.svg, modeloThumb, 'frente');
      }
    }

    function atualizarZoomUI() {
      if (visorInner) {
        visorInner.style.transform = 'scale(' + zoom + ')';
      }
      if (zoomTextoEl) {
        zoomTextoEl.textContent = Math.round(zoom * 100) + '%';
      }
    }

    function atualizarLadoUI() {
      if (ladoBadgeEl) {
        ladoBadgeEl.textContent = lado === 'frente' ? 'Frente' : 'Costas';
      }
      if (btnLadoFrente) {
        var emFrente = lado === 'frente';
        btnLadoFrente.classList.toggle('ativo', emFrente);
        btnLadoFrente.setAttribute('aria-pressed', emFrente ? 'true' : 'false');
      }
      if (btnLadoCostas) {
        var emCostas = lado === 'costas';
        btnLadoCostas.classList.toggle('ativo', emCostas);
        btnLadoCostas.setAttribute('aria-pressed', emCostas ? 'true' : 'false');
      }
      if (btnGirar) {
        btnGirar.setAttribute(
          'aria-label',
          lado === 'frente' ? 'Girar para as costas da camisa' : 'Girar para a frente da camisa'
        );
      }
      if (dicaPalcoEl) {
        dicaPalcoEl.textContent = lado === 'frente'
          ? 'Dica: arraste os logos ou o texto na camisa (mouse ou toque).'
          : 'Visualizando as costas: ajuste nome, número e posição no painel.';
      }
    }

    function sincronizarInputsComDesign() {
      if (inputCorBase) inputCorBase.value = design.corBase;
      if (inputCorDetalhe) inputCorDetalhe.value = design.corDetalhe;
      if (inputCorGola) inputCorGola.value = design.corGola;
      if (leituraCorBase) leituraCorBase.textContent = design.corBase.toUpperCase();
      if (leituraCorDetalhe) leituraCorDetalhe.textContent = design.corDetalhe.toUpperCase();
      if (leituraCorGola) leituraCorGola.textContent = design.corGola.toUpperCase();

      if (inputFrenteTexto && inputFrenteTexto.value !== design.frente.texto.valor) {
        inputFrenteTexto.value = design.frente.texto.valor;
      }
      if (selectFrenteFonte) selectFrenteFonte.value = design.frente.texto.fonte;
      if (inputFrenteCor) inputFrenteCor.value = design.frente.texto.cor;
      if (rangeFrenteX) rangeFrenteX.value = String(Math.round(design.frente.texto.x));
      if (rangeFrenteY) rangeFrenteY.value = String(Math.round(design.frente.texto.y));

      if (inputCostasNome && inputCostasNome.value !== design.costas.nome.valor) {
        inputCostasNome.value = design.costas.nome.valor;
      }
      if (selectCostasNomeFonte) selectCostasNomeFonte.value = design.costas.nome.fonte;
      if (inputCostasNomeCor) inputCostasNomeCor.value = design.costas.nome.cor;
      if (rangeCostasNomeY) rangeCostasNomeY.value = String(Math.round(design.costas.nome.y));

      if (inputCostasNumero) {
        var numStr = design.costas.numero.valor === null ? '' : String(design.costas.numero.valor);
        if (inputCostasNumero.value !== numStr) inputCostasNumero.value = numStr;
      }
      if (selectCostasNumeroFonte) selectCostasNumeroFonte.value = design.costas.numero.fonte;
      if (inputCostasNumeroCor) inputCostasNumeroCor.value = design.costas.numero.cor;
      if (rangeCostasNumeroY) rangeCostasNumeroY.value = String(Math.round(design.costas.numero.y));

      if (inputCostasPosicao && inputCostasPosicao.value !== design.costas.posicao) {
        inputCostasPosicao.value = design.costas.posicao;
      }

      if (checkMarcaDuda) checkMarcaDuda.checked = design.frente.logo.ativo;
      if (checkMarcaLiga) checkMarcaLiga.checked = design.frente.logoLiga.ativo;
      for (var mb = 0; mb < botoesMarcaAlvo.length; mb += 1) {
        var alvoBtn = botoesMarcaAlvo[mb];
        var chaveBtn = alvoBtn.dataset.marcaAlvo;
        var sel = chaveBtn === marcaAlvo;
        alvoBtn.classList.toggle('ativo', sel);
        alvoBtn.setAttribute('aria-checked', sel ? 'true' : 'false');
        alvoBtn.disabled = !design.frente[chaveBtn].ativo;
      }
      var marca = marcaAtual();
      if (rangeLogoEscala) rangeLogoEscala.value = String(marca.escala);
      if (leituraLogoEscala) leituraLogoEscala.textContent = Math.round(marca.escala * 100) + '%';
      if (rangeLogoX) rangeLogoX.value = String(Math.round(marca.x));
      if (rangeLogoY) rangeLogoY.value = String(Math.round(marca.y));
    }

    function aplicarAlteracao(atualizarThumbs) {
      design = Modelo.normalizar(design);
      Modelo.salvar(design);
      Render.renderizar(svgEl, design, lado);
      sincronizarInputsComDesign();
      if (atualizarThumbs) atualizarMiniaturas();
    }

    function definirLado(novoLado) {
      var alvo = novoLado === 'costas' ? 'costas' : 'frente';
      if (alvo === lado) return;
      lado = alvo;
      atualizarLadoUI();
      Render.renderizar(svgEl, design, lado);
    }

    function ativarAba(nomeAba) {
      for (var i = 0; i < botoesAba.length; i += 1) {
        var btn = botoesAba[i];
        var ativo = btn.dataset.abaAlvo === nomeAba;
        btn.classList.toggle('ativo', ativo);
        btn.setAttribute('aria-selected', ativo ? 'true' : 'false');
      }
      for (var j = 0; j < paineisAba.length; j += 1) {
        var painel = paineisAba[j];
        var visivel = painel.dataset.abaPainel === nomeAba;
        painel.hidden = !visivel;
      }
      if (abaCorpo) {
        abaCorpo.scrollTop = 0;
      }
      if (nomeAba === 'logo') {
        definirLado('frente');
      }
    }

    for (var a = 0; a < botoesAba.length; a += 1) {
      (function (btn) {
        btn.addEventListener('click', function () {
          ativarAba(btn.dataset.abaAlvo);
        });
      })(botoesAba[a]);
    }

    if (btnZoomMais) {
      btnZoomMais.addEventListener('click', function () {
        zoom = Math.min(2, Math.round((zoom + 0.2) * 100) / 100);
        atualizarZoomUI();
      });
    }
    if (btnZoomMenos) {
      btnZoomMenos.addEventListener('click', function () {
        zoom = Math.max(0.6, Math.round((zoom - 0.2) * 100) / 100);
        atualizarZoomUI();
      });
    }
    if (btnZoomReset) {
      btnZoomReset.addEventListener('click', function () {
        zoom = 1;
        atualizarZoomUI();
      });
    }
    if (btnGirar) {
      btnGirar.addEventListener('click', function () {
        definirLado(lado === 'frente' ? 'costas' : 'frente');
      });
    }
    if (btnLadoFrente) {
      btnLadoFrente.addEventListener('click', function () {
        definirLado('frente');
      });
    }
    if (btnLadoCostas) {
      btnLadoCostas.addEventListener('click', function () {
        definirLado('costas');
      });
    }

    if (inputCorBase) {
      inputCorBase.addEventListener('input', function () {
        design.corBase = inputCorBase.value;
        aplicarAlteracao(true);
      });
    }
    if (inputCorDetalhe) {
      inputCorDetalhe.addEventListener('input', function () {
        design.corDetalhe = inputCorDetalhe.value;
        aplicarAlteracao(true);
      });
    }
    if (inputCorGola) {
      inputCorGola.addEventListener('input', function () {
        design.corGola = inputCorGola.value;
        aplicarAlteracao(true);
      });
    }

    function vincularFrenteTexto(el, fnAtualizar) {
      if (!el) return;
      el.addEventListener('focus', function () { definirLado('frente'); });
      el.addEventListener('input', function () {
        definirLado('frente');
        fnAtualizar();
        aplicarAlteracao(false);
      });
    }

    function vincularCostas(el, fnAtualizar) {
      if (!el) return;
      el.addEventListener('focus', function () { definirLado('costas'); });
      el.addEventListener('input', function () {
        definirLado('costas');
        fnAtualizar();
        aplicarAlteracao(false);
      });
    }

    vincularFrenteTexto(inputFrenteTexto, function () {
      design.frente.texto.valor = limitarEntradaTexto(inputFrenteTexto, Modelo);
    });
    vincularFrenteTexto(selectFrenteFonte, function () {
      design.frente.texto.fonte = selectFrenteFonte.value;
    });
    vincularFrenteTexto(inputFrenteCor, function () {
      design.frente.texto.cor = inputFrenteCor.value;
    });
    vincularFrenteTexto(rangeFrenteX, function () {
      design.frente.texto.x = Number(rangeFrenteX.value);
    });
    vincularFrenteTexto(rangeFrenteY, function () {
      design.frente.texto.y = Number(rangeFrenteY.value);
    });

    vincularCostas(inputCostasNome, function () {
      design.costas.nome.valor = limitarEntradaTexto(inputCostasNome, Modelo);
    });
    vincularCostas(selectCostasNomeFonte, function () {
      design.costas.nome.fonte = selectCostasNomeFonte.value;
    });
    vincularCostas(inputCostasNomeCor, function () {
      design.costas.nome.cor = inputCostasNomeCor.value;
    });
    vincularCostas(rangeCostasNomeY, function () {
      design.costas.nome.y = Number(rangeCostasNomeY.value);
    });

    vincularCostas(inputCostasNumero, function () {
      var bruto = inputCostasNumero.value;
      design.costas.numero.valor = bruto.trim() === '' ? null : Number(bruto);
    });
    vincularCostas(selectCostasNumeroFonte, function () {
      design.costas.numero.fonte = selectCostasNumeroFonte.value;
    });
    vincularCostas(inputCostasNumeroCor, function () {
      design.costas.numero.cor = inputCostasNumeroCor.value;
    });
    vincularCostas(rangeCostasNumeroY, function () {
      design.costas.numero.y = Number(rangeCostasNumeroY.value);
    });

    vincularCostas(inputCostasPosicao, function () {
      design.costas.posicao = limitarEntradaTexto(inputCostasPosicao, Modelo);
    });

    if (rangeLogoEscala) {
      rangeLogoEscala.addEventListener('input', function () {
        definirLado('frente');
        marcaAtual().escala = Number(rangeLogoEscala.value);
        aplicarAlteracao(false);
      });
    }
    if (rangeLogoX) {
      rangeLogoX.addEventListener('input', function () {
        definirLado('frente');
        marcaAtual().x = Number(rangeLogoX.value);
        aplicarAlteracao(false);
      });
    }
    if (rangeLogoY) {
      rangeLogoY.addEventListener('input', function () {
        definirLado('frente');
        marcaAtual().y = Number(rangeLogoY.value);
        aplicarAlteracao(false);
      });
    }

    for (var p = 0; p < botoesPosicaoLogo.length; p += 1) {
      (function (btn) {
        btn.addEventListener('click', function () {
          definirLado('frente');
          marcaAtual().x = Number(btn.dataset.logoX);
          marcaAtual().y = Number(btn.dataset.logoY);
          aplicarAlteracao(false);
          anunciar('Posição do logo ajustada.');
        });
      })(botoesPosicaoLogo[p]);
    }

    function alternarMarca(chave, ativo) {
      definirLado('frente');
      design.frente[chave].ativo = ativo;
      if (ativo) {
        marcaAlvo = chave;
      } else if (marcaAlvo === chave) {
        var outra = chave === 'logo' ? 'logoLiga' : 'logo';
        if (design.frente[outra].ativo) marcaAlvo = outra;
      }
      aplicarAlteracao(false);
      anunciar((chave === 'logo' ? 'D da Duda' : 'Escudo LFFSB') + (ativo ? ' adicionado.' : ' removido.'));
    }

    if (checkMarcaDuda) {
      checkMarcaDuda.addEventListener('change', function () { alternarMarca('logo', checkMarcaDuda.checked); });
    }
    if (checkMarcaLiga) {
      checkMarcaLiga.addEventListener('change', function () { alternarMarca('logoLiga', checkMarcaLiga.checked); });
    }
    for (var ma = 0; ma < botoesMarcaAlvo.length; ma += 1) {
      (function (btn) {
        btn.addEventListener('click', function () {
          marcaAlvo = btn.dataset.marcaAlvo;
          definirLado('frente');
          aplicarAlteracao(false);
        });
      })(botoesMarcaAlvo[ma]);
    }

    // Arrastar logos ou texto frontal via Pointer Events (mouse + toque)
    var arrasto = null;

    function eventoParaPercentual(evt) {
      var rect = svgEl.getBoundingClientRect();
      if (!rect || !rect.width || !rect.height) return { x: 50, y: 50 };
      var svgX = ((evt.clientX - rect.left) / rect.width) * Render.VIEWBOX_W;
      var svgY = ((evt.clientY - rect.top) / rect.height) * Render.VIEWBOX_H;
      return Render.svgParaPercentual(svgX, svgY);
    }

    svgEl.addEventListener('pointerdown', function (evt) {
      if (lado !== 'frente') return;
      if (evt.pointerType === 'mouse' && evt.button !== 0) return;

      var alvo = evt.target && typeof evt.target.closest === 'function'
        ? evt.target.closest('[data-arrastavel]')
        : null;
      if (!alvo) return;

      var tipo = alvo.getAttribute('data-arrastavel');
      var ponto = eventoParaPercentual(evt);
      if (tipo === 'logo' || tipo === 'logoLiga') marcaAlvo = tipo;
      var origem = tipo === 'texto' ? design.frente.texto : design.frente[tipo];

      arrasto = {
        pointerId: evt.pointerId,
        tipo: tipo,
        offsetX: origem.x - ponto.x,
        offsetY: origem.y - ponto.y
      };

      if (typeof evt.preventDefault === 'function') evt.preventDefault();
      if (typeof svgEl.setPointerCapture === 'function') {
        try {
          svgEl.setPointerCapture(evt.pointerId);
        } catch (_err) {
          // Ignora caso o ambiente não suporte pointer capture
        }
      }
      svgEl.classList.add('arrastando');
    });

    svgEl.addEventListener('pointermove', function (evt) {
      if (!arrasto || evt.pointerId !== arrasto.pointerId) return;
      var ponto = eventoParaPercentual(evt);
      var novoX = Math.min(100, Math.max(0, ponto.x + arrasto.offsetX));
      var novoY = Math.min(100, Math.max(0, ponto.y + arrasto.offsetY));

      if (arrasto.tipo === 'texto') {
        design.frente.texto.x = Math.round(novoX * 10) / 10;
        design.frente.texto.y = Math.round(novoY * 10) / 10;
      } else {
        design.frente[arrasto.tipo].x = Math.round(novoX * 10) / 10;
        design.frente[arrasto.tipo].y = Math.round(novoY * 10) / 10;
      }

      aplicarAlteracao(false);
    });

    function finalizarArrasto(evt) {
      if (!arrasto || evt.pointerId !== arrasto.pointerId) return;
      var tipoFinal = arrasto.tipo;
      arrasto = null;
      svgEl.classList.remove('arrastando');
      if (typeof svgEl.releasePointerCapture === 'function') {
        try {
          svgEl.releasePointerCapture(evt.pointerId);
        } catch (_err) {
          // Ignora caso já tenha sido liberado
        }
      }
      anunciar(tipoFinal === 'texto' ? 'Texto reposicionado e salvo.' : 'Logo reposicionado e salvo.');
    }

    svgEl.addEventListener('pointerup', finalizarArrasto);
    svgEl.addEventListener('pointercancel', finalizarArrasto);

    if (btnSalvar) {
      btnSalvar.addEventListener('click', function () {
        var ok = Modelo.salvar(design);
        anunciar(ok ? 'Design salvo no navegador!' : 'Não foi possível salvar no armazenamento local.');
      });
    }

    if (btnRestaurar) {
      btnRestaurar.addEventListener('click', function () {
        design = Modelo.padrao();
        aplicarAlteracao(true);
        anunciar('Camisa restaurada para o modelo padrão.');
      });
    }

    if (btnBaixar) {
      btnBaixar.addEventListener('click', function () {
        btnBaixar.disabled = true;
        anunciar('Gerando imagem PNG...');
        Render.exportarPNG(svgEl)
          .then(function (dataUrl) {
            var link = d.createElement('a');
            link.href = dataUrl;
            link.download = 'minha-camisa-duda.png';
            d.body.appendChild(link);
            link.click();
            d.body.removeChild(link);
            anunciar('Imagem PNG gerada com sucesso!');
          })
          .catch(function () {
            anunciar('Não foi possível baixar a imagem PNG neste navegador.');
          })
          .finally(function () {
            btnBaixar.disabled = false;
          });
      });
    }

    montarGradeEstampas();
    montarPaletas();
    ativarAba('design');
    atualizarLadoUI();
    atualizarZoomUI();
    aplicarAlteracao(true);

    return {
      obterDesign: function () { return Modelo.normalizar(design); },
      obterLado: function () { return lado; },
      definirLado: definirLado
    };
  }

  var api = {
    NOMES_ESTAMPAS: NOMES_ESTAMPAS,
    iniciar: iniciar
  };

  root.Duda = root.Duda || {};
  root.Duda.CamisaUI = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
