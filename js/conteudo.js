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
    projetos: [
      {
        titulo: 'LFFSB — Liga de Futebol Feminino de São Bernardo',
        descricao: 'Liga parceira que fomenta torneios, festivais e o fortalecimento do futebol feminino na região.', // TODO dona: ajustar descrição da parceria com a LFFSB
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
