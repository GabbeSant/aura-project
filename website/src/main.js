import './site.css';
import { settings } from './settings.js';

const config = settings(import.meta.env);
const $ = selector => document.querySelector(selector);
const toggle = $('.toggle');
if (toggle) {
  const open = () => toggle.getAttribute('aria-expanded') === 'true';
  const close = () => toggle.setAttribute('aria-expanded', 'false');
  toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', String(!open())));
  document.addEventListener('click', event => { if (!toggle.contains(event.target)) close(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && open()) { close(); toggle.focus(); }
  });
}

if (config.contact && $('[data-contact]')) {
  const link = $('[data-contact]');
  link.href = 'mailto:' + config.contact;
  link.hidden = false;
  if ($('[data-missing]')) $('[data-missing]').hidden = true;
}

if (config.apk && $('#download')) {
  const link = $('#download');
  link.href = config.apk;
  link.hidden = false;
  $('#unavailable').hidden = true;
  import('qrcode').then(async ({default: qr}) => {
    await qr.toCanvas($('#qr canvas'), config.apk, {width:200, margin:4});
    $('#qr').hidden = false;
    $('#app-owl').hidden = true;
  }).catch(() => { /* O link continua disponível sem o QR. */ });
}

const notice = $('#notice');
if (config.firebase && (notice || $('#account'))) {
  import('./auth.js').then(({ setup }) => setup(config)).catch(() => {
    if (notice) notice.textContent = 'Não foi possível conectar ao serviço de contas.';
  });
} else if (notice) {
  notice.textContent = 'As contas estão desativadas nesta versão. Você pode explorar o site sem entrar.';
}
