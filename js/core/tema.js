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

  const CHAVE_CLASSE = 'duda.classe';
  const CLASSE_PADRAO = 'padrao';
  let classeMemoria = null;
  let searchJaImportado = null;

  const CLASSES = [
    {
      id: 'paredao',
      nome: 'Paredão',
      posicao: 'Goleira',
      descricao: 'Defesa impenetrável: fecha o gol, lê o jogo antes de todo mundo e transmite segurança para o time inteiro.'
    },
    {
      id: 'xerifa',
      nome: 'Xerifa',
      posicao: 'Zagueira',
      descricao: 'Dona da área: firme na marcação, corajosa nas divididas e voz de liderança na defesa.'
    },
    {
      id: 'maestra',
      nome: 'Maestra',
      posicao: 'Meio-campista',
      descricao: 'Cérebro do time: enxerga passes que ninguém vê, dita o ritmo do jogo e conecta defesa e ataque.'
    },
    {
      id: 'artilheira',
      nome: 'Artilheira',
      posicao: 'Atacante',
      descricao: 'Faro de gol: velocidade, ousadia no um contra um e frieza na hora de decidir a partida.'
    }
  ];

  function classeValida(id) {
    return typeof id === 'string' && CLASSES.some(function (classe) {
      return classe.id === id;
    });
  }

  function ehProtocoloFile() {
    try {
      return Boolean(root.location && root.location.protocol === 'file:');
    } catch (_err) {
      return false;
    }
  }

  function lerClasseDaUrl(search) {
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
      if (chave === 'classe') {
        const valorBruto = idx >= 0 ? parte.slice(idx + 1) : '';
        try {
          const decodificado = decodeURIComponent(valorBruto.replace(/\+/g, ' '));
          return classeValida(decodificado) ? decodificado : null;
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
    const daUrl = lerClasseDaUrl(search);
    if (classeValida(daUrl)) {
      const gravou = obterStorage().gravar(CHAVE_CLASSE, daUrl);
      classeMemoria = gravou ? null : daUrl;
    }
  }

  function aplicarClasseEmUrl(href, classeId) {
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

    const alvoClasse = typeof classeId === 'string' ? classeId : obterClasse();
    const params = [];
    if (query) {
      const partes = query.split('&');
      for (let i = 0; i < partes.length; i += 1) {
        const p = partes[i];
        if (!p) continue;
        const eqIdx = p.indexOf('=');
        const k = eqIdx >= 0 ? p.slice(0, eqIdx) : p;
        if (k !== 'classe') params.push(p);
      }
    }

    if (classeValida(alvoClasse)) {
      params.push('classe=' + encodeURIComponent(alvoClasse));
    }

    return caminho + (params.length > 0 ? '?' + params.join('&') : '') + hash;
  }

  function obterClasse() {
    sincronizarDaUrl();
    const valor = obterStorage().ler(CHAVE_CLASSE, null);
    if (classeValida(valor)) return valor;
    if (classeValida(classeMemoria)) return classeMemoria;
    return CLASSE_PADRAO;
  }

  function salvarClasse(id) {
    if (!classeValida(id)) return;
    searchJaImportado = (root.location && typeof root.location.search === 'string') ? root.location.search : '';
    const gravou = obterStorage().gravar(CHAVE_CLASSE, id);
    classeMemoria = gravou ? null : id;

    if (ehProtocoloFile() && root.history && typeof root.history.replaceState === 'function' && root.location) {
      try {
        const atual = (root.location.pathname || '') + (root.location.search || '') + (root.location.hash || '');
        const atualizado = aplicarClasseEmUrl(atual, id);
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
    if (!ehProtocoloFile() && classeMemoria === null) return;

    const classeAtual = obterClasse();
    const links = alvo.querySelectorAll('a[href]');
    for (let i = 0; i < links.length; i += 1) {
      const link = links[i];
      const hrefAtual = link.getAttribute('href');
      const novoHref = aplicarClasseEmUrl(hrefAtual, classeAtual);
      if (novoHref !== hrefAtual) {
        link.setAttribute('href', novoHref);
      }
    }
  }

  function aplicarTema(doc) {
    const alvo = doc || (typeof document !== 'undefined' ? document : null);
    if (!alvo || !alvo.documentElement || !alvo.documentElement.dataset) return;
    alvo.documentElement.dataset.classe = obterClasse();
    sincronizarLinks(alvo);
  }

  const api = {
    CLASSES: CLASSES,
    classeValida: classeValida,
    obterClasse: obterClasse,
    salvarClasse: salvarClasse,
    aplicarTema: aplicarTema,
    aplicarClasseEmUrl: aplicarClasseEmUrl,
    sincronizarLinks: sincronizarLinks
  };

  root.Duda = root.Duda || {};
  root.Duda.Tema = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
