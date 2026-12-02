(function (root) {
  'use strict';

  function obterTema() {
    if (root.Duda && root.Duda.Tema) return root.Duda.Tema;
    if (typeof require === 'function') return require('./tema.js');
    return {
      PERFIS: [],
      obterPerfil: function () { return 'padrao'; },
      obterPerfilInfo: function () { return null; },
      salvarPerfil: function () {},
      aplicarTema: function () {}
    };
  }

  function obterConteudo() {
    if (root.Duda && root.Duda.Conteudo) return root.Duda.Conteudo;
    if (typeof require === 'function') return require('../conteudo.js');
    return {
      escola: { nome: 'Escola da Duda', whatsapp: '5551999813693' },
      redes: []
    };
  }

  var PAGINAS = [
    { titulo: 'Início', href: 'index.html' },
    { titulo: 'Unidades', href: 'index.html#unidades' },
    { titulo: 'Inscrições', href: 'inscricoes.html' },
    { titulo: 'Notícias', href: 'noticias.html' },
    { titulo: 'Minha Camisa', href: 'camisa.html' },
    { titulo: 'Contato', href: 'contato.html' }
  ];

  function normalizarTelefone(numero) {
    var digitos = String(numero || '').replace(/\D/g, '');
    if (!digitos) return '55';
    return digitos.indexOf('55') === 0 ? digitos : '55' + digitos;
  }

  function linkWhatsApp(numero, dados) {
    var tel = normalizarTelefone(numero);
    if (!dados) {
      return 'https://wa.me/' + tel;
    }
    var nomeCompleto = [dados.nome || '', dados.sobrenome || ''].join(' ').trim();
    var linhas = [
      'Olá! Quero fazer minha inscrição na Escola da Duda - Futebol Feminino.'
    ];
    if (nomeCompleto) linhas.push('Nome: ' + nomeCompleto);
    if (dados.email) linhas.push('E-mail: ' + dados.email);
    if (dados.unidade) linhas.push('Unidade de interesse: ' + dados.unidade);
    if (dados.idade) linhas.push('Idade: ' + dados.idade);
    if (dados.mensagem) linhas.push('Mensagem: ' + dados.mensagem);
    return 'https://wa.me/' + tel + '?text=' + encodeURIComponent(linhas.join('\n'));
  }

  function linkMailtoInscricao(emailDestino, dados) {
    var destino = emailDestino || 'ligadefutebolfemininosulb@gmail.com';
    if (!dados) return 'mailto:' + destino;
    var nomeCompleto = [dados.nome || '', dados.sobrenome || ''].join(' ').trim();
    var assunto = 'Inscrição Escola da Duda' + (nomeCompleto ? ' — ' + nomeCompleto : '');
    var linhas = [
      'Olá, equipe da Escola da Duda / LFFSB!',
      '',
      'Gostaria de realizar inscrição na Escola da Duda - Futebol Feminino:',
      'Nome: ' + (nomeCompleto || '-'),
      'E-mail: ' + (dados.email || '-'),
      'Unidade: ' + (dados.unidade || '-'),
      'Mensagem: ' + (dados.mensagem || '-')
    ];
    return 'mailto:' + destino + '?subject=' + encodeURIComponent(assunto) + '&body=' + encodeURIComponent(linhas.join('\n'));
  }

  function criarIconeRede(doc, nome) {
    var svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '20');
    svg.setAttribute('height', '20');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('aria-hidden', 'true');

    var key = String(nome || '').toLowerCase();
    if (key === 'instagram') {
      var rect = doc.createElementNS('http://www.w3.org/2000/svg', 'rect');
      rect.setAttribute('x', '3');
      rect.setAttribute('y', '3');
      rect.setAttribute('width', '18');
      rect.setAttribute('height', '18');
      rect.setAttribute('rx', '5');
      var circle = doc.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', '12');
      circle.setAttribute('cy', '12');
      circle.setAttribute('r', '4');
      var dot = doc.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('cx', '17.5');
      dot.setAttribute('cy', '6.5');
      dot.setAttribute('r', '1');
      dot.setAttribute('fill', 'currentColor');
      svg.appendChild(rect);
      svg.appendChild(circle);
      svg.appendChild(dot);
      return svg;
    }

    if (key === 'whatsapp') {
      svg.setAttribute('fill', 'currentColor');
      svg.setAttribute('stroke', 'none');
      var phone = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
      phone.setAttribute('d', 'M6.014 8.00613C6.12827 7.1024 7.30277 5.87414 8.23488 6.01043L8.23339 6.00894C9.14051 6.18132 9.85859 7.74261 10.2635 8.44465C10.5504 8.95402 10.3641 9.4701 10.0965 9.68787C9.7355 9.97883 9.17099 10.3803 9.28943 10.7834C9.5 11.5 12 14 13.2296 14.7107C13.695 14.9797 14.0325 14.2702 14.3207 13.9067C14.5301 13.6271 15.0466 13.46 15.5548 13.736C16.3138 14.178 17.0288 14.6917 17.69 15.27C18.0202 15.546 18.0977 15.9539 17.8689 16.385C17.4659 17.1443 16.3003 18.1456 15.4542 17.9421C13.9764 17.5868 8 15.27 6.08033 8.55801C5.97237 8.24048 5.99955 8.12044 6.014 8.00613Z');
      var path = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('fill-rule', 'evenodd');
      path.setAttribute('clip-rule', 'evenodd');
      path.setAttribute('d', 'M12 23C10.7764 23 10.0994 22.8687 9 22.5L6.89443 23.5528C5.56462 24.2177 4 23.2507 4 21.7639V19.5C1.84655 17.492 1 15.1767 1 12C1 5.92487 5.92487 1 12 1C18.0751 1 23 5.92487 23 12C23 18.0751 18.0751 23 12 23ZM6 18.6303L5.36395 18.0372C3.69087 16.4772 3 14.7331 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21C11.0143 21 10.552 20.911 9.63595 20.6038L8.84847 20.3397L6 21.7639V18.6303Z');
      svg.appendChild(phone);
      svg.appendChild(path);
      return svg;
    }

    var globe = doc.createElementNS('http://www.w3.org/2000/svg', 'circle');
    globe.setAttribute('cx', '12');
    globe.setAttribute('cy', '12');
    globe.setAttribute('r', '9');
    var mer = doc.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    mer.setAttribute('cx', '12');
    mer.setAttribute('cy', '12');
    mer.setAttribute('rx', '4');
    mer.setAttribute('ry', '9');
    var eq = doc.createElementNS('http://www.w3.org/2000/svg', 'line');
    eq.setAttribute('x1', '3');
    eq.setAttribute('y1', '12');
    eq.setAttribute('x2', '21');
    eq.setAttribute('y2', '12');
    svg.appendChild(globe);
    svg.appendChild(mer);
    svg.appendChild(eq);
    return svg;
  }

  function criarLogoImg(doc) {
    var img = doc.createElement('img');
    img.className = 'topo-logo-img';
    img.setAttribute('src', 'assets/logos/duda-petroleo.png');
    img.setAttribute('alt', '');
    img.setAttribute('width', '108');
    img.setAttribute('height', '60');
    img.setAttribute('decoding', 'async');
    return img;
  }

  function montarHeader(doc, paginaAtual) {
    var d = doc || (typeof document !== 'undefined' ? document : null);
    if (!d) return;
    var topo = d.getElementById('topo');
    if (!topo) return;

    var Tema = obterTema();
    var Conteudo = obterConteudo();
    var escola = Conteudo.escola || { nome: 'Escola da Duda' };
    var redes = Array.isArray(Conteudo.redes) ? Conteudo.redes : [];

    topo.className = 'topo';
    topo.innerHTML = '';

    var barra = d.createElement('div');
    barra.className = 'topo-barra container';

    var btnMenu = d.createElement('button');
    btnMenu.type = 'button';
    btnMenu.className = 'menu-toggle';
    btnMenu.setAttribute('aria-label', 'Abrir menu');
    btnMenu.setAttribute('aria-expanded', 'false');
    btnMenu.textContent = '☰';

    var redesEl = d.createElement('div');
    redesEl.className = 'topo-redes';
    redesEl.setAttribute('aria-label', 'Redes e links');
    for (var r = 0; r < redes.length; r += 1) {
      var rede = redes[r];
      var aRede = d.createElement('a');
      aRede.className = 'rede-link';
      aRede.href = rede.url;
      aRede.setAttribute('href', rede.url);
      aRede.setAttribute('aria-label', rede.nome);
      aRede.setAttribute('title', rede.nome);
      if (String(rede.url).indexOf('http') === 0) {
        aRede.setAttribute('target', '_blank');
        aRede.setAttribute('rel', 'noopener noreferrer');
      }
      aRede.appendChild(criarIconeRede(d, rede.nome));
      redesEl.appendChild(aRede);
    }

    var esquerda = d.createElement('div');
    esquerda.className = 'topo-esquerda';
    esquerda.appendChild(btnMenu);
    esquerda.appendChild(redesEl);

    var logo = d.createElement('a');
    logo.className = 'topo-logo';
    logo.href = 'index.html';
    logo.setAttribute('href', 'index.html');
    logo.appendChild(criarLogoImg(d));
    var logoTexto = d.createElement('span');
    logoTexto.className = 'sr-only';
    logoTexto.textContent = escola.nome || 'Escola da Duda';
    logo.appendChild(logoTexto);

    var acoes = d.createElement('div');
    acoes.className = 'topo-acoes';

    var dropdown = d.createElement('div');
    dropdown.className = 'perfil-dropdown';

    var trigger = d.createElement('button');
    trigger.type = 'button';
    trigger.className = 'btn btn-contorno perfil-trigger';
    trigger.setAttribute('aria-haspopup', 'true');
    trigger.setAttribute('aria-expanded', 'false');

    var bolinhaTrigger = d.createElement('span');
    bolinhaTrigger.className = 'perfil-cor-ponto';
    bolinhaTrigger.setAttribute('aria-hidden', 'true');

    var nomeSpan = d.createElement('span');
    nomeSpan.className = 'perfil-trigger-nome';

    var setaSpan = d.createElement('span');
    setaSpan.className = 'perfil-trigger-seta';
    setaSpan.setAttribute('aria-hidden', 'true');
    setaSpan.textContent = '▾';

    trigger.appendChild(bolinhaTrigger);
    trigger.appendChild(nomeSpan);
    trigger.appendChild(setaSpan);

    var menu = d.createElement('div');
    menu.className = 'perfil-menu';
    menu.setAttribute('role', 'menu');

    var rotuloMenu = d.createElement('p');
    rotuloMenu.className = 'perfil-menu-titulo';
    rotuloMenu.textContent = 'Seu jeito de jogar';
    menu.appendChild(rotuloMenu);

    var botoesPerfil = [];

    function atualizarTrigger() {
      var idAtual = Tema.obterPerfil();
      var info = Tema.obterPerfilInfo ? Tema.obterPerfilInfo(idAtual) : null;
      nomeSpan.textContent = info ? info.nome : 'Perfil';
      if (bolinhaTrigger.style) {
        bolinhaTrigger.style.backgroundColor = info ? info.corPerfil : 'var(--profile)';
      }
      for (var j = 0; j < botoesPerfil.length; j += 1) {
        var b = botoesPerfil[j];
        var ativo = b.dataset.perfilOpcao === idAtual;
        if (ativo) {
          b.classList.add('ativo');
          b.setAttribute('aria-current', 'true');
        } else {
          b.classList.remove('ativo');
          b.setAttribute('aria-current', 'false');
        }
      }
    }

    function fecharDropdown() {
      dropdown.classList.remove('aberto');
      trigger.setAttribute('aria-expanded', 'false');
    }

    var listaPerfis = Array.isArray(Tema.PERFIS) ? Tema.PERFIS : [];
    for (var c = 0; c < listaPerfis.length; c += 1) {
      (function (perfil) {
        var item = d.createElement('button');
        item.type = 'button';
        item.className = 'perfil-opcao';
        item.setAttribute('role', 'menuitem');
        item.dataset.perfilOpcao = perfil.id;

        var corPonto = d.createElement('span');
        corPonto.className = 'perfil-cor-ponto';
        corPonto.setAttribute('aria-hidden', 'true');
        if (corPonto.style) {
          corPonto.style.backgroundColor = perfil.corPerfil;
        }

        var itemTexto = d.createElement('span');
        itemTexto.className = 'perfil-opcao-texto';
        itemTexto.textContent = perfil.nome;

        var checkSpan = d.createElement('span');
        checkSpan.className = 'perfil-opcao-check';
        checkSpan.setAttribute('aria-hidden', 'true');
        checkSpan.textContent = '✓';

        item.appendChild(corPonto);
        item.appendChild(itemTexto);
        item.appendChild(checkSpan);

        item.addEventListener('click', function () {
          Tema.salvarPerfil(perfil.id);
          Tema.aplicarTema(d);
          atualizarTrigger();
          fecharDropdown();
        });

        botoesPerfil.push(item);
        menu.appendChild(item);
      })(listaPerfis[c]);
    }

    var divisor = d.createElement('hr');
    divisor.className = 'perfil-divisor';
    menu.appendChild(divisor);

    var refazer = d.createElement('a');
    refazer.className = 'perfil-refazer';
    refazer.href = 'index.html#quiz';
    refazer.setAttribute('href', 'index.html#quiz');
    refazer.setAttribute('role', 'menuitem');
    refazer.textContent = 'Refazer quiz';
    menu.appendChild(refazer);

    trigger.addEventListener('click', function (evt) {
      if (evt && typeof evt.stopPropagation === 'function') evt.stopPropagation();
      var aberto = dropdown.classList.toggle('aberto');
      trigger.setAttribute('aria-expanded', aberto ? 'true' : 'false');
    });

    if (typeof d.addEventListener === 'function') {
      d.addEventListener('click', function (evt) {
        if (evt && evt.target && !dropdown.contains(evt.target)) {
          fecharDropdown();
        }
      });
      d.addEventListener('keydown', function (evt) {
        if (evt && evt.key === 'Escape') {
          fecharDropdown();
        }
      });
    }

    atualizarTrigger();
    dropdown.appendChild(trigger);
    dropdown.appendChild(menu);
    acoes.appendChild(dropdown);

    barra.appendChild(esquerda);
    barra.appendChild(logo);
    barra.appendChild(acoes);

    var nav = d.createElement('nav');
    nav.className = 'nav-principal';
    nav.setAttribute('aria-label', 'Navegação principal');

    var lista = d.createElement('ul');
    lista.className = 'nav-lista container';

    for (var p = 0; p < PAGINAS.length; p += 1) {
      var pag = PAGINAS[p];
      var li = d.createElement('li');
      var link = d.createElement('a');
      link.href = pag.href;
      link.setAttribute('href', pag.href);
      link.textContent = pag.titulo;
      if (paginaAtual && pag.href === paginaAtual) {
        link.setAttribute('aria-current', 'page');
      }
      li.appendChild(link);
      lista.appendChild(li);
    }

    nav.appendChild(lista);

    btnMenu.addEventListener('click', function () {
      var aberto = nav.classList.toggle('aberto');
      btnMenu.setAttribute('aria-expanded', aberto ? 'true' : 'false');
    });

    topo.appendChild(barra);
    topo.appendChild(nav);

    if (typeof Tema.sincronizarLinks === 'function') {
      Tema.sincronizarLinks(d);
    }

    if (typeof root.addEventListener === 'function' && !d._dudaTemaSyncBound) {
      d._dudaTemaSyncBound = true;
      var ressincronizar = function () {
        Tema.aplicarTema(d);
        atualizarTrigger();
      };
      root.addEventListener('pageshow', ressincronizar);
      root.addEventListener('storage', function (evt) {
        if (!evt || !evt.key || evt.key === 'duda.perfil') {
          ressincronizar();
        }
      });
    }
  }

  var api = {
    PAGINAS: PAGINAS,
    normalizarTelefone: normalizarTelefone,
    linkWhatsApp: linkWhatsApp,
    linkMailtoInscricao: linkMailtoInscricao,
    montarHeader: montarHeader
  };

  root.Duda = root.Duda || {};
  root.Duda.Header = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
