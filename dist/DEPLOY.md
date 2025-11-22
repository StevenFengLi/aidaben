# 部署说明

## 文件结构
```
dist/
├── server.js           # Node.js 服务器
├── package.json        # 项目配置
├── README.md          # 项目文档
└── public/            # 前端静态文件
    ├── index.html
    ├── salesperson.html
    ├── salesperson.js
    ├── admin.html
    ├── admin.js
    └── styles.css
```

## 部署步骤

### 1. 安装依赖
```bash
cd dist
npm install --production
```

### 2. 启动服务
```bash
npm start
```

### 3. 访问地址
- 首页: http://localhost:3000
- 导购端: http://localhost:3000/salesperson.html
- 管理后台: http://localhost:3000/admin.html

## 生产环境建议

1. 使用 PM2 管理进程:
```bash
npm install -g pm2
pm2 start server.js --name "ai-outfit"
pm2 save
pm2 startup
```

2. 配置反向代理（Nginx）
3. 启用 HTTPS
4. 配置数据库持久化
5. 设置环境变量

## 环境变量（可选）
```
PORT=3000
NODE_ENV=production
```
