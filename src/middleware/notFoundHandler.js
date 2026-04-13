/**
 * 404 处理中间件
 *
 * 注意：
 * - 该中间件必须放在所有路由之后
 * - 这里用统一的 JSON 结构返回，便于前端统一处理
 */

function notFoundHandler() {
  // eslint-disable-next-line no-unused-vars
  return (req, res, _next) => {
    res.status(404).json({
      success: false,
      message: "Not Found",
      path: req.originalUrl || req.url
    });
  };
}

module.exports = { notFoundHandler };

