// Example Vercel serverless function for contact form
export default async function handler(req, res){
  if(req.method !== 'POST') return res.status(405).end();
  const { name, email, company, role, summary, time, website } = req.body || {};
  if(website) return res.status(200).json({ ok: true }); // honeypot
  if(!name || !email) return res.status(400).json({ error: 'Missing fields' });

  // Forward to Zapier if configured
  try{
    if(process.env.ZAPIER_WEBHOOK_URL){
      await fetch(process.env.ZAPIER_WEBHOOK_URL, {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({name,email,company,role,summary,time,ts:Date.now(),source:'website'})
      });
    }
  }catch(e){ /* ignore but continue */ }

  return res.status(200).json({ ok: true });
}
