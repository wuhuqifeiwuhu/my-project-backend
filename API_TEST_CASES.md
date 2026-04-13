# Todo List API 测试用例

> 根地址（Base URL）：`https://bvvymkdbhgzj.sealoshzh.site`
>
> 接口前缀：`/api`

---

## 一、测试准备

- 建议先准备一个变量：`TODO_ID`
- 测试顺序建议：**新增 -> 查询 -> 更新 -> 删除**
- `Content-Type`：`application/json`

---

## 二、接口 1：查询所有待办事项

### 用例 1-1：正常查询

- **请求**：`GET /api/get-todo`
- **完整地址**：`https://bvvymkdbhgzj.sealoshzh.site/api/get-todo`
- **预期结果**：
  - HTTP 状态码：`200`
  - 响应体是数组 `[]` 或 `[{}, ...]`
  - 数组元素对象包含字段：`id`、`value`、`isCompleted`（及时间字段）

```bash
curl -i -X GET "https://bvvymkdbhgzj.sealoshzh.site/api/get-todo"
```

### 用例 1-2：错误方法

- **请求**：`POST /api/get-todo`
- **预期结果**：
  - 可能返回 `404`（未定义路由）或 `405`（如果网关限制方法）

```bash
curl -i -X POST "https://bvvymkdbhgzj.sealoshzh.site/api/get-todo"
```

---

## 三、接口 2：添加新的待办事项

### 用例 2-1：正常新增（显式传 isCompleted）

- **请求**：`POST /api/add-todo`
- **Body**：
```json
{
  "value": "学习 Express 测试用例",
  "isCompleted": false
}
```
- **预期结果**：
  - HTTP 状态码：`201`
  - 返回对象包含 `id`，`value` 与请求一致，`isCompleted=false`

```bash
curl -i -X POST "https://bvvymkdbhgzj.sealoshzh.site/api/add-todo" \
  -H "Content-Type: application/json" \
  -d '{"value":"学习 Express 测试用例","isCompleted":false}'
```

### 用例 2-2：正常新增（不传 isCompleted，默认 false）

- **Body**：
```json
{
  "value": "不传完成状态"
}
```
- **预期结果**：
  - HTTP 状态码：`201`
  - 返回 `isCompleted=false`

```bash
curl -i -X POST "https://bvvymkdbhgzj.sealoshzh.site/api/add-todo" \
  -H "Content-Type: application/json" \
  -d '{"value":"不传完成状态"}'
```

### 用例 2-3：异常 - value 为空字符串

- **Body**：
```json
{
  "value": "   "
}
```
- **预期结果**：
  - HTTP 状态码：`400`
  - 响应中包含错误信息（如 `Invalid body`）

```bash
curl -i -X POST "https://bvvymkdbhgzj.sealoshzh.site/api/add-todo" \
  -H "Content-Type: application/json" \
  -d '{"value":"   "}'
```

### 用例 2-4：异常 - isCompleted 类型错误

- **Body**：
```json
{
  "value": "类型测试",
  "isCompleted": "false"
}
```
- **预期结果**：
  - HTTP 状态码：`400`
  - 响应提示 `isCompleted` 必须为 boolean

```bash
curl -i -X POST "https://bvvymkdbhgzj.sealoshzh.site/api/add-todo" \
  -H "Content-Type: application/json" \
  -d '{"value":"类型测试","isCompleted":"false"}'
```

---

## 四、接口 3：更新待办事项状态

### 用例 3-1：正常更新（取反）

- **请求**：`POST /api/update-todo/:id`
- **完整地址示例**：`/api/update-todo/TODO_ID`
- **预期结果**：
  - HTTP 状态码：`200`
  - 返回对象 `id == TODO_ID`
  - `isCompleted` 相较更新前取反

```bash
curl -i -X POST "https://bvvymkdbhgzj.sealoshzh.site/api/update-todo/TODO_ID"
```

### 用例 3-2：异常 - 非法 id

- **请求**：`POST /api/update-todo/not-a-valid-id`
- **预期结果**：
  - HTTP 状态码：`400`
  - 返回错误信息 `Invalid id`

```bash
curl -i -X POST "https://bvvymkdbhgzj.sealoshzh.site/api/update-todo/not-a-valid-id"
```

### 用例 3-3：异常 - 合法格式但不存在的 id

- **请求示例 id**：`507f1f77bcf86cd799439011`
- **预期结果**：
  - HTTP 状态码：`404`
  - 返回 `Todo not found`

```bash
curl -i -X POST "https://bvvymkdbhgzj.sealoshzh.site/api/update-todo/507f1f77bcf86cd799439011"
```

---

## 五、接口 4：删除待办事项

### 用例 4-1：正常删除

- **请求**：`POST /api/del-todo/:id`
- **预期结果**：
  - HTTP 状态码：`200`
  - 返回 `{"success":true,"deletedId":"..."}`（字段名可能带其他扩展字段）

```bash
curl -i -X POST "https://bvvymkdbhgzj.sealoshzh.site/api/del-todo/TODO_ID"
```

### 用例 4-2：异常 - 非法 id

- **请求**：`POST /api/del-todo/abc`
- **预期结果**：
  - HTTP 状态码：`400`
  - 返回 `Invalid id`

```bash
curl -i -X POST "https://bvvymkdbhgzj.sealoshzh.site/api/del-todo/abc"
```

### 用例 4-3：异常 - 重复删除同一个 id

- **步骤**：
  1. 先删除一次（应成功）
  2. 再删除同一个 id（应失败）
- **预期结果**：
  - 第 1 次：`200`
  - 第 2 次：`404`，返回 `Todo not found`

---

## 六、一键串行验证脚本（可选）

> 将下方内容保存为 `quick-test.sh` 后执行：`bash quick-test.sh`

```bash
#!/usr/bin/env bash
set -euo pipefail

BASE="https://bvvymkdbhgzj.sealoshzh.site"

echo "1) add todo"
ADD_RESP=$(curl -sS -X POST "$BASE/api/add-todo" -H "Content-Type: application/json" -d '{"value":"quick test","isCompleted":false}')
echo "$ADD_RESP"
TODO_ID=$(python3 -c 'import sys,json;print(json.load(sys.stdin)["id"])' <<< "$ADD_RESP")
echo "TODO_ID=$TODO_ID"

echo "2) get todo list"
curl -sS "$BASE/api/get-todo" | python3 -m json.tool | head -n 30

echo "3) update todo"
curl -sS -X POST "$BASE/api/update-todo/$TODO_ID"
echo

echo "4) delete todo"
curl -sS -X POST "$BASE/api/del-todo/$TODO_ID"
echo
```

