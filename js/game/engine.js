(function (root) {
  'use strict';

  var LARGURA = 320;
  var ALTURA = 240;

  function mover(pos, alvo, vel, dt) {
    var dx = alvo.x - pos.x;
    var dy = alvo.y - pos.y;
    var dist = Math.hypot(dx, dy);

    if (dist === 0) {
      return { x: alvo.x, y: alvo.y, chegou: true };
    }

    var passo = vel * dt;
    if (passo <= 0) {
      return { x: pos.x, y: pos.y, chegou: false };
    }

    if (passo >= dist) {
      return { x: alvo.x, y: alvo.y, chegou: true };
    }

    var razao = passo / dist;
    return {
      x: pos.x + dx * razao,
      y: pos.y + dy * razao,
      chegou: false
    };
  }

  function cliqueNoAlvo(clique, alvo) {
    if (!clique || !alvo || typeof alvo.raio !== 'number' || alvo.raio < 0) {
      return false;
    }
    var dx = clique.x - alvo.x;
    var dy = clique.y - alvo.y;
    return Math.hypot(dx, dy) <= alvo.raio;
  }

  function lerpCamera(atual, destino, t) {
    var fator = Math.max(0, Math.min(1, t));
    return atual + (destino - atual) * fator;
  }

  function criarLoop(canvas, atualizar, desenhar) {
    var ctx = null;
    if (canvas) {
      canvas.width = LARGURA;
      canvas.height = ALTURA;
      if (canvas.style) {
        canvas.style.imageRendering = 'pixelated';
      }
      if (typeof canvas.getContext === 'function') {
        ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
        }
      }
    }

    var raf = typeof root.requestAnimationFrame === 'function'
      ? root.requestAnimationFrame.bind(root)
      : function (cb) {
        return setTimeout(function () { cb(Date.now()); }, 16);
      };

    var caf = typeof root.cancelAnimationFrame === 'function'
      ? root.cancelAnimationFrame.bind(root)
      : function (id) {
        clearTimeout(id);
      };

    var ativo = true;
    var ultimoTempo = null;
    var frameId = null;

    function tick(agora) {
      if (!ativo) return;

      var ts = typeof agora === 'number' ? agora : Date.now();
      var dt = ultimoTempo === null ? 0 : Math.min(Math.max((ts - ultimoTempo) / 1000, 0), 0.1);
      ultimoTempo = ts;

      if (typeof atualizar === 'function') {
        atualizar(dt);
      }
      if (!ativo) return;

      if (typeof desenhar === 'function') {
        desenhar(ctx);
      }
      if (!ativo) return;

      frameId = raf(tick);
    }

    frameId = raf(tick);

    return {
      parar: function () {
        if (!ativo) return;
        ativo = false;
        if (frameId !== null) {
          caf(frameId);
          frameId = null;
        }
      }
    };
  }

  var api = {
    LARGURA: LARGURA,
    ALTURA: ALTURA,
    mover: mover,
    cliqueNoAlvo: cliqueNoAlvo,
    lerpCamera: lerpCamera,
    criarLoop: criarLoop
  };

  root.Duda = root.Duda || {};
  root.Duda.Engine = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
