import { ApiError } from '../utils/ApiError.js';

export function formatZodIssues(error) {
  return error.issues.map((issue) => ({
    field: issue.path.join('.') || 'form',
    message: issue.message,
  }));
}

/**
 * Validates request input with a Zod schema and exposes the parsed result on
 * `req.validated`. Keeps the original request objects untouched.
 */
export function validate(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      return next(ApiError.unprocessable('Please check the highlighted fields and try again.', { errors: formatZodIssues(result.error) }));
    }
    req.validated = result.data;
    return next();
  };
}

export function validateQuery(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.query ?? {});
    if (!result.success) {
      return next(ApiError.unprocessable('Invalid query parameters.', { errors: formatZodIssues(result.error) }));
    }
    req.validatedQuery = result.data;
    return next();
  };
}
