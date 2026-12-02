(function (root) {
  'use strict';

  var Perguntas = [
    {
      estacao: 'tecnico',
      fala: '* O que mais te dá vontade de entrar em campo?',
      opcoes: [
        { letra: 'A', texto: 'Encontrar minhas amigas.', perfil: 'uniao' },
        { letra: 'B', texto: 'Me divertir e dar risada.', perfil: 'diversao' },
        { letra: 'C', texto: 'Disputar uma partida emocionante.', perfil: 'competitiva' },
        { letra: 'D', texto: 'Experimentar algo novo.', perfil: 'exploradora' },
        { letra: 'E', texto: 'Dar o primeiro passo para realizar um sonho.', perfil: 'sonho' }
      ]
    },
    {
      estacao: 'goleiro',
      fala: '* Como seria o seu treino perfeito?',
      opcoes: [
        { letra: 'A', texto: 'Aprender uma jogada que nunca tentei.', perfil: 'exploradora' },
        { letra: 'B', texto: 'Participar de um campeonato.', perfil: 'competitiva' },
        { letra: 'C', texto: 'Jogar livremente, sem muita preocupação.', perfil: 'diversao' },
        { letra: 'D', texto: 'Treinar com alguém que admiro no futebol.', perfil: 'sonho' },
        { letra: 'E', texto: 'Fazer atividades com minhas amigas.', perfil: 'uniao' }
      ]
    },
    {
      estacao: 'zaga',
      fala: '* Se você pudesse escolher uma lembrança do futebol, qual seria?',
      opcoes: [
        { letra: 'A', texto: 'Uma medalha de um campeonato emocionante.', perfil: 'competitiva' },
        { letra: 'B', texto: 'Uma foto com minhas companheiras.', perfil: 'uniao' },
        { letra: 'C', texto: 'Uma camisa autografada por uma jogadora que admiro.', perfil: 'sonho' },
        { letra: 'D', texto: 'Uma história engraçada para contar.', perfil: 'diversao' },
        { letra: 'E', texto: 'A descoberta de algo que não imaginava conseguir fazer.', perfil: 'exploradora' }
      ]
    },
    {
      estacao: 'meio',
      fala: '* Qual desses convites você aceitaria primeiro?',
      opcoes: [
        { letra: 'A', texto: 'Conhecer os bastidores de um clube profissional.', perfil: 'sonho' },
        { letra: 'B', texto: 'Participar de um torneio.', perfil: 'competitiva' },
        { letra: 'C', texto: 'Experimentar diferentes posições no campo.', perfil: 'exploradora' },
        { letra: 'D', texto: 'Jogar uma partida com as amigas.', perfil: 'uniao' },
        { letra: 'E', texto: 'Participar de uma tarde de brincadeiras com bola.', perfil: 'diversao' }
      ]
    },
    {
      estacao: 'ataque',
      fala: '* O que faria você voltar para o próximo treino?',
      opcoes: [
        { letra: 'A', texto: 'A vontade de descobrir mais.', perfil: 'exploradora' },
        { letra: 'B', texto: 'A companhia das pessoas.', perfil: 'uniao' },
        { letra: 'C', texto: 'A diversão que tive.', perfil: 'diversao' },
        { letra: 'D', texto: 'A vontade de me preparar para o futuro.', perfil: 'sonho' },
        { letra: 'E', texto: 'A emoção de uma nova disputa.', perfil: 'competitiva' }
      ]
    },
    {
      estacao: 'ponta',
      fala: '* Para você, o futebol pode ser...',
      opcoes: [
        { letra: 'A', texto: 'Uma grande diversão.', perfil: 'diversao' },
        { letra: 'B', texto: 'Um lugar para fazer amizades.', perfil: 'uniao' },
        { letra: 'C', texto: 'Uma aventura cheia de descobertas.', perfil: 'exploradora' },
        { letra: 'D', texto: 'Uma possibilidade de carreira.', perfil: 'sonho' },
        { letra: 'E', texto: 'Uma oportunidade de competir.', perfil: 'competitiva' }
      ]
    }
  ];

  root.Duda = root.Duda || {};
  root.Duda.Perguntas = Perguntas;
  if (typeof module !== 'undefined') module.exports = Perguntas;
})(typeof window !== 'undefined' ? window : globalThis);
