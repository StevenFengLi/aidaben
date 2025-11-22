const fs = require('fs');
const path = require('path');

// 创建 dist 目录
const distDir = path.join(__dirname, 'dist');
const publicDir = path.join(__dirname, 'public');

// 清空并创建 dist 目录
if (fs.existsSync(distDir)) {
    fs.rmSync(distDir, { recursive: true, force: true });
}
fs.mkdirSync(distDir, { recursive: true });
fs.mkdirSync(path.join(distDir, 'public'), { recursive: true });

// 复制文件的函数
function copyFile(src, dest) {
    fs.copyFileSync(src, dest);
    console.log(`✓ 复制: ${path.basename(src)}`);
}

// 复制目录的函数
function copyDirectory(src, dest) {
    if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
    }
    
    const files = fs.readdirSync(src);
    files.forEach(file => {
        const srcPath = path.join(src, file);
        const destPath = path.join(dest, file);
        
        if (fs.statSync(srcPath).isDirectory()) {
            copyDirectory(srcPath, destPath);
        } else {
            copyFile(srcPath, destPath);
        }
    });
}

console.log('🚀 开始构建...\n');

// 复制 server.js
copyFile(
    path.join(__dirname, 'server.js'),
    path.join(distDir, 'server.js')
);

// 复制 package.json
copyFile(
    path.join(__dirname, 'package.json'),
    path.join(distDir, 'package.json')
);

// 复制 public 目录
console.log('\n📁 复制 public 目录...');
copyDirectory(publicDir, path.join(distDir, 'public'));

// 复制 README.md
if (fs.existsSync(path.join(__dirname, 'README.md'))) {
    copyFile(
        path.join(__dirname, 'README.md'),
        path.join(distDir, 'README.md')
    );
}

// 创建部署说明文件
const deployInstructions = `# 部署说明

## 文件结构
\`\`\`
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
\`\`\`

## 部署步骤

### 1. 安装依赖
\`\`\`bash
cd dist
npm install --production
\`\`\`

### 2. 启动服务
\`\`\`bash
npm start
\`\`\`

### 3. 访问地址
- 首页: http://localhost:3000
- 导购端: http://localhost:3000/salesperson.html
- 管理后台: http://localhost:3000/admin.html

## 生产环境建议

1. 使用 PM2 管理进程:
\`\`\`bash
npm install -g pm2
pm2 start server.js --name "ai-outfit"
pm2 save
pm2 startup
\`\`\`

2. 配置反向代理（Nginx）
3. 启用 HTTPS
4. 配置数据库持久化
5. 设置环境变量

## 环境变量（可选）
\`\`\`
PORT=3000
NODE_ENV=production
\`\`\`
`;

fs.writeFileSync(
    path.join(distDir, 'DEPLOY.md'),
    deployInstructions
);
console.log('\n✓ 创建: DEPLOY.md');

console.log('\n✅ 构建完成！');
console.log(`\n📦 输出目录: ${distDir}`);
console.log(`📍 绝对路径: ${path.resolve(distDir)}`);
console.log('\n下一步:');
console.log('  cd dist');
console.log('  npm install --production');
console.log('  npm start');
