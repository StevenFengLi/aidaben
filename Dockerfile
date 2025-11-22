# 使用官方 Node.js 18 LTS 镜像作为基础镜像
FROM node:18-alpine

# 设置工作目录
WORKDIR /app

# 复制 package.json 和 package-lock.json
COPY package*.json ./

# 安装生产依赖
RUN npm install --production --registry=https://registry.npmmirror.com

# 复制项目文件
COPY server.js ./
COPY public ./public

# 暴露 7860 端口
EXPOSE 7860

# 设置环境变量
ENV PORT=7860
ENV NODE_ENV=production

# 启动应用
CMD ["node", "server.js"]
