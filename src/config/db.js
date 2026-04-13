/**
 * MongoDB 连接模块（Mongoose）
 *
 * 约定：
 * - 使用单例连接：整个进程只需要连接一次
 * - 使用 async/await：让启动流程（server.js）能用 try/catch 统一捕获
 */

const mongoose = require("mongoose");
const { logger } = require("../middleware/logger");

/**
 * 数据库连接字符串：
 * - 优先读取环境变量 MONGODB_URI（便于不同环境切换）
 * - 如果没有设置环境变量，则使用题目给定的连接方式作为默认值
 *
 * 注意：
 * - 这里包含账号密码属于“敏感信息”。生产环境建议改为环境变量注入。
 */
const DEFAULT_MONGODB_URI =
  "mongodb://root:02D1Yll26Z459brv@test-db-mongodb.ns-sshrrn35.svc:27017";

function getMongoUri() {
  return process.env.MONGODB_URI || DEFAULT_MONGODB_URI;
}

async function connectMongo() {
  const uri = getMongoUri();

  /**
   * Mongoose 连接选项：
   * - serverSelectionTimeoutMS：避免网络不通时无限等待
   */
  const options = {
    serverSelectionTimeoutMS: 10_000
  };

  logger.info("Connecting to MongoDB...", {
    // 避免把密码打印到日志里：只打印主机信息（粗略脱敏）
    uri: uri.replace(/\/\/([^:]+):([^@]+)@/, "//$1:***@")
  });

  await mongoose.connect(uri, options);

  logger.info("MongoDB connected", {
    host: mongoose.connection?.host,
    name: mongoose.connection?.name
  });

  /**
   * 监听连接级别事件，便于排查问题
   */
  mongoose.connection.on("error", (err) => {
    logger.error("MongoDB connection error", { message: err?.message, stack: err?.stack });
  });

  mongoose.connection.on("disconnected", () => {
    logger.warn("MongoDB disconnected");
  });

  return mongoose.connection;
}

module.exports = { connectMongo };

