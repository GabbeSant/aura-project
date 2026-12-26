import { settings } from '../../src/settings.js';

const options = settings(import.meta.env);
const modal = document.querySelector('#apkModal');
const form = document.querySelector('form');
const contact = document.querySelector('[data-contact]');
if (contact && options.contact) {
  const link = document.createElement('a');
  link.href = 'mailto:' + options.contact;
  link.textContent = options.contact;
  contact.replaceChildren(link);
}

function enableDownload(auth) {
  const button = document.querySelector('#openModal');
  document.querySelector('#apkStatus').hidden = true;
  button.disabled = false;
  button.onclick = async () => {
    if (!auth.currentUser) {
      if (confirm('Você precisa estar logado para baixar o app. Deseja fazer login agora?'))
        location.href = 'login.html';
      return;
    }
    modal.querySelector('.download-link').href = options.apk;
    modal.showModal();
    const { default: qr } = await import('qrcode');
    modal.querySelector('img').src = await qr.toDataURL(options.apk, { width: 240 });
  };
  document.querySelector('#closeModal').onclick = () => modal.close();
  modal.onclick = (event) => {
    if (event.target === modal) modal.close();
  };
}

async function connect() {
  // Compatibilidade com as chamadas da equipe, sem chaves no repositório.
  const { default: firebase } = await import('firebase/compat/app');
  await Promise.all([import('firebase/compat/auth'), import('firebase/compat/firestore')]);
  const app = firebase.initializeApp(options.firebase);
  const auth = app.auth();
  const db = app.firestore();
  if (options.emulated) {
    auth.useEmulator('http://127.0.0.1:9099', { disableWarnings: true });
    db.useEmulator('127.0.0.1', 8180);
  }
  if (form?.id === 'editProfileForm') {
    const { profile } = await import('./profile.js');
    profile(firebase);
  } else {
    const { bindAccount } = await import('./auth.js');
    bindAccount(firebase, auth, db, options);
    for (const provider of ['google', 'facebook']) {
      const button = document.querySelector('.' + provider + '-btn');
      if (!button || !options[provider]) continue;
      button.hidden = false;
      button.tabIndex = 0;
      button.role = 'button';
      button.onkeydown = (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          button.click();
        }
      };
    }
  }
  if (form) {
    document.querySelector('.account-status').hidden = true;
    for (const field of form.querySelectorAll('input,button')) field.disabled = false;
  }
  if (modal && options.apk) enableDownload(auth);
}

if (form || modal) {
  if (options.firebase)
    connect().catch(() => {
      const notice = document.querySelector('.account-status');
      if (notice) notice.textContent = 'Não foi possível iniciar a conexão.';
    });
  else {
    for (const el of document.querySelectorAll('#forgotPasswordLink,#logoutBtn,#profileMenu')) el.hidden = true;
  }
}
