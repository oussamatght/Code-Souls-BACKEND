const { badRequest } = require('../utils/httpError');

/**
 * validate({ body, params, query }) — each value is a zod schema.
 * Parsed (and stripped) values replace the originals on req.
 */
function validate(schemas) {
  return (req, res, next) => {
    for (const key of ['params', 'query', 'body']) {
      if (!schemas[key]) continue;
      const result = schemas[key].safeParse(req[key] ?? {});
      if (!result.success) {
        const issues = result.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message }));
        return next(badRequest(issues[0]?.message ? `${issues[0].path || key}: ${issues[0].message}` : 'Invalid input', issues));
      }
      if (key === 'query') req.validatedQuery = result.data; // req.query is read-only in Express 5
      else req[key] = result.data;
    }
    next();
  };
}

module.exports = validate;
