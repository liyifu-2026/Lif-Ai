Aix-DB 开发者模式启动手册 (2026-04-23 版)
一、 环境基座 (Docker)

这部分负责提供“身体”，只需要运行一次，除非你重启了电脑。

1. 启动纯净数据库 (PostgreSQL)
我们不使用全家桶，只起这个带挂载的容器，确保数据持久化：
Bash

sudo docker run -d \
  --name aix-db-pg \
  -p 15432:5432 \
  -e POSTGRES_USER=aix_db \
  -e POSTGRES_PASSWORD=1 \
  -e POSTGRES_DB=aix_db \
  -v ~/opt/Lif-Ai/Aix-DB/docker/volume/pg_data:/var/lib/postgresql/data \
  postgres:15-alpine

2. 启动文件存储 (MinIO)
如果需要处理报表附件，执行这个：
Bash

sudo docker run -d \
  --name aix-db-minio \
  -p 9000:9000 \
  -p 9001:9001 \
  -e "MINIO_ROOT_USER=minioadmin" \
  -e "MINIO_ROOT_PASSWORD=minioadmin" \
  -v ~/opt/Lif-Ai/Aix-DB/docker/volume/minio/data:/data \
  minio/minio server /data --console-address ":9001"

二、 后端启动 (Python)

这是你修改 serv.py 逻辑的地方。由于你的路径变动过，我们直接用 绝对路径 绕过虚拟环境失效的问题。

    路径：/home/leaif/opt/Lif-Ai/Aix-DB

    启动指令：

代码段

cd /home/leaif/opt/Lif-Ai/Aix-DB

# 注入数据库连接变量（指向刚才起好的 15432）
set -gx SQLALCHEMY_DATABASE_URI "postgresql+psycopg2://aix_db:1@127.0.0.1:15432/aix_db"

# 暴力启动：直接调用 .venv 里的 python 避开 ModuleNotFoundError
./.venv/bin/python serv.py

三、 前端启动 (Vue/Vite)

这是你修改“知识库占位符”的地方，支持 热更新 (HMR)。

    路径：/home/leaif/opt/Lif-Ai/Aix-DB/web

    启动指令：

Bash

cd /home/leaif/opt/Lif-Ai/Aix-DB/web
npm run dev

    访问地址：http://localhost:2048

四、 避坑清单 (FAQ)
遇到的问题	解决方案
ModuleNotFoundError	说明 .venv 坏了或没对准，直接用 ./.venv/bin/python 跑，不行就 uv sync。
15432 端口冲突	sudo docker stop aix-db-final (停掉全家桶) 即可。
知识库还是空的	去 web/src/views/knowledge/index.vue 修改源码。
登录账号密码