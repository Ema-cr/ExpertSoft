function authMiddleware(req, res, next) {
  const publicRoutes = [
    '/clients',
    '/transaction'
  ];

  if (
    req.method === 'GET' &&
    publicRoutes.some(route => req.path.startsWith(route))
  ) {
    return next();
  }

  if (!req.session || !req.session.user) {
    return res.status(401).json({ message: 'No autorizado' });
  }
  next();
}

module.exports = authMiddleware;