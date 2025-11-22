const API_BASE = 'http://localhost:3000/api';

// 页面加载时获取数据
window.addEventListener('DOMContentLoaded', () => {
    loadDashboardStats();
});

// 加载数据看板
async function loadDashboardStats() {
    try {
        const response = await fetch(`${API_BASE}/dashboard/stats`);
        const result = await response.json();
        
        if (result.success) {
            displayStats(result.data);
        }
    } catch (error) {
        console.error('加载数据失败:', error);
    }
}

// 显示统计数据
function displayStats(stats) {
    document.getElementById('totalCustomers').textContent = stats.totalCustomers;
    document.getElementById('totalOutfits').textContent = stats.totalOutfits;
    document.getElementById('conversionRate').textContent = stats.conversionRate + '%';
    document.getElementById('avgOrderValue').textContent = '¥' + stats.avgOrderValue;
    
    displaySceneChart(stats.topScenes);
    displayStyleChart(stats.topStyles);
}

// 显示场景分布图表
function displaySceneChart(scenes) {
    const container = document.getElementById('sceneChart');
    
    if (scenes.length === 0) {
        container.innerHTML = '<p style="color: #999;">暂无数据</p>';
        return;
    }
    
    const maxCount = Math.max(...scenes.map(s => s.count));
    
    container.innerHTML = scenes.map(scene => `
        <div class="chart-bar">
            <div class="chart-label">${scene.scene}</div>
            <div class="chart-bar-fill" style="width: ${(scene.count / maxCount) * 100}%">
                ${scene.count}
            </div>
        </div>
    `).join('');
}

// 显示风格偏好图表
function displayStyleChart(styles) {
    const container = document.getElementById('styleChart');
    
    if (styles.length === 0) {
        container.innerHTML = '<p style="color: #999;">暂无数据</p>';
        return;
    }
    
    const maxCount = Math.max(...styles.map(s => s.count));
    
    container.innerHTML = styles.slice(0, 5).map(style => `
        <div class="chart-bar">
            <div class="chart-label">${style.style}</div>
            <div class="chart-bar-fill" style="width: ${(style.count / maxCount) * 100}%">
                ${style.count}
            </div>
        </div>
    `).join('');
}

// 添加客户表单提交
document.getElementById('addCustomerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const customerData = {
        name: document.getElementById('customerName').value,
        age: parseInt(document.getElementById('customerAge').value),
        phone: document.getElementById('customerPhone').value,
        stylePreference: document.getElementById('stylePreference').value,
        gender: '女',
        colorPreference: '冷色系',
        fitPreference: '合身',
        priceRange: '500-1000',
        purchaseHistory: 0
    };
    
    try {
        const response = await fetch(`${API_BASE}/customers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(customerData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert('客户添加成功！');
            e.target.reset();
            loadDashboardStats();
        }
    } catch (error) {
        console.error('添加客户失败:', error);
        alert('添加失败，请重试');
    }
});
