/* Constantes globales */
const PIN = null; // panel cerrado: ningún código lo abre
const CN  = { articulo: 'Artículo', cronica: 'Crónica', editorial: 'Editorial' };
const RC  = ['Calidad comida','Presentación','Servicio','Ambiente','Precio-calidad','Limpieza','Bebidas','Originalidad','Espera','General'];
const HC  = ['Limpieza','Cama','Ubicación','Personal','Desayuno','Precio-calidad','Ruido','Instalaciones','WiFi','General'];

/* Estado de artículos y IA */
let arts = [];
let nAI  = 1;

/* Estado de sección activa */
let cT = 'rest';
let cC = 'Todas';

/* Helpers */
function scC(s) { return s >= 8.5 ? 'sh' : s >= 7 ? 'sm' : 'sl2'; }
function cL(t)  { return t === 'rest' ? RC : HC; }
function esc(s) { return String(s || '').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }

/* Fecha en cabecera */
const now = new Date();
document.getElementById('mhd').textContent = now
  .toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  .replace(/^\w/, c => c.toUpperCase());

/* Tiempo actual (Open-Meteo, Huelva) */
(async () => {
  try {
    const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=37.26&longitude=-6.95&current_weather=true');
    const d = await r.json();
    const t  = d.current_weather.temperature;
    const ic = { 0:'☀️', 1:'🌤️', 2:'⛅', 3:'☁️', 45:'🌫️', 51:'🌦️', 61:'🌧️', 95:'⛈️' };
    document.getElementById('mhw').innerHTML = `${ic[d.current_weather.weathercode] || '🌡️'} ${t}°C · Huelva`;
  } catch(e) {}
})();
