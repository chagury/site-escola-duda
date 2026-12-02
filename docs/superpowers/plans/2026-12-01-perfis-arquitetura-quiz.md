# Perfis, Arquitetura Unificada e Minigame 6 Perguntas Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrar o site da Escola da Duda de "classes" escuras para os 5 "perfis" claros com ilustrações dedicadas, unificar a arquitetura (removendo páginas separadas de escolhinha e projetos, trazendo o banner da escolhinha lado a lado com o minigame, trocando Agendar Aula por Inscrições e adicionando Notícias e Unidades oficiais da LFFSB) e atualizar o minigame para 6 perguntas com escolha final entre os 2 perfis de maior afinidade.

**Architecture:** Aplicação web estática modular sem dependências externas (HTML5, CSS Custom Properties em `css/tokens.css`, JS em UMD `root.Duda.*` compatível com `file://` e Node `node:test`). O atributo `document.documentElement.dataset.profile` governa toda a paleta cromática e a ilustração ativa do banner, persistido em `localStorage` (`duda.perfil`) e propagado via `?perfil=` quando em `file://`.

**Tech Stack:** HTML5, CSS3 (Custom Properties, Grid, Flexbox), Vanilla JS (ES5/ES6 UMD), Canvas 2D (pixel art minigame), Node.js built-in test runner (`node --test`).

**Spec:** `docs/superpowers/specs/2026-12-01-perfis-arquitetura-quiz-design.md`

## Global Constraints

- Terminologia: usar **perfil** (`PERFIS`, `data-profile`, `duda.perfil`, `?perfil=`) em todo o site e UI; não usar mais "classe".
- Códigos de perfil em `data-profile`: `uniao`, `diversao`, `competitiva`, `exploradora`, `sonho` (e `padrao` / sem perfil selecionado inicialmente).
- Paletas exatas do documento `Paletas_e_Perfis_Quiz_Duda.md`: `--brand: #014054`, `--text-primary: #014054`, `--text-secondary: #435C66`, `--neutral-surface: #FDF9F5`, `--on-cta: #FFFFFF`, `--page-bg: #F6F8F6`, mais os 5 blocos `:root[data-profile="..."]`.
- Remover `escolinha.html` e `projetos.html`; substituir `agendar.html` por `inscricoes.html` e criar `noticias.html`.
- Na Home (`index.html`), o topo tem layout meio a meio (`.hero-duplo`): minigame/quiz primeiro (esquerda) + banner "A Escolinha" (direita), expandindo a seção quando o minigame estiver em execução.
- Nenhuma validação visual automatizada via browser/screenshots (regra global do usuário: validar apenas via código e testes automatizados `node --test`).

## Review Focus

- Empate triplo ou total (ex.: 6 respostas em 5 perfis, como 2-1-1-1-1 ou 2-2-2-0-0): `calcularAfinidades` deve ordenar por maior pontuação, desempatar o 2º lugar de forma determinística quando necessário, e marcar `empateTopo: true` quando os dois primeiros tiverem a mesma pontuação (sem rótulo "Mais combina com você" arbitrário).
- Navegação offline `file://`: links internos `.html` (incluindo `inscricoes.html`, `noticias.html`, `camisa.html`, `contato.html` e `index.html#unidades`) devem preservar `?perfil=<id>` antes do `#hash`.
- Contraste em fundos claros: botões `.btn-primario` usam `var(--cta)` com texto `var(--on-cta)` (`#FFFFFF`), textos principais usam `var(--text-primary)` (`#014054`), e logos no header/footer usam a variante azul-petróleo (`assets/logos/duda-petroleo.png`).
- Minigame com 5 alternativas por pergunta: caixa de diálogo e opções precisam acomodar 5 botões (A–E) sem cortar nem quebrar a interação em telas menores, e a 6ª pergunta deve ocorrer antes do chute ao gol.
- Seleção de perfil na tela final do minigame: clicar em "Escolher este jeito" no segundo perfil (menor pontuação dentre os top 2) deve aplicar esse segundo perfil ao site e atualizar a ilustração do banner imediatamente.

---

### Task 1: Tokens CSS, Perfis e Tema (`css/tokens.css`, `js/core/tema.js`)

**Files:**
- Modify: `css/tokens.css`
- Modify: `js/core/tema.js`
- Modify: `js/camisa/modelo.js`
- Modify: `tests/tema.test.js`

**Interfaces:**
- Produces: `Duda.Tema = { PERFIS, perfilValido(id), obterPerfil(), obterPerfilInfo(id), salvarPerfil(id), limparPerfil(), aplicarTema(doc), aplicarPerfilEmUrl(href, perfilId), sincronizarLinks(doc) }`
- Each item in `PERFIS`: `{ id, nome, motivacao, tituloResultado, descricao, resumoCurto, imagemBanner, corPerfil, corDestaque, corCta }`

- [ ] **Step 1: Write failing tests in `tests/tema.test.js` for the 5 profiles, `data-profile`, URL sync `?perfil=`, and CSS tokens**
- [ ] **Step 2: Run `node --test tests/tema.test.js` and verify it fails**
- [ ] **Step 3: Implement `css/tokens.css` with exact `:root` and `:root[data-profile="..."]` variables mapped cleanly to `--cor-*` tokens, update `js/core/tema.js` for `PERFIS` and `data-profile`, and add profile palettes to `js/camisa/modelo.js`**
- [ ] **Step 4: Run `node --test tests/tema.test.js tests/camisa.test.js` and verify PASS**

---

### Task 2: Conteúdo Oficial LFFSB e Cabeçalho (`js/conteudo.js`, `js/core/header.js`)

**Files:**
- Modify: `js/conteudo.js`
- Modify: `js/core/header.js`
- Modify: `css/base.css`
- Modify: `tests/header.test.js`

**Interfaces:**
- Produces in `Duda.Conteudo`: `escola` (contatos reais `51 999813693`, `ligadefutebolfemininosulb@gmail.com`), `escolinha` (apresentação SSW, objetivos, metodologia, 4 momentos, ODS, fotos), `unidades` (Zona Sul Prime Sports, Zona Norte HD Sports, Futsal Grêmio Náutico Gaúcho + polos LFFSB), `inscricoes` (9 diferenciais de `inscricoes-ssw`, imagem, textos), `noticias` (4 matérias completas com imagens locais `assets/noticias/*`), `idealizadora`.
- Produces in `Duda.Header`: `PAGINAS` (`Início`, `Unidades`, `Inscrições`, `Notícias`, `Minha Camisa`, `Contato`), `linkWhatsApp(numero, dados)` adaptado para inscrição, seletor dropdown de **Perfil** ("Seu jeito de jogar" + 5 perfis + "Refazer quiz").

- [ ] **Step 1: Write failing tests in `tests/header.test.js` verifying `PAGINAS` (no `escolinha.html` or `projetos.html`, includes `inscricoes.html` and `noticias.html`), profile dropdown with 5 `PERFIS`, and `Conteudo` (unidades, inscricoes, 4 noticias with local images)**
- [ ] **Step 2: Run `node --test tests/header.test.js` and verify it fails**
- [ ] **Step 3: Implement `js/conteudo.js`, `js/core/header.js`, and light-theme adjustments in `css/base.css`**
- [ ] **Step 4: Run `node --test tests/header.test.js` and verify PASS**

---

### Task 3: Quiz de 6 Perguntas e Lógica dos 2 Perfis de Maior Afinidade (`js/quiz/*`, `js/game/*`)

**Files:**
- Modify: `js/quiz/perguntas.js`
- Modify: `js/quiz/pontuacao.js`
- Modify: `js/game/cenas.js`
- Modify: `js/game/sprites.js`
- Modify: `js/game/main.js`
- Modify: `css/game.css`
- Modify: `tests/pontuacao.test.js`
- Modify: `tests/cenas.test.js`

**Interfaces:**
- Produces in `Duda.Perguntas`: 6 estações (`tecnico`, `goleiro`, `zaga`, `meio`, `ataque`, `ponta`), cada uma com enunciado exato de `Quiz_Escolinha_da_Duda.md` e 5 alternativas `{ letra, texto, perfil }`.
- Produces in `Duda.Pontuacao`: `calcularAfinidades(respostas)` retornando `{ opcoes: [id1, id2], placar, empateTopo }` e `calcularPerfil(respostas)`.
- Produces in `Duda.Cenas`: `ETAPAS = ['banco', 'tecnico', 'goleiro', 'zaga', 'meio', 'ataque', 'ponta', 'cruzamento', 'gol', 'resultado']`, `calcularOpcoesResultado(respostas)` retornando os 2 perfis completos com `seloAfinidade` (`"Mais combina com você"` / `"Também combina com você"` ou `"Combina com você"` em empate).
- Produces in `Duda.Game`: `iniciar(canvas, opcoes)`, `montarBanner(doc)`, `atualizarPainelBanner(doc, expandido)` trocando a imagem do banner (`assets/banners/00_home.png` ou `perfil.imagemBanner`) e renderizando os 2 cartões de escolha com botão `"Escolher este jeito"`.

- [ ] **Step 1: Write failing tests in `tests/pontuacao.test.js` and `tests/cenas.test.js` for 6 questions, 5 options per question, top-2 affinity calculation (with tie detection), `ponta` 6th station before `cruzamento`, and choice UI**
- [ ] **Step 2: Run `node --test tests/pontuacao.test.js tests/cenas.test.js` and verify FAIL**
- [ ] **Step 3: Implement `js/quiz/perguntas.js`, `js/quiz/pontuacao.js`, `js/game/cenas.js`, `js/game/sprites.js`, `js/game/main.js`, and `css/game.css`**
- [ ] **Step 4: Run `node --test tests/pontuacao.test.js tests/cenas.test.js tests/engine.test.js` and verify PASS**

---

### Task 4: Arquitetura de Páginas — Home Meio a Meio, Unidades, Inscrições, Notícias e Limpeza

**Files:**
- Modify: `index.html`
- Modify: `js/core/home.js`
- Modify: `css/quiz-banner.css`
- Modify: `css/home.css`
- Create: `inscricoes.html`
- Create: `noticias.html`
- Create: `js/core/noticias.js`
- Modify: `camisa.html`
- Modify: `contato.html`
- Modify: `LEIA-ME.txt`
- Delete: `escolinha.html`
- Delete: `projetos.html`
- Delete: `agendar.html`
- Delete: `tests/projetos.test.js`
- Delete: `tests/agendar.test.js`
- Create: `tests/arquitetura-paginas.test.js`
- Modify: `tests/home-carrossel.test.js`

**Interfaces:**
- `index.html`: Hero meio a meio (`.hero-duplo`: card/banner do Minigame primeiro à esquerda com ilustração dinâmica + card/banner "A Escolinha" à direita com texto institucional e CTAs; expande `.quiz-banner--jogando` ao jogar), seguido de `#escolinha` (objetivos, metodologia, 4 momentos, ODS + galeria), `#unidades` (as 3 unidades de Porto Alegre + polos da Liga), `#idealizadora` e `#noticias-home` (prévia das notícias).
- `inscricoes.html`: Lista dos 9 benefícios oficiais de `inscricoes-ssw`, foto `assets/fotos/inscricoes.jpg`, contatos oficiais e formulário de inscrição (`nome`, `sobrenome`, `email`, `unidade`, `mensagem`) com botão `"Me inscrever"`.
- `noticias.html` + `js/core/noticias.js`: Grade estilizada com as 4 matérias da Escola da Duda, fotos locais, data, leitura completa expansível/modal sem sair do site e link para o post original.

- [ ] **Step 1: Write failing tests in `tests/arquitetura-paginas.test.js` and `tests/home-carrossel.test.js` asserting removal of `escolinha.html`/`projetos.html`/`agendar.html`, half-and-half hero order (minigame first, escolhinha banner second, expandable on play), dynamic banner image per profile, `inscricoes.html` structure/content, `noticias.html` rendering all 4 articles + images, and zero broken internal links**
- [ ] **Step 2: Run `node --test tests/arquitetura-paginas.test.js tests/home-carrossel.test.js` and verify FAIL**
- [ ] **Step 3: Implement `index.html`, `js/core/home.js`, `js/core/noticias.js`, `inscricoes.html`, `noticias.html`, `camisa.html`, `contato.html`, `css/quiz-banner.css`, `css/home.css`, `LEIA-ME.txt`, and remove deprecated pages/tests**
- [ ] **Step 4: Run `node --test tests/*.test.js` and verify full suite PASS**
