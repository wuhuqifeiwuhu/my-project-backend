/**
 * 请求日志中间件
 *
 * 输出内容示例：
 * - method: GET
 * - path: /api/get-todo
 * - status: 200
 * - durationMs: 3
 * - ip: 10.0.0.1
 *
 * 说明：
 * - 这里不使用第三方 morgan，仅用轻量实现满足“基本日志”需求
 */

const { logger } = require("./logger");

function requestLogger() {
  return (req, res, next) => {
    const start = Date.now();

    res.on("finish", () => {
      const durationMs = Date.now() - start;

      logger.info("HTTP Access", {
        method: req.method,
        path: req.originalUrl || req.url,
        status: res.statusCode,
        durationMs,
        ip:
          req.headers["x-forwarded-for"] ||
          req.socket?.remoteAddress ||
          req.ip ||
          "unknown"
      });
    });

    next();
  };
}

module.exports = { requestLogger };

