export function notFoundHandler(_req, res) {
  res.status(404).json({
    message: 'Endpoint tidak ditemukan.',
  });
}

export function errorHandler(err, _req, res, _next) {
  const statusCode = Number(err.statusCode) || 500;
  const message =
    statusCode >= 500
      ? 'Terjadi kesalahan pada server. Silakan coba lagi.'
      : err.message || 'Permintaan tidak dapat diproses.';

  if (statusCode >= 500) {
    console.error('[Error]', err);
  }

  res.status(statusCode).json({ message });
}
