/**
 * Todo 数据模型（Mongoose Schema + Model）
 *
 * 对应需求：
 * - 数据存放在 MongoDB 的 'list' 集合中
 * - 字段：
 *   - value: string（待办内容）
 *   - isCompleted: boolean（是否完成，默认 false）
 *
 * 说明：
 * - Mongoose 的 model 第三个参数可显式指定 collection 名称
 * - 自动管理 createdAt/updatedAt，便于排序与排查
 */

const mongoose = require("mongoose");

const todoSchema = new mongoose.Schema(
  {
    value: {
      type: String,
      required: true,
      trim: true,
      /**
       * 业务约束：
       * - 空字符串没有意义，这里设定最小长度为 1
       */
      minlength: 1,
      maxlength: 500
    },
    isCompleted: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true,
    /**
     * toJSON/toObject 时做一些输出友好化：
     * - 把 _id 映射成 id
     * - 移除 __v
     */
    toJSON: {
      transform(_doc, ret) {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
      }
    }
  }
);

/**
 * 强制集合名为 'list'（满足题目“list 集合”的要求）
 */
const Todo = mongoose.model("Todo", todoSchema, "list");

module.exports = { Todo };

