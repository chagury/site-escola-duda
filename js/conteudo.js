(function (root) {
  'use strict';

  var Conteudo = {
    escola: {
      nome: 'Escola da Duda', // TODO dona: confirmar nome oficial da escolinha
      subtitulo: 'Futebol Feminino', // TODO dona: confirmar subtítulo
      instagram: 'https://www.instagram.com/escoladaduda.futfeminino/',
      instagramHandle: '@escoladaduda.futfeminino',
      whatsapp: '5511999990000', // TODO dona: colocar número oficial do WhatsApp com DDI e DDD
      email: 'contato@escoladaduda.com.br', // TODO dona: colocar e-mail de contato real
      endereco: 'Rua do Campo, 100 - São Bernardo do Campo, SP', // TODO dona: colocar endereço completo da quadra/campo
      horarios: 'Terças e Quintas, 18h às 20h • Sábados, 9h às 12h', // TODO dona: confirmar dias e horários dos treinos
      diasDisponiveis: [
        'Terça-feira',
        'Quinta-feira',
        'Terça e Quinta',
        'Sábado'
      ], // TODO dona: confirmar dias disponíveis para aula experimental
      horariosDisponiveis: [
        { valor: '09:00', rotulo: '09:00 (Manhã)' },
        { valor: '10:30', rotulo: '10:30 (Manhã)' },
        { valor: '18:00', rotulo: '18:00 (Noite)' },
        { valor: '19:00', rotulo: '19:00 (Noite)' }
      ], // TODO dona: confirmar horários disponíveis para aula experimental
      sobre: [
        'A Escola da Duda nasceu com o propósito de abrir espaço, dar técnica e fortalecer a confiança de meninas e mulheres dentro e fora de campo.', // TODO dona: revisar texto de apresentação
        'Com treinos organizados por faixa etária e nível, trabalhamos fundamentos, leitura de jogo, condicionamento físico e espírito de equipe em um ambiente acolhedor e competitivo.', // TODO dona: revisar metodologia e turmas
        'Seja você iniciante dando os primeiros passos com a bola ou atleta buscando evolução tática, aqui tem espaço para o seu futebol crescer.' // TODO dona: revisar chamada final
      ]
    },
    // Seção "A escolinha" exibida na página inicial, logo abaixo do carrossel.
    // Adaptado de lffsb.com.br/soccer-school-woman — TODO dona: revisar textos e números.
    escolinha: {
      titulo: 'Treino de verdade, pensado para meninas',
      intro: 'Na Escola da Duda, cada treino é planejado para a realidade de meninas e adolescentes: da preparação física ao refinamento técnico, as treinadoras e treinadores acompanham de perto a evolução de cada atleta, respeitando o tempo e as particularidades de cada uma.',
      numeros: [
        { valor: '33', rotulo: 'anos de história' },
        { valor: '40 mil', rotulo: 'meninas já passaram pela escola' },
        { valor: '200', rotulo: 'atletas convocadas para a Seleção Brasileira' }
      ],
      objetivos: [
        'Melhorar a estrutura para a prática do futebol feminino',
        'Fortalecer o protagonismo das mulheres na sociedade',
        'Desenvolver os valores do esporte em cada treino',
        'Promover qualidade de vida por meio do esporte',
        'Oferecer atividades com foco em meninas e adolescentes',
        'Impulsionar o empoderamento feminino na região'
      ],
      metodologia: [
        'Trabalhamos com a metodologia integrada: aspectos táticos, técnicos, físicos e psicológicos treinados juntos, de preferência a partir do jogo — campo reduzido, campo aberto, estafetas e circuitos.',
        'Toda aula segue a programação do coordenador técnico e os princípios dos quatro momentos do jogo.'
      ],
      momentos: [
        {
          titulo: 'Transição defensiva',
          principios: ['Mudança rápida de comportamento', 'Pressão pós-perda (REC-5)', 'Retorno rápido às linhas de marcação'],
          subprincipios: ['Pressão pós-perda', 'Retorno às linhas', 'Equilíbrio entre as linhas']
        },
        {
          titulo: 'Organização defensiva',
          principios: ['Pressão na portadora da bola', 'Compactação', 'Coberturas orientadas', 'Bloco médio ou alto'],
          subprincipios: ['Tomada de decisão', 'Postura de marcação', 'Posicionamento', 'Coberturas']
        },
        {
          titulo: 'Transição ofensiva',
          principios: ['Transição em velocidade', 'Agressividade no último terço'],
          subprincipios: ['Passe acelerado', 'Passe de desequilíbrio', 'Condução em fuga']
        },
        {
          titulo: 'Organização ofensiva',
          principios: ['Jogo apoiado', 'Jogadoras em amplitude', 'Triangulações pelo lado equilibrado', 'Liberdade criativa no último terço'],
          subprincipios: ['Decisão com rapidez', 'Atitude e criatividade no 1x1', 'Variação nas finalizações']
        }
      ],
      ods: 'Nossas práticas são alinhadas aos Objetivos de Desenvolvimento Sustentável da Agenda 2030 da ONU.'
    },
    // Seção "Quem idealizou" — adaptado de lffsb.com.br/idealizacao. TODO dona: revisar.
    idealizadora: {
      nome: 'Eduarda Marranghello Luizelli',
      apelido: 'Duda',
      resumo: [
        'A Duda vive o futebol feminino desde pequena. Foi jogadora profissional com passagens por Milan e Hellas Verona, na Itália, e marcou época no Internacional — onde ganhou homenagem no museu do clube — até chegar à Seleção Brasileira.',
        'Fora das quatro linhas, coordenou as seleções femininas da CBF e o futebol feminino do Internacional. Criou a Escola da Duda e a Liga de Futebol Feminino Sul Brasileira, que também dá vida ao projeto social ABC da Bola com as Meninas.'
      ],
      destaques: [
        { valor: '30', rotulo: 'anos no futebol feminino' },
        { valor: '21', rotulo: 'anos de escolinha' },
        { valor: '14', rotulo: 'escolas coordenadas' }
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
    projetos: [
      {
        titulo: 'LFFSB — Liga de Futebol Feminino Sul Brasileira',
        descricao: 'Fundada em 2013 pela Duda, a Liga é a casa da Escola da Duda e do projeto social ABC da Bola com as Meninas.', // TODO dona: ajustar descrição da parceria com a LFFSB
        url: 'https://www.lffsb.com.br/'
      },
      {
        titulo: 'Festival das Estrelas da Duda', // TODO dona: substituir ou confirmar nome de projeto/evento
        descricao: 'Encontros amistosos e festivais de base para integrar famílias, atletas e escolas convidadas ao longo do ano.', // TODO dona: descrever festivais e copas
        url: 'https://www.instagram.com/escoladaduda.futfeminino/'
      },
      {
        titulo: 'Clínicas de Posições e Goleiras', // TODO dona: confirmar clínicas ou projetos sociais
        descricao: 'Sessões especiais focadas em fundamentos específicos de goleiras, zagueiras, meias e atacantes.', // TODO dona: ajustar detalhes das clínicas
        url: 'agendar.html'
      }
    ],
    redes: [
      {
        nome: 'Instagram',
        url: 'https://www.instagram.com/escoladaduda.futfeminino/'
      },
      {
        nome: 'WhatsApp',
        url: 'https://wa.me/5511999990000' // TODO dona: atualizar com o número oficial do WhatsApp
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
