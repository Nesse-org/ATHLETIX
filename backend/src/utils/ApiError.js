export class ApiError extends Error {
  constructor(statusCode, message, { code, errors } = {}) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;
    this.isOperational = true;
    Error.captureStackTrace?.(this, this.constructor);
  }
  static badRequest(msg = 'Noto‘g‘ri so‘rov', opts) { return new ApiError(400, msg, opts); }
  static unauthorized(msg = 'Avtorizatsiyadan o‘tilmagan', opts) { return new ApiError(401, msg, opts); }
  static forbidden(msg = 'Ruxsat yo‘q', opts) { return new ApiError(403, msg, opts); }
  static notFound(msg = 'Topilmadi', opts) { return new ApiError(404, msg, opts); }
  static conflict(msg = 'Ma’lumot allaqachon mavjud', opts) { return new ApiError(409, msg, opts); }
}
