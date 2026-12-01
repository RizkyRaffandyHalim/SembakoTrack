import { AppError } from '../utils/appError.js';

export function validateBody(schema) {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return next(
        new AppError(firstIssue?.message || 'Data permintaan tidak valid.', 400)
      );
    }
    req.body = parsed.data;
    return next();
  };
}
