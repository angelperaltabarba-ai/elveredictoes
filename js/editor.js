/* Panel editorial: renderizado, acordeón y alta manual de artículos */

function renderEd() {
  document.getElementById('arted').innerHTML = arts.length
    ? arts.sort((a, b) => b.id - a.id).map(a => `
        <div class="ac">
          <div class="acH" onclick="tog('ae${a.id}')">
            <span><strong class="sf">${a.title || '(Sin título)'}</strong>
              <span class="sn" style="font-size:.58rem;color:var(--ik3)">${CN[a.type] || ''} · ${a.date || ''}</span>
            </span>
            <button class="bs" style="color:var(--red);border-color:var(--red)"
              onclick="event.stopPropagation();arts=arts.filter(x=>x.id!==${a.id});renderEd()">✕</button>
          </div>
          <div class="acB" id="ae${a.id}">
            <div class="fgd">
              <div class="fg"><label>Título</label><input value="${esc(a.title)}" oninput="arts.find(x=>x.id===${a.id}).title=this.value"></div>
              <div class="fg"><label>Tipo</label>
                <select oninput="arts.find(x=>x.id===${a.id}).type=this.value">
                  <option value="articulo"${a.type === 'articulo' ? ' selected' : ''}>Artículo</option>
                  <option value="cronica"${a.type === 'cronica' ? ' selected' : ''}>Crónica</option>
                  <option value="editorial"${a.type === 'editorial' ? ' selected' : ''}>Editorial</option>
                </select>
              </div>
              <div class="fg fu"><label>Entradilla</label><input value="${esc(a.deck || '')}" oninput="arts.find(x=>x.id===${a.id}).deck=this.value"></div>
              <div class="fg fu"><label>Cuerpo</label><textarea rows="6" oninput="arts.find(x=>x.id===${a.id}).body=this.value">${esc(a.body)}</textarea></div>
              <div class="fg"><label>Fecha</label><input value="${esc(a.date || '')}" oninput="arts.find(x=>x.id===${a.id}).date=this.value"></div>
            </div>
          </div>
        </div>`).join('')
    : '<p class="sn" style="font-size:.72rem;color:var(--ik3)">Sin artículos. Usa la IA o crea uno manual.</p>';

  document.getElementById('ested').innerHTML = I.sort((a, b) => b.score - a.score).map(it => `
    <div class="ac">
      <div class="acH" onclick="tog('e${it.id}')">
        <span style="font-size:.82rem"><strong>${it.name}</strong>
          <span style="color:var(--ik3)">${it.city} · ${it.score}</span>
        </span>
        <button class="bs" style="color:var(--red);border-color:var(--red)"
          onclick="event.stopPropagation();I=I.filter(x=>x.id!==${it.id});renderEd()">✕</button>
      </div>
      <div class="acB" id="e${it.id}">
        <div class="fgd">
          <div class="fg"><label>Nombre</label><input value="${esc(it.name)}" oninput="I.find(x=>x.id===${it.id}).name=this.value"></div>
          <div class="fg"><label>Ciudad</label><input value="${esc(it.city)}" oninput="I.find(x=>x.id===${it.id}).city=this.value"></div>
          <div class="fg"><label>Nota IA</label><input type="number" step="0.1" min="0" max="10" value="${it.score}" oninput="I.find(x=>x.id===${it.id}).score=parseFloat(this.value)||0"></div>
          <div class="fg"><label>Precio</label><input value="${esc(it.price || '')}" oninput="I.find(x=>x.id===${it.id}).price=this.value"></div>
          <div class="fg fu"><label>Mejor reseña</label><textarea oninput="I.find(x=>x.id===${it.id}).bestRev=this.value">${esc(it.bestRev || '')}</textarea></div>
          <div class="fg fu"><label>Peor reseña</label><textarea oninput="I.find(x=>x.id===${it.id}).worstRev=this.value">${esc(it.worstRev || '')}</textarea></div>
        </div>
      </div>
    </div>`).join('');
}

function tog(id) {
  document.getElementById(id)?.classList.toggle('open');
}

function addArt() {
  const d = now.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  arts.push({ id: nAI++, type: 'articulo', title: '', deck: '', body: '', date: d });
  renderEd();
}
