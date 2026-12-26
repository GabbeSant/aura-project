import { test } from 'node:test';
import assert from 'node:assert/strict';
import { settings } from './src/settings.js';
import { readFileSync } from 'node:fs';

test('apresentação sem conta, download ou contato por padrão', () => {
  const env = settings({ VITE_FIREBASE_PROJECT_ID: 'demo-aura' });
  assert.equal(env.firebase, null);
  assert.equal(env.contact, null);
  assert.equal(env.apk, null);
  assert.equal(env.google, false);
  assert.equal(settings({ VITE_USE_EMULATORS: 'true', DEV: false }).firebase, null);
});
test('download aceita só HTTPS sem credenciais na URL', () => {
  for (const bad of ['http://example.org/a.apk', 'javascript:alert(1)', 'https://user@example.org', 'abc'])
    assert.equal(settings({ VITE_APK_URL: bad }).apk, null);
  const url = 'https://example.org/aura.apk';
  assert.equal(settings({ VITE_APK_URL: url }).apk, url);
});
test('duas edições independentes com idioma e título', () => {
  for (const file of [
    'index.html',
    'login.html',
    'cadastro.html',
    'perfil.html',
    'termos.html',
    'privacidade.html',
    'excluir-dados.html',
    'src/main.js',
    'src/auth.js',
    ...[
      'index.html',
      'login.html',
      'cadastro.html',
      'perfil.html',
      'termos.html',
      'privacidade.html',
      'excluir-dados.html',
      'backend/firebase.js',
      'backend/auth.js',
      'backend/profile.js',
    ].map((file) => 'legacy/' + file),
  ]) {
    const source = readFileSync(new URL(file, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /\/api\/|EXPO_PUBLIC|integration-server/);
    if (file.endsWith('.html')) {
      assert.match(source, /lang="pt-BR"/);
      assert.match(source, /<title>.+<\/title>/);
    }
  }
});
