export function notFound(req, res) {
  res.status(404).json({ error: `No route for ${req.method} ${req.originalUrl}` });
}

// For everything else: a page.
export function pageNotFound(req, res) {
  res.status(404).render('404', { title: 'Page not found' });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'The request body is not valid JSON' });
  }
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: 'The book breaks a rule', details });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ error: `${err.path} cannot be "${err.value}"` });
  }

  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server' });
}
