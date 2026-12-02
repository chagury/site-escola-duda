(function (root) {
  'use strict';

  function el(doc, tag, classe, texto) {
    var n = doc.createElement(tag);
    if (classe) n.className = classe;
    if (texto !== undefined) n.textContent = texto;
    return n;
  }

  function lista(doc, itens, classe) {
    var ul = el(doc, 'ul', classe);
    (itens || []).forEach(function (t) { ul.appendChild(el(doc, 'li', '', t)); });
    return ul;
  }

  function numeros(doc, itens) {
    var dl = el(doc, 'dl', 'numeros');
    (itens || []).forEach(function (n) {
      var item = el(doc, 'div', 'numero');
      item.appendChild(el(doc, 'dt', 'numero-valor', n.valor));
      item.appendChild(el(doc, 'dd', 'numero-rotulo', n.rotulo));
      dl.appendChild(item);
    });
    return dl;
  }

  function montarHeroEscolinha(doc, escola, escolinha) {
    var alvo = doc.getElementById('hero-escolinha-conteudo');
    if (!alvo || !escola) return;
    alvo.innerHTML = '';

    alvo.appendChild(el(doc, 'p', 'eyebrow', 'A ESCOLINHA • FUTEBOL FEMININO'));
    alvo.appendChild(el(doc, 'h2', 'hero-escolinha-titulo', escola.nome || 'Escola da Duda'));

    var paragrafos = Array.isArray(escola.sobre) ? escola.sobre : [];
    for (var i = 0; i < paragrafos.length; i += 1) {
      alvo.appendChild(el(doc, 'p', 'hero-escolinha-p', paragrafos[i]));
    }

    if (escolinha && Array.isArray(escolinha.numeros)) {
      alvo.appendChild(numeros(doc, escolinha.numeros));
    }

    var acoes = el(doc, 'div', 'acoes-linha hero-escolinha-acoes');
    var btnInscrever = el(doc, 'a', 'btn btn-primario', 'Fazer inscrição');
    btnInscrever.setAttribute('href', 'inscricoes.html');
    var btnUnidades = el(doc, 'a', 'btn btn-contorno', 'Ver unidades e horários');
    btnUnidades.setAttribute('href', '#unidades');
    acoes.appendChild(btnInscrever);
    acoes.appendChild(btnUnidades);
    alvo.appendChild(acoes);
  }

  function montarEscolinha(doc, dados) {
    var alvo = doc.getElementById('home-escolinha');
    if (!alvo || !dados) return;
    alvo.innerHTML = '';

    var topo = el(doc, 'div', 'escolinha-topo');
    var texto = el(doc, 'div', 'escolinha-texto');
    texto.appendChild(el(doc, 'p', 'eyebrow', 'METODOLOGIA E PROPOSTA'));
    var h2 = el(doc, 'h2', '', dados.titulo);
    h2.setAttribute('id', 'escolinha-titulo');
    texto.appendChild(h2);
    texto.appendChild(el(doc, 'p', 'escolinha-intro', dados.intro));
    topo.appendChild(texto);

    if (dados.fotoTreino) {
      var moldura = el(doc, 'div', 'escolinha-foto-destaque');
      var imgTreino = el(doc, 'img', '');
      imgTreino.setAttribute('src', dados.fotoTreino);
      imgTreino.setAttribute('alt', 'Treino de futebol feminino na Escola da Duda');
      imgTreino.setAttribute('loading', 'lazy');
      moldura.appendChild(imgTreino);
      topo.appendChild(moldura);
    }
    alvo.appendChild(topo);

    var grade = el(doc, 'div', 'escolinha-grade');
    var obj = el(doc, 'article', 'bloco bloco-objetivos');
    obj.appendChild(el(doc, 'h3', '', 'Objetivos do projeto'));
    obj.appendChild(lista(doc, dados.objetivos, 'lista-check'));
    grade.appendChild(obj);

    var met = el(doc, 'article', 'bloco bloco-metodologia');
    met.appendChild(el(doc, 'h3', '', 'Metodologia integrada'));
    (dados.metodologia || []).forEach(function (t) { met.appendChild(el(doc, 'p', '', t)); });
    grade.appendChild(met);
    alvo.appendChild(grade);

    var momentosTopo = el(doc, 'div', 'momentos-topo');
    momentosTopo.appendChild(el(doc, 'h3', '', '4 momentos do jogo: princípios e sub-princípios'));
    momentosTopo.appendChild(el(doc, 'p', '', 'Cada treino respeita a programação técnica integrada aos quatro momentos da partida.'));
    alvo.appendChild(momentosTopo);

    var momentos = el(doc, 'ol', 'momentos');
    (dados.momentos || []).forEach(function (m, i) {
      var li = el(doc, 'li', 'momento');
      li.appendChild(el(doc, 'span', 'momento-num', String(i + 1).padStart(2, '0')));
      li.appendChild(el(doc, 'h4', '', m.titulo));
      li.appendChild(el(doc, 'p', 'momento-rotulo', 'Princípios'));
      li.appendChild(lista(doc, m.principios, 'momento-lista'));
      li.appendChild(el(doc, 'p', 'momento-rotulo', 'Sub-princípios'));
      li.appendChild(lista(doc, m.subprincipios, 'momento-lista momento-lista--sub'));
      momentos.appendChild(li);
    });
    alvo.appendChild(momentos);

    var rodape = el(doc, 'div', 'escolinha-rodape');
    var odsBloco = el(doc, 'div', 'ods-bloco');
    odsBloco.appendChild(el(doc, 'p', 'ods', dados.ods));
    if (dados.fotoOds) {
      var imgOds = el(doc, 'img', 'ods-imagem');
      imgOds.setAttribute('src', dados.fotoOds);
      imgOds.setAttribute('alt', 'Objetivos de Desenvolvimento Sustentável — Agenda 2030 da ONU');
      imgOds.setAttribute('loading', 'lazy');
      odsBloco.appendChild(imgOds);
    }
    rodape.appendChild(odsBloco);

    var acoes = el(doc, 'div', 'acoes-linha');
    var a1 = el(doc, 'a', 'btn btn-primario', 'Inscrever-se agora');
    a1.setAttribute('href', 'inscricoes.html');
    var a2 = el(doc, 'a', 'btn btn-contorno', 'Falar com a equipe');
    a2.setAttribute('href', 'contato.html');
    acoes.appendChild(a1);
    acoes.appendChild(a2);
    rodape.appendChild(acoes);
    alvo.appendChild(rodape);
  }

  function montarUnidades(doc, dados) {
    var alvo = doc.getElementById('home-unidades');
    if (!alvo || !dados) return;
    alvo.innerHTML = '';

    var cabecalho = el(doc, 'div', 'secao-cabecalho');
    cabecalho.appendChild(el(doc, 'p', 'eyebrow', 'ONDE TREINAMOS'));
    cabecalho.appendChild(el(doc, 'h2', '', 'Unidades e Horários'));
    cabecalho.appendChild(el(doc, 'p', 'unidades-intro', dados.intro));
    alvo.appendChild(cabecalho);

    var grade = el(doc, 'div', 'grade-cards unidades-grade');
    (dados.principais || []).forEach(function (u) {
      var card = el(doc, 'article', 'card unidade-card');

      if (u.foto) {
        var midia = el(doc, 'div', 'unidade-foto');
        var img = el(doc, 'img', '');
        img.setAttribute('src', u.foto);
        img.setAttribute('alt', u.nome + ' — ' + u.subtitulo);
        img.setAttribute('loading', 'lazy');
        midia.appendChild(img);
        card.appendChild(midia);
      }

      card.appendChild(el(doc, 'p', 'unidade-selo', u.subtitulo));
      card.appendChild(el(doc, 'h3', '', u.nome));
      card.appendChild(el(doc, 'p', 'unidade-endereco', u.endereco));

      var agendaWrap = el(doc, 'div', 'unidade-agenda');
      (u.agenda || []).forEach(function (bloco) {
        var grupo = el(doc, 'div', 'unidade-agenda-grupo');
        grupo.appendChild(el(doc, 'strong', 'unidade-dias', bloco.dias));
        grupo.appendChild(lista(doc, bloco.turmas, 'unidade-turmas'));
        agendaWrap.appendChild(grupo);
      });
      card.appendChild(agendaWrap);

      var btn = el(doc, 'a', 'btn btn-primario', 'Inscrever nesta unidade');
      btn.setAttribute('href', 'inscricoes.html');
      card.appendChild(btn);

      grade.appendChild(card);
    });
    alvo.appendChild(grade);

    if (Array.isArray(dados.outrosPolos) && dados.outrosPolos.length > 0) {
      var polosBox = el(doc, 'div', 'polos-bloco');
      polosBox.appendChild(el(doc, 'h3', 'polos-titulo', dados.outrosPolosTitulo || 'Locais e Polos LFFSB'));
      var polosLista = el(doc, 'div', 'polos-grade');
      dados.outrosPolos.forEach(function (p) {
        var item = el(doc, 'div', 'polo-item');
        item.appendChild(el(doc, 'strong', 'polo-cidade', p.cidade));
        item.appendChild(el(doc, 'span', 'polo-locais', (p.locais || []).join(' • ')));
        polosLista.appendChild(item);
      });
      polosBox.appendChild(polosLista);
      alvo.appendChild(polosBox);
    }
  }

  function montarIdealizadora(doc, dados) {
    var alvo = doc.getElementById('home-idealizadora');
    if (!alvo || !dados) return;
    alvo.innerHTML = '';

    var grade = el(doc, 'div', 'ideal-grade');

    var img = el(doc, 'img', 'ideal-foto');
    img.setAttribute('src', dados.foto || 'assets/fotos/duda-idealizadora.jpg');
    img.setAttribute('alt', 'Foto de ' + dados.nome + ', a ' + dados.apelido + ', sorrindo em campo');
    img.setAttribute('loading', 'lazy');
    grade.appendChild(img);

    var texto = el(doc, 'div', 'ideal-texto');
    texto.appendChild(el(doc, 'p', 'eyebrow', 'QUEM IDEALIZOU'));
    var h2 = el(doc, 'h2', '');
    h2.appendChild(doc.createTextNode(dados.nome + ' '));
    h2.appendChild(el(doc, 'span', 'ideal-apelido', '(' + dados.apelido + ')'));
    texto.appendChild(h2);
    (dados.resumo || []).forEach(function (t) { texto.appendChild(el(doc, 'p', '', t)); });
    texto.appendChild(el(doc, 'h3', '', 'Formação e trajetória'));
    texto.appendChild(lista(doc, dados.formacao, 'lista-check lista-check--2col'));
    if (dados.saibaMais) {
      var a = el(doc, 'a', 'btn btn-contorno', 'Saiba mais na LFFSB');
      a.setAttribute('href', dados.saibaMais);
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
      texto.appendChild(a);
    }
    grade.appendChild(texto);
    alvo.appendChild(grade);
  }

  function montarHome(doc) {
    var d = doc || root.document;
    var C = (root.Duda && root.Duda.Conteudo) || (typeof require === 'function' ? require('../conteudo.js') : {});
    montarHeroEscolinha(d, C.escola, C.escolinha);
    montarEscolinha(d, C.escolinha);
    montarUnidades(d, C.unidades);
    montarIdealizadora(d, C.idealizadora);
  }

  var api = { montarHome: montarHome };
  root.Duda = root.Duda || {};
  root.Duda.Home = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
