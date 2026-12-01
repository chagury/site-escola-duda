# Minha Camisa — 4 Estilos Realistas, Logos Fixas e Estampas de Futebol (Design Spec)

## Intenção e Porquê
Transformar a página **Minha Camisa** (`camisa.html`) de um rascunho vetorial simples em um personalizador realista de camisa de futebol *streetwear* da **Escola da Duda** + **LFFSB**. As alunas e visitantes devem conseguir visualizar o caimento real de 4 modelagens modernas (**Cropped**, **Boxy**, **Regular** e **Oversized**), explorar uma coleção rica de estampas inspiradas em camisas de futebol (sem patrocínios nem marcas de terceiros) e personalizar cores e textos (frente e costas), mantendo a identidade institucional intacta por meio das duas logos oficiais fixas no peito.

## Objetivos, Não-Objetivos e Anti-Objetivos
- **Objetivos:**
  1. Fixar permanentemente as duas marcas oficiais na frente da camisa com proporção e simetria de camisa de futebol convencional: monograma **"D"** da Duda (`LogosBase64.dudaD`, recolorido na `corDetalhe` via `<mask>`) no **peito direito** de quem veste (esquerda do visor) e escudo **LFFSB** (`LogosBase64.lffsb`, colorido original) no **peito esquerdo** de quem veste (direita do visor).
  2. Remover todos os controles de edição/ocultação/escala/posição/arraste de logos da interface (`camisa.html`, `css/camisa.css`, `js/camisa/ui.js`, `js/camisa/modelo.js` e `js/camisa/render.js`), mantendo o arraste apenas para o texto frontal.
  3. Permitir escolher entre 4 estilos de corte (`estilo`): `cropped`, `boxy`, `regular` (padrão) e `oversized`, alterando genuinamente a geometria anatômica do SVG (frente e costas), a área útil de personalização e as âncoras peitorais das logos.
  4. Elevar drasticamente o realismo do SVG com textura de malha esportiva, volume cilíndrico de luz/sombra, dobras orgânicas de tecido nas mangas/axilas/peito/barra, gola em ribana com profundidade interna, etiqueta interna de tamanho/marca e pespontos duplos.
  5. Adicionar 6 novas estampas vetoriais esportivas inspiradas em camisas de futebol (totalizando 12 opções), sem qualquer logotipo de patrocinador ou fornecedor externo.
  6. Garantir funcionamento offline (`file://`) e exportação PNG (`exportarPNG`) idêntica ao visor.
- **Não-Objetivos:**
  - Upload de imagens externas ou adição de patrocinadores.
  - Alterar outras páginas do site fora do escopo de `Minha Camisa` e seus testes (`tests/camisa.test.js`).
- **Anti-Objetivos (o que tornaria o resultado ruim mesmo funcionando):**
  - Simular os 4 cortes apenas esticando/achatando um único desenho com `transform: scale()`, deformando a gola ou as logos.
  - Deixar logos desalinhadas verticalmente, desproporcionais (grandes/pequenas demais) ou coladas na gola/cava.
  - Usar `mix-blend-mode` ou recursos externos que falhem na serialização SVG -> `<canvas>` -> PNG ou quebrem sob `file://`.
  - Copiar escudos, marcas esportivas ou patrocínios nas estampas.

## Restrições Técnicas
- **Stack:** HTML5 + CSS3 + JavaScript Vanilla (IIFE em `window.Duda` + `module.exports` CommonJS para testes em `node:test`), sem dependências externas nem bundler.
- **Offline-first (`file://`):** todas as fontes (`js/camisa/fontes-base64.js`) e logos (`js/camisa/logos-base64.js`) permanecem embutidas em base64.
- **Exportação PNG:** `Duda.CamisaRender.exportarPNG(svgEl)` serializa o `<svg>` clonado com `@font-face` embutido para `data:image/svg+xml` e desenha em `<canvas>`. Todo sombreamento, dobra, máscara e padrão (`<pattern>`, `<linearGradient>`, `<radialGradient>`, `<clipPath>`, `<mask>`) deve usar atributos SVG padrão compatíveis com rasterização nativa em canvas e IDs prefixados por `uid` único por elemento `<svg>` (para não colidir entre o visor principal e os SVGs das miniaturas).
- **Validação:** exclusivamente via código e testes automatizados (`node --test tests/camisa.test.js`), sem abrir navegador ou automação visual.

## Abordagens Consideradas
1. **Geometria anatômica dedicada por corte + sombreamento vetorial multicamada (Escolhida):**
   - Cada estilo (`cropped`, `boxy`, `regular`, `oversized`) possui seu próprio conjunto de curvas Bézier e métricas reais de *flat-lay* dentro de um `viewBox` unificado, combinado com camadas vetoriais de textura de malha, iluminação volumétrica, dobras orgânicas e pespontos.
   - *Vantagem:* Fidelidade real de modelagem, nitidez infinita no zoom, miniaturas leves e 100% compatível com exportação PNG offline.
2. **Molde único deformado por escala X/Y (Descartada):**
   - Deforma gola, costuras e ângulo de mangas; não reproduz queda de ombro (*drop shoulder*) nem mangas alongadas do corte Oversized.
3. **Overlay fotográfico raster em Base64 com blend modes (Descartada):**
   - Aumentaria drasticamente o peso do bundle JS para 4 silhuetas frente/costas e correria risco de perda de efeito no `<canvas>` durante a exportação PNG.

## Especificação Detalhada

### 1. Modelo de Dados (`js/camisa/modelo.js`)
- Nova constante exportada `ESTILOS`:
  `['cropped', 'boxy', 'regular', 'oversized']`
- Constante `ESTAMPAS` expandida (6 originais + 6 novas de futebol = 12):
  1. `'lisa'` — Lisa Clássica
  2. `'listras-verticais'` — Listras Tradicionais
  3. `'listras-horizontais'` — Listras Horizontais
  4. `'faixa-diagonal'` — Faixa Transversal
  5. `'metade'` — Meio a Meio
  6. `'gradiente'` — Degradê Esportivo
  7. `'chevron'` — Chevron V *(nova: divisas esportivas em V no torso)*
  8. `'ondas'` — Ondas Dinâmicas *(nova: faixas fluidas orgânicas em movimento)*
  9. `'geometrica'` — Prisma Geométrico *(nova: mosaico angular estilo kit moderno em opacidades de `corDetalhe`)*
  10. `'raios'` — Raios Diagonais *(nova: grafismo de cortes velozes cruzando o tronco)*
  11. `'xadrez'` — Xadrez Esportivo *(nova: blocos quadriculados estilo camisa europeia)*
  12. `'pinstripes'` — Listras Finas *(nova: risca de giz dupla esportiva com punhos destacados)*
- Estrutura retornada por `padrao()` e `normalizar(obj)`:
  - `estilo`: string validada contra `ESTILOS` (padrão `'regular'`).
  - `estampa`: string validada contra `ESTAMPAS` (padrão `'lisa'`).
  - `corBase`, `corDetalhe`, `corGola`: hex de 6 dígitos normalizados em minúsculas (mantém os padrões e `PALETAS` atuais).
  - `frente`:
    - `texto`: `{ valor: 'DUDA FC', fonte: 'Bebas Neue', cor: '#f5f5fa', x: 50, y: 56 }` (posicionado abaixo da linha das logos do peito para equilíbrio visual imediato).
    - **Sem objetos `logo` / `logoLiga` configuráveis pelo usuário**: como as duas logos são institucionais e fixas, `normalizar` ignora eventuais campos legados `frente.logo` / `frente.logoLiga` salvos anteriormente no `localStorage` (`duda.camisa`), migrando suavemente designs antigos sem quebrar.
  - `costas`: mantém `nome` (`valor`, `fonte`, `cor`, `y`), `numero` (`valor`, `fonte`, `cor`, `y`) e `posicao`.
- Remover `ESCALA_MIN` e `ESCALA_MAX` se não forem mais utilizados (escolha do builder: manter apenas as constantes que fazem sentido ao contrato atual e atualizar `tests/camisa.test.js`).

### 2. Geometria dos 4 Estilos e Logos Fixas (`js/camisa/render.js`)
- **ViewBox e Exportação:** `VIEWBOX_W = 400`, `VIEWBOX_H = 460` (mantendo `EXPORT_W = 800`, `EXPORT_H = 920` e aspect-ratio `400 / 460` já ajustado no palco CSS).
- **Mapa de Moldes `MOLDES[estilo]`** (exposto como `Duda.CamisaRender.MOLDES` para inspeção e testes), todos centrados em `x = 200` e alinhados pela gola (`y ≈ 52`), diferenciando claramente as proporções reais de *flat-lay*:
  - **`cropped` (Cropped):**
    - *Proporção:* Comprimento bem curto terminando na linha da cintura alta (`barraY ≈ 296`), largura média-estruturada no busto (`x: 102..298`, largura `196`), ombro levemente deslocado, mangas curtas proporcionais (`x` externo `≈ 38..362`), barra reta levemente arqueada.
    - *Área útil (`area`):* compacta na vertical (`x: 124, y: 124, largura: 152, altura: 146`) para que texto frontal, nome e número nas costas fiquem sempre dentro do tecido curto.
  - **`boxy` (Boxy):**
    - *Proporção:* Silhueta quadrada e estruturada (*structured square block*): tronco largo (`x: 88..312`, largura `224`) que desce reto sem acinturar até uma barra encurtada na altura do quadril alto (`barraY ≈ 368`), ombro levemente caído, mangas mais largas e retas (`x` externo `≈ 22..378`).
    - *Área útil (`area`):* mais larga e média em altura (`x: 114, y: 128, largura: 172, altura: 208`).
  - **`regular` (Regular):**
    - *Proporção:* Camisa de futebol tradicional (*classic athletic fit*): largura equilibrada (`x: 104..296`, largura `192`) com sutil acinturamento anatômico no meio do torso e comprimento clássico (`barraY ≈ 422`), costura de ombro *set-in* anatômica, mangas médias até o meio do bíceps (`x` externo `≈ 32..368`) com punhos definidos.
    - *Área útil (`area`):* vertical clássica (`x: 124, y: 128, largura: 152, altura: 252`).
  - **`oversized` (Oversized):**
    - *Proporção:* Caimento amplo e volumoso em todos os eixos: tronco largo (`x: 82..318`, largura `236`), comprimento alongado (`barraY ≈ 442`), costura de ombro fortemente caída (*heavy drop-shoulder* descendo pelo braço superior) e mangas longas e largas chegando próximo ao cotovelo (`x` externo `≈ 12..388`, ponta inferior `≈ 248`).
    - *Área útil (`area`):* ampla (`x: 110, y: 132, largura: 180, altura: 270`).
- **Conversão de coordenadas:** `percentualParaSvg(pctX, pctY, estilo)` e `svgParaPercentual(svgX, svgY, estilo)` passam a aceitar `estilo` opcional (usando `regular` como fallback quando omitido, preservando retrocompatibilidade da assinatura). No corte `cropped`, o tamanho base do número nas costas e do texto ajusta-se proporcionalmente à altura menor da área útil para não sobrepor nome/barra.
- **Posicionamento Padrão Oficial das Duas Logos Fixas (Frente):**
  - Em camisa de futebol vista de frente:
    - **Peito direito** (lado esquerdo do SVG): monograma **"D"** da Duda (`LogosBase64.dudaD`), recolorido em `design.corDetalhe` via `<mask>` (com leve sombra projetada sutil para destacar mesmo quando `corDetalhe` for próxima de detalhes da estampa).
    - **Peito esquerdo** (lado direito do SVG): escudo **LFFSB** (`LogosBase64.lffsb`), em suas cores oficiais originais.
  - **Dimensões e espaçamento convencionais:**
    - Ambas alinhadas exatamente na mesma linha horizontal do peito superior (`peitoY`, tipicamente entre `138` e `146` conforme o molde, abaixo da costura da gola/clavícula e alinhadas ao terço inferior da cava).
    - Simetria perfeita em relação ao eixo central `x = 200`: `dudaX = 200 - offsetPeitoX` e `ligaX = 200 + offsetPeitoX` (ex.: em `regular`, `offsetPeitoX = 46` -> `x = 154` e `x = 246`; em `boxy`/`oversized`, `offsetPeitoX = 50..52` acompanhando o tórax mais amplo, sem colar na cava).
    - Tamanho equilibrado de escudo de futebol (~`34` a `38` unidades do viewBox de altura para ambas, ~18% da largura do peito, de modo que o "D" e o escudo circular LFFSB tenham peso óptico equivalente).
    - Marcadas no DOM SVG com `data-camisa-parte="logo-duda"` e `data-camisa-parte="logo-lffsb"` (sem `data-arrastavel` e com `pointer-events="none"`).

### 3. Realismo Têxtil do SVG (`js/camisa/render.js`)
Cada renderização constrói camadas vetoriais ordenadas para parecer uma camisa real fotografada em *flat-lay*:
1. **Sombra externa suave de apoio** (sob a silhueta ou via `<filter>` leve / path deslocado translúcido compatível com canvas export).
2. **Corpo clipado na silhueta do corte (`clipPath`):**
   - **Estampa selecionada** (`corBase` + `corDetalhe`), incluindo mangas e punhos em ribana adaptados às coordenadas do molde ativo.
   - **Textura sutil de malha esportiva (*micromesh dry-fit*):** `<pattern>` vetorial miúdo (pontos/trama diagonal em baixa opacidade) aplicado sobre o tecido para quebrar o aspecto chapado de cor sólida.
   - **Volume cilíndrico 3D:** `<linearGradient>` horizontal nas laterais do tronco e mangas simulando curvatura do tecido e luz difusa vinda do topo-centro (`<radialGradient>` de brilho suave no tórax/ombros).
   - **Dobras e vincos realistas de tecido:** curvas Bézier suaves com gradientes lineares translúcidos (pares de sombra escura `rgba(0,0,0,0.06..0.18)` + crista iluminada `rgba(255,255,255,0.06..0.14)`) irradiando organicamente dos pontos reais de tensão têxtil:
     - Vincos diagonais partindo das axilas/cavas em direção ao peito;
     - Dobras longitudinais leves nas mangas (mais pronunciadas e soltas nos cortes *Boxy* e *Oversized*);
     - Caimento vertical suave na região abdominal/barra.
   - **Personalização da frente ou das costas** (texto frontal arrastável + as 2 logos fixas na frente; posição, nome e número com contorno esportivo nas costas) renderizada sob uma camada levíssima de luz/vinco final para parecer estampada *no* tecido e não flutuando por cima.
   - **Etiqueta tecida (*jock tag*) discreta na barra frontal inferior esquerda/direita** acompanhando a `barraY` do corte.
3. **Acabamentos estruturais e costuras sobrepostos:**
   - **Gola realista em ribana olímpica (*crewneck*):** na frente, abertura interna com sombra graduada do decote traseiro, fita de cobre-gola (*neck tape*) na cor de detalhe, etiqueta interna impressa no pescoço (indicando o corte `CROPPED` / `BOXY` / `REGULAR` / `OVERSIZED`) e anel de ribana volumétrico na `corGola` com textura canelada sutil e costura dupla interna; nas costas, gola alta curvada e pala traseira.
   - **Costuras de ombro e cava** (posicionadas exatamente conforme o molde — no osso do ombro em *Regular/Cropped* e deslocadas para o braço no *Drop-Shoulder* de *Boxy/Oversized*), **bainha dupla pespontada** na barra e nos punhos das mangas.

### 4. Interface do Usuário (`camisa.html`, `css/camisa.css`, `js/camisa/ui.js`)
- **Cabeçalho e Dicas (`camisa.html`, `js/camisa/ui.js`):**
  - Atualizar o subtítulo da página e a dica do rodapé do palco para refletir a nova proposta (escolha de estilo/modelagem, estampa, cores e textos; arraste do texto frontal; sem menção a arrastar logos).
- **Abas do Painel Direito (3 abas em vez de 4):**
  - `Design` | `Cores` | `Texto` (remover o botão e o `<div role="tabpanel" data-aba-painel="logo">`).
  - Ajustar `.camisa-abas` em `css/camisa.css` de `repeat(4, ...)` para `repeat(3, minmax(0, 1fr))`.
- **Aba `Design`:**
  - **Seção 1 — "Estilo da camiseta":** grade de 4 botões selecionáveis (`#seletor-estilos` / `[data-estilo-opcao]`) para **Cropped**, **Boxy**, **Regular** e **Oversized**, cada um exibindo o nome do corte e uma legenda curtinha de caimento (ex.: *"Curta na cintura"*, *"Larga e quadrada"*, *"Corte clássico"*, *"Ampla e alongada"*) ou ícone de silhueta, com estado ativo (`aria-pressed="true"`, classe `.ativo`).
  - **Seção 2 — "Escolha a estampa":** grade `#grade-estampas` exibindo todas as 12 estampas. As miniaturas (`atualizarMiniaturas()`) renderizam usando o `design.estilo` atual e as cores atuais, para que a usuária já veja cada estampa no formato de camiseta escolhido.
- **Interação de Arraste (`js/camisa/ui.js`):**
  - Manter Pointer Events apenas para `[data-arrastavel="texto"]` na frente, convertendo coordenadas com `Render.svgParaPercentual(svgX, svgY, design.estilo)`.

## O que Fica a Critério do Implementador (Builder)
- Valores exatos dos pontos de controle Bézier de cada molde e das curvas de dobras, desde que respeitem rigorosamente a hierarquia visual entre os 4 estilos (`cropped` mais curta; `boxy` larga e quadrada/curta; `regular` equilibrada; `oversized` mais larga, mais comprida e com ombro caído/mangas longas) e mantenham simetria em `x = 200`.
- Desenho exato dos vetores das 6 novas estampas, garantindo boa leitura tanto em paletas escuras quanto claras.
- Limpeza de seletores CSS órfãos da antiga aba de logos em `css/camisa.css`.
