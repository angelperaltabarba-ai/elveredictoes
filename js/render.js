/* Renderizado de vistas: portada, secciones, tarjetas y artículos */

/* --- PORTADA --- */
function renderHome() {
  const feat = arts.sort((a, b) => b.id - a.id)[0];
  document.getElementById('hfeat').innerHTML = feat
    ? `<div style="cursor:pointer" onclick="openArt(${feat.id})">
        <div class="art-k">${CN[feat.type] || ''}</div>
        <h2 class="sf" style="font-size:1.6rem;line-height:1.1;margin-bottom:.4rem">${feat.title}</h2>
        ${feat.deck ? `<p style="font-style:italic;color:var(--ik2);margin-bottom:.5rem">${feat.deck}</p>` : ''}
        <p style="font-size:.85rem;color:var(--ik3);line-height:1.7">${(feat.body || '').substring(0, 250)}...</p>
        <div class="sn" style="font-size:.52rem;color:var(--ik3);margin-top:.5rem">Ángel Peralta · ${feat.date || 'Hoy'}</div>
      </div>`
    : '';

  const crons = arts.filter(a => a.type === 'cronica').slice(-3).reverse();
  document.getElementById('hcron').innerHTML = crons.length
    ? crons.map(a => `<div style="padding:.5rem 0;border-bottom:1px solid var(--bd);cursor:pointer" onclick="openArt(${a.id})">
        <div class="sf" style="font-size:.9rem;line-height:1.2">${a.title}</div>
        <div class="sn" style="font-size:.5rem;color:var(--ik3);margin-top:2px">${a.date || ''}</div>
      </div>`).join('')
    : '';

  const edits = arts.filter(a => a.type === 'editorial').slice(-3).reverse();
  document.getElementById('hedit').innerHTML = edits.length
    ? edits.map(a => `<div style="padding:.5rem 0;border-bottom:1px solid var(--bd);cursor:pointer" onclick="openArt(${a.id})">
        <div class="sf" style="font-size:.9rem;line-height:1.2">${a.title}</div>
        <div class="sn" style="font-size:.5rem;color:var(--ik3);margin-top:2px">${a.date || ''}</div>
      </div>`).join('')
    : '';

  const rests  = I.filter(i => i.type === 'rest').sort((a, b) => b.score - a.score).slice(0, 5);
  const hotels = I.filter(i => i.type === 'hotel').sort((a, b) => b.score - a.score).slice(0, 5);
  document.getElementById('hrest').innerHTML  = rests.map((r, i) => rkH(r, i + 1)).join('');
  document.getElementById('hhotel').innerHTML = hotels.map((h, i) => rkH(h, i + 1)).join('');
}

function rkH(it, n) {
  const lb   = cL(it.type);
  const cats = it.cats || {};
  const top  = Object.entries(cats).sort(([,a],[,b]) => b - a).slice(0, 2).map(([k]) => lb[k]);
  const low  = Object.entries(cats).sort(([,a],[,b]) => a - b).slice(0, 1).map(([k]) => lb[k]);
  return `<div class="rr" onclick="cT='${it.type}';cC='Todas';goSec('${it.type}')">
    <div class="rn">${n}</div>
    <div class="rsc ${scC(it.score)}">${it.score}</div>
    <div class="ri">
      <div class="rnm">${it.name}</div>
      <div class="rmt">${it.city} · ${it.cuisine || it.stars + '★'} · ${it.price || ''}</div>
      <div style="display:flex;gap:3px;flex-wrap:wrap;margin-top:2px">
        ${top.map(c => `<span class="sn" style="font-size:.48rem;background:#D1FAE5;color:#065F46;padding:1px 5px;border-radius:2px">▲ ${c}</span>`).join('')}
        ${low.map(c => `<span class="sn" style="font-size:.48rem;background:#FEE2E2;color:#991B1B;padding:1px 5px;border-radius:2px">▼ ${c}</span>`).join('')}
      </div>
    </div>
  </div>`;
}

/* --- SECCIÓN --- */
function renderSec() {
  const isArt = ['articulos', 'cronicas', 'editoriales'].includes(cT);
  if (isArt) { renderArtSec(); return; }

  const its      = I.filter(i => i.type === cT).sort((a, b) => b.score - a.score);
  const cities   = ['Todas', ...new Set(its.map(i => i.city))];
  const filtered = cC === 'Todas' ? its : its.filter(i => i.city === cC);
  const title    = cT === 'rest' ? 'Restaurantes' : 'Hoteles';

  document.getElementById('view-sec').innerHTML = `
    <div class="shd">
      <button class="sbk" onclick="goHome()">← Portada</button>
      <h2 class="st">${title}</h2>
    </div>
    <div class="flt">${cities.map(c => `<button class="fb${c === cC ? ' on' : ''}" onclick="cC='${c}';renderSec()">${c}</button>`).join('')}</div>
    <div class="sw"><div class="grd">${filtered.map(cdH).join('')}</div></div>`;
}

function renderArtSec() {
  const typeMap = { articulos: 'articulo', cronicas: 'cronica', editoriales: 'editorial' };
  const type    = typeMap[cT];
  const its     = arts.filter(a => a.type === type).sort((a, b) => b.id - a.id);
  const titles  = { articulos: 'Artículos', cronicas: 'Crónicas', editoriales: 'Editoriales' };

  document.getElementById('view-sec').innerHTML = `
    <div class="shd">
      <button class="sbk" onclick="goHome()">← Portada</button>
      <h2 class="st">${titles[cT] || cT}</h2>
    </div>
    <div class="sw">${its.length
      ? its.map(a => `<div class="art-c" onclick="openArt(${a.id})">
          <div class="art-k">${CN[a.type] || ''}</div>
          <div class="art-t">${a.title}</div>
          <p class="art-e">${(a.body || '').substring(0, 150)}...</p>
          <div class="art-m">${a.date || ''}</div>
        </div>`).join('')
      : '<p class="sn" style="font-size:.78rem;color:var(--ik3);text-align:center;padding:2rem">Sin publicaciones. Usa la IA periodística en el editor.</p>'
    }</div>`;
}

/* --- TARJETA DE ESTABLECIMIENTO --- */
function cdH(it) {
  const lb   = cL(it.type);
  const cats = it.cats || {};
  const top3 = Object.entries(cats).sort(([,a],[,b]) => b - a).slice(0, 3);
  const low2 = Object.entries(cats).sort(([,a],[,b]) => a - b).slice(0, 2);
  const isGood = it.score >= 8;
  const mQ   = encodeURIComponent(it.name + ', ' + it.city);
  const lks  = [];
  if (it.links?.book) lks.push(`<a class="clka" href="${it.links.book}" target="_blank">Booking</a>`);
  if (it.links?.trip) lks.push(`<a class="clka" href="${it.links.trip}" target="_blank">TripAdvisor</a>`);
  if (it.links?.fork) lks.push(`<a class="clka" href="${it.links.fork}" target="_blank">TheFork</a>`);

  return `<div class="cd">
    <div class="cd-t">
      <div>
        <div class="cn">${it.name}</div>
        <div class="cl sn">📍 ${it.city}</div>
      </div>
      <div class="csc ${scC(it.score)}">${it.score}</div>
    </div>
    <div class="ctg">
      ${it.cuisine ? `<span class="tg g">${it.cuisine}</span>` : ''}
      <span class="tg">${it.price || ''}</span>
      ${it.stars ? `<span class="tg">${'★'.repeat(it.stars)}</span>` : ''}
    </div>
    <div class="sn" style="font-size:.52rem;color:var(--ik3);margin:.4rem 0">
      ${top3.map(([k,v]) => `<span style="margin-right:5px"><span style="color:var(--grn)">▲</span> ${lb[k]}:${v}</span>`).join('')}<br>
      ${low2.map(([k,v]) => `<span style="margin-right:5px"><span style="color:var(--red)">▼</span> ${lb[k]}:${v}</span>`).join('')}
    </div>
    ${it.bestRev || it.worstRev ? `<div class="rw">
      ${isGood && it.bestRev  ? `<div class="rwh rwg">✦ Mejor reseña</div><div class="rwbd">"${it.bestRev}"</div>` : ''}
      ${!isGood && it.worstRev ? `<div class="rwh rwb">✦ Peor reseña</div><div class="rwbd">"${it.worstRev}"</div>` : ''}
      ${isGood && it.worstRev  ? `<div class="rwh rwb">✦ Pero ojo…</div><div class="rwbd">"${it.worstRev}"</div>` : ''}
    </div>` : ''}
    ${lks.length ? `<div class="clk">${lks.join('')}</div>` : ''}
    <div class="cmp"><iframe src="https://maps.google.com/maps?q=${mQ}&output=embed" loading="lazy"></iframe></div>
  </div>`;
}

/* --- LEER ARTÍCULO --- */
function openArt(id) {
  const a = arts.find(x => x.id === id);
  if (!a) return;
  sv('art');
  const bH = (a.body || '').split('\n').filter(p => p.trim()).map(p => `<p>${p}</p>`).join('');
  document.getElementById('view-art').innerHTML = `
    <div class="aw">
      <button class="sbk" onclick="goHome()">← Portada</button>
      <div class="art-k" style="margin-top:1rem">${CN[a.type] || ''}</div>
      <h1 class="ah1">${a.title}</h1>
      ${a.deck ? `<div class="adk">${a.deck}</div>` : ''}
      <div class="ameta sn">Ángel Peralta Barba · ${a.date || 'Hoy'}</div>
      <div class="abdy">${bH}</div>
    </div>`;
}
