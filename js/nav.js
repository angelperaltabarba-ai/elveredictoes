/* Navegación entre vistas (SPA de página única) */

function sv(id) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById('view-' + id).classList.add('active');
  window.scrollTo(0, 0);
  document.querySelectorAll('.mn').forEach(m => m.classList.remove('on'));
}

function goHome() {
  sv('home');
  document.getElementById('mn-home').classList.add('on');
  renderHome();
}

function goSec(t) {
  sv('sec');
  cT = t;
  cC = 'Todas';
  const m = document.getElementById('mn-' + t);
  if (m) m.classList.add('on');
  renderSec();
}

function openEd() {
  sv('ed');
  renderEd();
}

function lockEd() {
  goHome();
}
