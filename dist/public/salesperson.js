const API_BASE = 'http://localhost:3000/api';
let selectedCustomer = null;

// 页面加载时获取客户列表
window.addEventListener('DOMContentLoaded', () => {
    loadCustomers();
});

// 加载客户列表
async function loadCustomers() {
    try {
        const response = await fetch(`${API_BASE}/customers`);
        const result = await response.json();
        
        if (result.success) {
            displayCustomers(result.data);
        }
    } catch (error) {
        console.error('加载客户失败:', error);
        document.getElementById('customerList').innerHTML = '<p>加载失败，请刷新重试</p>';
    }
}

// 显示客户列表
function displayCustomers(customers) {
    const container = document.getElementById('customerList');
    
    if (customers.length === 0) {
        container.innerHTML = '<p>暂无客户数据</p>';
        return;
    }
    
    container.innerHTML = customers.map(customer => `
        <div class="customer-item" onclick="selectCustomer('${customer.id}')">
            <h3>${customer.name}</h3>
            <p>年龄: ${customer.age} | 手机: ${customer.phone}</p>
            <p>购买次数: ${customer.purchaseHistory || 0} | 最近购买: ${customer.lastPurchase || '无'}</p>
            <div class="customer-tags">
                <span class="tag">${customer.stylePreference}</span>
                <span class="tag">${customer.colorPreference}</span>
                <span class="tag">${customer.fitPreference}</span>
            </div>
        </div>
    `).join('');
}

// 选择客户
async function selectCustomer(customerId) {
    selectedCustomer = customerId;
    
    try {
        const response = await fetch(`${API_BASE}/customers/${customerId}/profile`);
        const result = await response.json();
        
        if (result.success) {
            displayCustomerProfile(result.data);
            document.getElementById('customerProfile').style.display = 'block';
            document.getElementById('outfitGenerator').style.display = 'block';
        }
    } catch (error) {
        console.error('加载客户画像失败:', error);
    }
}

// 显示客户画像
function displayCustomerProfile(customer) {
    const content = document.getElementById('profileContent');
    
    content.innerHTML = `
        <div class="profile-info">
            <div class="profile-item"><strong>姓名:</strong> ${customer.name}</div>
            <div class="profile-item"><strong>年龄:</strong> ${customer.age}</div>
            <div class="profile-item"><strong>风格偏好:</strong> ${customer.stylePreference}</div>
            <div class="profile-item"><strong>色彩偏好:</strong> ${customer.colorPreference}</div>
            <div class="profile-item"><strong>版型偏好:</strong> ${customer.fitPreference}</div>
            <div class="profile-item"><strong>价格区间:</strong> ${customer.priceRange}</div>
            <div class="profile-item"><strong>体型:</strong> ${customer.bodyType}</div>
            <div class="profile-item"><strong>购买次数:</strong> ${customer.purchaseHistory}</div>
        </div>
    `;
}

// 生成穿搭方案
async function generateOutfits() {
    if (!selectedCustomer) {
        alert('请先选择客户');
        return;
    }
    
    const scene = document.getElementById('sceneSelect').value;
    const button = event.target;
    button.disabled = true;
    button.textContent = '生成中...';
    
    try {
        const response = await fetch(`${API_BASE}/outfits/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                customerId: selectedCustomer,
                scene: scene
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            displayOutfits(result.data.outfits);
            document.getElementById('outfitResults').style.display = 'block';
        }
    } catch (error) {
        console.error('生成方案失败:', error);
        alert('生成失败，请重试');
    } finally {
        button.disabled = false;
        button.textContent = '🎯 生成方案（10秒）';
    }
}

// 显示穿搭方案
function displayOutfits(outfits) {
    const container = document.getElementById('outfitList');
    
    container.innerHTML = outfits.map(outfit => `
        <div class="outfit-card">
            <h3>${outfit.name}</h3>
            <span class="match-score">匹配度: ${outfit.matchScore}%</span>
            
            <div class="outfit-items">
                ${outfit.items.map(item => `
                    <div class="outfit-item">
                        <span>${item.type}: ${item.name}</span>
                        <span>¥${item.price} (库存:${item.stock})</span>
                    </div>
                `).join('')}
            </div>
            
            <p class="outfit-price">总价: ¥${outfit.totalPrice}</p>
            <p style="color: #666; font-size: 0.9em; margin: 10px 0;">${outfit.description}</p>
            
            <button class="btn btn-primary" onclick="sendToCustomer('${outfit.id}')">
                📤 发送给客户
            </button>
        </div>
    `).join('');
}

// 发送给客户
function sendToCustomer(outfitId) {
    alert('方案已通过企业微信发送给客户！');
    // 实际应用中这里会调用企业微信 API
}
