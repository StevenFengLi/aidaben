# Docker 部署说明

## 快速开始

### 1. 构建镜像

```bash
docker build -t ai-outfit-assistant .
```

### 2. 运行容器

```bash
docker run -d \
  --name ai-outfit-assistant \
  -p 7860:7860 \
  -e PORT=7860 \
  -e NODE_ENV=production \
  --restart unless-stopped \
  ai-outfit-assistant
```

### 3. 查看日志

```bash
docker logs -f ai-outfit-assistant
```

### 4. 停止和删除容器

```bash
# 停止容器
docker stop ai-outfit-assistant

# 删除容器
docker rm ai-outfit-assistant

# 停止并删除（一步完成）
docker rm -f ai-outfit-assistant
```

## 访问地址

服务启动后，通过以下地址访问：

- 首页: http://localhost:7860
- 导购端: http://localhost:7860/salesperson.html
- 管理后台: http://localhost:7860/admin.html

## 常用命令

```bash
# 查看运行状态
docker ps

# 查看所有容器（包括已停止的）
docker ps -a

# 进入容器
docker exec -it ai-outfit-assistant sh

# 重启服务
docker restart ai-outfit-assistant

# 查看资源占用
docker stats ai-outfit-assistant

# 更新服务
docker rm -f ai-outfit-assistant
docker build --no-cache -t ai-outfit-assistant .
docker run -d --name ai-outfit-assistant -p 7860:7860 --restart unless-stopped ai-outfit-assistant
```

## 生产环境建议

### 1. 添加资源限制

```bash
docker run -d \
  --name ai-outfit-assistant \
  -p 7860:7860 \
  -e PORT=7860 \
  -e NODE_ENV=production \
  --restart unless-stopped \
  --memory="512m" \
  --cpus="1" \
  ai-outfit-assistant
```

### 2. 使用反向代理（Nginx 示例）

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:7860;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 3. 配置日志持久化

```bash
docker run -d \
  --name ai-outfit-assistant \
  -p 7860:7860 \
  -v /var/log/ai-outfit:/app/logs \
  --restart unless-stopped \
  ai-outfit-assistant
```

## 故障排查

```bash
# 查看详细日志
docker logs --tail 100 ai-outfit-assistant

# 检查容器健康状态
docker inspect --format='{{.State.Health.Status}}' ai-outfit-assistant

# 重新构建（清除缓存）
docker-compose build --no-cache
```

## 端口说明

- 容器内部端口: 7860
- 宿主机映射端口: 7860
- 可通过修改 docker-compose.yml 中的端口映射来更改对外端口
