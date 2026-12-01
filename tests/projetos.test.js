'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = path.resolve(__dirname, '..');

function extrairBlocoCss(css, seletor) {
  const escapado = seletor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`^\\s*${escapado}\\s*\\{([^}]*)\\}`, 'm');
  const m = css.match(re);
  return m ? m[1] : null;
}

describe('Página Outros Projetos — botões alinhados no mesmo nível', () => {
  it('renderiza os cards de projetos dentro de .grade-cards com botão .btn', () => {
    const html = fs.readFileSync(path.join(RAIZ, 'projetos.html'), 'utf8');

    assert.match(html, /<div[^>]*id="lista-projetos"[^>]*class="[^"]*\bgrade-cards\b[^"]*"/);
    assert.match(html, /card\.className\s*=\s*['"]card['"]/);
    assert.match(html, /link\.className\s*=\s*['"]btn btn-contorno['"]/);
    assert.match(html, /link\.textContent\s*=\s*['"]Acessar projeto['"]/);
  });

  it('CSS transforma .grade-cards > .card em coluna flex e alinha .btn na base sem esticar largura', () => {
    const css = fs.readFileSync(path.join(RAIZ, 'css/base.css'), 'utf8');

    const cardFlex = extrairBlocoCss(css, '.grade-cards > .card');
    assert.ok(cardFlex, 'deve definir .grade-cards > .card');
    assert.match(cardFlex, /display\s*:\s*flex/);
    assert.match(cardFlex, /flex-direction\s*:\s*column/);

    const cardBtn = extrairBlocoCss(css, '.grade-cards > .card > .btn');
    assert.ok(cardBtn, 'deve definir .grade-cards > .card > .btn');
    assert.match(cardBtn, /margin-top\s*:\s*auto/);
    assert.match(cardBtn, /align-self\s*:\s*flex-start/);
  });
});
