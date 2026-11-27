(function (root) {
  'use strict';

  function obterTema() {
    if (root.Duda && root.Duda.Tema) return root.Duda.Tema;
    if (typeof require === 'function') return require('./tema.js');
    return {
      CLASSES: [],
      obterClasse: function () { return 'padrao'; },
      salvarClasse: function () {},
      aplicarTema: function () {}
    };
  }

  function obterConteudo() {
    if (root.Duda && root.Duda.Conteudo) return root.Duda.Conteudo;
    if (typeof require === 'function') return require('../conteudo.js');
    return {
      escola: { nome: 'Escola da Duda', whatsapp: '5511999990000' },
      redes: []
    };
  }

  var PAGINAS = [
    { titulo: 'A escolinha', href: 'escolinha.html' },
    { titulo: 'Agendar aula', href: 'agendar.html' },
    { titulo: 'Minha Camisa', href: 'camisa.html' },
    { titulo: 'Contato', href: 'contato.html' },
    { titulo: 'Outros Projetos', href: 'projetos.html' }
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
    var linhas = [
      'Olá! Quero agendar uma aula experimental na Escola da Duda.',
      'Nome: ' + (dados.nome || ''),
      'Idade: ' + (dados.idade || ''),
      'Dia preferido: ' + (dados.dia || ''),
      'Horário: ' + (dados.horario || '')
    ];
    return 'https://wa.me/' + tel + '?text=' + encodeURIComponent(linhas.join('\n'));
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
      var path = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M20 11.5A8.5 8.5 0 0 1 7.6 19.1L3 20l1-4.3A8.5 8.5 0 1 1 20 11.5Z');
      var phone = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
      phone.setAttribute('d', 'M9.2 8.8c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .4-.1.6l-.4.5c.6 1.1 1.5 2 2.6 2.6l.5-.4c.2-.1.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3 0 .5-.4.7-.5.3-1.4.4-2.5-.1-1.7-.7-3.4-2.4-4.1-4.1-.5-1.1-.4-2-.1-2.5Z');
      svg.appendChild(path);
      svg.appendChild(phone);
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

  function criarLogoSvg(doc) {
    var svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 64 64');
    svg.setAttribute('width', '36');
    svg.setAttribute('height', '36');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('aria-hidden', 'true');

    var escudo = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
    escudo.setAttribute('d', 'M32 4L54 12V30C54 44.5 44.4 55.3 32 60C19.6 55.3 10 44.5 10 30V12L32 4Z');
    escudo.setAttribute('stroke', 'currentColor');
    escudo.setAttribute('stroke-width', '2.5');
    escudo.setAttribute('fill', 'currentColor');
    escudo.setAttribute('fill-opacity', '0.1');

    var bola = doc.createElementNS('http://www.w3.org/2000/svg', 'circle');
    bola.setAttribute('cx', '32');
    bola.setAttribute('cy', '31');
    bola.setAttribute('r', '10.5');
    bola.setAttribute('stroke', 'currentColor');
    bola.setAttribute('stroke-width', '2');

    var pent = doc.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    pent.setAttribute('points', '32,23.5 36.2,27.8 34.6,33.5 29.4,33.5 27.8,27.8');
    pent.setAttribute('fill', 'currentColor');

    var coroa = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
    coroa.setAttribute('d', 'M24 14L26.5 11.5L29.5 13.5L32 10L34.5 13.5L37.5 11.5L40 14');
    coroa.setAttribute('stroke', 'currentColor');
    coroa.setAttribute('stroke-width', '1.8');
    coroa.setAttribute('stroke-linecap', 'round');
    coroa.setAttribute('stroke-linejoin', 'round');

    svg.appendChild(escudo);
    svg.appendChild(bola);
    svg.appendChild(pent);
    svg.appendChild(coroa);
    return svg;
  }

  function obterClasseInfo(Tema, id) {
    for (var i = 0; i < Tema.CLASSES.length; i += 1) {
      if (Tema.CLASSES[i].id === id) return Tema.CLASSES[i];
    }
    return null;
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
    logo.appendChild(criarLogoSvg(d));
    var logoTexto = d.createElement('span');
    logoTexto.textContent = escola.nome || 'Escola da Duda';
    logo.appendChild(logoTexto);

    var acoes = d.createElement('div');
    acoes.className = 'topo-acoes';

    var dropdown = d.createElement('div');
    dropdown.className = 'classe-dropdown';

    var trigger = d.createElement('button');
    trigger.type = 'button';
    trigger.className = 'btn btn-contorno classe-trigger';
    trigger.setAttribute('aria-haspopup', 'true');
    trigger.setAttribute('aria-expanded', 'false');

    var iconeSpan = d.createElement('span');
    iconeSpan.className = 'classe-trigger-icone';
    var nomeSpan = d.createElement('span');
    nomeSpan.className = 'classe-trigger-nome';
    var setaSpan = d.createElement('span');
    setaSpan.className = 'classe-trigger-seta';
    setaSpan.setAttribute('aria-hidden', 'true');
    setaSpan.textContent = '▾';

    trigger.appendChild(iconeSpan);
    trigger.appendChild(nomeSpan);
    trigger.appendChild(setaSpan);

    var menu = d.createElement('div');
    menu.className = 'classe-menu';
    menu.setAttribute('role', 'menu');

    var botoesClasse = [];

    function atualizarTrigger() {
      var idAtual = Tema.obterClasse();
      var info = obterClasseInfo(Tema, idAtual);
      iconeSpan.textContent = info ? info.icone : '⚽';
      nomeSpan.textContent = info ? info.nome : 'Classe';
      for (var j = 0; j < botoesClasse.length; j += 1) {
        var b = botoesClasse[j];
        var ativo = b.dataset.classeOpcao === idAtual;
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

    for (var c = 0; c < Tema.CLASSES.length; c += 1) {
      (function (classe) {
        var item = d.createElement('button');
        item.type = 'button';
        item.className = 'classe-opcao';
        item.setAttribute('role', 'menuitem');
        item.dataset.classeOpcao = classe.id;

        var itemIcone = d.createElement('span');
        itemIcone.className = 'classe-opcao-icone';
        itemIcone.textContent = classe.icone;

        var itemTexto = d.createElement('span');
        itemTexto.className = 'classe-opcao-texto';
        itemTexto.textContent = classe.nome + ' (' + classe.posicao + ')';

        item.appendChild(itemIcone);
        item.appendChild(itemTexto);

        item.addEventListener('click', function () {
          Tema.salvarClasse(classe.id);
          Tema.aplicarTema(d);
          atualizarTrigger();
          fecharDropdown();
        });

        botoesClasse.push(item);
        menu.appendChild(item);
      })(Tema.CLASSES[c]);
    }

    var divisor = d.createElement('hr');
    divisor.className = 'classe-divisor';
    menu.appendChild(divisor);

    var refazer = d.createElement('a');
    refazer.className = 'classe-refazer';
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
  }

  var api = {
    PAGINAS: PAGINAS,
    normalizarTelefone: normalizarTelefone,
    linkWhatsApp: linkWhatsApp,
    montarHeader: montarHeader
  };

  root.Duda = root.Duda || {};
  root.Duda.Header = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
