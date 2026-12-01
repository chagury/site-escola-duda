# Minha Camisa — Estilos, Logos Fixas e Estampas Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild `Minha Camisa` with 4 realistic anatomical jersey cuts (`cropped`, `boxy`, `regular`, `oversized`), permanently fixed chest logos (`D` da Duda on wearer's right chest and `LFFSB` crest on wearer's left chest), realistic fabric folds/shading/ribbing SVG rendering, and 6 new soccer-inspired jersey patterns (12 total).

**Architecture:** `js/camisa/modelo.js` owns schema normalization, storage migration (dropping legacy mutable logo fields), `ESTILOS`, and the 12 `ESTAMPAS`. `js/camisa/render.js` owns the 4 anatomical flat-lay `MOLDES`, multilayer vector realism (micromesh pattern, cylindrical lighting, Bézier fabric folds, ribbed collar with style neck tag, double-stitched seams), the 12 clipped jersey patterns, fixed symmetrical chest logos, and base64-embedded PNG export. `camisa.html`, `css/camisa.css`, and `js/camisa/ui.js` provide a 3-tab editor (`Design`, `Cores`, `Texto`) with style selector cards, live style-aware pattern thumbnails, and front-text-only pointer dragging.

**Tech Stack:** Vanilla HTML5, CSS3, ES5/ES6 IIFE + CommonJS (`window.Duda.*` / `module.exports`), inline SVG, `node:test` (`node --test tests/camisa.test.js`).

**Spec:** `docs/superpowers/specs/2026-12-01-minha-camisa-estilos-estampas-design.md`

## Global Constraints

- Vanilla HTML5 + CSS3 + JS IIFE (`root.Duda.*`) with `module.exports` fallback; zero external runtime dependencies.
- Offline-first (`file://`): logos (`js/camisa/logos-base64.js`) and fonts (`js/camisa/fontes-base64.js`) remain base64-embedded; SVG PNG export (`800x920` from `viewBox="0 0 400 460"`) must use standard SVG elements/attributes without CSS `mix-blend-mode` or external URLs.
- Fixed chest logos on front only: `"D"` da Duda (`LogosBase64.dudaD` masked in `corDetalhe`) on wearer's right chest (`x < 200`, viewer's left) and `LFFSB` (`LogosBase64.lffsb` full color) on wearer's left chest (`x > 200`, viewer's right), symmetric around `x = 200` at equal `peitoY`; never draggable, hideable, or resizable.
- 4 distinct anatomical silhouettes (`cropped`, `boxy`, `regular`, `oversized`) — never a uniform `scale()` stretch of a single path.
- Validation strictly via automated unit/integration tests (`node --test tests/camisa.test.js`), never headless browser/screenshot inspection.
- Do not stage or touch unrelated dirty files in the working tree (`css/tokens.css`, `js/core/tema.js`, `tests/header.test.js`, `tests/tema.test.js`, etc.).

## Review Focus

- Legacy `localStorage` payload under `duda.camisa` containing `frente.logo` / `frente.logoLiga` or missing `estilo`: `normalizar()` must migrate cleanly to `estilo: 'regular'` and omit mutable logo properties without throwing or breaking deep-equality with `padrao()`.
- Multi-SVG ID collisions when 12 thumbnail SVGs and 1 main stage SVG coexist in the same document: every `<clipPath>`, `<mask>`, `<pattern>`, `<linearGradient>`, and `<radialGradient>` ID in `render.js` must be scoped by `uid` (`svgEl._dudaUid`).
- `cropped` cut vertical space on back (`nome`, `numero`, `posicao`) and front (`texto` below chest logos): `MOLDES.cropped.area` and font-size scaling in `cropped` must keep number/name/front-text inside the shorter hemline (`barraY ≈ 296`) without overlapping the collar or overflowing the hem.
- Pointer drag on front text after switching `estilo`: `ui.js` must pass `design.estilo` into `Render.svgParaPercentual(svgX, svgY, design.estilo)` so dragging maps accurately to the active cut's `area` and ignores clicks on fixed chest logos.
- Contrast of the `"D"` da Duda logo when `corDetalhe` matches pattern shapes underneath: subtle drop-shadow/underlay behind the masked `"D"` keeps both chest crests crisp across all 12 patterns and light/dark palettes.

---

### Task 1: Update `Duda.Camisa` Model (`ESTILOS`, 12 `ESTAMPAS`, Fixed-Logo Schema)

**Files:**
- Modify: `js/camisa/modelo.js`
- Test: `tests/camisa.test.js`

**Interfaces:**
- Produces:
  - `Duda.Camisa.ESTILOS`: `['cropped', 'boxy', 'regular', 'oversized']`
  - `Duda.Camisa.ESTAMPAS`: `['lisa', 'listras-verticais', 'listras-horizontais', 'faixa-diagonal', 'metade', 'gradiente', 'chevron', 'ondas', 'geometrica', 'raios', 'xadrez', 'pinstripes']`
  - `Duda.Camisa.padrao()` -> `{ estilo: 'regular', estampa: 'lisa', corBase, corDetalhe, corGola, frente: { texto: { valor: 'DUDA FC', fonte: 'Bebas Neue', cor: '#f5f5fa', x: 50, y: 56 } }, costas: { nome: { valor: 'DUDA', fonte: 'Bebas Neue', cor: '#f5f5fa', y: 22 }, numero: { valor: 10, fonte: 'Bebas Neue', cor: '#6fd0c3', y: 58 }, posicao: 'Atacante' } }`
  - `Duda.Camisa.normalizar(obj)` -> validates `estilo` against `ESTILOS`, `estampa` against the 12 `ESTAMPAS`, strips legacy `frente.logo` / `frente.logoLiga` keys.

- [ ] **Step 1: Write failing model tests in `tests/camisa.test.js`**

Update the `Duda.Camisa (modelo)` suite in `tests/camisa.test.js` to assert:
- `Camisa.ESTILOS` equals `['cropped', 'boxy', 'regular', 'oversized']`.
- `Camisa.ESTAMPAS` equals the 12 patterns (`lisa`, `listras-verticais`, `listras-horizontais`, `faixa-diagonal`, `metade`, `gradiente`, `chevron`, `ondas`, `geometrica`, `raios`, `xadrez`, `pinstripes`).
- `Camisa.padrao()` includes `estilo: 'regular'`, `frente.texto.y === 56`, and `frente.logo === undefined` / `frente.logoLiga === undefined`.
- `Camisa.normalizar({ estilo: 'boxy', estampa: 'chevron', frente: { logo: { ativo: false, x: 10 }, logoLiga: { ativo: true } } })` returns `estilo: 'boxy'`, `estampa: 'chevron'`, and strips `frente.logo` and `frente.logoLiga`; invalid `estilo: 'slim'` falls back to `'regular'`.

- [ ] **Step 2: Run model tests to verify RED**

Run: `node --test tests/camisa.test.js`
Expected: FAIL on `Camisa.ESTILOS`, `Camisa.ESTAMPAS` length, and legacy `frente.logo` presence.

- [ ] **Step 3: Implement updated schema in `js/camisa/modelo.js`**

Add `ESTILOS`, expand `ESTAMPAS` to the 12 ids, remove `ESCALA_MIN`/`ESCALA_MAX` and `normalizarBooleano`/`normalizarEscala`, set `padrao()` with `estilo: 'regular'` and `frente: { texto: { valor: 'DUDA FC', fonte: 'Bebas Neue', cor: '#f5f5fa', x: 50, y: 56 } }`, and update `normalizar(obj)` to normalize `estilo` and omit `logo`/`logoLiga`. Preserve the existing 8 `PALETAS` currently in `js/camisa/modelo.js`.

- [ ] **Step 4: Run tests to verify `Duda.Camisa (modelo)` passes**

Run: `node --test tests/camisa.test.js`
Expected: `Duda.Camisa (modelo)` passes (render/logo suites will be updated in Task 2).

- [ ] **Step 5: Commit Task 1**

```bash
git add js/camisa/modelo.js tests/camisa.test.js
git commit -m "feat(camisa): adiciona 4 estilos, 12 estampas e remove logos editaveis no modelo"
```

---

### Task 2: Rebuild `Duda.CamisaRender` (4 Anatomical Cuts, Realistic Folds/Shading, Fixed Chest Logos, 12 Patterns)

**Files:**
- Modify: `js/camisa/render.js`
- Test: `tests/camisa.test.js`

**Interfaces:**
- Consumes: `Duda.Camisa` (`ESTILOS`, `ESTAMPAS`, `normalizar`), `Duda.LogosBase64`, `Duda.FontesBase64`
- Produces:
  - `Duda.CamisaRender.VIEWBOX_W` (`400`), `VIEWBOX_H` (`460`), `AREA` (default `regular` area), `MOLDES` (`{ cropped, boxy, regular, oversized }`, each exposing `{ id, rotulo, silhueta, punhoEsq, punhoDir, barraCostura, cavaEsq, cavaDir, ombroEsq, ombroDir, palaCostas, barraY, troncoLargura, mangaFimY, peitoY, peitoOffsetX, logoTam, jockTag, area, dobras }`)
  - `Duda.CamisaRender.percentualParaSvg(pctX, pctY, estilo)`
  - `Duda.CamisaRender.svgParaPercentual(svgX, svgY, estilo)`
  - `Duda.CamisaRender.renderizar(svgEl, designInput, ladoInput)` — sets `data-lado` and `data-estilo` on `svgEl`; on `frente` always renders `[data-camisa-parte="logo-duda"]` at `x = 200 - molde.peitoOffsetX, y = molde.peitoY` and `[data-camisa-parte="logo-lffsb"]` at `x = 200 + molde.peitoOffsetX, y = molde.peitoY` with no `data-arrastavel`; renders micromesh pattern, cylindrical shading, realistic fabric fold paths, ribbed collar with neck size/style tag, and all 12 patterns.
  - `Duda.CamisaRender.prepararSvgExportacao(svgEl)` and `Duda.CamisaRender.exportarPNG(svgEl)`

- [ ] **Step 1: Write failing render & fixed-logo tests in `tests/camisa.test.js`**

Replace the old `Duda.Camisa — logos Duda e LFFSB` suite and expand `Duda.CamisaRender` in `tests/camisa.test.js` to assert:
1. `Render.MOLDES` defines all 4 `ESTILOS` with realistic dimensional ordering:
   - `cropped.barraY < boxy.barraY < regular.barraY < oversized.barraY`
   - `regular.troncoLargura < boxy.troncoLargura < oversized.troncoLargura`
   - `oversized.mangaFimY > regular.mangaFimY`
   - distinct `silhueta` paths and distinct `area` rectangles for each style.
2. Fixed symmetrical chest logos on `frente` across all 4 `ESTILOS`:
   - `[data-camisa-parte="logo-duda"]` and `[data-camisa-parte="logo-lffsb"]` are ALWAYS present on `frente` and absent on `costas`.
   - Neither logo has `data-arrastavel` (`svg.querySelector('[data-arrastavel="logo"]') === null` and `svg.querySelector('[data-arrastavel="logoLiga"]') === null`); only `[data-arrastavel="texto"]` is draggable on front.
   - Duda `"D"` sits on wearer's right chest (`x < 200`) and LFFSB sits on wearer's left chest (`x > 200`), symmetric around `x = 200` (`dudaX + lffsbX === 400`) and at identical `y` (`dudaY === lffsbY`), using `LogosBase64.dudaD` mask in `corDetalhe` and `LogosBase64.lffsb` image.
3. All 12 `ESTAMPAS` x 4 `ESTILOS` render valid front & back SVGs with fabric realism layers (`[data-camisa-parte="malha"]`, `[data-camisa-parte="dobras"]`, `[data-camisa-parte="gola"]`), unique `uid`-scoped `<defs>` IDs across multiple SVG instances, and `cropped` back/front text coordinates stay strictly inside `MOLDES.cropped.barraY`.
4. `exportarPNG` embeds all 5 base64 fonts + both base64 logos and contains no `mix-blend-mode`.

- [ ] **Step 2: Run tests to verify RED**

Run: `node --test tests/camisa.test.js`
Expected: FAIL on `Render.MOLDES`, `logo-duda` / `logo-lffsb` selectors, realism layers, and new pattern assertions.

- [ ] **Step 3: Implement `MOLDES`, realistic fabric layers, 12 patterns, and fixed logos in `js/camisa/render.js`**

Implement in `js/camisa/render.js`:
- Anatomical `MOLDES` for `cropped`, `boxy`, `regular`, and `oversized`:
  - `cropped`: `barraY: 294`, `troncoLargura: 196` (`x: 102..298`), short torso & slightly higher cropped hem, set-in/modern short sleeves (`mangaFimY: 186`), `peitoY: 136`, `peitoOffsetX: 45`, `logoTam: 33`, `area: { x: 124, y: 120, largura: 152, altura: 146 }`.
  - `boxy`: `barraY: 368`, `troncoLargura: 224` (`x: 88..312`), straight square blocky sides with zero waist taper, mildly dropped shoulders, wide boxy sleeves (`mangaFimY: 214`), `peitoY: 142`, `peitoOffsetX: 50`, `logoTam: 35`, `area: { x: 114, y: 126, largura: 172, altura: 210 }`.
  - `regular`: `barraY: 422`, `troncoLargura: 192` (`x: 104..296` with subtle athletic taper `107..293` mid-torso), natural set-in shoulder seam, mid-bicep sleeves (`mangaFimY: 198`), `peitoY: 140`, `peitoOffsetX: 45`, `logoTam: 35`, `area: { x: 124, y: 128, largura: 152, altura: 252 }`.
  - `oversized`: `barraY: 444`, `troncoLargura: 236` (`x: 82..318`), heavily dropped shoulder seams (`x: 68 / 332`) and wide elbow-grazing sleeves (`x: 12..388`, `mangaFimY: 248`), `peitoY: 146`, `peitoOffsetX: 52`, `logoTam: 37`, `area: { x: 110, y: 132, largura: 180, altura: 272 }`.
- Multilayer realism (`uid`-scoped `<defs>`):
  - Soft under-garment drop shadow path behind the clipped body.
  - 12 pattern renderers (`desenharEstampa`) adapted to cover the full silhouette & sleeve cuffs cleanly (`lisa`, `listras-verticais`, `listras-horizontais`, `faixa-diagonal`, `metade`, `gradiente`, `chevron`, `ondas`, `geometrica`, `raios`, `xadrez`, `pinstripes`).
  - `[data-camisa-parte="malha"]`: subtle dry-fit micromesh `<pattern>` (`4x4` breathable knit dots).
  - Cylindrical 3D torso/sleeve volume (`<linearGradient>` + upper-chest highlight `<radialGradient>`).
  - `[data-camisa-parte="dobras"]`: organic Bézier tension/drape creases from underarms, sleeve folds, chest drape, and hem pooling tailored per cut (`molde.dobras`), plus a whisper-light fabric highlight veil over prints so graphics sit *in* the cloth.
  - `[data-camisa-parte="gola"]`: multi-part ribbed crewneck collar (inner back-neck shadow, contrast neck-tape strip, printed inner size/fit label showing `CROPPED`/`BOXY`/`REGULAR`/`OVERSIZED`, 3D ribbed collar band in `corGola` with twin needle coverstitch), shoulder/armhole drop seams matching the cut, cuff ribbing, and twin-needle hem stitch.
- Fixed chest logos (`criarLogosFixasFrente`):
  - `logo-duda` at `(200 - molde.peitoOffsetX, molde.peitoY)`: subtle dark halo underlay + `<mask id="${uid}-duda-mask">` filled with `design.corDetalhe`, aspect-ratio preserved at height `molde.logoTam`.
  - `logo-lffsb` at `(200 + molde.peitoOffsetX, molde.peitoY)`: `LogosBase64.lffsb` centered at `molde.logoTam x molde.logoTam` with subtle crest shadow.
- Scale back number & front text gracefully on `cropped` (`fatorCorte = estilo === 'cropped' ? 0.76 : (estilo === 'boxy' ? 0.9 : 1)`) and position `costas.posicao` relative to `molde.area.y` so back elements never collide or clip.

- [ ] **Step 4: Run tests to verify GREEN**

Run: `node --test tests/camisa.test.js`
Expected: Model + Render + Fixed Logos suites PASS.

- [ ] **Step 5: Commit Task 2**

```bash
git add js/camisa/render.js tests/camisa.test.js
git commit -m "feat(camisa): reconstroi SVG realista com 4 cortes anatomicos, logos fixas e 12 estampas"
```

---

### Task 3: Update UI, HTML, and CSS (`camisa.html`, `css/camisa.css`, `js/camisa/ui.js`)

**Files:**
- Modify: `camisa.html`
- Modify: `css/camisa.css`
- Modify: `js/camisa/ui.js`
- Test: `tests/camisa.test.js`

**Interfaces:**
- Consumes: `Duda.Camisa` (`ESTILOS`, `ESTAMPAS`, `PALETAS`, `FONTES`, `carregar`, `salvar`, `padrao`, `normalizar`), `Duda.CamisaRender` (`VIEWBOX_W`, `VIEWBOX_H`, `svgParaPercentual`, `renderizar`, `exportarPNG`)
- Produces:
  - `Duda.CamisaUI.NOMES_ESTILOS` (`{ cropped, boxy, regular, oversized }`), `DESCRICOES_ESTILOS`, `NOMES_ESTAMPAS` (all 12 labels)
  - 3-tab panel in `camisa.html` (`design`, `cores`, `texto`) with `#grade-estilos` (`[data-estilo-opcao]`) above `#grade-estampas` (`[data-estampa-opcao]`), no `logo` tab or logo controls, and front-text-only drag bound to active `design.estilo`.

- [ ] **Step 1: Write failing UI & DOM/CSS tests in `tests/camisa.test.js`**

Update `montarDocCamisaUI()` and expand `Duda.CamisaUI` tests in `tests/camisa.test.js` to assert:
1. `camisa.html` has exactly 3 tabs (`design`, `cores`, `texto`), contains `#grade-estilos` and `#grade-estampas`, and contains NO `data-aba-alvo="logo"`, `marca-duda-ativa`, `marca-liga-ativa`, `logo-escala`, `logo-x`, or `logo-y`.
2. `CamisaUI.iniciar(doc)` populates 4 style buttons (`[data-estilo-opcao]`) and 12 pattern buttons (`[data-estampa-opcao]`); clicking `[data-estilo-opcao="cropped"]` updates `api.obterDesign().estilo === 'cropped'`, updates `svgEl.getAttribute('data-estilo') === 'cropped'`, marks the button `aria-pressed="true"`, and re-renders the 12 pattern thumbnails with `data-estilo="cropped"`.
3. `css/camisa.css` styles `.camisa-abas` with `repeat(3, minmax(0, 1fr))` and defines `.grade-estilos` / `.estilo-card` while keeping fixed stage height and internal scroll.

- [ ] **Step 2: Run tests to verify RED**

Run: `node --test tests/camisa.test.js`
Expected: FAIL on 3-tab HTML assertions, `#grade-estilos` buttons, and `repeat(3, ...)` CSS check.

- [ ] **Step 3: Implement HTML, CSS, and UI updates**

- In `camisa.html`:
  - Update header subtitle to: `"Escolha o estilo da modelagem, a estampa, as cores e personalize o nome e número. Escudos oficiais Duda e LFFSB fixos no peito."`
  - Update `#camisa-dica` to: `"Dica: arraste o texto na frente da camisa para ajustar a posição (mouse ou toque)."`
  - Remove the `Logos` tab button and `<div role="tabpanel" data-aba-painel="logo">...</div>`.
  - Inside `<div role="tabpanel" data-aba-painel="design">`, add two `.camisa-painel-secao` blocks: first `"Estilo da camiseta"` with `<div id="grade-estilos" class="grade-estilos" role="group" aria-label="Estilo da camiseta"></div>`, second `"Escolha a estampa"` with `<div id="grade-estampas" class="grade-estampas"></div>`.
- In `css/camisa.css`:
  - Change `.camisa-abas` to `grid-template-columns: repeat(3, minmax(0, 1fr));`.
  - Add `.grade-estilos` (`grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.6rem;`) and `.estilo-card` (`.ativo`, `.estilo-nome`, `.estilo-desc`) with clean tactile streetwear card styling, removing obsolete `.marcas-escolha` / `.marca-opcao*` / `.marca-alvo` / `.logo-presets` rules.
- In `js/camisa/ui.js`:
  - Add `NOMES_ESTILOS` (`Cropped`, `Boxy`, `Regular`, `Oversized`), `DESCRICOES_ESTILOS` (`Curta na cintura`, `Quadrada e estruturada`, `Corte clássico`, `Ampla e ombro caído`), and all 12 `NOMES_ESTAMPAS`.
  - Build `#grade-estilos` buttons in `montarGradeEstilos()` and sync active state in `atualizarEstilosUI()`.
  - Pass `estilo: design.estilo` into thumbnail models in `atualizarMiniaturas()` so thumbnails match the chosen cut.
  - Remove all logo checkboxes, sliders, preset handlers, and logo drag branches; keep Pointer Events dragging exclusively for `[data-arrastavel="texto"]` using `Render.svgParaPercentual(svgX, svgY, design.estilo)`.
  - Update `atualizarLadoUI()` hint copy to mention dragging front text only.

- [ ] **Step 4: Run `tests/camisa.test.js` and full test check**

Run: `node --test tests/camisa.test.js`
Expected: 100% PASS in `tests/camisa.test.js` with 0 failures.
Also run `node --test` to confirm no regressions in any clean test file (note pre-existing unrelated dirty failures in `header.test.js`/`cenas.test.js`).

- [ ] **Step 5: Commit Task 3**

```bash
git add camisa.html css/camisa.css js/camisa/ui.js tests/camisa.test.js docs/superpowers/specs/2026-12-01-minha-camisa-estilos-estampas-design.md docs/superpowers/plans/2026-12-01-minha-camisa-estilos-estampas.md
git commit -m "feat(camisa): seletor dos 4 estilos na UI, painel em 3 abas e estampas sincronizadas"
```
