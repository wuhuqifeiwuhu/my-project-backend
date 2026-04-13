/**
 * 统一错误处理中间件
 *
 * 目标：
 * - 将系统内部错误与业务校验错误统一转换为 JSON 输出
 * - 返回固定结构：{ success: false, message, details? }
 * - 在非生产环境下可返回 stack 以便调试
 */

const { logger } = require("./logger");

function errorHandler() {
  // eslint-disable-next-line no-unused-vars
  return (err, req, res, _next) => {
    const statusCode = Number.isInteger(err?.statusCode) ? err.statusCode : 500;

    // 记录错误日志（包含请求信息便于追踪）
    logger.error("Request Error", {
      method: req.method,
      path: req.originalUrl || req.url,
      statusCode,
      message: err?.message,
      stack: err?.stack
    });

    const body = {
      success: false,
      message: err?.message || "Internal Server Error"
    };

    // 可选：带上额外详情（比如校验失败原因）
    if (err?.details !== undefined) {
      body.details = err.details;
    }

    // 开发环境额外返回 stack，方便调试（生产环境不暴露内部信息）
    if (process.env.NODE_ENV !== "production" && err?.stack) {
      body.stack = err.stack;
    }

    res.status(statusCode).json(body);
  };
}

module.exports = { errorHandler };

