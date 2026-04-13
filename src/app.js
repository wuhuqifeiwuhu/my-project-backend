/**
 * Express 应用工厂（创建并配置 app 实例）
 *
 * 为什么用 “createApp” 而不是直接在 server.js 里 new express()？
 * - 让 app 的组装逻辑可测试、可复用
 * - 让 server.js 保持“入口薄层”，专注于进程生命周期与启动
 */

const express = require("express");

const { requestLogger } = require("./middleware/requestLogger");
const { notFoundHandler } = require("./middleware/notFoundHandler");
const { errorHandler } = require("./middleware/errorHandler");
const { todoRouter } = require("./routes/todoRoutes");

function createApp() {
  const app = express();

  /**
   * CORS（跨域资源共享）中间件
   *
   * 产生问题的原因：
   * - 浏览器从 `http://localhost:1867` 调用远端 API 时属于跨域请求
   * - 对于带有自定义头或某些方法的请求，浏览器会先发送 OPTIONS 预检请求
   * - 如果后端不返回 `Access-Control-Allow-Origin` 等 CORS 响应头，浏览器会直接拦截
   *
   * 这里的策略：
   * - 默认允许所有来源（`*`），便于前后端联调
   * - 可通过环境变量 `CORS_ORIGIN` 覆盖（例如只允许某个域名）
   * - 显式处理 OPTIONS 预检，快速返回 204
   */
  const allowedOrigin = process.env.CORS_ORIGIN || "*";
  app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization, X-Requested-With"
    );
    res.setHeader("Access-Control-Max-Age", "600");

    // 预检请求直接返回，无需进入后续业务路由
    if (req.method === "OPTIONS") {
      res.status(204).end();
      return;
    }

    next();
  });

  /**
   * 解析 JSON 请求体。
   * - 客户端使用 application/json 发送 POST 时，req.body 才会有内容
   */
  app.use(express.json({ limit: "1mb" }));

  /**
   * 基础请求日志。
   * - 记录：method/path/status/duration/ip
   */
  app.use(requestLogger());

  /**
   * Todo List API 路由（按你的接口名/路径约定实现）
   */
  app.use("/api", todoRouter);

  /**
   * 404 处理：在所有路由都未匹配时触发
   */
  app.use(notFoundHandler());

  /**
   * 统一错误处理：将所有错误收敛到标准响应结构
   */
  app.use(errorHandler());

  return app;
}

module.exports = { createApp };

