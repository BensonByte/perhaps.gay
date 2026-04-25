export function apiError(res, status, message, extra = {}) {
  const body = { error: message, ...extra };
  return res.status(status).json(body);
}

export function apiSuccess(res, status = 200, data = {}) {
  return res.status(status).json(data);
}
