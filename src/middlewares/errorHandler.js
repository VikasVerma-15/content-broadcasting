function notFound(_req, res) {
  res.status(404).json({ error: 'Not found' });
}

function errorHandler(err, _req, res, _next) {
  if (err && err.name === 'MulterError') {
    const status = 400;
    let message = err.message || 'Upload error';
    if (err.code === 'LIMIT_FILE_SIZE') message = 'File too large';
    if (err.code === 'LIMIT_UNEXPECTED_FILE') message = `Unexpected upload field: ${err.field || 'file'}`;
    if (err.code === 'LIMIT_FILE_COUNT') message = 'Only one file is allowed';
    return res.status(status).json({ error: message });
  }

  const status = Number(err.status || 500);
  const message = status >= 500 ? 'Internal server error' : (err.message || 'Request error');
  if (status >= 500) {
    // eslint-disable-next-line no-console
    console.error(err);
  }
  res.status(status).json({ error: message });
}

module.exports = { notFound, errorHandler };

