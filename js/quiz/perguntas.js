(function (root) {
  'use strict';

  var Perguntas = [
    {
      estacao: 'tecnico',
      fala: '* Ei, caloura! O apito vai soar. Qual é o seu plano assim que pisar no gramado?',
      opcoes: [
        { texto: 'Fechar o gol com chave dupla!', classe: 'paredao' },
        { texto: 'Ninguém passa da minha linha!', classe: 'xerifa' },
        { texto: 'Ler o campo e pifar o time!', classe: 'maestra' },
        { texto: 'Correr pro ataque e guardar!', classe: 'artilheira' }
      ]
    },
    {
      estacao: 'goleiro',
      fala: '* Pênalti decisivo aos 49 do segundo tempo! O coração dispara... o que você faz?',
      opcoes: [
        { texto: 'Organizo o rebote na área!', classe: 'xerifa' },
        { texto: 'Encaro a batedora e salto!', classe: 'paredao' },
        { texto: 'Já me preparo pro contra-ataque!', classe: 'artilheira' },
        { texto: 'Aviso o canto pra goleira!', classe: 'maestra' }
      ]
    },
    {
      estacao: 'zaga',
      fala: '* A rival vem driblando em alta velocidade na sua direção! Como você responde?',
      opcoes: [
        { texto: 'Cerco e forço o passe errado!', classe: 'maestra' },
        { texto: 'Roubo a bola e já saio voando!', classe: 'artilheira' },
        { texto: 'Fecho o ângulo como muralha!', classe: 'paredao' },
        { texto: 'Dou o bote limpo na bola!', classe: 'xerifa' }
      ]
    },
    {
      estacao: 'meio',
      fala: '* A bola caiu nos seus pés no meio do caos. Três marcadoras vêm aí! E agora?',
      opcoes: [
        { texto: 'Chapéu nela e parto pro gol!', classe: 'artilheira' },
        { texto: 'Enfio um passe mágico no vazio!', classe: 'maestra' },
        { texto: 'Protejo com o corpo e seguro!', classe: 'xerifa' },
        { texto: 'Recuo seguro pra nossa defesa.', classe: 'paredao' }
      ]
    },
    {
      estacao: 'ataque',
      fala: '* Último lance da partida! Você tá na cara do gol com a bola quicando. Vai!',
      opcoes: [
        { texto: 'Rolo pro lado pra quem tá livre!', classe: 'maestra' },
        { texto: 'Bomba no ângulo sem dó!', classe: 'artilheira' },
        { texto: 'Seguro a posse e garanto o 1x0!', classe: 'paredao' },
        { texto: 'Brigo pela sobra até o apito!', classe: 'xerifa' }
      ]
    }
  ];

  root.Duda = root.Duda || {};
  root.Duda.Perguntas = Perguntas;
  if (typeof module !== 'undefined') module.exports = Perguntas;
})(typeof window !== 'undefined' ? window : globalThis);
