# Site Escola da Duda — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Site da Escola da Duda (futebol feminino) com landing page estilo harrypotter.com, minigame pixel-art estilo Undertale que define a "classe" da usuária e re-tematiza o site, e um customizador de camisa street.

**Architecture:** Site estático puro: arquivos HTML + CSS + JavaScript "clássico" (sem módulos ES, sem build, sem servidor). Abre com **duplo clique no `index.html`**. Lógica pura (quiz, tema, camisa) fica em arquivos JS isolados que funcionam no navegador (via `window.Duda`) e no Node (via `module.exports`) para teste. Tema por variáveis CSS trocadas via atributo `data-classe` no `<html>`, persistido em `localStorage`.

**Tech Stack:** HTML5, CSS3 (custom properties), JavaScript ES2020 sem framework, Canvas 2D (jogo), SVG (camisa), `node:test` nativo (só para desenvolvimento; Node ≥ 18).

**Spec:** `docs/spec.md` (cópia local de `Notes/wip/site-escola-duda.md`); referências visuais em `docs/refs/`.

## Por que essa stack (resumo — explicação completa na resposta do chat)

| Requisito | Decisão | Por quê |
|---|---|---|
| Rodar sem instalar nada | Sem npm, sem bundler, sem framework | Usuária só precisa de um navegador. |
| Abrir com duplo clique | Scripts clássicos `<script src>` (não `type="module"`) | Navegadores bloqueiam módulos ES em `file://`; scripts clássicos funcionam. |
| Cores flexíveis | CSS custom properties em `css/tokens.css` | Uma troca de atributo re-colore o site inteiro. |
| Jogo Undertale/pixel | Canvas 2D, sprites desenhados a partir de matrizes de texto no código | Zero arquivos de imagem para o jogo; `image-rendering: pixelated`. |
| Camisa customizável | SVG inline manipulado por JS | Vetorial, arrastável, exportável para PNG. |
| Funcionar offline | Fontes `.woff2` dentro de `assets/fonts/` | Google Fonts exigiria internet. |
| Testes | `node --test` (embutido no Node) | Sem dependências; só o dev usa. |

## Global Constraints

- Nenhuma dependência npm, nenhum `package.json` obrigatório, nenhum passo de build.
- Tudo deve funcionar abrindo `index.html` via `file://` em Chrome, Firefox e Edge atuais. Proibido `type="module"`, `fetch()` de arquivos locais e CDNs.
- Toda cor usada em CSS/JS vem de uma variável `--cor-*` de `css/tokens.css`. Nenhum hex fora desse arquivo (exceto as paletas de sprites em `js/game/sprites.js` e cores escolhidas pela usuária na camisa).
- Chaves de `localStorage`: `duda.classe` (string id de classe) e `duda.camisa` (JSON do design).
- Idioma de toda a interface: português do Brasil.
- Subpáginas, nesta ordem no menu: "A escolinha", "Agendar aula", "Minha Camisa", "Contato", "Outros Projetos".
- Fluxo do jogo, exato: Banco → Técnico → Goleiro → Zaga → Meio de Campo → Ataque → cruzamento surpresa → gol → resultado.
- Fontes com licença OFL apenas: `Press Start 2P` (jogo), `Cinzel` (títulos estilo HP), `Bebas Neue`, `Permanent Marker`, `Oswald` (camisa).
- Textos/dados da escola em um único arquivo `js/conteudo.js` para a dona editar sem mexer em código.

## Decisões assumidas (confirmar com a dona)

- **Classes (4):** `paredao` (Paredão – goleira), `xerifa` (Xerifa – zaga), `maestra` (Maestra – meio), `artilheira` (Artilheira – ataque). Sem quiz feito: tema `padrao`.
- Cada estação do jogo (Técnico, Goleiro, Zaga, Meio, Ataque) faz **1 pergunta com 4 respostas**, cada resposta soma 1 ponto a uma classe. Empate: vence a classe da última resposta dada.
- "Agendar aula" = formulário que abre o WhatsApp com mensagem pronta (sem backend). Número em `conteudo.js`.
- Conteúdo do Instagram/LFFSB não é raspado: o implementador preenche `conteudo.js` com placeholders marcados `// TODO dona:`.

## Review Focus

- Abrir por `file://` (duplo clique): nenhum erro no console, tema e camisa persistem após recarregar.
- `localStorage` indisponível ou com valor corrompido (`duda.classe="xyz"`, `duda.camisa="{"`): site cai no tema `padrao` / camisa padrão sem quebrar.
- Tela de celular (360 px): menu vira hambúrguer, banner do quiz não cobre o conteúdo inteiro, jogo responde a toque.
- Nome/número da camisa com texto vazio, muito longo (>12 caracteres) ou emoji: limitado a 12 chars, número 0–99.
- Usuária fecha o banner ou refaz o quiz: refazer sobrescreve a classe; banner volta a aparecer só enquanto não houver classe salva.

---

## Estrutura de arquivos

```
index.html  escolinha.html  agendar.html  camisa.html  contato.html  projetos.html
LEIA-ME.txt                      # instruções para leigo: "dê duplo clique em index.html"
css/tokens.css                   # variáveis de cor/fonte + temas por classe
css/base.css                     # reset, tipografia, header, botões, layout
css/quiz-banner.css  css/camisa.css  css/game.css
js/conteudo.js                   # textos, links, WhatsApp, projetos (editável)
js/core/storage.js               # leitura/escrita segura de localStorage
js/core/tema.js                  # classes, aplicarTema, dropdown
js/core/header.js                # injeta header/menu/footer em todas as páginas
js/quiz/perguntas.js             # dados das 5 perguntas
js/quiz/pontuacao.js             # lógica pura de pontuação
js/game/sprites.js  js/game/engine.js  js/game/cenas.js  js/game/main.js
js/camisa/modelo.js              # estado/validação do design (puro)
js/camisa/render.js  js/camisa/ui.js
assets/fonts/*.woff2  assets/logo.svg
tests/*.test.js
```

Padrão de cada arquivo JS (permite navegador + Node):

```js
(function (root) {
  const api = { /* ... */ };
  root.Duda = root.Duda || {}; root.Duda.NomeDoModulo = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
```

---

### Task 1: Esqueleto, tokens de tema e storage seguro

**Files:**
- Create: `css/tokens.css`, `css/base.css`, `js/core/storage.js`, `js/core/tema.js`, `LEIA-ME.txt`, `.gitignore`
- Test: `tests/storage.test.js`, `tests/tema.test.js`

**Interfaces:**
- Produces:
  - `Duda.Storage.ler(chave: string, padrao: any) -> any` (JSON.parse; retorna `padrao` em erro ou ausência)
  - `Duda.Storage.gravar(chave: string, valor: any) -> boolean` (false se storage indisponível)
  - `Duda.Tema.CLASSES: {id, nome, posicao, icone, descricao}[]` — ids `paredao|xerifa|maestra|artilheira`
  - `Duda.Tema.classeValida(id: any) -> boolean`
  - `Duda.Tema.obterClasse() -> string` (`'padrao'` se inválida)
  - `Duda.Tema.salvarClasse(id: string) -> void` (ignora inválidos)
  - `Duda.Tema.aplicarTema(doc = document) -> void` (seta `doc.documentElement.dataset.classe`)
- CSS tokens: `--cor-fundo`, `--cor-fundo-2`, `--cor-texto`, `--cor-primaria`, `--cor-destaque`, `--cor-borda`, `--fonte-titulo`, `--fonte-corpo`, `--fonte-pixel`. Bloco `:root` = `padrao` (azul-noite estilo HP: fundo `#0b0b2b`, primária `#5a5af5`); um bloco `[data-classe="<id>"]` por classe sobrescrevendo só cores.

- [ ] **Step 1: Testes** — `storage.test.js` com stub `globalThis.localStorage` (objeto Map): `ler('x', 1) === 1` sem valor; `ler` com `'{'` corrompido retorna padrão; `gravar` retorna `false` quando `setItem` lança. `tema.test.js`: `classeValida('xerifa') === true`, `classeValida('xyz') === false`; `obterClasse()` com storage `"xyz"` → `'padrao'`; `salvarClasse('maestra')` depois `obterClasse() === 'maestra'`; `aplicarTema(fakeDoc)` seta `dataset.classe`.
- [ ] **Step 2:** `node --test tests/` → FAIL (módulos não existem).
- [ ] **Step 3:** Implementar `storage.js`, `tema.js`, `tokens.css`, `base.css`. `LEIA-ME.txt`: 3 linhas em PT — "Dê duplo clique em index.html. Funciona sem internet. Para editar textos, abra js/conteudo.js no Bloco de Notas."
- [ ] **Step 4:** `node --test tests/` → PASS.
- [ ] **Step 5:** `git add -A && git commit -m "feat: tokens de tema e storage seguro"`

### Task 2: Header compartilhado, dropdown de classe e as 6 páginas

**Files:**
- Create: `js/conteudo.js`, `js/core/header.js`, `index.html`, `escolinha.html`, `agendar.html`, `contato.html`, `projetos.html`, `assets/logo.svg`, `assets/fonts/` (baixar os 5 .woff2 OFL uma vez e commitar)
- Test: `tests/header.test.js`

**Interfaces:**
- Consumes: `Duda.Tema.*`
- Produces:
  - `Duda.Conteudo = { escola: {nome, instagram, whatsapp, endereco, sobre: string[]}, projetos: {titulo, descricao, url}[], redes: {nome, url}[] }`
  - `Duda.Header.PAGINAS: {titulo, href}[]` (5 subpáginas na ordem da spec)
  - `Duda.Header.montarHeader(doc, paginaAtual: string) -> void` — insere no `<header id="topo">`: redes à esquerda, logo central, dropdown de classe à direita (ícone da classe atual; itens = 4 classes + "Refazer quiz" → `index.html#quiz`); nav abaixo; hambúrguer < 768px. Escolher classe no dropdown chama `salvarClasse` + `aplicarTema`.
- Cada HTML: `<html lang="pt-BR">`, carrega na ordem `conteudo.js, storage.js, tema.js, header.js`, chama `Duda.Tema.aplicarTema()` no `<head>` (evita piscar) e `montarHeader` no fim do body.
- Layout segue `docs/refs/Pasted image 20261126211936.png`: faixa topo (redes | logo | dropdown), linha de nav em caixa alta espaçada, botões pílula.
- Páginas: `escolinha` (sobre + fotos placeholder), `agendar` (form nome/idade/dia/horário → `https://wa.me/<num>?text=<encodeURIComponent>`), `contato` (redes, endereço, WhatsApp), `projetos` (cards de `Conteudo.projetos`, incluindo LFFSB `https://www.lffsb.com.br/`).

- [ ] **Step 1: Teste** — com doc fake mínimo (ou `node:test` + objeto stub com `createElement`), verificar `PAGINAS.map(p=>p.titulo)` deep-equal `["A escolinha","Agendar aula","Minha Camisa","Contato","Outros Projetos"]`; e função pura `Duda.Header.linkWhatsApp(numero: string, dados: {nome, idade, dia, horario}) -> string` começa com `https://wa.me/55` e contém o nome codificado.
- [ ] **Step 2:** `node --test tests/` → FAIL.
- [ ] **Step 3:** Implementar arquivos acima.
- [ ] **Step 4:** `node --test tests/` → PASS. Manual: abrir `index.html` por duplo clique, navegar pelas 6 páginas, trocar classe no dropdown → cores mudam e persistem após F5; console sem erros; largura 360px mostra hambúrguer.
- [ ] **Step 5:** Commit `feat: header, dropdown de classe e páginas`.

### Task 3: Lógica do quiz (perguntas + pontuação)

**Files:**
- Create: `js/quiz/perguntas.js`, `js/quiz/pontuacao.js`
- Test: `tests/pontuacao.test.js`

**Interfaces:**
- Produces:
  - `Duda.Perguntas: {estacao: 'tecnico'|'goleiro'|'zaga'|'meio'|'ataque', fala: string, opcoes: {texto: string, classe: id}[4]}[5]` — na ordem do fluxo; cada pergunta tem exatamente uma opção por classe.
  - `Duda.Pontuacao.calcularClasse(respostas: id[]) -> id` — maior contagem; empate → a classe empatada respondida por último; array vazio → `'artilheira'`.

- [ ] **Step 1: Testes** — `['xerifa','xerifa','maestra','paredao','artilheira'] → 'xerifa'`; `['paredao','xerifa','paredao','xerifa','maestra'] → 'xerifa'` (empate, última empatada); `[] → 'artilheira'`; todas as perguntas têm 4 opções cobrindo as 4 classes; estações na ordem `tecnico,goleiro,zaga,meio,ataque`.
- [ ] **Step 2:** FAIL. **Step 3:** implementar. **Step 4:** PASS. **Step 5:** commit `feat: lógica do quiz`.

### Task 4: Motor do minigame (Canvas)

**Files:**
- Create: `js/game/sprites.js`, `js/game/engine.js`
- Test: `tests/engine.test.js`

**Interfaces:**
- Produces:
  - `Duda.Sprites.desenhar(ctx, nome: string, x, y, escala = 3) -> void`; sprites como matrizes de strings com paleta por caractere (`jogadora`, `tecnico`, `goleira`, `zagueira`, `meia`, `atacante`, `bola`, `seta`, `banco`, `gol`). Estilo das refs `Pasted image 20261126213012/213026.png`.
  - `Duda.Engine.mover(pos: {x,y}, alvo: {x,y}, vel: number, dt: number) -> {x, y, chegou: boolean}` (pura)
  - `Duda.Engine.cliqueNoAlvo(clique: {x,y}, alvo: {x,y,raio}) -> boolean` (pura, distância ≤ raio)
  - `Duda.Engine.lerpCamera(atual: number, destino: number, t: number) -> number` (pura; "perspectiva sobe" = câmera desliza para cima no campo)
  - `Duda.Engine.criarLoop(canvas, atualizar(dt), desenhar(ctx)) -> {parar()}` usando `requestAnimationFrame`; resolução interna fixa 320×240 escalada por CSS com `image-rendering: pixelated`.

- [ ] **Step 1: Testes** — `mover({x:0,y:0},{x:10,y:0},5,1)` → `{x:5,y:0,chegou:false}`; com `dt=3` → `{x:10,y:0,chegou:true}` (sem ultrapassar); `cliqueNoAlvo({x:3,y:4},{x:0,y:0,raio:5}) === true`, raio 4 → false; `lerpCamera(0,100,0.5) === 50`.
- [ ] **Step 2:** FAIL. **Step 3:** implementar. **Step 4:** PASS. **Step 5:** commit `feat: motor do minigame`.

### Task 5: Cenas do jogo + banner do quiz na home

**Files:**
- Create: `js/game/cenas.js`, `js/game/main.js`, `css/game.css`, `css/quiz-banner.css`
- Modify: `index.html` (seção `<section id="quiz">` no topo com hero + canvas)
- Test: `tests/cenas.test.js`

**Interfaces:**
- Consumes: `Duda.Perguntas`, `Duda.Pontuacao.calcularClasse`, `Duda.Engine.*`, `Duda.Sprites.desenhar`, `Duda.Tema.salvarClasse/aplicarTema/obterClasse`
- Produces:
  - `Duda.Cenas.ETAPAS = ['banco','tecnico','goleiro','zaga','meio','ataque','cruzamento','gol','resultado']`
  - `Duda.Cenas.proximaEtapa(etapa: string) -> string` (pura; `'resultado'` → `'resultado'`)
  - `Duda.Cenas.criarEstado() -> {etapa:'banco', respostas: [], cameraY: number}`
  - `Duda.Cenas.responder(estado, classe: id) -> estado` (imutável; adiciona resposta e avança)
  - `Duda.Game.iniciar(canvas: HTMLCanvasElement) -> void`
- Comportamento: seta pixel piscando sobre o próximo alvo; clique/toque fora do alvo não move. Ao chegar numa estação, caixa de diálogo estilo Undertale (borda branca, fundo preto, texto letra a letra em `--fonte-pixel`) com 4 opções clicáveis. Após Técnico, câmera sobe revelando o campo. Após Ataque, a jogadora corre ao gol adversário; perto do gol, animação de cruzamento (bola em arco) → clique na bola = gol → tela "Você é **<nome da classe>**!" + botão "Ver o site no meu estilo" que salva a classe, aplica o tema e rola para o conteúdo.
- Banner: hero ocupa ~90vh no topo da home com título grande + CTA "Descubra sua classe" (estilo pílula HP) que expande o canvas. Rola normalmente com a página, sem botão de fechar. Se `obterClasse() !== 'padrao'`, o hero vira compacto (~40vh) com "Sua classe: X — refazer". Acessa por `index.html#quiz`.

- [ ] **Step 1: Testes** — percorrer `proximaEtapa` a partir de `'banco'` produz exatamente `ETAPAS`; `responder` 5 vezes com classes conhecidas e então `calcularClasse(estado.respostas)` dá o esperado; `responder` não muta o estado original.
- [ ] **Step 2:** FAIL. **Step 3:** implementar. **Step 4:** PASS + manual: jogar do banco ao gol por duplo clique no `index.html`, inclusive com toque (DevTools mobile 360px); ao final o tema muda e persiste após F5; refazer sobrescreve.
- [ ] **Step 5:** Commit `feat: cenas do minigame e banner do quiz`.

### Task 6: Customizador "Minha Camisa"

**Files:**
- Create: `camisa.html`, `css/camisa.css`, `js/camisa/modelo.js`, `js/camisa/render.js`, `js/camisa/ui.js`
- Test: `tests/camisa.test.js`

**Interfaces:**
- Consumes: `Duda.Storage`, `Duda.Header`
- Produces:
  - `Duda.Camisa.ESTAMPAS = ['lisa','listras-verticais','listras-horizontais','faixa-diagonal','metade','gradiente']`
  - `Duda.Camisa.FONTES = ['Bebas Neue','Permanent Marker','Oswald','Cinzel','Press Start 2P']`
  - `Duda.Camisa.padrao() -> Design` onde `Design = {estampa, corBase, corDetalhe, corGola, frente: {logo: {x,y,escala}, texto: {valor,fonte,cor,x,y}}, costas: {nome: {valor,fonte,cor,y}, numero: {valor:number|null,fonte,cor,y}, posicao: string}}` (x/y em % 0–100)
  - `Duda.Camisa.normalizar(obj: any) -> Design` — mescla com `padrao()`; corta textos em 12 chars; número inteiro 0–99 ou `null`; x/y fora de 0–100 → clamp; fonte/estampa desconhecida → padrão; cor não-hex → padrão.
  - `Duda.Camisa.carregar() / salvar(design)` via chave `duda.camisa`
  - `Duda.CamisaRender.renderizar(svgEl, design, lado: 'frente'|'costas') -> void`
  - `Duda.CamisaRender.exportarPNG(svgEl) -> Promise<string>` (dataURL; fontes embutidas como base64 no `<style>` do SVG para não tainted)
- UI segue `docs/refs/Pasted image 20261126212910.png`: camisa grande à esquerda (botão girar frente/costas, zoom), painel à direita com abas **Design** (grade de estampas), **Cores** (3 `input type=color`), **Texto** (nome, número, posição em campo como texto livre, fonte, cor), **Logo** (arrastar escudo da escola na frente; slider de tamanho). Barra de ações: Salvar, Baixar imagem, Restaurar padrão. Toda alteração re-renderiza e salva automaticamente.

- [ ] **Step 1: Testes** — `normalizar({costas:{nome:{valor:'ABCDEFGHIJKLMNOP'}}}).costas.nome.valor.length === 12`; número `150 → 99`, `-3 → 0`, `'abc' → null`; `frente.logo.x = 140 → 100`; `estampa:'xyz' → 'lisa'`; `corBase:'red' → padrao().corBase`; `normalizar(null)` deep-equal `padrao()`; `normalizar` de string vazia mantém `''`; emoji conta como 1 caractere (usar `Array.from`).
- [ ] **Step 2:** FAIL. **Step 3:** implementar. **Step 4:** PASS + manual: personalizar tudo, F5 mantém; "Baixar imagem" gera PNG com a fonte certa offline; arrastar logo funciona com mouse e toque.
- [ ] **Step 5:** Commit `feat: customizador Minha Camisa`.

### Task 7: Polimento e verificação final

**Files:**
- Modify: CSS conforme necessário; `LEIA-ME.txt`
- Test: todos

- [ ] **Step 1:** `grep -rnE '#[0-9a-fA-F]{3,6}\b' css js --include=*.css --include=*.js | grep -v tokens.css | grep -v sprites.js | grep -v camisa/modelo.js` → nenhuma saída.
- [ ] **Step 2:** `grep -rn 'type="module"\|fetch(\|https://fonts\|cdn' *.html js` → nenhuma saída.
- [ ] **Step 3:** `node --test tests/` → todos PASS.
- [ ] **Step 4:** Manual com Wi-Fi desligado em Chrome e Firefox: duplo clique em `index.html`, percorrer os 5 itens do Review Focus.
- [ ] **Step 5:** Commit `chore: polimento final`.
