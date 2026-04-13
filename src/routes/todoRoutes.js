/**
 * Todo API 路由
 *
 * 根据题目要求实现 4 个接口：
 * 1) GET  /api/get-todo         查询所有待办事项
 * 2) POST /api/add-todo         添加新的待办事项
 * 3) POST /api/update-todo/:id  根据 id 取反 isCompleted
 * 4) POST /api/del-todo/:id     根据 id 删除待办事项
 *
 * 兼容性补充：
 * - 题目中 “/api/update-todo/ 参数: id” 没明确写 path 还是 body。
 *   本实现优先从 path 参数读取 :id，同时也兼容从 body/query 的 id 读取。
 */

const express = require("express");
const mongoose = require("mongoose");

const { Todo } = require("../models/Todo");
const { HttpError } = require("../utils/httpError");

const todoRouter = express.Router();

/**
 * 从请求中提取 id：
 * - 优先：req.params.id（RESTful 推荐）
 * - 其次：req.body.id（兼容部分前端写法）
 * - 再次：req.query.id（兼容查询参数传参）
 */
function pickId(req) {
  return req?.params?.id || req?.body?.id || req?.query?.id;
}

/**
 * 校验 ObjectId 是否合法：
 * - 直接拿非法 id 去查询会触发 CastError
 * - 这里提前拦截，返回 400 更友好
 */
function assertValidObjectId(id) {
  if (!id || typeof id !== "string") {
    throw new HttpError(400, "Invalid id", { reason: "id is required" });
  }
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(400, "Invalid id", { reason: "id is not a valid ObjectId" });
  }
}

/**
 * 1) 查询所有待办事项
 * GET /api/get-todo
 */
todoRouter.get("/get-todo", async (req, res, next) => {
  try {
    /**
     * 返回所有 Todo：
     * - 常见体验：最新创建的排在前面
     */
    const items = await Todo.find({}).sort({ createdAt: -1 });

    res.json(items);
  } catch (err) {
    next(err);
  }
});

/**
 * 2) 添加新的待办事项
 * POST /api/add-todo
 *
 * Body:
 * {
 *   "value": string,
 *   "isCompleted": boolean (optional, default false)
 * }
 */
todoRouter.post("/add-todo", async (req, res, next) => {
  try {
    const { value, isCompleted } = req.body || {};

    // --- 输入验证（基础但足够）---
    if (typeof value !== "string" || value.trim().length === 0) {
      throw new HttpError(400, "Invalid body", { reason: "value must be a non-empty string" });
    }

    if (isCompleted !== undefined && typeof isCompleted !== "boolean") {
      throw new HttpError(400, "Invalid body", {
        reason: "isCompleted must be a boolean when provided"
      });
    }

    // --- 写入数据库 ---
    const doc = await Todo.create({
      value: value.trim(),
      isCompleted: isCompleted === undefined ? false : isCompleted
    });

    /**
     * 题目要求：“返回新添加的待办事项对象，包含自动生成的唯一 id”
     * - 我们在 Todo schema 的 toJSON transform 里已把 _id 映射为 id
     */
    res.status(201).json(doc.toJSON());
  } catch (err) {
    /**
     * Mongoose schema 校验失败会抛 ValidationError
     * - 这里转成 400，信息更清晰
     */
    if (err?.name === "ValidationError") {
      next(new HttpError(400, "Validation failed", { errors: err.errors }));
      return;
    }
    next(err);
  }
});

/**
 * 3) 更新待办事项状态（取反 isCompleted）
 * POST /api/update-todo/:id
 */
todoRouter.post("/update-todo/:id?", async (req, res, next) => {
  try {
    const id = pickId(req);
    assertValidObjectId(id);

    const doc = await Todo.findById(id);
    if (!doc) {
      throw new HttpError(404, "Todo not found", { id });
    }

    doc.isCompleted = !doc.isCompleted;
    await doc.save();

    res.json(doc.toJSON());
  } catch (err) {
    // CastError：通常是 id 非法导致的
    if (err?.name === "CastError") {
      next(new HttpError(400, "Invalid id", { reason: "CastError", value: err?.value }));
      return;
    }
    next(err);
  }
});

/**
 * 4) 删除待办事项
 * POST /api/del-todo/:id
 */
todoRouter.post("/del-todo/:id?", async (req, res, next) => {
  try {
    const id = pickId(req);
    assertValidObjectId(id);

    const deleted = await Todo.findByIdAndDelete(id);
    if (!deleted) {
      throw new HttpError(404, "Todo not found", { id });
    }

    /**
     * 题目要求：“返回删除操作的结果状态”
     * - 这里返回 success=true + deletedId，方便前端更新状态
     */
    res.json({ success: true, deletedId: String(id) });
  } catch (err) {
    if (err?.name === "CastError") {
      next(new HttpError(400, "Invalid id", { reason: "CastError", value: err?.value }));
      return;
    }
    next(err);
  }
});

module.exports = { todoRouter };

