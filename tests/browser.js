// Exercita os dois builds estáticos em origens distintas, com Chrome local.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { configuration, createBridge } from '../integration-server/bridge.js';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const express = createRequire(new URL('../integration-server/package.json', import.meta.url))('express');
const root = resolve(import.meta.dirname, '..');
const out = resolve(root, 'tests/visual');
mkdirSync(out, { recursive: true });
const servers = [];
async function serve(app, port) {
  const server = app.listen(port, '127.0.0.1');
  servers.push(server);
  await once(server, 'listening');
}
const errors = [];
let browser;
let page;
try {
  if (process.argv[2] !== 'mobile')
    await serve(express().use(express.static(resolve(root, 'website/dist'))), 14175);
  if (process.argv[2] !== 'site') await serve(express().use(express.static(resolve(root, 'mobile/dist'))), 18081);
  const web = 'http://127.0.0.1:14175/';
  const app = 'http://127.0.0.1:18081/';
  if (process.argv[2] !== 'site') {
    const bridge = createBridge(configuration({ WEB_ORIGIN: app.slice(0, -1) }));
    await serve(bridge.app, 13001);
  }
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome', headless: true });
  page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  await page.route('http://127.0.0.1:3001/**', (r) =>
    r.continue({ url: r.request().url().replace(':3001/', ':13001/') }),
  );
  page.setDefaultTimeout(5500);
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });

  const sizes = [
    [360, 640],
    [390, 844],
    [430, 932],
    [768, 1024],
    [1024, 768],
    [1366, 768],
    [1920, 1080],
    [2560, 1440],
    [3440, 1440],
  ];
  const matrix = process.argv.includes('--matrix');
  const slug = (name) =>
    name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replaceAll(' ', '-');
  const resize = async (width, height) => {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(115);
    await page.evaluate(() => document.fonts.ready);
  };
  const check = async (name) => {
    const failures = await page.evaluate(() => {
      const issues = [];
      if (document.documentElement.scrollWidth > innerWidth + 1)
        issues.push([
          'document',
          document.documentElement.scrollWidth,
          ...[...document.querySelectorAll('body *')]
            .filter((el) => el.getBoundingClientRect().right > innerWidth + 1)
            .slice(0, 6)
            .map((el) => el.className?.baseVal || el.className || el.tagName),
        ]);
      for (const img of document.images) {
        if (img.hasAttribute('src') && img.complete && !img.naturalWidth) issues.push(img.src);
      }
      for (const el of document.querySelectorAll('[role=button],button,input,[role=heading]')) {
        if (el.closest('[aria-hidden=true]')) continue;
        const box = el.getBoundingClientRect();
        if (box.width && (box.left < -2 || box.right > innerWidth + 2)) issues.push(el.textContent.slice(0, 40));
      }
      return issues;
    });
    if (failures.length) {
      const issue = [name, page.viewportSize().width, failures];
      errors.push(issue);
      console.warn('layout', JSON.stringify(issue));
    }
  };
  const shot = async (name) => {
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(100);
    await check(name);
    await page.screenshot({ path: resolve(out, slug(name) + '.png') });
    if (matrix && !/^(cartas|carregamento|site-mobile|memoria|resultado|inicio-ELEFANTE)/.test(name)) {
      const base = page.viewportSize();
      for (const [width, height] of sizes) {
        await resize(width, height);
        await check(name);
        await page.screenshot({ path: resolve(out, 'matrix', slug(name) + '-' + width + '.jpg'), quality: 72 });
      }
      await resize(base.width, base.height);
      console.log('OK 9 tamanhos', name);
    }
  };
  if (process.argv[2] !== 'mobile') {
    await page.goto(web);
    await page.waitForLoadState('networkidle');
    await shot('site');
    await page.evaluate(() => {
      for (const img of document.images) img.loading = 'eager';
    });
    await page.evaluate(() => Promise.all([...document.images].map((img) => img.decode())));
    await page.screenshot({ path: resolve(out, 'completo.png'), fullPage: true });
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
    const accessibility = await page.evaluate(async () =>
      (await window.axe.run()).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    );
    console.log('axe', JSON.stringify(accessibility));
    assert.deepEqual(accessibility, []);
    await page.getByText('Jogos da Nocti').click();
    assert(await page.getByText('Jogo da velha').isVisible());
    await page.getByText('Jogos da Nocti').click();
    await page.evaluate(() => scrollTo(0, 0));
    await page.setViewportSize({ width: 390, height: 844 });
    await shot('site-mobile');
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.locator('#menu a[href="#app"]').click();
    await page.locator('#unavailable').waitFor();
    assert(await page.locator('#download').isHidden());
    await page.setViewportSize({ width: 320, height: 740 });
    for (const path of ['index', 'login', 'cadastro', 'perfil', 'privacidade', 'termos', 'excluir-dados']) {
      await page.goto(web + path + '.html');
      await page.waitForLoadState('networkidle');
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path);
      if (await page.locator('form').count()) assert(await page.locator('fieldset input').first().isDisabled());
    }
    await resize(1366, 768);
    for (const edition of ['', 'legacy/']) {
      for (const path of ['index', 'login', 'cadastro', 'perfil', 'privacidade', 'termos', 'excluir-dados']) {
        await page.goto(web + edition + path + '.html');
        await page.waitForLoadState('networkidle');
        const name = (edition ? 'legado-' : 'atual-') + path;
        await shot(name);
        if (edition && path === 'index') {
          await page.evaluate(() =>
            Promise.all(
              [...document.querySelectorAll('section')].map(async (el, i) => {
                await new Promise((done) => setTimeout(done, i * 550));
                el.scrollIntoView({ behavior: 'instant' });
              }),
            ),
          );
          await page.waitForTimeout(650);
          await page.screenshot({ path: resolve(out, 'legado-completo.png'), fullPage: true });
          await page.locator('nav a[href="#app"]').click();
          await page.waitForTimeout(1300);
          assert(await page.locator('#openModal').isDisabled());
          await page.locator('.return-current').click();
          await page.waitForURL(web + 'index.html');
          await page.getByRole('link', { name: 'Conheça a versão original — 2025' }).click();
          await page.waitForURL(web + 'legacy/index.html');
        }
        if (edition && (await page.locator('form').count()))
          assert(await page.locator('input').first().isDisabled());
      }
    }
    console.log('OK site • 14 páginas');
  }
  if (process.argv[2] !== 'site') {
    await page.setViewportSize({ width: 1366, height: 768 });
    page.on('dialog', (d) => d.accept());
    const button = (name) => page.getByRole('button', { name, exact: true }).last();
    const text = (name) => page.getByText(name, { exact: true }).last();
    const click = (name) => text(name).click();
    const back = async () => {
      await page
        .getByRole('button', { name: /Voltar$/ })
        .last()
        .click();
      await page.waitForTimeout(400);
    };
    await page.goto(app);
    await text('AURA').waitFor();
    await shot('carregamento');
    await text('Jogar').waitFor();
    await page.waitForTimeout(900);
    await shot('boas-vindas');
    await button('Jogar').tap();
    await button('Luno').waitFor();
    await shot('cartas');
    for (const [width, height] of [
      [360, 640],
      [390, 844],
      [430, 932],
      [768, 1024],
      [1024, 768],
      [1366, 768],
      [1920, 1080],
      [2560, 1440],
      [3440, 1440],
      [1366, 768],
    ]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(120);
      await shot('cartas-' + width);
    }
    await click('Gerar QR das cartas');
    await click('Mobi');
    await text('Mobi • Macaco').waitFor();
    await shot('qr');
    await back();
    const dir = resolve(root, 'mobile/assets/cards');
    const frames = readdirSync(dir).filter((file) => file.endsWith('.jpeg'));
    assert.equal(frames.length, 3);
    await page.evaluate(() => {
      navigator.mediaDevices.getUserMedia = async () => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 400;
        canvas.getContext('2d').fillRect(0, 0, 400, 400);
        return canvas.captureStream(5);
      };
    });
    await click('Ler QR Code');
    await button('Virar câmera').waitFor();
    await shot('camera');
    await click('Fechar câmera');
    for (const file of frames) {
      // Fonte sintética de vídeo, sem abrir a câmera do computador.
      const src = 'data:image/jpeg;base64,' + readFileSync(resolve(dir, file)).toString('base64');
      await page.evaluate((src) => {
        navigator.mediaDevices.getUserMedia = async () => {
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = 480;
          const ctx = canvas.getContext('2d');
          const image = new Image();
          image.src = src;
          await image.decode();
          const stream = canvas.captureStream(12);
          const draw = () => {
            if (!stream.active) return;
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, 480, 480);
            ctx.drawImage(image, 80, 80, 320, 320);
            requestAnimationFrame(draw);
          };
          draw();
          return stream;
        };
      }, src);
      await click('Ler QR Code');
      await button('Simular leitura RFID').waitFor();
      const expected = file.startsWith('mobi') ? 'Mobi' : file.startsWith('nocti') ? 'Nocti' : 'Luno';
      await page.getByRole('heading', { name: expected, exact: true }).waitFor();
      await page.waitForTimeout(300);
      await shot('qr-' + expected);
      await back();
    }
    console.log('OK leitor QR • três quadros sintéticos');
    const games = [
      ['Luno', 'JOGO DA MEMÓRIA', 'LEMBRANÇA DO ELEFANTE', 'ELEFANTE COMILÃO'],
      ['Mobi', 'PEGA BANANA', 'ALIMENTE O MACACO', 'CONTAGEM DE BANANAS'],
      ['Nocti', 'ADIVINHAÇÃO MÁGICA', 'TOQUE DA CORUJA', 'JOGO DA VELHA'],
    ];
    for (const [name, ...titles] of games) {
      await button(name).click();
      await button('Simular leitura RFID').waitFor();
      await page.waitForTimeout(300);
      await shot('leitura-' + name);
      await button('Simular leitura RFID').click();
      await text('APRENDER').waitFor();
      await page.waitForTimeout(850);
      await shot(name);
      await click('INFORMAÇÕES');
      await page.waitForTimeout(420);
      await shot('info-' + name);
      await button('Fechar informações').click();
      await page.waitForTimeout(420);
      await click('APRENDER');
      await text(titles[0]).waitFor();
      await page.waitForTimeout(450);
      await shot('menu-' + name);
      for (const title of titles) {
        await click(title);
        await page.waitForTimeout(400);
        await shot('inicio-' + title);
        if (title.startsWith('JOGO DA MEM')) {
          await shot('memoria');
          await button('Virar carta 1').tap();
          await button('Virar carta 3').click();
          await page.getByText(/LED simulado • vermelho/).waitFor();
          await shot('resultado-vermelho');
          await page.waitForTimeout(900);
          await button('Virar carta 1').click();
          await button('Virar carta 2').click();
          await page.getByText(/LED simulado • verde/).waitFor();
          await shot('resultado-verde');
          await click('Testar LEDs');
          await page.getByText(/LED simulado • verde e vermelho/).waitFor();
        } else if (title.startsWith('LEMBRAN')) {
          await click('JOGAR');
          const options = page.getByRole('button', { name: /Escolher figura/ });
          const target = await page.getByLabel('Modelo').locator('img').getAttribute('src');
          const sources = await options
            .locator('img')
            .evaluateAll((els) => els.map((el) => el.getAttribute('src')));
          await options.nth(sources.findIndex((value) => value !== target)).click();
          await button('Recomeçar').waitFor();
          await page.waitForTimeout(350);
          await shot('resultado-figuras');
          await button('Recomeçar').click();
          await page.waitForTimeout(400);
        } else if (title.startsWith('ELEFANTE')) {
          await button('Pegar fruta').click();
          await page.waitForTimeout(550);
          await text('10 / 200').waitFor();
        } else {
          await click('COMEÇAR');
          if (title === 'PEGA BANANA') {
            await click('ESQUERDA');
            await click('DIREITA');
            await page.waitForTimeout(1200);
          } else if (title.startsWith('ALIMENTE')) {
            await page.getByText(/^(Banana|Maçã|Manga|Laranja|Uva|Morango|Melancia|Pêssego)$/).click();
            await page.getByText(/Muito bem/).waitFor();
          } else if (title.startsWith('CONTAGEM')) {
            await page
              .getByRole('button', { name: /Responder/ })
              .first()
              .click();
            await page.getByText(/Isso!|Opa!/).waitFor();
            await shot('resultado-contagem');
          } else if (title.startsWith('ADIVINHA')) {
            await page.getByPlaceholder('1 a 100').fill('101');
            await click('TENTAR');
            await page.getByText(/Digite um número/).waitFor();
          } else if (title.startsWith('TOQUE')) {
            await button('Tocar em Nocti').click();
            await text('1').waitFor();
          } else {
            await button('Casa 1').tap();
            await page.waitForTimeout(650);
            await shot('resultado-tabuleiro');
            await click('NOVO JOGO');
          }
        }
        console.log('OK', title);
        await shot('jogo-' + title);
        if (title === 'TOQUE DA CORUJA') {
          await button('Jogar novamente').waitFor({ timeout: 12000 });
          await shot('resultado-nocti');
        }
        // Opcional para apresentações e revisões de telas de resultado.
        if (process.argv.includes('--finish') && title !== 'TOQUE DA CORUJA') {
          let restart = 'Jogar novamente';
          if (title.startsWith('JOGO DA MEM')) {
            for (let card = 3; card <= 12; card++) await button('Virar carta ' + card).click();
            restart = 'Jogar Novamente';
          } else if (title.startsWith('LEMBRAN')) {
            for (let round = 1; round <= 5; round++) {
              const target = await page.getByLabel('Modelo').locator('img').getAttribute('src');
              const options = page.getByRole('button', { name: /Escolher figura/ });
              const sources = await options
                .locator('img')
                .evaluateAll((images) => images.map((img) => img.getAttribute('src')));
              const position = sources.indexOf(target);
              assert(position >= 0);
              await options.nth(position).click();
              if (round < 5) await text(round + 1 + ' / 5').waitFor();
            }
          } else if (title.startsWith('ELEFANTE')) {
            for (let points = 20; points <= 200; points += 10) {
              await button('Pegar fruta').tap();
              await text(points + ' / 200').waitFor();
            }
          } else if (title === 'PEGA BANANA') {
            restart = 'Jogar Novamente';
            await button(restart).waitFor({ timeout: 55000 });
          } else if (title.startsWith('ALIMENTE') || title.startsWith('CONTAGEM')) {
            restart = 'Jogar de Novo';
            const counting = title.startsWith('CONTAGEM');
            await page.waitForTimeout(1700);
            for (let step = 0; step < 10; step++) {
              if (await button(restart).isVisible()) break;
              if (counting) {
                const total = await page.getByLabel('Banana', { exact: true }).count();
                assert(total >= 1 && total <= 9, total);
                await button('Responder ' + total).click();
              } else {
                await page.getByText(/^(Banana|Maçã|Manga|Laranja|Uva|Morango|Melancia|Pêssego)$/).click();
              }
              await page.waitForTimeout(2150);
            }
          } else if (title.startsWith('ADIVINHA')) {
            let low = 1,
              high = 100;
            while (low <= high) {
              const value = Math.floor((low + high) / 2);
              await page.getByPlaceholder('1 a 100').fill(String(value));
              await button('TENTAR').click();
              await page.waitForTimeout(190);
              if (await button(restart).isVisible()) break;
              if (await page.getByText(/Tente um número MAIOR/).isVisible()) low = value + 1;
              else high = value - 1;
            }
          } else {
            for (let move = 0; move < 5; move++) {
              if (await button(restart).isVisible()) break;
              await page.getByRole('button', { name: /Casa /, disabled: false }).first().click();
              await page.waitForTimeout(900);
            }
          }
          await button(restart).waitFor();
          await page.waitForTimeout(450);
          await shot('resultado-' + title);
          await button(restart).click();
          await page.waitForTimeout(450);
          console.log('OK resultado', title);
        }
        await back();
      }
      await back();
      await back();
    }
  }
  assert.deepEqual(errors, []);
} catch (e) {
  if (page && !page.isClosed()) {
    console.error((await page.locator('body').innerText()).slice(-500));
    await page.screenshot({ path: resolve(out, 'error.png') });
  }
  throw e;
} finally {
  await browser?.close();
  for (const server of servers) server.close();
}
