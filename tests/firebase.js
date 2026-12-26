// Executar somente via Firebase Emulator Suite com o projeto descartável demo-aura.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

assert.equal(process.env.FIRESTORE_EMULATOR_HOST, '127.0.0.1:8180');
assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST, '127.0.0.1:9099');
const root = fileURLToPath(new URL('../website/', import.meta.url));
const require = createRequire(new URL('../website/package.json', import.meta.url));
const { createServer } = await import(pathToFileURL(require.resolve('vite')));
process.env.VITE_USE_EMULATORS = 'true';
process.env.VITE_APK_URL = 'https://example.org/teste.apk';
const vite = await createServer({ root, server: { host: '127.0.0.1', port: 5180, strictPort: true } });
let browser;
try {
  await vite.listen();
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
  const page = await browser.newPage();
  page.setDefaultTimeout(12000);
  page.on('pageerror', (e) => console.error(e.message));
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === '127.0.0.1') return route.continue();
    return route.abort();
  });
  const home = 'http://127.0.0.1:5180/';
  const name = page.locator('[name=displayName]');
  const email = page.locator('[name=email]');
  const password = page.locator('[name=password]');
  const next = page.locator('[name=newPassword]');
  const submit = () => page.locator('fieldset .button').click();
  const user = 'visitante' + Date.now() + '@example.org';
  await page.goto(home + 'cadastro.html');
  await name.fill('Visitante');
  await email.fill(user);
  await next.fill('senha-local-123');
  await submit();
  await page.waitForURL('**/index.html');
  await page.locator('#qr canvas').waitFor();
  assert.equal(await page.locator('#download').getAttribute('href'), process.env.VITE_APK_URL);
  await page.getByText('Perfil', { exact: true }).click();
  await page.waitForFunction(() => document.querySelector('[name=displayName]')?.value === 'Visitante');
  await name.fill('Novo nome');
  await password.fill('senha-local-123');
  await next.fill('senha-local-456');
  await submit();
  await page.getByText('Perfil atualizado.').waitFor();
  await page.locator('#logout').click();
  await page.waitForURL('**/login.html');
  await email.fill(user);
  await page.locator('#forgot').click();
  await page.getByText(/receberá as instruções/).waitFor();
  await password.fill('senha-local-456');
  await submit();
  await page.waitForURL('**/index.html');
  await page.getByText('Perfil', { exact: true }).click();
  await page.waitForFunction(() => document.querySelector('[name=displayName]')?.value === 'Novo nome');
  // O site de 2025 usa o SDK de compatibilidade. Use uma conta própria
  // para conferir o fluxo acadêmico sem depender da sessão da edição atual.
  const legacy = home + 'legacy/';
  const legacyUser = 'academico' + Date.now() + '@example.org';
  await page.goto(legacy + 'cadastro.html');
  await page.locator('#name').fill('Turma AURA');
  await page.locator('#signupEmail').fill(legacyUser);
  await page.locator('#signupPassword').fill('senha-local-123');
  await page.locator('button[type=submit]').click();
  await page.waitForURL(legacy + 'login.html');
  await page.locator('#email').fill(legacyUser);
  await page.locator('#password').fill('senha-local-123');
  await page.locator('button[type=submit]').click();
  await page.waitForURL(legacy + 'index.html');
  await page.getByText('Turma AURA').waitFor();
  await page.locator('#openModal').click();
  await page.waitForFunction(() => document.querySelector('.qrcode-img')?.naturalWidth > 0);
  assert.equal(await page.locator('.download-link').getAttribute('href'), process.env.VITE_APK_URL);
  await page.keyboard.press('Escape');
  await page.locator('#profileBtn').click();
  await page.locator('#alterarDados').click();
  await page.waitForFunction(() => document.querySelector('#editName')?.value === 'Turma AURA');
  await page.locator('#editName').fill('Turma de 2025');
  await page.locator('#currentPassword').fill('senha-local-123');
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('button[type=submit]').click();
  await page.waitForURL(legacy + 'index.html');
  await page.getByText('Turma de 2025').waitFor();
  await page.locator('#profileBtn').click();
  await page.locator('#logoutBtn').click();
  await page.waitForURL(legacy + 'login.html');
  console.log('OK legado • cadastro, login, perfil, APK/QR e saída');
  const endpoint = 'http://127.0.0.1:8180/v1/projects/demo-aura/databases/(default)/documents/users';
  const login = await fetch(
    'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: user, password: 'senha-local-456', returnSecureToken: true }),
    },
  );
  const { idToken, localId } = await login.json();
  const headers = { Authorization: 'Bearer ' + idToken };
  const own = endpoint + '/' + localId;
  assert.equal((await fetch(own, { headers })).status, 200);
  assert.equal((await fetch(own)).status, 403);
  assert.equal((await fetch(endpoint + '/outro', { headers })).status, 403);
  assert.equal((await fetch(endpoint, { headers })).status, 403);
  assert.equal(
    (
      await fetch(own + '?updateMask.fieldPaths=role', {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: { role: { stringValue: 'admin' } } }),
      })
    ).status,
    403,
  );
  console.log('OK emuladores • cadastro, APK/QR, perfil, senha, saída, login, persistência e regras');
} finally {
  await browser?.close();
  await vite.close();
}
