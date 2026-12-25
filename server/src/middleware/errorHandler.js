// eslint-disable-next-line no-unused-vars
module.exports = (err, req, res, next) => {
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'This record already exists' });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }
  const status = err.status || 500;
  if (status === 500) console.error(err);
  const body = { error: status === 500 ? 'Something went wrong on the server' : err.message };
  if (err.details) body.details = err.details;
  res.status(status).json(body);
};
