import { initializeApp } from 'firebase/app';
import {
  getAuth, connectAuthEmulator, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  GoogleAuthProvider, FacebookAuthProvider, signInWithPopup, signOut, sendPasswordResetEmail,
  EmailAuthProvider, reauthenticateWithCredential, updatePassword, updateProfile,
} from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore/lite';

export async function setup(config) {
  const app = initializeApp(config.firebase);
  const auth = getAuth(app);
  const db = getFirestore(app);
  if (config.emulated) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099');
    connectFirestoreEmulator(db, '127.0.0.1', 8180);
  }
  const account = document.querySelector('#account');
  if (account) {
    onAuthStateChanged(auth, user => {
      account.href = user ? './perfil.html' : './login.html';
      account.querySelector('span').textContent = user ? 'Perfil' : 'Entrar';
    });
    return;
  }
  const form = document.querySelector('form');
  const fields = form.elements;
  const group = form.querySelector('fieldset');
  const action = form.dataset.action;
  const notice = document.querySelector('#notice');
  const message = text => { notice.textContent = text; };
  const reference = user => doc(db, 'users', user.uid);
  const home = () => location.assign('./index.html');
  async function save(user, name, create) {
    if (create) {
      await setDoc(reference(user), { name, email: user.email, createdAt: serverTimestamp() });
    } else {
      await setDoc(reference(user), { name }, { merge:true });
    }
  }
  let busy = false;
  async function run(callback) {
    if (busy) return;
    busy = true;
    group.disabled = true;
    message('Aguarde…');
    try {
      await callback();
    } catch (error) {
      const messages = {
        'auth/invalid-credential': 'Confira o e-mail e a senha.',
        'auth/too-many-requests': 'Aguarde alguns minutos antes de tentar novamente.',
        'auth/weak-password': 'Escolha uma senha mais forte.',
        'auth/popup-closed-by-user': 'Entrada cancelada.',
        'auth/network-request-failed': 'Verifique sua conexão.',
      };
      message(messages[error.code] || 'Não foi possível concluir a operação. Confira seus dados e tente novamente.');
    } finally {
      busy = false;
      group.disabled = false;
    }
  }
  async function ensureProfile(user, name) {
    try {
      const profile = await getDoc(reference(user));
      if (!profile.exists()) await save(user, name || 'Visitante', true);
      home();
    } catch {
      message('Você entrou, mas o perfil não foi salvo. Abra Meu perfil pelo início para tentar novamente.');
    }
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    const email = fields.email.value.trim();
    const password = fields.password?.value;
    const name = fields.displayName?.value.trim();
    run(async () => {
      if (action === 'login') {
        await signInWithEmailAndPassword(auth, email, password);
        return home();
      }
      if (action === 'signup') {
        const { user } = await createUserWithEmailAndPassword(auth, email, fields.newPassword.value);
        return ensureProfile(user, name);
      }
      const user = auth.currentUser;
      const next = fields.newPassword.value;
      if (next) {
        if (!password) return message('Informe a senha atual para definir uma nova.');
        await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));
        await updatePassword(user, next);
        fields.password.value = fields.newPassword.value = '';
      }
      try {
        const old = await getDoc(reference(user));
        await save(user, name, !old.exists());
        await updateProfile(user, {displayName:name});
        message('Perfil atualizado.');
      } catch {
        message((next ? 'Senha alterada. ' : '') + 'Não foi possível confirmar a atualização do perfil.');
      }
    });
  });
  message('');
  if (action === 'profile') {
    const logout = document.querySelector('#logout');
    logout.addEventListener('click', async () => {
      try { await signOut(auth); } catch { message('Não foi possível sair.'); }
    });
    onAuthStateChanged(auth, async user => {
      if (!user) return location.replace('./login.html');
      logout.hidden = false;
      fields.email.value = user.email || '';
      document.querySelector('#credentials').hidden = !user.providerData.some(p => p.providerId === 'password');
      try {
        const profile = await getDoc(reference(user));
        fields.displayName.value = profile.data()?.name || user.displayName || '';
        group.disabled = false;
      } catch { message('Não foi possível abrir o perfil. Recarregue a página para tentar novamente.'); }
    });
    return;
  }
  group.disabled = false;
  if (action !== 'login') return;
  document.querySelector('#forgot').addEventListener('click', () => {
    if (!fields.email.reportValidity()) return;
    run(async () => {
      try { await sendPasswordResetEmail(auth, fields.email.value.trim()); }
      catch (error) { if (error.code !== 'auth/user-not-found') throw error; }
      message('Se houver uma conta compatível, você receberá as instruções por e-mail.');
    });
  });
  for (const [id, Provider] of [['google', GoogleAuthProvider], ['facebook', FacebookAuthProvider]]) {
    if (!config[id]) continue;
    const button = document.getElementById(id);
    button.hidden = false;
    button.addEventListener('click', () => run(async () => {
      const {user} = await signInWithPopup(auth, new Provider());
      await ensureProfile(user, user.displayName?.slice(0, 80));
    }));
  }
}
