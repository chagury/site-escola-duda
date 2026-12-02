(function (root) {
  'use strict';

  function obterStorage() {
    if (root.Duda && root.Duda.Storage) {
      return root.Duda.Storage;
    }
    if (typeof require === 'function') {
      return require('./storage.js');
    }
    return {
      ler: function (_chave, padrao) { return padrao; },
      gravar: function () { return false; }
    };
  }

  const CHAVE_PERFIL = 'duda.perfil';
  const PERFIL_PADRAO = 'padrao';
  const IMAGEM_BANNER_PADRAO = 'assets/banners/00_home.png';
  let perfilMemoria = null;
  let searchJaImportado = null;

  const PERFIS = [
    {
      id: 'uniao',
      nome: 'Espírito da União',
      motivacao: 'Pertencimento, amizade e parceria.',
      tituloResultado: 'Juntas, o jogo é ainda melhor.',
      resumoCurto: 'O futebol é ainda melhor quando compartilhado.',
      descricao: 'Pelas suas respostas, o que mais te anima no futebol é a companhia. Você gosta de dividir risadas, trocar passes e construir novas amizades. O campo pode ser um lugar para viver momentos que ficam na memória, junto de quem joga com você.',
      imagemBanner: 'assets/banners/01_espirito_da_uniao.png',
      imagemCard: 'assets/banners/cards/01_espirito_da_uniao.png',
      quebraBanner: 'dividir',
      corPerfil: '#B4E1D8',
      corDestaque: '#46B8A4',
      corCta: '#176B5C'
    },
    {
      id: 'diversao',
      nome: 'Pura Diversão',
      motivacao: 'Leveza, movimento e prazer de jogar.',
      tituloResultado: 'O melhor do jogo é se divertir!',
      resumoCurto: 'Movimento, risadas e boas histórias em campo.',
      descricao: 'Você se identifica com o lado mais leve do futebol. Gosta de se movimentar, dar risada, brincar com a bola e aproveitar o momento. O placar pode até fazer parte, mas o que mais importa é sair do campo com boas histórias para contar.',
      imagemBanner: 'assets/banners/02_pura_diversao.png',
      imagemCard: 'assets/banners/cards/02_pura_diversao.png',
      quebraBanner: 'risada',
      corPerfil: '#F1DCA1',
      corDestaque: '#EBC24B',
      corCta: '#805707'
    },
    {
      id: 'competitiva',
      nome: 'Garra Competitiva',
      motivacao: 'Emoção da disputa e vontade de se desafiar.',
      tituloResultado: 'Que venha a próxima partida!',
      resumoCurto: 'A emoção de cada lance e vontade de se superar.',
      descricao: 'Pelas suas respostas, você se anima com a emoção de disputar uma partida e dar o seu melhor. Desafios, torneios e a expectativa de cada lance fazem o jogo ficar ainda mais empolgante. Você pode estar começando ou já jogar há algum tempo: existe espaço para a sua garra.',
      quebraBanner: 'dar',
      imagemBanner: 'assets/banners/03_garra_competitiva.png',
      imagemCard: 'assets/banners/cards/03_garra_competitiva.png',
      corPerfil: '#F1A46C',
      corDestaque: '#E87B3F',
      corCta: '#9B3E16'
    },
    {
      id: 'exploradora',
      nome: 'Exploradora do Jogo',
      motivacao: 'Curiosidade, experimentação e novas possibilidades.',
      tituloResultado: 'O campo é um mundo de descobertas.',
      resumoCurto: 'O campo é um mundo de possibilidades.',
      descricao: 'Você tem vontade de conhecer o futebol do seu jeito. Talvez queira testar diferentes posições, aprender uma jogada ou descobrir o que mais gosta de fazer com a bola. Não precisa chegar sabendo tudo: a curiosidade já é um ótimo começo.',
      imagemBanner: 'assets/banners/04_exploradora_do_jogo.png',
      imagemCard: 'assets/banners/cards/04_exploradora_do_jogo.png',
      quebraBanner: 'diferentes',
      corPerfil: '#B4D7E8',
      corDestaque: '#55A6D0',
      corCta: '#1A6085'
    },
    {
      id: 'sonho',
      nome: 'Sonho de Jogadora',
      motivacao: 'Aspiração, dedicação e possibilidades de futuro.',
      tituloResultado: 'Seu sonho também tem espaço no campo.',
      resumoCurto: 'Paixão, inspiração e espaço para crescer.',
      descricao: 'Você se imagina vivendo o futebol para além do treino. Tem vontade de aprender com jogadoras, conhecer equipes e talvez transformar essa paixão em uma profissão. Pode estar dando os primeiros passos ou já saber onde quer chegar: seu sonho merece espaço para crescer.',
      imagemBanner: 'assets/banners/05_sonho_de_jogadora.png',
      imagemCard: 'assets/banners/cards/05_sonho_de_jogadora.png',
      quebraBanner: 'com',
      corPerfil: '#D9E8AF',
      corDestaque: '#A6C85A',
      corCta: '#4D681D'
    }
  ];

  function perfilValido(id) {
    return typeof id === 'string' && PERFIS.some(function (perfil) {
      return perfil.id === id;
    });
  }

  function obterPerfilInfo(id) {
    var alvo = typeof id === 'string' ? id : obterPerfil();
    for (var i = 0; i < PERFIS.length; i += 1) {
      if (PERFIS[i].id === alvo) return PERFIS[i];
    }
    return null;
  }

  function obterImagemBanner(id) {
    var info = obterPerfilInfo(id);
    return info ? info.imagemBanner : IMAGEM_BANNER_PADRAO;
  }

  function ehProtocoloFile() {
    try {
      return Boolean(root.location && root.location.protocol === 'file:');
    } catch (_err) {
      return false;
    }
  }

  function lerPerfilDaUrl(search) {
    const bruto = typeof search === 'string'
      ? search
      : (root.location && typeof root.location.search === 'string' ? root.location.search : '');
    if (!bruto) return null;

    const semInterrogacao = bruto.charAt(0) === '?' ? bruto.slice(1) : bruto;
    if (!semInterrogacao) return null;

    const pares = semInterrogacao.split('&');
    for (let i = 0; i < pares.length; i += 1) {
      const parte = pares[i];
      if (!parte) continue;
      const idx = parte.indexOf('=');
      const chave = idx >= 0 ? parte.slice(0, idx) : parte;
      if (chave === 'perfil') {
        const valorBruto = idx >= 0 ? parte.slice(idx + 1) : '';
        try {
          const decodificado = decodeURIComponent(valorBruto.replace(/\+/g, ' '));
          return perfilValido(decodificado) ? decodificado : null;
        } catch (_err) {
          return null;
        }
      }
    }
    return null;
  }

  function sincronizarDaUrl() {
    const search = root.location && typeof root.location.search === 'string' ? root.location.search : '';
    if (!search || search === searchJaImportado) return;
    searchJaImportado = search;
    const daUrl = lerPerfilDaUrl(search);
    if (perfilValido(daUrl)) {
      const gravou = obterStorage().gravar(CHAVE_PERFIL, daUrl);
      perfilMemoria = gravou ? null : daUrl;
    }
  }

  function aplicarPerfilEmUrl(href, perfilId) {
    if (typeof href !== 'string' || !href) return href;
    const trimmed = href.trim();
    if (!trimmed || trimmed.charAt(0) === '#' || trimmed.indexOf('//') === 0 || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
      return href;
    }

    const hashIdx = trimmed.indexOf('#');
    const semHash = hashIdx >= 0 ? trimmed.slice(0, hashIdx) : trimmed;
    const hash = hashIdx >= 0 ? trimmed.slice(hashIdx) : '';

    const queryIdx = semHash.indexOf('?');
    const caminho = queryIdx >= 0 ? semHash.slice(0, queryIdx) : semHash;
    const query = queryIdx >= 0 ? semHash.slice(queryIdx + 1) : '';

    if (!/\.html$/i.test(caminho)) {
      return href;
    }

    const alvoPerfil = typeof perfilId === 'string' ? perfilId : obterPerfil();
    const params = [];
    if (query) {
      const partes = query.split('&');
      for (let i = 0; i < partes.length; i += 1) {
        const p = partes[i];
        if (!p) continue;
        const eqIdx = p.indexOf('=');
        const k = eqIdx >= 0 ? p.slice(0, eqIdx) : p;
        if (k !== 'perfil') params.push(p);
      }
    }

    if (perfilValido(alvoPerfil)) {
      params.push('perfil=' + encodeURIComponent(alvoPerfil));
    }

    return caminho + (params.length > 0 ? '?' + params.join('&') : '') + hash;
  }

  function obterPerfil() {
    sincronizarDaUrl();
    const valor = obterStorage().ler(CHAVE_PERFIL, null);
    if (perfilValido(valor)) return valor;
    if (perfilValido(perfilMemoria)) return perfilMemoria;
    return PERFIL_PADRAO;
  }

  function salvarPerfil(id) {
    if (!perfilValido(id)) return;
    searchJaImportado = (root.location && typeof root.location.search === 'string') ? root.location.search : '';
    const gravou = obterStorage().gravar(CHAVE_PERFIL, id);
    perfilMemoria = gravou ? null : id;

    if (ehProtocoloFile() && root.history && typeof root.history.replaceState === 'function' && root.location) {
      try {
        const atual = (root.location.pathname || '') + (root.location.search || '') + (root.location.hash || '');
        const atualizado = aplicarPerfilEmUrl(atual, id);
        if (atualizado !== atual) {
          root.history.replaceState(null, '', atualizado);
          searchJaImportado = root.location.search || '';
        }
      } catch (_err) {
        // Ignora ambientes sem suporte a replaceState em file://.
      }
    }
  }

  function limparPerfil() {
    searchJaImportado = (root.location && typeof root.location.search === 'string') ? root.location.search : '';
    obterStorage().gravar(CHAVE_PERFIL, PERFIL_PADRAO);
    perfilMemoria = null;

    if (ehProtocoloFile() && root.history && typeof root.history.replaceState === 'function' && root.location) {
      try {
        const atual = (root.location.pathname || '') + (root.location.search || '') + (root.location.hash || '');
        const atualizado = aplicarPerfilEmUrl(atual, PERFIL_PADRAO);
        if (atualizado !== atual) {
          root.history.replaceState(null, '', atualizado);
          searchJaImportado = root.location.search || '';
        }
      } catch (_err) {
        // Ignora ambientes sem suporte a replaceState em file://.
      }
    }
  }

  function sincronizarLinks(doc) {
    const alvo = doc || (typeof document !== 'undefined' ? document : null);
    if (!alvo || typeof alvo.querySelectorAll !== 'function') return;
    if (!ehProtocoloFile() && perfilMemoria === null) return;

    const perfilAtual = obterPerfil();
    const links = alvo.querySelectorAll('a[href]');
    for (let i = 0; i < links.length; i += 1) {
      const link = links[i];
      const hrefAtual = link.getAttribute('href');
      const novoHref = aplicarPerfilEmUrl(hrefAtual, perfilAtual);
      if (novoHref !== hrefAtual) {
        link.setAttribute('href', novoHref);
      }
    }
  }

  function aplicarTema(doc) {
    const alvo = doc || (typeof document !== 'undefined' ? document : null);
    if (!alvo || !alvo.documentElement) return;
    const perfil = obterPerfil();
    const htmlEl = alvo.documentElement;
    if (perfilValido(perfil)) {
      if (typeof htmlEl.setAttribute === 'function') {
        htmlEl.setAttribute('data-profile', perfil);
      }
      if (htmlEl.dataset) {
        htmlEl.dataset.profile = perfil;
      }
    } else {
      if (typeof htmlEl.removeAttribute === 'function') {
        htmlEl.removeAttribute('data-profile');
      }
      if (htmlEl.dataset) {
        delete htmlEl.dataset.profile;
      }
    }
    sincronizarLinks(alvo);
  }

  const api = {
    CHAVE_PERFIL: CHAVE_PERFIL,
    PERFIL_PADRAO: PERFIL_PADRAO,
    IMAGEM_BANNER_PADRAO: IMAGEM_BANNER_PADRAO,
    PERFIS: PERFIS,
    perfilValido: perfilValido,
    obterPerfil: obterPerfil,
    obterPerfilInfo: obterPerfilInfo,
    obterImagemBanner: obterImagemBanner,
    salvarPerfil: salvarPerfil,
    limparPerfil: limparPerfil,
    aplicarTema: aplicarTema,
    aplicarPerfilEmUrl: aplicarPerfilEmUrl,
    sincronizarLinks: sincronizarLinks
  };

  root.Duda = root.Duda || {};
  root.Duda.Tema = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
