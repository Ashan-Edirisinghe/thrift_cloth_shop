// api/src/middleware/validate.js
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body: req.body,
    query: req.query,
    params: req.params
  });

  if (!result.success) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid input data',
        details: result.error.issues.map((issue) => ({
          field: issue.path.slice(1).join('.'),
          message: issue.message
        }))
      }
    });
  }

  req.validated = result.data;
  next();
};

module.exports = validate;