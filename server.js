const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// 模拟数据库
const database = {
  customers: [],
  outfits: [],
  products: [],
  salesData: []
};

// 用户画像标签维度
const STYLE_TAGS = ['极简', '通勤', '休闲', '运动', '轻奢', '街头'];
const COLOR_PREFERENCES = ['冷色系', '暖色系', '撞色', '同色系'];
const FIT_PREFERENCES = ['修身', '宽松', 'oversize', '合身'];
const SCENE_TYPES = ['职场', '约会', '旅行', '日常', '运动'];

// API 路由

// 1. 获取客户列表
app.get('/api/customers', (req, res) => {
  res.json({
    success: true,
    data: database.customers
  });
});

// 2. 获取客户详细画像
app.get('/api/customers/:id/profile', (req, res) => {
  const customer = database.customers.find(c => c.id === req.params.id);
  if (!customer) {
    return res.status(404).json({ success: false, message: '客户不存在' });
  }
  
  res.json({
    success: true,
    data: {
      ...customer,
      styleRadar: generateStyleRadar(customer)
    }
  });
});

// 3. 生成穿搭方案（核心功能）
app.post('/api/outfits/generate', (req, res) => {
  const { customerId, scene } = req.body;
  
  const customer = database.customers.find(c => c.id === customerId);
  if (!customer) {
    return res.status(404).json({ success: false, message: '客户不存在' });
  }

  // 生成3套穿搭方案
  const outfits = generateOutfitRecommendations(customer, scene);
  
  // 保存推荐记录
  const recommendation = {
    id: Date.now().toString(),
    customerId,
    scene,
    outfits,
    createdAt: new Date().toISOString(),
    status: 'pending'
  };
  
  database.outfits.push(recommendation);
  
  res.json({
    success: true,
    data: recommendation
  });
});

// 4. 添加客户
app.post('/api/customers', (req, res) => {
  const customer = {
    id: Date.now().toString(),
    ...req.body,
    createdAt: new Date().toISOString()
  };
  
  database.customers.push(customer);
  
  res.json({
    success: true,
    data: customer
  });
});

// 5. 获取数据看板
app.get('/api/dashboard/stats', (req, res) => {
  const stats = {
    totalCustomers: database.customers.length,
    totalOutfits: database.outfits.length,
    conversionRate: calculateConversionRate(),
    avgOrderValue: calculateAvgOrderValue(),
    topScenes: getTopScenes(),
    topStyles: getTopStyles()
  };
  
  res.json({
    success: true,
    data: stats
  });
});

// 6. 记录转化数据
app.post('/api/outfits/:id/conversion', (req, res) => {
  const { clicked, purchased, orderValue } = req.body;
  const outfit = database.outfits.find(o => o.id === req.params.id);
  
  if (!outfit) {
    return res.status(404).json({ success: false, message: '方案不存在' });
  }
  
  outfit.clicked = clicked;
  outfit.purchased = purchased;
  outfit.orderValue = orderValue;
  outfit.updatedAt = new Date().toISOString();
  
  res.json({
    success: true,
    data: outfit
  });
});

// 辅助函数

function generateStyleRadar(customer) {
  // 基于客户数据生成7维雷达图数据
  return {
    基础属性: Math.random() * 100,
    消费特征: Math.random() * 100,
    风格偏好: Math.random() * 100,
    色彩偏好: Math.random() * 100,
    版型偏好: Math.random() * 100,
    场景需求: Math.random() * 100,
    材质偏好: Math.random() * 100
  };
}

function generateOutfitRecommendations(customer, scene) {
  const outfits = [];
  
  for (let i = 0; i < 3; i++) {
    outfits.push({
      id: `outfit_${Date.now()}_${i}`,
      name: `${scene || '日常'}穿搭方案 ${i + 1}`,
      items: [
        { type: '上装', name: '白色衬衫', price: 299, stock: 15 },
        { type: '下装', name: '黑色西裤', price: 399, stock: 8 },
        { type: '外套', name: '灰色西装外套', price: 899, stock: 5 }
      ],
      totalPrice: 1597,
      description: generateOutfitDescription(customer, scene, i),
      imageUrl: `/images/outfit_${i + 1}.jpg`,
      matchScore: Math.floor(85 + Math.random() * 15)
    });
  }
  
  return outfits;
}

function generateOutfitDescription(customer, scene, index) {
  const descriptions = [
    `这套${scene || '日常'}搭配采用经典黑白配色，简约大方。高腰设计拉长比例，适合${customer.bodyType || '多种'}身材。`,
    `${scene || '日常'}场景的完美选择，舒适面料搭配修身剪裁，既专业又不失时尚感。`,
    `这套搭配融合了当季流行元素，色彩协调，层次分明，适合追求个性的你。`
  ];
  
  return descriptions[index];
}

function calculateConversionRate() {
  const total = database.outfits.length;
  if (total === 0) return 0;
  
  const converted = database.outfits.filter(o => o.purchased).length;
  return ((converted / total) * 100).toFixed(2);
}

function calculateAvgOrderValue() {
  const orders = database.outfits.filter(o => o.purchased && o.orderValue);
  if (orders.length === 0) return 0;
  
  const total = orders.reduce((sum, o) => sum + o.orderValue, 0);
  return (total / orders.length).toFixed(2);
}

function getTopScenes() {
  const sceneCounts = {};
  database.outfits.forEach(o => {
    const scene = o.scene || '日常';
    sceneCounts[scene] = (sceneCounts[scene] || 0) + 1;
  });
  
  return Object.entries(sceneCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([scene, count]) => ({ scene, count }));
}

function getTopStyles() {
  return STYLE_TAGS.map(style => ({
    style,
    count: Math.floor(Math.random() * 50)
  })).sort((a, b) => b.count - a.count);
}

// 初始化示例数据
function initSampleData() {
  database.customers = [
    {
      id: '1',
      name: '张女士',
      age: 28,
      gender: '女',
      phone: '138****1234',
      stylePreference: '通勤',
      colorPreference: '冷色系',
      fitPreference: '合身',
      priceRange: '500-1000',
      bodyType: '梨形',
      purchaseHistory: 5,
      lastPurchase: '2025-10-15',
      createdAt: '2025-01-10'
    },
    {
      id: '2',
      name: '李女士',
      age: 32,
      gender: '女',
      phone: '139****5678',
      stylePreference: '轻奢',
      colorPreference: '暖色系',
      fitPreference: '宽松',
      priceRange: '1000-2000',
      bodyType: '沙漏型',
      purchaseHistory: 12,
      lastPurchase: '2025-11-01',
      createdAt: '2024-08-20'
    }
  ];
}

initSampleData();

app.listen(PORT, () => {
  console.log(`爱搭 AI 穿搭销售智能体服务已启动`);
  console.log(`访问地址: http://localhost:${PORT}`);
  console.log(`导购端: http://localhost:${PORT}/salesperson.html`);
  console.log(`管理后台: http://localhost:${PORT}/admin.html`);
});
