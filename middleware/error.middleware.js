export const notFoundHandler = (req, res, next) => {
  res.status(404).render('errors/404', {
    pageTitle: 'Page Not Found - 404',
    metaDescription: 'The requested obituary or page could not be found on Obituary Management Platform.',
    path: req.originalUrl,
    baseUrl: process.env.BASE_URL || 'http://localhost:3000'
  });
};

export const errorHandler = (err, req, res, next) => {
  console.error('Server Error:', err);
  const statusCode = err.status || 500;
  res.status(statusCode).render('errors/500', {
    pageTitle: 'Server Error - 500',
    metaDescription: 'An unexpected server error occurred.',
    path: req.originalUrl,
    error: process.env.NODE_ENV === 'development' ? err : null,
    baseUrl: process.env.BASE_URL || 'http://localhost:3000'
  });
};
