export function profile(firebase) {

    // Verifica login
    firebase.auth().onAuthStateChanged(user => {
      if (!user) {
        window.location.href = 'login.html';
        return;
      }

      // Preenche e-mail (somente leitura)
      document.getElementById('editEmail').value = user.email || '';

      // Preenche nome do Firestore
      firebase.firestore().collection('users').doc(user.uid).get()
        .then(doc => {
          if (doc.exists) {
            document.getElementById('editName').value = doc.data().name || '';
          } else {
            document.getElementById('editName').value = user.displayName || '';
          }
        }).catch(() => alert("Não foi possível carregar o perfil."));
    });

    // Logout → home
    document.getElementById('logoutBtn')?.addEventListener('click', async () => {
      await firebase.auth().signOut();
      window.location.href = 'index.html';
    });

    // Salvar perfil (SEM alterar e-mail)
    document.getElementById('editProfileForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const user = firebase.auth().currentUser;
      if (!user) return;

      const newName = document.getElementById('editName').value.trim();
      const currentPassword = document.getElementById('currentPassword').value;
      const newPassword = document.getElementById('editPassword').value;

      try {
        // 🔑 Reautentica com senha atual
        const credential = firebase.auth.EmailAuthProvider.credential(user.email, currentPassword);
        await user.reauthenticateWithCredential(credential);

        // 🔒 Atualiza senha (se fornecida)
        if (newPassword) {
          await user.updatePassword(newPassword);
        }

        // 👤 Atualiza nome no Firestore e displayName
        await firebase.firestore().collection('users').doc(user.uid).set({ name: newName }, { merge: true });
        await user.updateProfile({ displayName: newName });

        alert('Perfil atualizado com sucesso!');
        window.location.href = 'index.html';

      } catch (err) {

        let msg = 'Não foi possível salvar. ';
        if (err.code === 'auth/wrong-password') {
          msg += 'Senha atual incorreta.';
        } else if (err.code === 'auth/requires-recent-login') {
          msg += 'Sua sessão expirou. Faça login novamente.';
        } else {
          msg += 'Tente novamente.';
        }
        alert(msg);
      }
    });

}
