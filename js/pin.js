/* Autenticación PIN para el panel editorial */
let buf = '';
let eC  = 0;
let eTm = null;

/* Triple pulsación de E abre el modal */
document.addEventListener('keydown', e => {
  if (e.key.toLowerCase() !== 'e') return;
  eC++;
  clearTimeout(eTm);
  eTm = setTimeout(() => eC = 0, 600);
  if (eC >= 3) {
    eC = 0;
    if (document.getElementById('view-ed').classList.contains('active')) {
      lockEd();
    } else {
      buf = '';
      updD();
      document.getElementById('pe').textContent = '';
      document.getElementById('pov').classList.add('show');
    }
  }
});

function pk(k) {
  if (k === '←') { buf = buf.slice(0, -1); updD(); return; }
  if (buf.length >= 4) return;
  buf += k;
  updD();
  if (buf.length === 4) {
    setTimeout(() => {
      if (buf === PIN) {
        document.getElementById('pov').classList.remove('show');
        openEd();
      } else {
        document.getElementById('pe').textContent = 'PIN incorrecto';
        buf = '';
        updD();
      }
    }, 180);
  }
}

function updD() {
  for (let i = 0; i < 4; i++) {
    document.getElementById('d' + i).classList.toggle('on', i < buf.length);
  }
}
