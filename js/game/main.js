(function (root) {
  'use strict';

  var VELOCIDADE_JOGADORA = 125;
  var VELOCIDADE_TEXTO_CPS = 45;
  var DURACAO_CRUZAMENTO = 0.85;
  var DURACAO_CHUTE = 0.38;
  var DURACAO_CELEBRACAO = 1.15;

  var controladorAtivo = null;

  function obterModulo(nome, caminho) {
    if (root.Duda && root.Duda[nome]) return root.Duda[nome];
    if (typeof require === 'function') {
      try {
        return require(caminho);
      } catch (_err) {
        return null;
      }
    }
    return null;
  }

  function lerCores(doc) {
    var Sprites = obterModulo('Sprites', './sprites.js');
    var campo = (Sprites && Sprites.PALETA_CAMPO) || {};
    var alvo = doc && doc.documentElement ? doc.documentElement : null;
    var estilo = alvo && typeof root.getComputedStyle === 'function'
      ? root.getComputedStyle(alvo)
      : null;

    function token(nome, fallback) {
      if (!estilo) return fallback;
      var val = estilo.getPropertyValue(nome);
      return val && val.trim() ? val.trim() : fallback;
    }

    return {
      fundo: token('--cor-jogo-fundo', '#0f2e1f'),
      fundo2: token('--cor-jogo-fundo-2', '#163d2a'),
      texto: token('--cor-jogo-texto', '#f3f8f4'),
      primaria: token('--accent', '#46b8a4'),
      destaque: token('--cor-jogo-destaque', '#f1dca1'),
      borda: token('--cor-jogo-borda', '#e9f5ee'),
      jogoFundo: token('--cor-jogo-fundo', '#0f2e1f'),
      jogoBorda: token('--cor-jogo-borda', '#e9f5ee'),
      jogoTexto: token('--cor-jogo-texto', '#f3f8f4'),
      campo: campo
    };
  }

  function converterPonto(canvas, evt) {
    var Engine = obterModulo('Engine', './engine.js');
    var largura = Engine ? Engine.LARGURA : 320;
    var altura = Engine ? Engine.ALTURA : 240;
    var rect = canvas.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) {
      return { x: 0, y: 0 };
    }
    return {
      x: ((evt.clientX - rect.left) / rect.width) * largura,
      y: ((evt.clientY - rect.top) / rect.height) * altura
    };
  }

  function sincronizarHeader(doc, perfilId) {
    var Tema = obterModulo('Tema', '../core/tema.js');
    if (!doc || !Tema) return;

    var info = Tema.obterPerfilInfo ? Tema.obterPerfilInfo(perfilId) : null;
    var nomeEl = doc.querySelector('.perfil-trigger-nome');
    if (nomeEl) nomeEl.textContent = info ? info.nome : 'Perfil';

    var pontoEl = doc.querySelector('.perfil-trigger .perfil-cor-ponto');
    if (pontoEl && pontoEl.style) {
      pontoEl.style.backgroundColor = info ? info.corPerfil : 'var(--profile)';
    }

    var botoes = doc.querySelectorAll('[data-perfil-opcao]');
    for (var j = 0; j < botoes.length; j += 1) {
      var b = botoes[j];
      var ativo = b.dataset && b.dataset.perfilOpcao === perfilId;
      b.classList.toggle('ativo', ativo);
      b.setAttribute('aria-current', ativo ? 'true' : 'false');
    }
  }

  function atualizarPainelBanner(doc, estadoExpandido) {
    var Tema = obterModulo('Tema', '../core/tema.js');
    var secao = doc.getElementById('quiz');
    if (!secao || !Tema) return;

    var gradeDupla = doc.getElementById('hero-duplo');
    var palco = doc.getElementById('quiz-palco');
    var completoBox = doc.getElementById('quiz-completo');
    var compactoBox = doc.getElementById('quiz-compacto');
    var imgBanner = doc.getElementById('quiz-banner-ilustracao');

    var perfilId = Tema.obterPerfil();
    var info = Tema.obterPerfilInfo ? Tema.obterPerfilInfo(perfilId) : null;
    var temPerfil = Boolean(info);

    secao.classList.toggle('quiz-banner--jogando', Boolean(estadoExpandido));

    if (gradeDupla) {
      gradeDupla.hidden = Boolean(estadoExpandido);
    }
    if (palco) {
      palco.hidden = !estadoExpandido;
    }

    if (imgBanner) {
      var imgSrc = Tema.obterImagemBanner ? Tema.obterImagemBanner(perfilId) : 'assets/banners/00_home.png';
      imgBanner.setAttribute('src', imgSrc);
      imgBanner.setAttribute(
        'alt',
        info
          ? ('Ilustração do perfil ' + info.nome + ' — ' + info.tituloResultado)
          : 'Ilustração da Escolinha da Duda — Cada menina tem seu jeito de jogar'
      );
    }

    if (completoBox) {
      completoBox.hidden = temPerfil;
    }
    if (compactoBox) {
      compactoBox.hidden = !temPerfil;
      if (temPerfil && info) {
        var seloEl = doc.getElementById('quiz-perfil-selo');
        var tituloEl = doc.getElementById('quiz-perfil-titulo');
        var descEl = doc.getElementById('quiz-perfil-descricao');
        var microEl = doc.getElementById('quiz-perfil-microcopy');
        if (seloEl) seloEl.textContent = 'SEU PERFIL • ' + info.nome.toUpperCase();
        if (tituloEl) tituloEl.textContent = info.tituloResultado;
        if (descEl) preencherDescricaoBanner(doc, descEl, info);
        if (microEl) microEl.textContent = 'Esse é o seu jeito de jogar hoje. Você pode mudar quando quiser!';
      }
    }
  }

  // Quebra a descrição do banner antes da palavra `quebraBanner`: a 1ª linha
  // define a largura do bloco (CSS), para o texto não invadir a ilustração.
  function preencherDescricaoBanner(doc, descEl, info) {
    var texto = info.descricao || '';
    var corte = info.quebraBanner ? texto.indexOf(' ' + info.quebraBanner + ' ') : -1;
    if (corte < 0 && info.quebraBanner) corte = texto.indexOf(' ' + info.quebraBanner);
    descEl.textContent = '';
    if (descEl.classList) descEl.classList.toggle('quiz-subtitulo--quebra', corte >= 0);
    if (corte < 0) {
      descEl.textContent = texto;
      return;
    }
    var linha1 = doc.createElement('span');
    linha1.className = 'quiz-subtitulo-linha1';
    linha1.textContent = texto.slice(0, corte + 1);
    var resto = doc.createElement('span');
    resto.className = 'quiz-subtitulo-resto';
    resto.textContent = texto.slice(corte + 1);
    descEl.appendChild(linha1);
    descEl.appendChild(resto);
  }

  function desenharAlvo(ctx, x, y, cores, tempo, mostrarSeta) {
    var Sprites = obterModulo('Sprites', './sprites.js');
    var pulso = (Math.sin(tempo * 6) + 1) * 0.5;
    var raio = Math.round(14 + pulso * 4);

    ctx.save();
    ctx.strokeStyle = cores.destaque;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.55 + pulso * 0.4;
    ctx.beginPath();
    ctx.arc(Math.round(x), Math.round(y), raio, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    if (mostrarSeta && Sprites) {
      var pisca = Math.floor(tempo * 5) % 2 === 0;
      var bob = Math.round(Math.sin(tempo * 6) * 3);
      ctx.save();
      ctx.globalAlpha = pisca ? 1 : 0.3;
      Sprites.desenhar(ctx, 'seta', x - 9, y - 40 + bob, 2);
      ctx.restore();
    }
  }

  function desenharCampo(ctx, cameraY, cores, estado, extras) {
    var Sprites = obterModulo('Sprites', './sprites.js');
    var Engine = obterModulo('Engine', './engine.js');
    var Cenas = obterModulo('Cenas', './cenas.js');
    var LARGURA = Engine ? Engine.LARGURA : 320;
    var ALTURA = Engine ? Engine.ALTURA : 240;
    var campo = cores.campo;

    ctx.fillStyle = campo.areaTecnica || cores.jogoFundo;
    ctx.fillRect(0, 0, LARGURA, ALTURA);

    ctx.save();
    ctx.translate(0, -Math.round(cameraY));

    // Faixa superior do estádio e placas
    ctx.fillStyle = campo.arquibancada || cores.fundo2;
    ctx.fillRect(0, 0, LARGURA, 74);

    ctx.fillStyle = cores.jogoFundo;
    ctx.fillRect(16, 14, LARGURA - 32, 12);
    ctx.fillStyle = cores.primaria;
    ctx.fillRect(24, 17, 68, 6);
    ctx.fillRect(228, 17, 68, 6);
    ctx.fillStyle = cores.destaque;
    ctx.fillRect(102, 17, 116, 6);

    // Faixas horizontais do gramado
    var yFaixa = 26;
    var indiceFaixa = 0;
    while (yFaixa < 586) {
      var alturaFaixa = Math.min(40, 586 - yFaixa);
      ctx.fillStyle = indiceFaixa % 2 === 0
        ? (campo.gramadoClaro || cores.fundo2)
        : (campo.gramadoEscuro || cores.fundo);
      ctx.fillRect(0, yFaixa, LARGURA, alturaFaixa);
      yFaixa += 40;
      indiceFaixa += 1;
    }

    // Zona técnica / banco abaixo da linha de fundo
    ctx.fillStyle = campo.areaTecnica || cores.fundo2;
    ctx.fillRect(0, 586, LARGURA, 154);

    // Linhas do campo
    ctx.fillStyle = campo.linha || cores.texto;
    ctx.fillRect(24, 74, 272, 2);
    ctx.fillRect(24, 586, 272, 2);
    ctx.fillRect(24, 74, 2, 514);
    ctx.fillRect(294, 74, 2, 514);

    // Linha do meio-campo e círculo central
    ctx.fillRect(24, 330, 272, 2);
    ctx.strokeStyle = campo.linha || cores.texto;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(160, 331, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillRect(158, 329, 4, 4);

    // Grande área e pequena área adversária (topo)
    ctx.strokeRect(80, 75, 160, 84);
    ctx.strokeRect(120, 75, 80, 30);
    ctx.fillRect(158, 128, 4, 4);

    // Grande área e pequena área nossa (base)
    ctx.strokeRect(80, 502, 160, 84);
    ctx.strokeRect(120, 556, 80, 30);
    ctx.fillRect(158, 534, 4, 4);

    // Marcação da área técnica do banco
    ctx.fillStyle = campo.linha || cores.texto;
    ctx.fillRect(24, 654, 88, 2);
    ctx.fillRect(24, 654, 2, 54);
    ctx.fillRect(110, 654, 2, 54);

    // Sombras e sprites estáticos (banco e gol)
    if (Sprites) {
      ctx.fillStyle = campo.sombra || cores.fundo;
      ctx.fillRect(36, 694, 34, 4);
      Sprites.desenhar(ctx, 'banco', 34, 672, 2);
      Sprites.desenhar(ctx, 'gol', 112, 26, 3);
    }

    // NPCs das 6 estações (incluindo a companheira da ponta para a 6ª pergunta)
    var npcs = ['tecnico', 'goleiro', 'zaga', 'meio', 'ataque', 'ponta'];
    for (var n = 0; n < npcs.length; n += 1) {
      var est = Cenas.obterEstacao(npcs[n]);
      if (est && est.posicaoNpc && Sprites) {
        ctx.fillStyle = campo.sombra || cores.fundo;
        ctx.fillRect(Math.round(est.posicaoNpc.x - 8), Math.round(est.posicaoNpc.y + 10), 16, 4);
        Sprites.desenhar(
          ctx,
          est.sprite,
          est.posicaoNpc.x - 12,
          est.posicaoNpc.y - 18,
          2
        );
      }
    }

    // Bola nos pés da ponta antes do cruzamento
    if (Sprites && estado.etapa !== 'cruzamento' && estado.etapa !== 'gol' && estado.etapa !== 'resultado') {
      Sprites.desenhar(ctx, 'bola', 248, 144, 2);
    }

    // Alvo piscando com seta quando aguardando clique em estação
    if (extras.esperandoCliqueEstacao && extras.alvoAtual) {
      desenharAlvo(ctx, extras.alvoAtual.x, extras.alvoAtual.y, cores, extras.tempo, true);
    }

    // Jogadora controlada
    if (Sprites) {
      var px = extras.jogadoraPos.x;
      var py = extras.jogadoraPos.y;
      ctx.strokeStyle = cores.destaque;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(Math.round(px), Math.round(py + 10), 10, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = campo.sombra || cores.fundo;
      ctx.fillRect(Math.round(px - 8), Math.round(py + 9), 16, 4);

      var quadroAndar = (extras.andando || estado.etapa === 'gol') &&
        Math.floor(extras.tempo * 7) % 2 === 1;
      var spriteJogadora = quadroAndar ? 'jogadora_2' : 'jogadora';
      var pulo = estado.etapa === 'gol' && extras.golCelebrando
        ? -Math.abs(Math.round(Math.sin(extras.tempo * 10) * 6))
        : 0;
      Sprites.desenhar(ctx, spriteJogadora, px - 12, py - 20 + pulo, 2);
    }

    // Bola em movimento no cruzamento e no gol
    if (Sprites && (estado.etapa === 'cruzamento' || estado.etapa === 'gol')) {
      var bx = extras.bolaPos.x;
      var by = extras.bolaPos.y;
      var altura = extras.bolaAltura;

      ctx.fillStyle = campo.sombra || cores.fundo;
      ctx.fillRect(Math.round(bx - 6), Math.round(by + 5), 12, 4);

      if (estado.etapa === 'cruzamento' && extras.bolaClicavel) {
        desenharAlvo(ctx, bx, by - altura, cores, extras.tempo, true);
      }

      Sprites.desenhar(ctx, 'bola', bx - 8, by - 8 - altura, 2);
    }

    // Partículas de comemoração do gol
    if (estado.etapa === 'gol' && extras.particulas.length > 0) {
      for (var p = 0; p < extras.particulas.length; p += 1) {
        var part = extras.particulas[p];
        ctx.fillStyle = cores[part.corChave] || cores.destaque;
        ctx.fillRect(Math.round(part.x), Math.round(part.y), 4, 4);
      }
    }

    ctx.restore();

    // HUD discreto de progresso no canto superior esquerdo (6 perguntas)
    var respondidas = estado.respostas ? estado.respostas.length : 0;
    var textoHud = estado.etapa === 'resultado'
      ? 'FIM DE JOGO'
      : 'PERGUNTA ' + Math.min(6, respondidas + (estado.etapa === 'banco' ? 0 : 1)) + '/6';
    if (estado.etapa === 'cruzamento') textoHud = 'CRUZAMENTO!';
    if (estado.etapa === 'gol') textoHud = 'GOOOOL!';

    ctx.fillStyle = cores.jogoFundo;
    ctx.fillRect(6, 6, 126, 18);
    ctx.strokeStyle = cores.jogoBorda;
    ctx.lineWidth = 2;
    ctx.strokeRect(6, 6, 126, 18);
    ctx.fillStyle = cores.destaque;
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText(textoHud, 12, 15);
  }

  function garantirEstruturaJogo(canvas) {
    var doc = canvas.ownerDocument || document;
    var moldura = canvas.closest ? canvas.closest('.jogo-moldura') : canvas.parentNode;

    if (!moldura || !moldura.classList || !moldura.classList.contains('jogo-moldura')) {
      moldura = doc.createElement('div');
      moldura.className = 'jogo-moldura';
      if (canvas.parentNode) {
        canvas.parentNode.insertBefore(moldura, canvas);
      }
      moldura.appendChild(canvas);
    }

    canvas.classList.add('jogo-canvas');

    var dialogo = moldura.querySelector('.jogo-dialogo');
    if (!dialogo) {
      dialogo = doc.createElement('div');
      dialogo.className = 'jogo-dialogo';
      dialogo.setAttribute('aria-live', 'polite');

      var cabecalho = doc.createElement('div');
      cabecalho.className = 'jogo-dialogo-topo';
      var falante = doc.createElement('span');
      falante.className = 'jogo-falante';
      var progresso = doc.createElement('span');
      progresso.className = 'jogo-progresso';
      cabecalho.appendChild(falante);
      cabecalho.appendChild(progresso);

      var fala = doc.createElement('p');
      fala.className = 'jogo-fala';

      var opcoes = doc.createElement('div');
      opcoes.className = 'jogo-opcoes';

      dialogo.appendChild(cabecalho);
      dialogo.appendChild(fala);
      dialogo.appendChild(opcoes);
      moldura.appendChild(dialogo);
    }

    var resultadoEl = moldura.querySelector('.jogo-resultado');
    if (!resultadoEl) {
      resultadoEl = doc.createElement('div');
      resultadoEl.className = 'jogo-resultado';
      resultadoEl.hidden = true;
      moldura.appendChild(resultadoEl);
    }

    return {
      doc: doc,
      moldura: moldura,
      dialogo: dialogo,
      falanteEl: dialogo.querySelector('.jogo-falante'),
      progressoEl: dialogo.querySelector('.jogo-progresso'),
      falaEl: dialogo.querySelector('.jogo-fala'),
      opcoesEl: dialogo.querySelector('.jogo-opcoes'),
      resultadoEl: resultadoEl
    };
  }

  function iniciar(canvas, opcoes) {
    if (!canvas) return;
    if (controladorAtivo && typeof controladorAtivo.destruir === 'function') {
      controladorAtivo.destruir();
      controladorAtivo = null;
    }

    var Engine = obterModulo('Engine', './engine.js');
    var Cenas = obterModulo('Cenas', './cenas.js');
    var Tema = obterModulo('Tema', '../core/tema.js');
    if (!Engine || !Cenas || !Tema) return;

    var ui = garantirEstruturaJogo(canvas);
    var doc = ui.doc;
    var aoAplicarPerfil = opcoes && typeof opcoes.aoAplicarPerfil === 'function'
      ? opcoes.aoAplicarPerfil
      : null;

    var estado = Cenas.criarEstado();
    var estacaoBanco = Cenas.obterEstacao('banco');
    var jogadoraPos = {
      x: estacaoBanco.posicaoJogadora.x,
      y: estacaoBanco.posicaoJogadora.y
    };
    var jogadoraAlvo = null;
    var andando = false;
    var emPergunta = false;
    var cameraAtual = estado.cameraY;
    var cameraDestino = estado.cameraY;
    var tempo = 0;

    // Estado do cruzamento e gol
    var faseCruzamento = 'inativo'; // 'correndo' | 'voando' | 'pronta'
    var tempoCruzamento = 0;
    var bolaPos = { x: 256, y: 140 };
    var bolaAltura = 0;
    var tempoChute = 0;
    var tempoCelebracao = 0;
    var golCelebrando = false;
    var particulas = [];

    // Typewriter da caixa de diálogo
    var textoAlvo = '';
    var textoVisivel = 0;

    function definirDialogo(falante, texto, pergunta) {
      ui.dialogo.hidden = false;
      ui.resultadoEl.hidden = true;
      ui.moldura.classList.remove('jogo-moldura--resultado');
      ui.falanteEl.textContent = falante || 'NARRADOR';
      var total = estado.respostas.length;
      ui.progressoEl.textContent = total + '/6';

      textoAlvo = texto || '';
      textoVisivel = 0;
      ui.falaEl.textContent = '';

      ui.opcoesEl.innerHTML = '';
      if (pergunta && Array.isArray(pergunta.opcoes)) {
        ui.opcoesEl.hidden = false;
        for (var i = 0; i < pergunta.opcoes.length; i += 1) {
          (function (opcao) {
            var btn = doc.createElement('button');
            btn.type = 'button';
            btn.className = 'jogo-opcao';

            var cursor = doc.createElement('span');
            cursor.className = 'jogo-opcao-cursor';
            cursor.setAttribute('aria-hidden', 'true');
            cursor.textContent = (opcao.letra ? opcao.letra + ')' : '▶');

            var label = doc.createElement('span');
            label.textContent = opcao.texto;

            btn.appendChild(cursor);
            btn.appendChild(label);
            btn.addEventListener('click', function () {
              responderPergunta(opcao.perfil);
            });
            ui.opcoesEl.appendChild(btn);
          })(pergunta.opcoes[i]);
        }
      } else {
        ui.opcoesEl.hidden = true;
      }
    }

    function escolherPerfilFinal(perfil) {
      Tema.salvarPerfil(perfil.id);
      Tema.aplicarTema(doc);
      sincronizarHeader(doc, perfil.id);
      if (controladorAtivo && typeof controladorAtivo.destruir === 'function') {
        controladorAtivo.destruir();
        controladorAtivo = null;
      }
      try {
        if (root.location && root.location.hash === '#quiz' && root.history && typeof root.history.replaceState === 'function') {
          root.history.replaceState(null, '', root.location.pathname + root.location.search);
        }
      } catch (_err) {
        // Ignora ambientes sem suporte a replaceState em file://.
      }
      if (aoAplicarPerfil) {
        aoAplicarPerfil(perfil);
      }
      atualizarPainelBanner(doc, false);
      var secaoQuiz = doc.getElementById('quiz');
      if (secaoQuiz && typeof secaoQuiz.scrollIntoView === 'function') {
        secaoQuiz.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    function mostrarResultado() {
      var resultado = Cenas.calcularOpcoesResultado(estado.respostas);
      ui.dialogo.hidden = true;
      ui.resultadoEl.hidden = false;
      ui.moldura.classList.add('jogo-moldura--resultado');
      ui.resultadoEl.innerHTML = '';

      var cabecalho = doc.createElement('div');
      cabecalho.className = 'jogo-escolha-cabecalho';

      var eyebrow = doc.createElement('p');
      eyebrow.className = 'jogo-resultado-eyebrow';
      eyebrow.textContent = 'QUAL É O SEU JEITO DE JOGAR?';

      var titulo = doc.createElement('h3');
      titulo.className = 'jogo-resultado-titulo';
      titulo.textContent = 'Descobrimos dois jeitos que combinam com você! Qual deles tem mais a sua cara?';

      cabecalho.appendChild(eyebrow);
      cabecalho.appendChild(titulo);
      ui.resultadoEl.appendChild(cabecalho);

      var grade = doc.createElement('div');
      grade.className = 'jogo-escolha-grade';

      for (var i = 0; i < resultado.perfis.length; i += 1) {
        (function (perfil, idx) {
          var card = doc.createElement('article');
          card.className = 'jogo-perfil-card';
          if (!resultado.empateTopo && idx === 0) {
            card.classList.add('jogo-perfil-card--destaque');
          }
          if (card.style) {
            card.style.setProperty('--card-perfil-cor', perfil.corPerfil);
            card.style.setProperty('--card-perfil-cta', perfil.corCta);
          }

          var imgWrap = doc.createElement('div');
          imgWrap.className = 'jogo-perfil-arte';
          var img = doc.createElement('img');
          img.setAttribute('src', perfil.imagemCard || perfil.imagemBanner);
          img.setAttribute('alt', 'Ilustração do perfil ' + perfil.nome);
          imgWrap.appendChild(img);

          var corpo = doc.createElement('div');
          corpo.className = 'jogo-perfil-corpo';

          var selo = doc.createElement('span');
          selo.className = 'jogo-perfil-selo';
          selo.textContent = perfil.seloAfinidade;

          var nome = doc.createElement('h4');
          nome.className = 'jogo-perfil-nome';
          nome.textContent = perfil.nome;

          var lema = doc.createElement('p');
          lema.className = 'jogo-perfil-lema';
          lema.textContent = perfil.tituloResultado;

          var desc = doc.createElement('p');
          desc.className = 'jogo-perfil-desc';
          desc.textContent = perfil.descricao;

          var btnEscolher = doc.createElement('button');
          btnEscolher.type = 'button';
          btnEscolher.className = 'btn btn-primario jogo-perfil-btn';
          btnEscolher.dataset.escolherPerfil = perfil.id;
          btnEscolher.textContent = 'Escolher este jeito';
          btnEscolher.addEventListener('click', function () {
            escolherPerfilFinal(perfil);
          });

          corpo.appendChild(selo);
          corpo.appendChild(nome);
          corpo.appendChild(lema);
          corpo.appendChild(desc);
          corpo.appendChild(btnEscolher);

          card.appendChild(imgWrap);
          card.appendChild(corpo);
          grade.appendChild(card);
        })(resultado.perfis[i], i);
      }

      ui.resultadoEl.appendChild(grade);

      var rodape = doc.createElement('div');
      rodape.className = 'jogo-resultado-acoes';

      var btnRefazer = doc.createElement('button');
      btnRefazer.type = 'button';
      btnRefazer.className = 'btn btn-contorno jogo-btn-refazer';
      btnRefazer.textContent = 'Jogar novamente';
      btnRefazer.addEventListener('click', function () {
        iniciar(canvas, opcoes);
      });

      rodape.appendChild(btnRefazer);
      ui.resultadoEl.appendChild(rodape);
    }

    function criarParticulasGol() {
      var chaves = ['destaque', 'primaria', 'texto'];
      particulas = [];
      for (var i = 0; i < 28; i += 1) {
        var ang = (Math.PI * 2 * i) / 28;
        var vel = 28 + (i % 5) * 14;
        particulas.push({
          x: 160,
          y: 52,
          vx: Math.cos(ang) * vel,
          vy: Math.sin(ang) * vel * 0.65 - 12,
          corChave: chaves[i % chaves.length]
        });
      }
    }

    function abrirPerguntaDaEstacao(etapa) {
      var est = Cenas.obterEstacao(etapa);
      var pergunta = Cenas.obterPergunta(etapa);
      if (!est || !pergunta) return;
      emPergunta = true;
      cameraDestino = est.cameraY;
      definirDialogo(est.nome.toUpperCase(), pergunta.fala, pergunta);
    }

    function responderPergunta(perfilId) {
      if (!emPergunta) return;
      emPergunta = false;
      estado = Cenas.responder(estado, perfilId);
      var novaEst = Cenas.obterEstacao(estado.etapa);
      if (novaEst) {
        cameraDestino = novaEst.cameraY;
      }

      if (estado.etapa === 'cruzamento') {
        faseCruzamento = 'correndo';
        tempoCruzamento = 0;
        andando = true;
        jogadoraAlvo = novaEst.destinoJogadora;
        bolaPos = { x: novaEst.origemBola.x, y: novaEst.origemBola.y };
        bolaAltura = 0;
        definirDialogo('NARRADOR', novaEst.dica, null);
        return;
      }

      if (novaEst) {
        definirDialogo('NARRADOR', novaEst.dica, null);
      }
    }

    function ehEstacaoInterativa(etapa) {
      return (
        etapa === 'goleiro' ||
        etapa === 'zaga' ||
        etapa === 'meio' ||
        etapa === 'ataque' ||
        etapa === 'ponta'
      );
    }

    function obterAlvoCliqueAtual() {
      if (emPergunta || andando) return null;
      if (estado.etapa === 'banco') {
        return Cenas.obterEstacao('banco').alvo;
      }
      if (ehEstacaoInterativa(estado.etapa)) {
        return Cenas.obterEstacao(estado.etapa).alvo;
      }
      if (estado.etapa === 'cruzamento' && (faseCruzamento === 'pronta' || (faseCruzamento === 'voando' && tempoCruzamento >= 0.35))) {
        return { x: bolaPos.x, y: bolaPos.y - bolaAltura, raio: 36 };
      }
      return null;
    }

    function dispararGol() {
      estado = {
        etapa: Cenas.proximaEtapa('cruzamento'),
        respostas: estado.respostas.slice(),
        cameraY: 0
      };
      faseCruzamento = 'inativo';
      andando = false;
      tempoChute = 0;
      tempoCelebracao = 0;
      golCelebrando = false;
      particulas = [];
      definirDialogo('NARRADOR', '* Chute certeiro! Vai pro fundo da rede...', null);
    }

    function aoPonteiro(evt) {
      if (evt.pointerType === 'mouse' && typeof evt.button === 'number' && evt.button !== 0) {
        return;
      }
      if (estado.etapa === 'gol' && golCelebrando) {
        estado = {
          etapa: Cenas.proximaEtapa('gol'),
          respostas: estado.respostas.slice(),
          cameraY: 0
        };
        mostrarResultado();
        return;
      }

      var alvo = obterAlvoCliqueAtual();
      if (!alvo) return;

      var ptCanvas = converterPonto(canvas, evt);
      var ptMundo = { x: ptCanvas.x, y: ptCanvas.y + cameraAtual };

      if (!Engine.cliqueNoAlvo(ptMundo, alvo)) {
        return;
      }

      if (estado.etapa === 'cruzamento') {
        dispararGol();
        return;
      }

      var est = Cenas.obterEstacao(estado.etapa);
      if (est && est.destinoJogadora) {
        jogadoraAlvo = est.destinoJogadora;
        andando = true;
      }
    }

    function aoClicarFala() {
      if (textoVisivel < textoAlvo.length) {
        textoVisivel = textoAlvo.length;
        ui.falaEl.textContent = textoAlvo;
      }
    }

    canvas.addEventListener('pointerdown', aoPonteiro);
    ui.falaEl.addEventListener('click', aoClicarFala);

    definirDialogo('NARRADOR', estacaoBanco.dica, null);

    var loop = Engine.criarLoop(
      canvas,
      function atualizar(dt) {
        tempo += dt;
        var fatorCamera = dt > 0 ? 1 - Math.exp(-5 * dt) : 0;
        cameraAtual = Engine.lerpCamera(cameraAtual, cameraDestino, fatorCamera);

        if (textoVisivel < textoAlvo.length) {
          textoVisivel = Math.min(textoAlvo.length, textoVisivel + VELOCIDADE_TEXTO_CPS * dt);
          ui.falaEl.textContent = textoAlvo.slice(0, Math.floor(textoVisivel));
        }

        if (andando && jogadoraAlvo) {
          var passo = Engine.mover(jogadoraPos, jogadoraAlvo, VELOCIDADE_JOGADORA, dt);
          jogadoraPos = { x: passo.x, y: passo.y };

          if (passo.chegou) {
            andando = false;
            jogadoraAlvo = null;

            if (estado.etapa === 'banco') {
              estado = {
                etapa: Cenas.proximaEtapa('banco'),
                respostas: estado.respostas.slice(),
                cameraY: Cenas.obterEstacao('tecnico').cameraY
              };
              abrirPerguntaDaEstacao('tecnico');
            } else if (ehEstacaoInterativa(estado.etapa)) {
              abrirPerguntaDaEstacao(estado.etapa);
            }
          }
        }

        if (estado.etapa === 'cruzamento') {
          var estCruz = Cenas.obterEstacao('cruzamento');
          if (faseCruzamento === 'correndo' && !andando) {
            faseCruzamento = 'voando';
            tempoCruzamento = 0;
            definirDialogo('NARRADOR', '* Cruzamento na medida! Prepare o chute!', null);
          }

          if (faseCruzamento === 'voando') {
            tempoCruzamento += dt;
            var t = Math.min(1, tempoCruzamento / DURACAO_CRUZAMENTO);
            bolaPos = {
              x: estCruz.origemBola.x + (estCruz.alvoBola.x - estCruz.origemBola.x) * t,
              y: estCruz.origemBola.y + (estCruz.alvoBola.y - estCruz.origemBola.y) * t
            };
            bolaAltura = Math.sin(t * Math.PI) * 34;

            if (t >= 1) {
              faseCruzamento = 'pronta';
              bolaAltura = 0;
              definirDialogo('NARRADOR', '* Clique na BOLA para chutar e marcar o gol!', null);
            }
          } else if (faseCruzamento === 'pronta') {
            bolaAltura = Math.abs(Math.sin(tempo * 5)) * 7;
          }
        }

        if (estado.etapa === 'gol') {
          var estGol = Cenas.obterEstacao('gol');
          if (!golCelebrando) {
            tempoChute += dt;
            var tc = Math.min(1, tempoChute / DURACAO_CHUTE);
            var origemChute = Cenas.obterEstacao('cruzamento').alvoBola;
            bolaPos = {
              x: origemChute.x + (estGol.alvoRede.x - origemChute.x) * tc,
              y: origemChute.y + (estGol.alvoRede.y - origemChute.y) * tc
            };
            bolaAltura = Math.sin(tc * Math.PI) * 14;

            if (tc >= 1) {
              golCelebrando = true;
              bolaAltura = 0;
              criarParticulasGol();
              definirDialogo('NARRADOR', estGol.dica, null);
            }
          } else {
            tempoCelebracao += dt;
            for (var i = 0; i < particulas.length; i += 1) {
              particulas[i].x += particulas[i].vx * dt;
              particulas[i].y += particulas[i].vy * dt;
              particulas[i].vy += 45 * dt;
            }
            if (tempoCelebracao >= DURACAO_CELEBRACAO) {
              estado = {
                etapa: Cenas.proximaEtapa('gol'),
                respostas: estado.respostas.slice(),
                cameraY: 0
              };
              mostrarResultado();
            }
          }
        }
      },
      function desenhar(ctx) {
        if (!ctx) return;
        var cores = lerCores(doc);
        var alvoAtual = obterAlvoCliqueAtual();
        var bolaClicavel = estado.etapa === 'cruzamento' &&
          (faseCruzamento === 'pronta' || (faseCruzamento === 'voando' && tempoCruzamento >= 0.35));

        desenharCampo(ctx, cameraAtual, cores, estado, {
          tempo: tempo,
          jogadoraPos: jogadoraPos,
          andando: andando,
          alvoAtual: alvoAtual,
          esperandoCliqueEstacao: Boolean(alvoAtual && estado.etapa !== 'cruzamento'),
          bolaPos: bolaPos,
          bolaAltura: bolaAltura,
          bolaClicavel: bolaClicavel,
          golCelebrando: golCelebrando,
          particulas: particulas
        });
      }
    );

    controladorAtivo = {
      destruir: function () {
        loop.parar();
        canvas.removeEventListener('pointerdown', aoPonteiro);
        ui.falaEl.removeEventListener('click', aoClicarFala);
      }
    };
  }

  function montarBanner(doc) {
    var d = doc || (typeof document !== 'undefined' ? document : null);
    if (!d) return;

    var secao = d.getElementById('quiz');
    var canvas = d.getElementById('jogo-canvas');
    if (!secao || !canvas) return;

    var expandido = false;

    function fecharDropdownHeader() {
      var dropdown = d.querySelector('.perfil-dropdown');
      var trigger = d.querySelector('.perfil-trigger');
      if (dropdown && dropdown.classList) {
        dropdown.classList.remove('aberto');
      }
      if (trigger && typeof trigger.setAttribute === 'function') {
        trigger.setAttribute('aria-expanded', 'false');
      }
    }

    // O header é sticky: medimos sua altura para o palco ocupar exatamente
    // o resto da tela e para o scroll parar logo abaixo dele.
    function medirAlturaTopo() {
      var topo = d.getElementById('topo');
      var raiz = d.documentElement;
      if (!topo || !raiz || !raiz.style || typeof topo.getBoundingClientRect !== 'function') return;
      var altura = topo.getBoundingClientRect().height || 0;
      raiz.style.setProperty('--altura-topo', altura + 'px');
    }

    if (root && typeof root.addEventListener === 'function') {
      root.addEventListener('resize', function () {
        if (expandido) medirAlturaTopo();
      });
    }

    function abrirJogo() {
      fecharDropdownHeader();
      medirAlturaTopo();
      expandido = true;
      atualizarPainelBanner(d, true);
      iniciar(canvas, {
        aoAplicarPerfil: function () {
          expandido = false;
        }
      });
      if (typeof secao.scrollIntoView === 'function') {
        secao.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    function fecharJogo() {
      if (controladorAtivo && typeof controladorAtivo.destruir === 'function') {
        controladorAtivo.destruir();
        controladorAtivo = null;
      }
      expandido = false;
      atualizarPainelBanner(d, false);
    }

    var btnIniciar = d.getElementById('btn-iniciar-quiz');
    var btnRefazer = d.getElementById('btn-refazer-quiz');
    var btnFecharJogo = d.getElementById('btn-fechar-quiz');
    if (btnIniciar) {
      btnIniciar.addEventListener('click', abrirJogo);
    }
    if (btnRefazer) {
      btnRefazer.addEventListener('click', abrirJogo);
    }
    if (btnFecharJogo) {
      btnFecharJogo.addEventListener('click', fecharJogo);
    }

    var linkHeaderRefazer = d.querySelector('.perfil-refazer');
    if (linkHeaderRefazer) {
      linkHeaderRefazer.addEventListener('click', function (evt) {
        if (evt && typeof evt.preventDefault === 'function') {
          evt.preventDefault();
        }
        try {
          if (root.location && root.location.hash !== '#quiz' && root.history && typeof root.history.replaceState === 'function') {
            root.history.replaceState(null, '', '#quiz');
          }
        } catch (_err) {
          // Ignora ambientes sem suporte a replaceState em file://.
        }
        abrirJogo();
      });
    }

    if (typeof root.addEventListener === 'function') {
      root.addEventListener('hashchange', function () {
        if (root.location && root.location.hash === '#quiz') {
          abrirJogo();
        }
      });
    }

    if (typeof root.MutationObserver === 'function' && d.documentElement) {
      var obs = new root.MutationObserver(function () {
        if (!expandido) {
          atualizarPainelBanner(d, false);
        }
      });
      obs.observe(d.documentElement, {
        attributes: true,
        attributeFilter: ['data-profile']
      });
    }

    var veioComHashQuiz = root.location && root.location.hash === '#quiz';
    if (veioComHashQuiz) {
      abrirJogo();
    } else {
      atualizarPainelBanner(d, false);
    }
  }

  var api = {
    iniciar: iniciar,
    montarBanner: montarBanner,
    atualizarPainelBanner: atualizarPainelBanner
  };

  root.Duda = root.Duda || {};
  root.Duda.Game = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
