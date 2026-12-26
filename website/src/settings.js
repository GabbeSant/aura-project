export function settings(env) {
  const emulated = env.DEV === true && env.VITE_USE_EMULATORS === 'true';
  const firebase = emulated ? {
    apiKey:'demo-only', projectId:'demo-aura', authDomain:'localhost', appId:'1:123:web:demo',
  } : {
    apiKey: env.VITE_FIREBASE_API_KEY,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: env.VITE_FIREBASE_PROJECT_ID,
    appId: env.VITE_FIREBASE_APP_ID,
  };
  const email = env.VITE_CONTACT_EMAIL?.trim();
  const contact = /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(email || '') ? email : null;
  const link = env.VITE_APK_URL;
  const url = URL.canParse(link) ? new URL(link) : null;
  return {
    firebase: Object.values(firebase).every(Boolean) ? firebase : null,
    emulated,
    google: env.VITE_GOOGLE_LOGIN === 'true',
    facebook: env.VITE_FACEBOOK_LOGIN === 'true',
    apk: url?.protocol === 'https:' && !url.username && !url.password ? url.href : null,
    contact,
  };
}
