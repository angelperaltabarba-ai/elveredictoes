const { createClient } = require('@supabase/supabase-js');

const supabase = () => createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

exports.handler = async (event) => {
  const db = supabase();
  try {
    if (event.httpMethod === 'GET') {
      const { data, error } = await db.from('items').select('*').order('score', { ascending: false });
      if (error) throw error;
      return { statusCode: 200, body: JSON.stringify(data) };
    }
    if (event.httpMethod === 'POST') {
      const body = JSON.parse(event.body || '{}');
      const { data, error } = await db.from('items').insert(body).select().single();
      if (error) throw error;
      return { statusCode: 201, body: JSON.stringify(data) };
    }
    if (event.httpMethod === 'PUT') {
      const { id, ...fields } = JSON.parse(event.body || '{}');
      const { data, error } = await db.from('items').update(fields).eq('id', id).select().single();
      if (error) throw error;
      return { statusCode: 200, body: JSON.stringify(data) };
    }
    if (event.httpMethod === 'DELETE') {
      const id = event.queryStringParameters?.id;
      const { error } = await db.from('items').delete().eq('id', id);
      if (error) throw error;
      return { statusCode: 200, body: JSON.stringify({ ok: true }) };
    }
    return { statusCode: 405, body: 'Method not allowed' };
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ error: e.message }) };
  }
};
