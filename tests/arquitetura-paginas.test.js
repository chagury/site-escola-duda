'use strict';

const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = path.resolve(__dirname, '..');

function criarNo(tag, doc) {
  const attrs = new Map();
  const classes = new Set();
  const listeners = new Map();
  const el = {
    ownerDocument: doc,
    tagName: tag.toUpperCase(),
    textContent: '',
    hidden: false,
    children: [],
    style: {
      setProperty(k, v) { this[k] = v; }
    },
    dataset: {},
    classList: {
      add(...cs) { cs.forEach((c) => classes.add(c)); },
      remove(...cs) { cs.forEach((c) => classes.delete(c)); },
      toggle(c, force) {
        const ativo = force === undefined ? !classes.has(c) : Boolean(force);
        if (ativo) classes.add(c); else classes.delete(c);
        return ativo;
      },
      contains(c) { return classes.has(c); }
    },
    set className(v) {
      classes.clear();
      String(v).split(/\s+/).filter(Boolean).forEach((c) => classes.add(c));
    },
    get className() { return Array.from(classes).join(' '); },
    set innerHTML(v) {
      if (v === '') el.children = [];
      el._innerHTML = v;
    },
    get innerHTML() { return el._innerHTML || ''; },
    appendChild(child) {
      el.children.push(child);
      if (child.id && doc) doc._ids.set(child.id, child);
      return child;
    },
    setAttribute(k, v) {
      attrs.set(k, String(v));
      if (k === 'id') {
        el.id = String(v);
        if (doc) doc._ids.set(el.id, el);
      }
      if (k === 'src') el.src = String(v);
      if (k === 'href') el.href = String(v);
    },
    getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
    removeAttribute(k) { attrs.delete(k); },
    addEventListener(t, fn) {
      if (!listeners.has(t)) listeners.set(t, []);
      listeners.get(t).push(fn);
    },
    removeEventListener(t, fn) {
      const lista = listeners.get(t);
      if (!lista) return;
      const i = lista.indexOf(fn);
      if (i !== -1) lista.splice(i, 1);
    },
    click() {
      for (const fn of listeners.get('click') || []) {
        fn({ preventDefault() {}, stopPropagation() {} });
      }
    },
    querySelectorAll(sel) {
      const out = [];
      (function walk(n) {
        for (const c of n.children) {
          if (!c.classList) continue;
          if (sel.startsWith('.') && c.classList.contains(sel.slice(1))) out.push(c);
          else if (sel.startsWith('#') && c.id === sel.slice(1)) out.push(c);
          else if (c.tagName && c.tagName.toLowerCase() === sel.toLowerCase()) out.push(c);
          walk(c);
        }
      })(el);
      return out;
    },
    querySelector(sel) { return el.querySelectorAll(sel)[0] || null; }
  };
  return el;
}

function criarDoc() {
  const doc = {
    _ids: new Map(),
    documentElement: {
      dataset: {},
      setAttribute(k, v) { if (k === 'data-profile') this.dataset.profile = v; },
      removeAttribute(k) { if (k === 'data-profile') delete this.dataset.profile; }
    },
    body: null,
    createElement(tag) { return criarNo(tag, doc); },
    createTextNode(txt) { return { textContent: String(txt), children: [] }; },
    getElementById(id) { return doc._ids.get(id) || null; },
    querySelectorAll(sel) { return doc.body.querySelectorAll(sel); },
    querySelector(sel) { return doc.body.querySelector(sel); }
  };
  doc.body = criarNo('body', doc);
  return doc;
}

describe('Arquitetura do Site, Home Meio a Meio, Inscrições e Notícias', () => {
  beforeEach(() => {
    delete require.cache[require.resolve('../js/conteudo.js')];
    delete require.cache[require.resolve('../js/core/tema.js')];
    delete require.cache[require.resolve('../js/core/home.js')];
    delete require.cache[require.resolve('../js/game/main.js')];
    delete globalThis.Duda;
  });

  it('remove páginas antigas (escolinha.html, projetos.html, agendar.html) e possui as novas (inscricoes.html, noticias.html)', () => {
    assert.equal(fs.existsSync(path.join(RAIZ, 'escolinha.html')), false, 'escolinha.html deve ser removida');
    assert.equal(fs.existsSync(path.join(RAIZ, 'projetos.html')), false, 'projetos.html deve ser removida');
    assert.equal(fs.existsSync(path.join(RAIZ, 'agendar.html')), false, 'agendar.html deve ser removida');

    for (const pagina of ['index.html', 'inscricoes.html', 'noticias.html', 'camisa.html', 'contato.html']) {
      assert.equal(fs.existsSync(path.join(RAIZ, pagina)), true, `${pagina} deve existir`);
    }
  });

  it('nenhum arquivo HTML referencia escolinha.html, projetos.html ou agendar.html', () => {
    const htmls = ['index.html', 'inscricoes.html', 'noticias.html', 'camisa.html', 'contato.html'];
    for (const nome of htmls) {
      const conteudo = fs.readFileSync(path.join(RAIZ, nome), 'utf8');
      assert.doesNotMatch(conteudo, /escolinha\.html/i, `${nome} não pode apontar para escolinha.html`);
      assert.doesNotMatch(conteudo, /projetos\.html/i, `${nome} não pode apontar para projetos.html`);
      assert.doesNotMatch(conteudo, /agendar\.html/i, `${nome} não pode apontar para agendar.html`);
    }
  });

  it('index.html traz o hero meio a meio com minigame primeiro, banner A Escolinha ao lado e palco expansível ao jogar', () => {
    const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
    const quizCss = fs.readFileSync(path.join(RAIZ, 'css', 'quiz-banner.css'), 'utf8');

    const idxHeroDuplo = html.indexOf('id="hero-duplo"');
    const idxCardQuiz = html.indexOf('id="hero-card-quiz"');
    const idxCardEscolinha = html.indexOf('id="hero-card-escolinha"');
    const idxPalcoJogo = html.indexOf('id="quiz-palco"');

    assert.ok(idxHeroDuplo > 0, 'index.html deve ter #hero-duplo');
    assert.ok(idxCardQuiz > idxHeroDuplo, 'card do minigame deve estar dentro de #hero-duplo');
    assert.ok(idxCardEscolinha > idxCardQuiz, 'card do minigame deve vir PRIMEIRO, antes do banner de A Escolinha');
    assert.ok(idxPalcoJogo > idxCardEscolinha, 'palco expansível do minigame deve estar na seção');
    assert.match(html, /id="quiz-banner-ilustracao"/);
    assert.match(html, /assets\/banners\/00_home\.png/);

    // Cards empilhados (um embaixo do outro) no CSS
    assert.match(quizCss, /\.hero-duplo\s*\{[^}]*grid-template-columns\s*:\s*minmax\(0,\s*1fr\)/);
  });

  it('atualizarPainelBanner troca a ilustração do banner conforme o perfil ativo e expande quando jogando', () => {
    const storageMap = new Map();
    Object.defineProperty(globalThis, 'localStorage', {
      value: {
        getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
        setItem: (k, v) => storageMap.set(k, String(v))
      },
      configurable: true,
      writable: true
    });

    const Tema = require('../js/core/tema.js');
    const Game = require('../js/game/main.js');
    const doc = criarDoc();

    const secao = doc.createElement('section');
    secao.setAttribute('id', 'quiz');
    const heroDuplo = doc.createElement('div');
    heroDuplo.setAttribute('id', 'hero-duplo');
    const img = doc.createElement('img');
    img.setAttribute('id', 'quiz-banner-ilustracao');
    const completo = doc.createElement('div');
    completo.setAttribute('id', 'quiz-completo');
    const compacto = doc.createElement('div');
    compacto.setAttribute('id', 'quiz-compacto');
    const tituloPerfil = doc.createElement('h2');
    tituloPerfil.setAttribute('id', 'quiz-perfil-titulo');
    compacto.appendChild(tituloPerfil);
    const palco = doc.createElement('div');
    palco.setAttribute('id', 'quiz-palco');

    heroDuplo.appendChild(img);
    heroDuplo.appendChild(completo);
    heroDuplo.appendChild(compacto);
    secao.appendChild(heroDuplo);
    secao.appendChild(palco);
    doc.body.appendChild(secao);

    // Estado inicial padrão -> 00_home.png
    Game.atualizarPainelBanner(doc, false);
    assert.equal(img.getAttribute('src'), 'assets/banners/00_home.png');
    assert.equal(completo.hidden, false);
    assert.equal(compacto.hidden, true);
    assert.equal(palco.hidden, true);

    // Quando jogando -> expande palco e oculta hero meio a meio
    Game.atualizarPainelBanner(doc, true);
    assert.equal(secao.classList.contains('quiz-banner--jogando'), true);
    assert.equal(heroDuplo.hidden, true);
    assert.equal(palco.hidden, false);

    // Escolheu perfil Garra Competitiva -> troca arte para 03_garra_competitiva.png
    Tema.salvarPerfil('competitiva');
    Game.atualizarPainelBanner(doc, false);
    assert.equal(secao.classList.contains('quiz-banner--jogando'), false);
    assert.equal(img.getAttribute('src'), 'assets/banners/03_garra_competitiva.png');
    assert.equal(completo.hidden, true);
    assert.equal(compacto.hidden, false);
    assert.equal(tituloPerfil.textContent, 'Que venha a próxima partida!');
  });

  it('inscricoes.html renderiza os diferenciais, imagem oficial e formulário completo de inscrição', () => {
    const html = fs.readFileSync(path.join(RAIZ, 'inscricoes.html'), 'utf8');
    assert.match(html, /<h1>Inscrições<\/h1>/i);
    assert.match(html, /id="inscricoes-diferenciais"/);
    assert.match(html, /id="form-inscricao"/);
    for (const campoId of ['nome', 'sobrenome', 'email', 'unidade', 'mensagem']) {
      assert.match(html, new RegExp(`id="${campoId}"`), `formulário de inscrição deve ter #${campoId}`);
    }
    assert.match(html, /Me inscrever/);
  });

  it('Duda.Noticias renderiza as 4 matérias com imagens locais e permite expandir o texto completo', () => {
    globalThis.Duda = globalThis.Duda || {};
    globalThis.Duda.Conteudo = require('../js/conteudo.js');
    const Noticias = require('../js/core/noticias.js');
    const doc = criarDoc();

    const lista = doc.createElement('div');
    lista.setAttribute('id', 'lista-noticias');
    doc.body.appendChild(lista);

    Noticias.montarNoticias(doc, { containerId: 'lista-noticias' });

    const cards = lista.querySelectorAll('.noticia-card');
    assert.equal(cards.length, 4);

    const imgs = lista.querySelectorAll('.noticia-img');
    assert.equal(imgs.length, 4);
    assert.match(imgs[0].getAttribute('src'), /^assets\/noticias\//);

    // Testar botão de ler matéria completa
    const btnLer = cards[0].querySelector('.noticia-toggle');
    const corpoCompleto = cards[0].querySelector('.noticia-completo');
    assert.ok(btnLer && corpoCompleto);
    assert.equal(corpoCompleto.hidden, true);
    btnLer.click();
    assert.equal(corpoCompleto.hidden, false);
  });

  it('minigame completo: 6 estações antes do chute -> gol -> 2 cartões "Escolher este jeito" -> permite escolher o 2º perfil', () => {
    const storageMap = new Map();
    Object.defineProperty(globalThis, 'localStorage', {
      value: {
        getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
        setItem: (k, v) => storageMap.set(k, String(v))
      },
      configurable: true,
      writable: true
    });

    let frameCb = null;
    globalThis.requestAnimationFrame = (cb) => { frameCb = cb; return 1; };
    globalThis.cancelAnimationFrame = () => { frameCb = null; };

    const Tema = require('../js/core/tema.js');
    const Cenas = require('../js/game/cenas.js');
    const Game = require('../js/game/main.js');
    const doc = criarDoc();

    const secao = doc.createElement('section');
    secao.setAttribute('id', 'quiz');
    const heroDuplo = doc.createElement('div');
    heroDuplo.setAttribute('id', 'hero-duplo');
    const imgBanner = doc.createElement('img');
    imgBanner.setAttribute('id', 'quiz-banner-ilustracao');
    heroDuplo.appendChild(imgBanner);
    secao.appendChild(heroDuplo);

    const palco = doc.createElement('div');
    palco.setAttribute('id', 'quiz-palco');
    const moldura = doc.createElement('div');
    moldura.className = 'jogo-moldura';
    const canvas = doc.createElement('canvas');
    canvas.setAttribute('id', 'jogo-canvas');
    canvas.parentNode = moldura;
    canvas.getBoundingClientRect = () => ({ left: 0, top: 0, width: 320, height: 240 });
    canvas.getContext = () => ({
      fillRect() {},
      strokeRect() {},
      beginPath() {},
      arc() {},
      stroke() {},
      save() {},
      restore() {},
      translate() {},
      fillText() {}
    });

    const pointerHandlers = [];
    canvas.addEventListener = (t, fn) => { if (t === 'pointerdown') pointerHandlers.push(fn); };
    canvas.removeEventListener = () => {};

    moldura.appendChild(canvas);
    palco.appendChild(moldura);
    secao.appendChild(palco);
    doc.body.appendChild(secao);

    let tempoMs = 1000;
    function avancarTempo(segundos) {
      const passos = Math.ceil(segundos / 0.05);
      for (let i = 0; i < passos; i += 1) {
        tempoMs += 50;
        if (frameCb) frameCb(tempoMs);
      }
    }

    function clicarMundo(x, y, cameraY) {
      for (const fn of pointerHandlers) {
        fn({ pointerType: 'mouse', button: 0, clientX: x, clientY: y - cameraY });
      }
    }

    Game.iniciar(canvas);
    avancarTempo(0.05);

    const dialogo = moldura.querySelector('.jogo-dialogo');
    const opcoesEl = moldura.querySelector('.jogo-opcoes');
    const resultadoEl = moldura.querySelector('.jogo-resultado');

    // Banco -> clica na Treinadora (1ª pergunta)
    const estBanco = Cenas.obterEstacao('banco');
    clicarMundo(estBanco.alvo.x, estBanco.alvo.y, estBanco.cameraY);
    avancarTempo(2);
    assert.equal(opcoesEl.children.length, 5, '1ª pergunta deve ter 5 opções');

    // Vamos pontuar: uniao (3 pts), exploradora (2 pts), diversao (1 pt)
    const perfisDesejados = ['uniao', 'exploradora', 'uniao', 'exploradora', 'uniao', 'diversao'];
    const ordemEstacoes = ['tecnico', 'goleiro', 'zaga', 'meio', 'ataque', 'ponta'];

    for (let idx = 0; idx < ordemEstacoes.length; idx += 1) {
      const pergunta = Cenas.obterPergunta(ordemEstacoes[idx]);
      const idxOpcao = pergunta.opcoes.findIndex((o) => o.perfil === perfisDesejados[idx]);
      opcoesEl.children[idxOpcao].click();
      avancarTempo(1.5);

      if (idx + 1 < ordemEstacoes.length) {
        const proxEst = Cenas.obterEstacao(ordemEstacoes[idx + 1]);
        clicarMundo(proxEst.alvo.x, proxEst.alvo.y, proxEst.cameraY);
        avancarTempo(2.5);
        assert.equal(opcoesEl.children.length, 5, `Estação ${ordemEstacoes[idx + 1]} deve exibir 5 alternativas`);
      }
    }

    // Após a 6ª pergunta (ponta), jogadora corre para área e recebe o cruzamento
    avancarTempo(3.0);
    const estCruz = Cenas.obterEstacao('cruzamento');
    clicarMundo(estCruz.alvoBola.x, estCruz.alvoBola.y, 0);

    // Chute + comemoração do gol -> abre tela de escolha dos 2 perfis
    avancarTempo(2.5);
    assert.equal(dialogo.hidden, true);
    assert.equal(resultadoEl.hidden, false);

    const cardsEscolha = resultadoEl.querySelectorAll('.jogo-perfil-card');
    assert.equal(cardsEscolha.length, 2, 'deve apresentar exatamente os 2 perfis com maior afinidade');

    const selos = resultadoEl.querySelectorAll('.jogo-perfil-selo').map((s) => s.textContent);
    assert.deepEqual(selos, ['Mais combina com você', 'Também combina com você']);

    const botoesEscolher = resultadoEl.querySelectorAll('.jogo-perfil-btn');
    assert.equal(botoesEscolher.length, 2);
    assert.equal(botoesEscolher[0].textContent, 'Escolher este jeito');
    assert.equal(botoesEscolher[1].textContent, 'Escolher este jeito');
    assert.equal(botoesEscolher[0].dataset.escolherPerfil, 'uniao');
    assert.equal(botoesEscolher[1].dataset.escolherPerfil, 'exploradora');

    // Escolhe o 2º perfil (Exploradora do Jogo) para provar autonomia da escolha
    botoesEscolher[1].click();
    assert.equal(Tema.obterPerfil(), 'exploradora');
    assert.equal(doc.documentElement.dataset.profile, 'exploradora');
    assert.equal(imgBanner.getAttribute('src'), 'assets/banners/04_exploradora_do_jogo.png');
  });
});
