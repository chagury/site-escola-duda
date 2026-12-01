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

describe('Página Agendar aula — coluna centralizada com card', () => {
  it('estrutura agendar.html com bloco centralizado, cabeçalho, card no formulário e botão 100%', () => {
    const html = fs.readFileSync(path.join(RAIZ, 'agendar.html'), 'utf8');

    assert.match(html, /<main[^>]*class="[^"]*\bagendar-main\b[^"]*"/);
    assert.match(html, /<section[^>]*class="[^"]*\bagendar-secao\b[^"]*"/);
    assert.match(html, /<div[^>]*class="[^"]*\bagendar-bloco\b[^"]*"/);
    assert.match(html, /<div[^>]*class="[^"]*\bagendar-cabecalho\b[^"]*">[\s\S]*?<h1>Agendar aula<\/h1>/);
    assert.match(html, /<form[^>]*id="form-agendar"[^>]*class="[^"]*\bformulario\b[^"]*\bcard\b[^"]*\bagendar-card\b[^"]*"/);
    assert.match(html, /<button[^>]*type="submit"[^>]*class="[^"]*\bbtn\b[^"]*\bbtn-primario\b[^"]*\bbtn-bloco\b[^"]*"/);

    for (const id of ['nome', 'idade', 'dia', 'horario', 'resultado-whatsapp', 'link-whatsapp-gerado']) {
      assert.match(html, new RegExp(`id="${id}"`), `deve preservar #${id}`);
    }
  });

  it('CSS centraliza .agendar-bloco e .agendar-cabecalho mantendo campos alinhados à esquerda e botão 100%', () => {
    const css = fs.readFileSync(path.join(RAIZ, 'css/base.css'), 'utf8');

    const mainBloco = extrairBlocoCss(css, '.agendar-main');
    assert.ok(mainBloco, 'deve definir .agendar-main');
    assert.match(mainBloco, /display\s*:\s*flex/);

    const secaoBloco = extrairBlocoCss(css, '.agendar-secao');
    assert.ok(secaoBloco, 'deve definir .agendar-secao');
    assert.match(secaoBloco, /flex\s*:\s*1/);

    const bloco = extrairBlocoCss(css, '.agendar-bloco');
    assert.ok(bloco, 'deve definir .agendar-bloco');
    assert.match(bloco, /max-width\s*:\s*560px/);
    assert.match(bloco, /margin-inline\s*:\s*auto/);

    const cabecalho = extrairBlocoCss(css, '.agendar-cabecalho');
    assert.ok(cabecalho, 'deve definir .agendar-cabecalho');
    assert.match(cabecalho, /text-align\s*:\s*center/);

    const card = extrairBlocoCss(css, '.agendar-card');
    assert.ok(card, 'deve definir .agendar-card');
    assert.match(card, /text-align\s*:\s*left/);

    const btnBloco = extrairBlocoCss(css, '.btn-bloco');
    assert.ok(btnBloco, 'deve definir .btn-bloco');
    assert.match(btnBloco, /width\s*:\s*100%/);
  });

  it('main em coluna flex estica seção única (main > :only-child) até o rodapé sem faixa vazia', () => {
    const css = fs.readFileSync(path.join(RAIZ, 'css/base.css'), 'utf8');

    const mainGlobal = extrairBlocoCss(css, 'main');
    assert.ok(mainGlobal, 'deve definir seletor main');
    assert.match(mainGlobal, /flex\s*:\s*1/);
    assert.match(mainGlobal, /display\s*:\s*flex/);
    assert.match(mainGlobal, /flex-direction\s*:\s*column/);

    const filhoUnico = extrairBlocoCss(css, 'main > :only-child');
    assert.ok(filhoUnico, 'deve definir main > :only-child');
    assert.match(filhoUnico, /flex\s*:\s*1/);
  });
});
