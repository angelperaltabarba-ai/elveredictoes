async function callClaude(apiKey, messages) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: 'claude-haiku-4-5-20251001', max_tokens: 2000, tools: [{ type: 'web_search_20250305', name: 'web_search' }], messages })
  });
  if (!r.ok) { const err = await r.json().catch(() => ({})); throw new Error(err.error?.message || `HTTP ${r.status}`); }
  return r.json();
}

const RC = ['Calidad comida','Presentación','Servicio','Ambiente','Precio-calidad','Limpieza','Bebidas','Originalidad','Espera','General'];
const HC = ['Limpieza','Cama','Ubicación','Personal','Desayuno','Precio-calidad','Ruido','Instalaciones','WiFi','General'];

exports.handler = async (event) => {
  // Apagada: usaba la clave de Claude sin pedir permiso a quien la llamaba. Antes de quitar esta línea, exigir una sesión comprobada en el servidor.
  return { statusCode: 403, body: JSON.stringify({ error: 'Función desactivada' }) };

  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method not allowed' };
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return { statusCode: 500, body: JSON.stringify({ error: 'ANTHROPIC_API_KEY no configurada' }) };
  const { type, city, existing } = JSON.parse(event.body || '{}');
  const isRest = type === 'rest';
  const criteria = (isRest ? RC : HC).join(', ');
  const catsTemplate = Array.from({ length: 10 }, (_, i) => `"${i}":7`).join(',');
  const typeField = isRest ? '"cuisine":"tipo cocina"' : '"stars":4';
  const prompt = `Busca los mejores ${isRest?'restaurantes':'hoteles'} de ${city} que NO estén en: ${existing||'ninguno'}. SOLO JSON sin backticks: [{"name":"","city":"${city}",${typeField},"price":"€€","score":8.5,"bestRev":"","worstRev":"","cats":{${catsTemplate}}}]. Categorías: ${criteria}. Máx 5.`;
  let messages = [{ role: 'user', content: prompt }];
  let finalText = '';
  try {
    for (let i = 0; i < 6; i++) {
      const d = await callClaude(apiKey, messages);
      if (d.stop_reason === 'tool_use') {
        const toolResults = d.content.filter(b => b.type === 'tool_use').map(b => ({ type: 'tool_result', tool_use_id: b.id, content: '' }));
        messages.push({ role: 'assistant', content: d.content });
        messages.push({ role: 'user', content: toolResults });
      } else { finalText = d.content.filter(b => b.type === 'text').map(b => b.text).join('\n'); break; }
    }
    const items = JSON.parse(finalText.replace(/```json|```/g, '').trim());
    return { statusCode: 200, body: JSON.stringify(items) };
  } catch (e) { return { statusCode: 500, body: JSON.stringify({ error: e.message }) }; }
};
