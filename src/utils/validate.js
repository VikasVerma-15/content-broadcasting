function validate(schema) {
  return (req, _res, next) => {
    const parsed = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params
    });
    if (!parsed.success) {
      const message = parsed.error.issues.map((i) => i.message).join(', ');
      return next(Object.assign(new Error(message || 'Invalid input'), { status: 400 }));
    }
    req.validated = parsed.data;
    return next();
  };
}

module.exports = { validate };

