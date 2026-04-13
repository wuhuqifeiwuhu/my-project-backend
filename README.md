# Node.js Todo List Backend (Express + MongoDB)

这是一个基于 **Node.js + Express + MongoDB(Mongoose)** 的 Todo List 后端项目，实现了题目要求的 4 个 RESTful API。

## Features

- **GET `/api/get-todo`**：查询所有待办事项（来自 MongoDB `list` 集合）
- **POST `/api/add-todo`**：新增待办事项（返回包含自动生成 `id` 的对象）
- **POST `/api/update-todo/:id`**：按 `id` 将 `isCompleted` 取反并返回更新后的对象
- **POST `/api/del-todo/:id`**：按 `id` 删除并返回删除结果状态

同时包含：
- **输入校验**（必要字段/类型检查、ObjectId 合法性检查）
- **统一错误处理**（标准 JSON 结构）
- **基础日志**（请求访问日志 + 结构化 logger）

## Environment

This project runs on a Debian 12 system with Node.js, which is pre-configured in the Devbox environment. You don't need to worry about setting up Node.js or system dependencies yourself. The development environment includes all necessary tools for building and running Node.js applications. If you need to make adjustments to match your specific requirements, you can modify the configuration files accordingly.

## Project Execution
**Development mode:** For normal development environment, simply enter Devbox and run `bash entrypoint.sh` in the terminal.

> 注意：本项目新增了 `express` 与 `mongoose` 依赖，因此首次运行前需要先安装依赖（见下方）。

**Production mode:** After release, the project will be automatically packaged into a Docker image and deployed according to the `entrypoint.sh` script and command parameters.

## Dependency Install (首次需要)

在项目根目录执行：
- `npm install`

## Configuration

默认情况下，数据库连接使用题目提供的地址（代码里有默认值）。你也可以通过环境变量覆盖：
- **`MONGODB_URI`**: MongoDB 连接字符串
- **`PORT`**: 服务端口（默认 `8080`）

## API Examples

### 1) 查询所有待办事项

- `GET /api/get-todo`

示例：
- `curl -s http://127.0.0.1:8080/api/get-todo`

### 2) 添加新的待办事项

- `POST /api/add-todo`

示例：
- `curl -s -X POST http://127.0.0.1:8080/api/add-todo -H 'Content-Type: application/json' -d '{"value":"learn express","isCompleted":false}'`

### 3) 更新待办事项状态（取反）

- `POST /api/update-todo/:id`

示例：
- `curl -s -X POST http://127.0.0.1:8080/api/update-todo/PUT_YOUR_ID_HERE`

### 4) 删除待办事项

- `POST /api/del-todo/:id`

示例：
- `curl -s -X POST http://127.0.0.1:8080/api/del-todo/PUT_YOUR_ID_HERE`

Within Devbox, you only need to focus on development - you can trust that everything is application-ready XD


DevBox: Code. Build. Deploy. We've Got the Rest.

With DevBox, you can focus entirely on writing great code while we handle the infrastructure, scaling, and deployment. Seamless development from start to production. 