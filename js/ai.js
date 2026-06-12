/* Integración con la API de Claude para generación de artículos y búsqueda de establecimientos */

async function aiArt() {
  const type = document.getElementById('aiat').value;
  const topic = document.getElementById('aitp').value;
  const btn = document.getElementById('aiab');
  const st  = document.getElementById('aias');
  btn.disabled = true;
  btn.textContent = '✍️ Redactando...';
  st.innerHTML = '<div class="ais ald">Conectando con la IA periodística...</div>';

  const tl = CN[type] || 'Artículo';
  const tp = topic ? `sobre: ${topic}` : 'sobre la noticia más relevante de hoy en España';
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        tools: [{ type: 'web_search_20250305', name: 'web_search' }],
        messages: [{
          role: 'user',
          content: `Eres un periodista joven y brillante. Escribe un ${tl.toLowerCase()} ${tp}. Estilo: frases cortas, ritmo ágil, datos con opinión informada. Busca en internet antes. Responde SOLO en JSON sin backticks: {"title":"titular","deck":"entradilla 1-2 frases","body":"cuerpo (mín 4 párrafos, separados por \\n\\n)"}`
        }]
      })
    });
    const d   = await r.json();
    const txt = d.content?.map(i => i.text || '').filter(Boolean).join('\n') || '';
    const art = JSON.parse(txt.replace(/```json|```/g, '').trim());
    const date = now.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
    arts.push({ id: nAI++, type, title: art.title || 'Sin título', deck: art.deck || '', body: art.body || '', date });
    st.innerHTML = `<div class="ais aok">✅ ${tl} publicado: "${art.title}"</div>`;
    renderEd();
  } catch(err) {
    st.innerHTML = `<div class="ais aer">❌ Error: ${err.message}</div>`;
  }
  btn.disabled = false;
  btn.textContent = '✍️ Redactar';
}

async function aiSrch() {
  const type = document.getElementById('ait2').value;
  const city = document.getElementById('aic2').value || 'Huelva';
  const btn  = document.getElementById('aisb');
  const st   = document.getElementById('ais2');
  btn.disabled = true;
  btn.textContent = '🔄 Buscando...';
  st.innerHTML = `<div class="ais ald">Buscando ${type === 'rest' ? 'restaurantes' : 'hoteles'} en ${city}...</div>`;

  const existing  = I.filter(i => i.type === type).map(i => i.name).join(', ');
  const criteria  = (type === 'rest' ? RC : HC).join(', ');
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        tools: [{ type: 'web_search_20250305', name: 'web_search' }],
        messages: [{
          role: 'user',
          content: `Busca los mejores ${type === 'rest' ? 'restaurantes' : 'hoteles'} de ${city} que NO estén en: ${existing}. Genera calificación editorial 0-10. SOLO JSON sin backticks: [{"name":"","city":"${city}","${type === 'rest' ? 'cuisine' : 'stars'}":"","price":"","score":8.5,"bestRev":"mejor reseña","worstRev":"peor reseña","cats":{${Array.from({length:10},(_,i)=>'"'+i+'":7').join(',')}}}]. Categorías: ${criteria}. Máx 5.`
        }]
      })
    });
    const d   = await r.json();
    const txt = d.content?.map(i => i.text || '').filter(Boolean).join('\n') || '';
    const ni  = JSON.parse(txt.replace(/```json|```/g, '').trim());
    let added = 0;
    if (Array.isArray(ni)) {
      ni.forEach(n => {
        if (n.name && !I.find(i => i.name === n.name)) {
          I.push({ id: Date.now() + (Math.random() * 999 | 0), type, ...n, links: {} });
          added++;
        }
      });
    }
    st.innerHTML = `<div class="ais aok">✅ +${added} añadidos en ${city}</div>`;
    renderEd();
  } catch(err) {
    st.innerHTML = `<div class="ais aer">❌ ${err.message}</div>`;
  }
  btn.disabled = false;
  btn.textContent = '🔍 Buscar';
}
