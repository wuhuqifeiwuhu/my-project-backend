#!/bin/bash

app_env=${1:-development}

# Define build target
#
# 原项目默认运行 hello_world.js。
# 现在我们将其切换为 Todo List 后端入口 server.js（无需扩展名）。
build_target="server"

# Development environment commands
dev_commands() {
    echo "Running development environment commands..."
    NODE_ENV=development PORT=3000 node "${build_target}.js"
}

# Production environment commands
# ※Compiled before release
prod_commands() {
    echo "Running production environment commands..."
    NODE_ENV=production PORT=3000 node "${build_target}.js"
}

# Check environment variables to determine the running environment
if [ "$app_env" = "production" ] || [ "$app_env" = "prod" ] ; then
    echo "Production environment detected"
    prod_commands
else
    echo "Development environment detected"
    dev_commands
fi
