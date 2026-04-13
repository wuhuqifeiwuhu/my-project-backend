/**
 * 一个小型的 HTTP 错误封装类
 *
 * 用途：
 * - 业务校验失败时 throw new HttpError(400, "xxx")
 * - 资源不存在时 throw new HttpError(404, "Not Found")
 *
 * 这样 errorHandler 可以根据 statusCode 返回正确的 HTTP 状态码。
 */

class HttpError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.name = "HttpError";
    this.statusCode = statusCode;
    if (details !== undefined) this.details = details;
  }
}

module.exports = { HttpError };

