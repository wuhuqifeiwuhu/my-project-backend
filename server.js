/**
 * 应用启动入口（进程入口文件）
 *
 * 设计目标：
 * - 保持入口足够“薄”：只负责加载配置、创建 Express 实例、连接数据库、启动 HTTP 服务
 * - 业务逻辑尽量下沉到 routes/controllers/models 中，便于维护与扩展
 */

const http = require("http");

const { createApp } = require("./src/app");
const { connectMongo } = require("./src/config/db");
const { logger } = require("./src/middleware/logger");

/**
 * 从环境变量读取端口号。
 * - 为兼容当前项目的默认启动方式（原 hello_world.js 使用 8080），这里保持默认 8080
 */
const PORT = Number.parseInt(process.env.PORT || "8080", 10);

async function bootstrap() {
  // 1) 创建 Express App（挂载路由/中间件）
  const app = createApp();

  // 2) 连接 MongoDB（使用 Mongoose）
  await connectMongo();

  // 3) 通过 http.createServer 启动，便于未来拓展 WebSocket 等能力
  const server = http.createServer(app);

  server.listen(PORT, "0.0.0.0", () => {
    logger.info(`Server running at http://0.0.0.0:${PORT}/`);
  });

  // 4) 兜底：处理未捕获异常/Promise 拒绝，避免进程“静默死亡”
  process.on("unhandledRejection", (reason) => {
    logger.error("Unhandled Rejection", { reason });
  });

  process.on("uncaughtException", (err) => {
    logger.error("Uncaught Exception", { message: err?.message, stack: err?.stack });
  });
}

bootstrap().catch((err) => {
  // 启动阶段发生错误通常是致命的（例如数据库连不上）
  logger.error("Bootstrap failed", { message: err?.message, stack: err?.stack });
  process.exitCode = 1;
});

