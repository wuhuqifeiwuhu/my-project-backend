/**
 * 轻量级日志工具（不引入额外依赖）
 *
 * 目标：
 * - 提供 info/warn/error/debug 等常用方法
 * - 输出结构化 JSON，便于在日志平台检索（即便这里只是 console）
 * - 统一加上时间戳与级别
 *
 * 说明：
 * - 生产项目可替换为更完善的 logger（例如 pino / winston）
 * - 这里不额外安装依赖，减少项目初始化成本
 */

function nowIso() {
  return new Date().toISOString();
}

function toSafeObject(extra) {
  if (!extra) return undefined;
  if (extra instanceof Error) {
    return { message: extra.message, stack: extra.stack };
  }
  return extra;
}

function write(level, message, extra) {
  const payload = {
    ts: nowIso(),
    level,
    message
  };

  const safeExtra = toSafeObject(extra);
  if (safeExtra !== undefined) payload.extra = safeExtra;

  const line = JSON.stringify(payload);

  // error 级别输出到 stderr；其他输出到 stdout
  if (level === "error") {
    console.error(line);
  } else {
    console.log(line);
  }
}

const logger = {
  info(message, extra) {
    write("info", message, extra);
  },
  warn(message, extra) {
    write("warn", message, extra);
  },
  error(message, extra) {
    write("error", message, extra);
  },
  debug(message, extra) {
    // 仅在开发环境输出 debug，避免线上噪音
    if (process.env.NODE_ENV !== "production") {
      write("debug", message, extra);
    }
  }
};

module.exports = { logger };

