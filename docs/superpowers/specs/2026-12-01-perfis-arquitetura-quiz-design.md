# Redesenho de Perfis, Arquitetura e Minigame — Design Spec

## Intenção e Conceito
Transformar a identidade cromática, arquitetura de páginas, conteúdo institucional e o minigame interativo da **Escola da Duda** em torno do novo conceito **"Cada menina tem seu jeito de jogar"** (*Qual é o seu jeito de jogar?*).

## Escopo e Objetivos
1. **Renomeação de "Classe" para "Perfil"**:
   - Atributo no `<html>`: `data-profile="uniao" | "diversao" | "competitiva" | "exploradora" | "sonho"` (e `"padrao"` quando ainda não escolhido).
   - Storage key: `duda.perfil` (com parâmetro de URL `?perfil=...` para navegação offline `file://`).
   - Os 5 perfis do quiz:
     - `uniao` — **Espírito da União** (`01_espirito_da_uniao.png`)
     - `diversao` — **Pura Diversão** (`02_pura_diversao.png`)
     - `competitiva` — **Garra Competitiva** (`03_garra_competitiva.png`)
     - `exploradora` — **Exploradora do Jogo** (`04_exploradora_do_jogo.png`)
     - `sonho` — **Sonho de Jogadora** (`05_sonho_de_jogadora.png`)
     - Tema padrão usa `00_home.png`.

2. **Sistema de Cores Modularizado (`css/tokens.css`)**:
   - Ancorado em Azul-petróleo (`#014054`), Cinza-petróleo (`#435C66`), Branco quente (`#FDF9F5`), Branco (`#FFFFFF`) e Neutro suave (`#F6F8F6`).
   - Implementa exatamente os tokens CSS especificados em `Paletas_e_Perfis_Quiz_Duda.md` (`--brand`, `--text-primary`, `--text-secondary`, `--neutral-surface`, `--on-cta`, `--page-bg`, `--surface`, `--profile`, `--accent`, `--border-decorative`, `--cta`, `--cta-hover`) e mapeia os tokens existentes (`--cor-*`) para essas variáveis para manter todo o site coeso e modularizado.
   - Logos em Azul-petróleo (`assets/logos/duda-petroleo.png` e `duda-d-petroleo.png`) para contraste sobre os fundos claros.

3. **Arquitetura de Páginas**:
   - **Remover**: `escolinha.html` e `projetos.html` (e testes órfãos exclusivos de `projetos.html`).
   - **Páginas de navegação (`Duda.Header.PAGINAS`)**:
     - `Início` (`index.html`)
     - `Unidades` (`index.html#unidades`)
     - `Inscrições` (`inscricoes.html` — substituindo o antigo Agendar aula / `agendar.html`)
     - `Notícias` (`noticias.html`)
     - `Minha Camisa` (`camisa.html`)
     - `Contato` (`contato.html`)
   - **Página Principal (`index.html`)**:
     - **Seção Hero / Topo Meio a Meio** (`.hero-duplo`): O minigame/quiz vem **primeiro** (metade esquerda) com a ilustração dinâmica (`00_home.png` ou a ilustração do perfil ativo) e CTA, e o banner institucional de **"A Escolinha"** (trazido da antiga página separada `escolinha.html`) ocupa a outra metade (direita).
     - Ao clicar para jogar o minigame, a seção expande suavemente (`.quiz-banner--jogando`) ocupando a largura necessária para o canvas e diálogo.
     - Abaixo do hero: Seção completa **A Escolinha** (`lffsb.com.br/soccer-school-woman`: apresentação, objetivos, metodologia integrada, 4 momentos do jogo com princípios e subprincípios, ODS Agenda 2030 da ONU com imagem oficial e galeria de treinos), **Unidades e Horários** (`lffsb.com.br/unidades-ssw`: Unidade Zona Sul - Prime Sports, Unidade Zona Norte - HD Sports, Futsal - Grêmio Náutico Gaúcho, além dos polos da Liga), **Quem Idealizou** (Duda Luizelli) e **Últimas Notícias + Acesso Rápido**.

4. **Conteúdo Oficial LFFSB**:
   - **Escola da Duda (`soccer-school-woman`)**: texto integral, objetivos, metodologia integrada, 4 momentos (princípios e sub-princípios) e alinhamento ODS Agenda 2030.
   - **Unidades (`unidades-ssw`)**: Porto Alegre — Zona Sul (Prime Sports, Av. Cavalhada nº 2425, Seg/Qua 17h30-18h30 sub-13/15/17 e 18h30-19h30 sub-7/9/11), Zona Norte (HD Sports, Rua Laura Muller nº 860, Qua/Sex 16h30-17h30 sub-14 ao 17, 17h30-18h30 sub-11 ao 13, 18h30-19h30 sub-7 ao 10, Quartas 19h turmas adultas 2x mês) e Futsal Grêmio Náutico Gaúcho (Av. Praia de Belas, 1948, Ter/Qui 17h30-18h30 sub-11/13/15 e Sábados 9h-10h sub-7/9/11/13), além dos locais da rede LFFSB, telefone `(51) 99981-3693` e e-mail `ligadefutebolfemininosulb@gmail.com`.
   - **Inscrições (`inscricoes-ssw` -> `inscricoes.html`)**: substitui "Agendar aula", exibe todos os 9 diferenciais oficiais (treinos 2x na semana com qualquer tempo em quadra coberta, professores qualificados, iniciação física e motora, treinamentos técnicos e táticos, treino específico para goleiras, torneios/amistosos/viagens opcionais, campeonatos opcionais, intercâmbio esportivo para bolsas nos EUA, indicação para base dos clubes), foto oficial local (`assets/fotos/inscricoes.jpg`), contatos diretos (e-mail e WhatsApp `5551999813693`) e formulário de inscrição (Nome, Sobrenome, E-mail, Unidade de interesse e Mensagem) com envio integrado via WhatsApp/e-mail.
   - **Notícias (`blog/categories/escola-da-duda` -> `noticias.html` e destaque na Home)**: os 4 artigos reais com imagens baixadas em `assets/noticias/`, datas, tempo de leitura, resumos e leitura completa em modal/expansão no estilo do site:
     1. *Escolinha da Duda inicia Copa Feevale Sub-13 com duas vitórias e uma derrota* (25 de ago.)
     2. *"O futebol feminino é uma ferramenta de educação", diz professora da Vila Olímpica Arthur da Távola* (14 de jul.)
     3. *Parceria entre Escola da Duda e Grêmio Náutico Gaúcho celebra o título estadual na categoria sub-13* (11 de jul.)
     4. *Escola da Duda conquista duas vitórias e assume a liderança do grupo na Copa Fevalle Sub-13* (6 de jul.)

5. **Minigame e Novo Quiz (6 Perguntas + Escolha dos 2 Perfis com Maior Afinidade)**:
   - As 6 perguntas oficiais de `Quiz_Escolinha_da_Duda.md`, cada uma com as 5 alternativas (A–E) mapeadas para os 5 perfis (`uniao`, `diversao`, `competitiva`, `exploradora`, `sonho`).
   - Estações no campo: `banco` -> `tecnico` (P1) -> `goleiro` (P2) -> `zaga` (P3) -> `meio` (P4) -> `ataque` (P5) -> `ponta` / antes do cruzamento e chute ao gol (P6: *"Para você, o futebol pode ser..."*) -> `cruzamento` (chute na bola!) -> `gol` -> `resultado`.
   - **Lógica de Pontuação (`js/quiz/pontuacao.js`)**:
     - Soma 1 ponto por perfil escolhido.
     - Retorna os **2 perfis com maior afinidade** (`calcularAfinidades(respostas)` -> `{ opcoes: [perfil1, perfil2], empateTopo: boolean, placar }`).
     - Quando `placar[perfil1] > placar[perfil2]`, o primeiro recebe o selo **"Mais combina com você"** e o segundo **"Também combina com você"**. Em caso de empate na maior pontuação, ambos exibem indicação de igualdade (**"Combina com você"**) sem prioridade arbitrária.
   - **Tela de Escolha pós-6ª pergunta / gol**:
     - Microcopy: *"Descobrimos dois jeitos que combinam com você! Qual deles tem mais a sua cara?"*
     - Exibe os 2 cartões com nome, selo de afinidade, título da página de resultado, descrição completa e miniatura/cor de identidade visual do perfil.
     - Botão em cada cartão: **"Escolher este jeito"**.
     - Ao escolher qualquer um dos dois, aplica o `data-profile` ao site, atualiza a ilustração do banner para a arte correspondente (`01` a `05`), sincroniza o seletor do cabeçalho e exibe a microcopy *"Esse é o seu jeito de jogar hoje. Você pode mudar quando quiser!"*.
