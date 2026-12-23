export function requireApiKey(req, res, next) {
  if (req.method === 'GET') {
    return next();
  }
  const key = req.get('x-api-key');
  if (!key) {
    // 401: who are you? No key was sent.
    return res.status(401).json({ error: 'Send your API key in the x-api-key header' });
  }
  if (key !== process.env.API_KEY) {
    // 403: a key was sent, but it is not the right one.
    return res.status(403).json({ error: 'That API key is not valid' });
  }
  next();
}
