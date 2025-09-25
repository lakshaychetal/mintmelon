exports.handler = async (event) => {
  if(event.httpMethod !== 'POST'){
    return { statusCode: 405, body: '' };
  }
  const body = JSON.parse(event.body || '{}');
  const { name, email, website } = body;
  if(website){ return { statusCode: 200, body: JSON.stringify({ ok: true }) }; }
  if(!name || !email){ return { statusCode: 400, body: JSON.stringify({ error: 'Missing fields' }) }; }

  try{
    if(process.env.ZAPIER_WEBHOOK_URL){
      await fetch(process.env.ZAPIER_WEBHOOK_URL, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({...body, ts:Date.now(), source:'website'}) });
    }
  }catch(e){ /* ignore for user experience */ }

  return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ok: true }) };
};
