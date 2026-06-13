const { createClient } = require('@supabase/supabase-js');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method not allowed' };

  const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

  try {
    const { base64, filename, mimetype } = JSON.parse(event.body || '{}');
    const buffer = Buffer.from(base64, 'base64');
    const path = `articulos/${Date.now()}-${filename.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

    const { data, error } = await db.storage
      .from('imagenes')
      .upload(path, buffer, { contentType: mimetype, upsert: false });

    if (error) throw error;

    const { data: { publicUrl } } = db.storage.from('imagenes').getPublicUrl(data.path);
    return { statusCode: 200, body: JSON.stringify({ url: publicUrl }) };
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ error: e.message }) };
  }
};
