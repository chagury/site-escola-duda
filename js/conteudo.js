(function (root) {
  'use strict';

  var Conteudo = {
    escola: {
      nome: 'Escola da Duda',
      subtitulo: 'Futebol Feminino',
      conceito: 'Cada menina tem seu jeito de jogar.',
      instagram: 'https://www.instagram.com/escoladaduda.futfeminino/',
      instagramHandle: '@escoladaduda.futfeminino',
      facebook: 'https://www.facebook.com/soccerschoolwomen',
      whatsapp: '5551999813693',
      telefoneExibicao: '(51) 99981-3693',
      email: 'ligadefutebolfemininosulb@gmail.com',
      endereco: 'Porto Alegre / RS — Zona Sul (Prime Sports), Zona Norte (HD Sports) e Futsal (Grêmio Náutico Gaúcho)',
      horarios: 'Treinos de Segunda a Sábado conforme unidade e categoria (Sub-7 ao Adulto)',
      sobre: [
        'A Escola da Duda - Futebol Feminino oferece um treinamento completo para todas as meninas que querem um treinamento especializado na modalidade. Da parte física ao trabalho técnico, os treinadores acompanham com detalhe a rotina das atletas, com todas as particularidades de trabalhar com meninas e adolescentes mulheres.'
      ]
    },

    // Conteúdo oficial de https://www.lffsb.com.br/soccer-school-woman
    escolinha: {
      titulo: 'Escola da Duda - Futebol Feminino',
      intro: 'A Escola da Duda - Futebol Feminino oferece um treinamento completo para todas as meninas que querem um treinamento especializado na modalidade. Da parte física ao trabalho técnico, os treinadores acompanham com detalhe a rotina das atletas, com todas as particularidades de trabalhar com meninas e adolescentes mulheres.',
      fotoTreino: 'assets/fotos/escola-treino.jpg',
      fotoOds: 'assets/fotos/ods-agenda2030.png',
      numeros: [
        { valor: '33', rotulo: 'anos de história' },
        { valor: '40 mil', rotulo: 'meninas já passaram pela escola' },
        { valor: '200', rotulo: 'atletas convocadas para a Seleção Brasileira' }
      ],
      objetivos: [
        'Melhorar a estrutura para a prática do Futebol Feminino',
        'Fortalecer o protagonismo das mulheres na sociedade',
        'Desenvolver os valores do esporte através da prática esportiva',
        'Promover a qualidade de vida através do esporte',
        'Desenvolver atividades esportivas com foco em meninas e adolescentes',
        'Promover o empoderamento feminino na região'
      ],
      metodologia: [
        'Acreditamos na utilização da metodologia integrada, o que nos possibilita integrar aspectos táticos, técnicos, físicos e psicológicos preferencialmente a partir de jogos, sejam eles em campo reduzido, aberto, estafetas ou circuitos.',
        'A abordagem utilizada pelos professores respeita a programação feita pelo coordenador técnico e os princípios e sub-princípios dos quatro momentos do jogo.'
      ],
      momentos: [
        {
          titulo: 'Transição defensiva',
          principios: [
            'Mudança de comportamento',
            'Pressão pós-perda (REC-5)',
            'Retorno rápido às linhas de marcação (equilíbrio)'
          ],
          subprincipios: [
            'Pressão pós-perda',
            'Retorno rápido às linhas de marcação',
            'Equilibrar as linhas'
          ]
        },
        {
          titulo: 'Organização defensiva',
          principios: [
            'Pressão à portadora da bola',
            'Compactação',
            'Coberturas orientadas',
            'Preferência por marcação com bloco médio ou alto'
          ],
          subprincipios: [
            'Tomada de decisão',
            'Postura de marcação',
            'Posicionamento',
            'Coberturas'
          ]
        },
        {
          titulo: 'Transição ofensiva',
          principios: [
            'Transição em velocidade',
            'Agressividade no último terço ofensivo'
          ],
          subprincipios: [
            'Passe acelerado',
            'Passe de desequilíbrio',
            'Condução em fuga'
          ]
        },
        {
          titulo: 'Organização ofensiva',
          principios: [
            'Preferência pelo jogo apoiado',
            'Jogadoras em amplitude',
            'Triangulações pelo lado mais equilibrado',
            'Liberdade criativa no último terço'
          ],
          subprincipios: [
            'Tomada de decisão com rapidez',
            'Atitude e criatividade no 1x1',
            'Variação nas finalizações'
          ]
        }
      ],
      ods: 'Objetivo de Desenvolvimento Sustentável: este projeto realiza práticas alinhadas com os objetivos da Agenda 2030 da ONU.'
    },

    // Conteúdo oficial de https://www.lffsb.com.br/unidades-ssw
    unidades: {
      intro: 'A Escola da Duda - Futebol Feminino atua na cidade de Porto Alegre, em três unidades — uma na Zona Sul e outra na Zona Norte de Porto Alegre — além dos treinos de futsal no Grêmio Náutico Gaúcho.',
      principais: [
        {
          id: 'zona-sul',
          nome: 'Unidade Zona Sul',
          subtitulo: 'PRIME SPORTS',
          endereco: 'Avenida Cavalhada nº 2425 - Porto Alegre / RS',
          foto: 'assets/fotos/unidade-zona-sul.jpg',
          agenda: [
            {
              dias: 'Segundas e Quartas',
              turmas: [
                '17h30 às 18h30 (Sub-13, Sub-15 e Sub-17)',
                '18h30 às 19h30 (Sub-7, Sub-9 e Sub-11)'
              ]
            }
          ]
        },
        {
          id: 'zona-norte',
          nome: 'Unidade Zona Norte',
          subtitulo: 'HD SPORTS',
          endereco: 'Rua Laura Muller nº 860 - Porto Alegre / RS',
          foto: 'assets/fotos/unidade-zona-norte.jpeg',
          agenda: [
            {
              dias: 'Quartas e Sextas',
              turmas: [
                '16h30 às 17h30 (Sub-14 ao Sub-17)',
                '17h30 às 18h30 (Sub-11 ao Sub-13)',
                '18h30 às 19h30 (Sub-7 ao Sub-10)'
              ]
            },
            {
              dias: 'Quartas-feiras',
              turmas: [
                '19h (turmas adultas — 2x por mês)'
              ]
            }
          ]
        },
        {
          id: 'futsal-gng',
          nome: 'Futsal — Grêmio Náutico Gaúcho',
          subtitulo: 'GRÊMIO NÁUTICO GAÚCHO',
          endereco: 'Av. Praia de Belas, 1948 - Porto Alegre / RS',
          foto: 'assets/fotos/unidade-futsal-gng.jpg',
          agenda: [
            {
              dias: 'Terças e Quintas',
              turmas: [
                '17h30 às 18h30 (Sub-11, Sub-13 e Sub-15)'
              ]
            },
            {
              dias: 'Sábados',
              turmas: [
                '9h às 10h (Sub-7, Sub-9, Sub-11 e Sub-13)'
              ]
            }
          ]
        }
      ],
      outrosPolosTitulo: 'Rede LFFSB e Polos Parceiros',
      outrosPolos: [
        { cidade: 'Porto Alegre', locais: ['HD Sports Complex (ZN)', 'Prime (ZS)'] },
        { cidade: 'Eldorado do Sul', locais: ['Escola La Hire Guerra'] },
        { cidade: 'Barra do Ribeiro', locais: ['Juventus Futebol Clube'] },
        { cidade: 'Guaíba', locais: ['Escola Amadeu Bolognesi'] },
        { cidade: 'Rio Grande', locais: ['Centro de Iniciação ao Esporte (CIE)'] },
        { cidade: 'Pelotas', locais: ['Ginásio Voleio Esportes'] },
        { cidade: 'Ijuí', locais: ['Instituto Municipal de Ensino Assis Brasil', 'Escola Municipal Fundamental Joaquim Porto Villanova'] },
        { cidade: 'Rio de Janeiro', locais: ['Espaço Rua Laranjeiras', 'Vila Olímpica Arthur da Távola'] }
      ]
    },

    // Conteúdo oficial de https://www.lffsb.com.br/inscricoes-ssw
    inscricoes: {
      titulo: 'Inscrições',
      chamada: 'Inscreva-se na Escola da Duda - Futebol Feminino preenchendo o formulário abaixo ou através dos nossos contatos oficiais.',
      foto: 'assets/fotos/inscricoes.jpg',
      diferenciais: [
        'Treinos 2x na semana, com qualquer tempo (quadra coberta e uma das melhores infraestruturas de Porto Alegre).',
        'Professores qualificados e com experiência com o futebol feminino.',
        'Iniciação à parte física e motora.',
        'Treinamentos técnicos e táticos.',
        'Treinamento específico para goleiras.',
        'Organização de torneios, amistosos e viagens (Opcional).',
        'Participação em campeonatos (Opcional).',
        'Indicação e intermediação com empresa de Intercâmbio Esportivo para bolsa de estudos em universidades americanas.',
        'Indicação para base dos clubes.'
      ],
      unidadesOpcoes: [
        'Unidade Zona Sul — Prime Sports',
        'Unidade Zona Norte — HD Sports',
        'Futsal — Grêmio Náutico Gaúcho',
        'Turmas Adultas (Zona Norte — HD Sports)',
        'Ainda quero ajuda para escolher a unidade'
      ],
      mensagemSucesso: 'Obrigado por enviar! Abrimos seu canal de inscrição com os dados preenchidos.'
    },

    // Conteúdo oficial de https://www.lffsb.com.br/blog/categories/escola-da-duda
    noticias: [
      {
        id: 'copa-feevale-inicio',
        titulo: 'Escolinha da Duda inicia Copa Feevale Sub-13 com duas vitórias e uma derrota',
        data: '25 de ago.',
        leitura: '1 min de leitura',
        autor: 'Filipe Kunrath',
        categoria: 'Escola da Duda',
        imagem: 'assets/noticias/copa-feevale-inicio.jpg',
        imagemAlt: 'Atletas da Escolinha da Duda reunidas na estreia da Copa Feevale Sub-13',
        urlOriginal: 'https://www.lffsb.com.br/post/escolinha-da-duda-inicia-copa-feevale-sub-13-com-duas-vit%C3%B3rias-e-uma-derrota',
        resumo: 'Sob o comando do professor Davi Stoduto, a campanha no futsal Sub-13 começou com três partidas e duas goleadas na estreia.',
        conteudo: [
          'No último sábado, 22 de agosto, a Escolinha da Duda começou sua trajetória na Copa Feevale de futsal Sub-13. Sob o comando do professor Davi Stoduto, a campanha começou com três partidas nas quais foram conquistadas duas vitórias e uma derrota sofrida:',
          '• Duda 9x1 PSG\n• Duda 2x3 Pride\n• Duda 6x0 PFF (Parobé)',
          'Nosso próximo compromisso pela Copa Feevale será no próximo domingo, 30 de agosto. Além disso, ainda serão disputados entre quatro e cinco jogos no dia 20 de setembro pela competição.'
        ]
      },
      {
        id: 'futebol-ferramenta-educacao',
        titulo: '"O futebol feminino é uma ferramenta de educação", diz professora da Vila Olímpica Arthur da Távola',
        data: '14 de jul.',
        leitura: '3 min de leitura',
        autor: 'Filipe Kunrath',
        categoria: 'Escola da Duda',
        imagem: 'assets/noticias/vila-olimpica-gabi.jpg',
        imagemAlt: 'Professora Gabi Rodrigues durante treino de futebol feminino com as alunas',
        urlOriginal: 'https://www.lffsb.com.br/post/o-futebol-feminino-%C3%A9-uma-ferramenta-de-educa%C3%A7%C3%A3o-diz-professora-da-vila-ol%C3%ADmpica-arthur-da-t%C3%A1vola',
        resumo: 'Ex-atleta e professora no projeto idealizado por Duda Luizelli, Gabi Rodrigues destaca formação cidadã, acolhimento e evolução tática desde a base.',
        conteudo: [
          'Moradora da região e ex-atleta de futebol, a professora Gabi Rodrigues, da Vila Olímpica Arthur da Távola, participa do projeto Rio: a Capital do Futebol Feminino, idealizado por Duda Luizelli. Em entrevista, ela falou sobre a importância do projeto na formação das meninas, a evolução do futebol feminino, o aumento da visibilidade da modalidade e o legado que espera deixar para as novas gerações.',
          '"Hoje estar nesse papel de professora e poder proporcionar para uma nova geração de meninas a oportunidade de conhecer a modalidade e, ao mesmo tempo, me tornar uma referência dentro do bairro, é um ganho enorme, tanto profissional quanto pessoal", afirma Gabi.',
          'Segundo a professora, o crescimento tático e técnico nos últimos anos transformou a base: "Quanto mais cedo as meninas aprendem os fundamentos e a parte tática, maior é a qualidade do jogo. Além disso, o futebol feminino vai muito além da competição: ele é uma ferramenta de educação e transformação social."',
          '"Antes de formar atletas, queremos formar cidadãs. Hoje vocês podem gostar de futebol, praticar a modalidade e encontrar um espaço preparado com aulas de qualidade, acolhimento e segurança onde todas podem aprender, crescer e se expressar fazendo aquilo que amam."'
        ]
      },
      {
        id: 'titulo-estadual-sub13',
        titulo: 'Parceria entre Escola da Duda e Grêmio Náutico Gaúcho celebra o título estadual na categoria Sub-13',
        data: '11 de jul.',
        leitura: '1 min de leitura',
        autor: 'Filipe Kunrath',
        categoria: 'Escola da Duda',
        imagem: 'assets/noticias/titulo-estadual-time.jpg',
        imagemAlt: 'Equipe Sub-13 da parceria Escola da Duda e Grêmio Náutico Gaúcho comemorando o título estadual invicto',
        urlOriginal: 'https://www.lffsb.com.br/post/parceria-entre-escola-da-duda-e-gr%C3%AAmio-n%C3%A1utico-ga%C3%BAcho-celebra-o-t%C3%ADtulo-estadual-na-categoria-sub-13',
        resumo: 'Com campanha invicta e vitória por 6 a 1 na decisão no Ginásio Bagezão, em Guaíba, as meninas levantaram a taça estadual da FGFS.',
        conteudo: [
          'A parceria entre a Escola da Duda e o Grêmio Náutico Gaúcho conquistou, neste sábado (11 de julho), o Campeonato Estadual Sub-13 da Federação Gaúcha de Futsal (FGFS). A fase final da competição foi realizada no Ginásio Bagezão, em Guaíba, e terminou com a equipe levantando a taça de forma invicta.',
          'Na grande decisão, as meninas venceram o IDEAU por 6 a 1, confirmando a excelente campanha ao longo do torneio e garantindo o título estadual com uma atuação dominante.',
          'Além da conquista coletiva, a atleta Lia D\'Armas foi eleita destaque da competição, coroando sua excelente participação. A campanha invicta evidencia o trabalho desenvolvido na formação de jovens atletas, aliando desenvolvimento técnico, competitividade e valores dentro e fora das quadras.'
        ]
      },
      {
        id: 'lideranca-copa-fevalle',
        titulo: 'Escola da Duda conquista duas vitórias e assume a liderança do grupo na Copa Fevalle Sub-13',
        data: '6 de jul.',
        leitura: '1 min de leitura',
        autor: 'Filipe Kunrath',
        categoria: 'Escola da Duda',
        imagem: 'assets/noticias/lideranca-copa-fevalle.png',
        imagemAlt: 'Card oficial da vitória e liderança da Escola da Duda na Copa Fevalle Sub-13',
        urlOriginal: 'https://www.lffsb.com.br/post/escola-da-duda-conquista-duas-vit%C3%B3rias-e-assume-a-lideran%C3%A7a-do-grupo-na-copa-fevalle-sub-13',
        resumo: 'Com vitórias sobre o Projeto Sonha Guria (9 a 2) e o Parobé (3 a 2), equipe chegou a 100% de aproveitamento em Guaíba.',
        conteudo: [
          'A Escola da Duda teve um domingo de grandes resultados pela Copa Fevalle Sub-13, disputada em Guaíba. Com duas vitórias em dois jogos, a equipe somou seis pontos e assumiu a liderança do grupo.',
          'Na estreia da rodada, as meninas fizeram uma grande atuação e venceram o Projeto Sonha Guria (PSG) por 9 a 2, demonstrando força ofensiva e um futebol envolvente.',
          'No segundo compromisso do dia, a Escola da Duda enfrentou o Parobé e venceu uma partida bastante disputada por 3 a 2, garantindo 100% de aproveitamento e confirmando a evolução no trabalho de formação das atletas.'
        ]
      }
    ],

    // Seção "Quem idealizou" — adaptado de lffsb.com.br/idealizacao
    idealizadora: {
      nome: 'Eduarda Marranghello Luizelli',
      apelido: 'Duda',
      foto: 'assets/fotos/duda-idealizadora.jpg',
      resumo: [
        'A Duda vive o futebol feminino desde pequena. Foi jogadora profissional com passagens por Milan e Hellas Verona, na Itália, e marcou época no Internacional — onde ganhou homenagem no museu do clube — até chegar à Seleção Brasileira.',
        'Fora das quatro linhas, coordenou as seleções femininas da CBF e o futebol feminino do Internacional. Criou a Escola da Duda e a Liga de Futebol Feminino Sul Brasileira, que também dá vida ao projeto social ABC da Bola com as Meninas.'
      ],
      formacao: [
        'Graduada em Educação Física (CREF 4290-G)',
        'Pós-graduada em Administração e Marketing Esportivo',
        'Ex-atleta profissional e da Seleção Brasileira',
        'Coordenou por 3 anos o Milan Junior Camp em Porto Alegre',
        'Ex-diretora do futebol feminino do Sport Club Internacional',
        'Ex-coordenadora da Seleção Brasileira Feminina (2020/2021)'
      ],
      saibaMais: 'https://www.lffsb.com.br/idealizacao'
    },

    redes: [
      {
        nome: 'Instagram',
        url: 'https://www.instagram.com/escoladaduda.futfeminino/'
      },
      {
        nome: 'WhatsApp',
        url: 'https://wa.me/5551999813693'
      },
      {
        nome: 'LFFSB',
        url: 'https://www.lffsb.com.br/'
      }
    ]
  };

  root.Duda = root.Duda || {};
  root.Duda.Conteudo = Conteudo;
  if (typeof module !== 'undefined') module.exports = Conteudo;
})(typeof window !== 'undefined' ? window : globalThis);
