// main.js - 兰州理工大学教务系统JavaScript

// 全局变量
let users = [];
let currentUser = null;

// DOM加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    initializeSystem();
    setupEventListeners();
    loadRememberedUser();
});

// 初始化系统
function initializeSystem() {
    // 尝试从localStorage加载用户数据
    const storedUsers = localStorage.getItem('lut_users');
    users = storedUsers ? JSON.parse(storedUsers) : [];
    
    // 检查是否已登录
    const storedUser = localStorage.getItem('currentUser');
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    
    if (isLoggedIn === 'true' && storedUser) {
        currentUser = JSON.parse(storedUser);
        showWelcomePage();
    }
    
    // 设置最后登录时间
    const lastLogin = localStorage.getItem('lastLogin');
    if (lastLogin) {
        document.getElementById('lastLogin').textContent = lastLogin;
    } else {
        const now = new Date().toLocaleString('zh-CN');
        document.getElementById('lastLogin').textContent = now;
        localStorage.setItem('lastLogin', now);
    }
    
    console.log('系统初始化完成，已加载用户数：', users.length);
}

// 设置事件监听器
function setupEventListeners() {
    // 标签切换
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const tabType = this.getAttribute('data-tab');
            switchTab(tabType);
        });
    });
    
    // 密码显示/隐藏切换
    const toggleButtons = document.querySelectorAll('.toggle-password');
    toggleButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetId = this.getAttribute('data-target');
            togglePassword(targetId);
        });
    });
    
    // 表单提交事件
    document.getElementById('loginForm')?.addEventListener('submit', function(e) {
        e.preventDefault();
        login();
    });
    
    document.getElementById('registerForm')?.addEventListener('submit', function(e) {
        e.preventDefault();
        register();
    });
    
    // 表单输入实时验证
    setupFormValidation();
    
    // 键盘事件
    document.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            const activeTab = document.querySelector('.tab.active');
            if (activeTab) {
                if (activeTab.getAttribute('data-tab') === 'login') {
                    login();
                } else {
                    register();
                }
            }
        }
    });
}

// 表单验证设置
function setupFormValidation() {
    // 学号验证
    const studentIdInput = document.getElementById('regStudentId');
    if (studentIdInput) {
        studentIdInput.addEventListener('input', function() {
            const isValid = /^\d{12}$/.test(this.value);
            updateInputValidation(this, isValid, '请输入12位数字学号');
        });
    }
    
    // 密码验证
    const passwordInput = document.getElementById('regPassword');
    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            const isValid = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,}$/.test(this.value);
            updateInputValidation(this, isValid, '密码需包含字母和数字，至少6位');
        });
    }
    
    // 密码确认验证
    const confirmInput = document.getElementById('regConfirmPassword');
    const regPasswordInput = document.getElementById('regPassword');
    if (confirmInput && regPasswordInput) {
        confirmInput.addEventListener('input', function() {
            const isValid = this.value === regPasswordInput.value;
            updateInputValidation(this, isValid, '两次输入的密码不一致');
        });
    }
}

// 更新输入框验证状态
function updateInputValidation(input, isValid, errorMessage) {
    input.classList.remove('valid', 'invalid');
    
    if (input.value.trim() === '') {
        return;
    }
    
    if (isValid) {
        input.classList.add('valid');
        clearValidationMessage(input);
    } else {
        input.classList.add('invalid');
        showValidationMessage(input, errorMessage);
    }
}

// 显示验证消息
function showValidationMessage(input, message) {
    clearValidationMessage(input);
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'validation-error';
    errorDiv.style.color = '#dc3545';
    errorDiv.style.fontSize = '0.85rem';
    errorDiv.style.marginTop = '5px';
    errorDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
    
    input.parentNode.appendChild(errorDiv);
}

// 清除验证消息
function clearValidationMessage(input) {
    const existingError = input.parentNode.querySelector('.validation-error');
    if (existingError) {
        existingError.remove();
    }
}

// 加载记住的用户
function loadRememberedUser() {
    const rememberedUsername = localStorage.getItem('rememberUsername');
    if (rememberedUsername) {
        document.getElementById('loginUsername').value = rememberedUsername;
        document.getElementById('rememberMe').checked = true;
    }
}

// 切换标签页
function switchTab(tab) {
    // 移除所有active类
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.form-container').forEach(f => f.classList.remove('active'));
    
    // 激活选中的标签
    const activeTab = document.querySelector(`.tab[data-tab="${tab}"]`);
    if (activeTab) {
        activeTab.classList.add('active');
    }
    
    // 显示对应的表单
    const activeForm = document.getElementById(tab === 'login' ? 'loginForm' : 'registerForm');
    if (activeForm) {
        activeForm.classList.add('active');
    }
    
    // 隐藏消息
    hideMessage();
    
    console.log('切换到标签：', tab);
}

// 切换密码显示
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const button = document.querySelector(`.toggle-password[data-target="${inputId}"]`);
    
    if (input && button) {
        if (input.type === 'password') {
            input.type = 'text';
            button.innerHTML = '<i class="fas fa-eye-slash"></i>';
        } else {
            input.type = 'password';
            button.innerHTML = '<i class="fas fa-eye"></i>';
        }
    }
}

// 显示消息
function showMessage(text, type = 'info', duration = 3000) {
    const messageDiv = document.getElementById('message');
    if (!messageDiv) return;
    
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
    messageDiv.style.display = 'block';
    
    // 自动隐藏
    if (duration > 0) {
        setTimeout(() => {
            hideMessage();
        }, duration);
    }
}

// 隐藏消息
function hideMessage() {
    const messageDiv = document.getElementById('message');
    if (messageDiv) {
        messageDiv.style.display = 'none';
    }
}

// 显示忘记密码提示
function showForgotPassword() {
    showMessage('请携带学生证到教务处重置密码，或联系技术支持：0931-2976000', 'info', 5000);
}

// 登录功能
function login() {
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    const rememberMe = document.getElementById('rememberMe').checked;
    
    // 验证输入
    if (!username || !password) {
        showMessage('请输入用户名和密码！', 'error');
        return;
    }
    
    if (password.length < 6) {
        showMessage('密码长度至少6位！', 'warning');
        return;
    }
    
    // 查找用户
    const user = users.find(u => u.username === username || u.studentId === username);
    
    if (!user) {
        showMessage('用户不存在！', 'error');
        return;
    }
    
    if (user.password !== password) {
        showMessage('密码错误！', 'error');
        return;
    }
    
    // 登录成功
    currentUser = user;
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('currentUser', JSON.stringify(user));
    
    if (rememberMe) {
        localStorage.setItem('rememberUsername', username);
    } else {
        localStorage.removeItem('rememberUsername');
    }
    
    // 更新最后登录时间
    const now = new Date().toLocaleString('zh-CN');
    localStorage.setItem('lastLogin', now);
    document.getElementById('lastLogin').textContent = now;
    
    showMessage('登录成功！正在跳转...', 'success');
    
    // 延迟跳转
    setTimeout(() => {
        showWelcomePage();
    }, 1000);
    
    console.log('用户登录成功：', username);
}

// 注册功能
function register() {
    const studentId = document.getElementById('regStudentId').value.trim();
    const name = document.getElementById('regName').value.trim();
    const password = document.getElementById('regPassword').value.trim();
    const confirmPassword = document.getElementById('regConfirmPassword').value.trim();
    
    // 验证输入
    if (!studentId || !name || !password || !confirmPassword) {
        showMessage('请填写所有必填项！', 'error');
        return;
    }
    
    if (studentId.length !== 12 || !/^\d{12}$/.test(studentId)) {
        showMessage('学号必须是12位数字！', 'warning');
        return;
    }
    
    if (password.length < 6) {
        showMessage('密码至少6位！', 'warning');
        return;
    }
    
    if (!/(?=.*[A-Za-z])(?=.*\d)/.test(password)) {
        showMessage('密码必须包含字母和数字！', 'warning');
        return;
    }
    
    if (password !== confirmPassword) {
        showMessage('两次输入的密码不一致！', 'error');
        return;
    }
    
    // 检查学号是否已存在
    if (users.some(u => u.studentId === studentId)) {
        showMessage('该学号已注册！', 'error');
        return;
    }
    
    // 生成用户名
    const username = 'user_' + studentId.substring(8);
    
    // 创建新用户
    const newUser = {
        studentId: studentId,
        name: name,
        username: username,
        password: password,
        registerTime: new Date().toLocaleString('zh-CN')
    };
    
    users.push(newUser);
    localStorage.setItem('lut_users', JSON.stringify(users));
    
    showMessage(`注册成功！您的用户名是：${username}，请使用此用户名登录。`, 'success', 5000);
    
    // 清空表单
    document.getElementById('regStudentId').value = '';
    document.getElementById('regName').value = '';
    document.getElementById('regPassword').value = '';
    document.getElementById('regConfirmPassword').value = '';
    
    // 切换到登录标签并填充用户名
    setTimeout(() => {
        switchTab('login');
        document.getElementById('loginUsername').value = username;
        document.getElementById('loginPassword').value = password;
    }, 2000);
    
    console.log('新用户注册：', newUser);
}

// 显示欢迎页面
function showWelcomePage() {
    if (!currentUser) return;
    
    // 更新欢迎信息
    document.getElementById('welcomeName').textContent = `欢迎，${currentUser.name}！`;
    document.getElementById('welcomeId').textContent = currentUser.studentId;
    
    // 切换页面显示
    document.getElementById('authArea').style.display = 'none';
    document.getElementById('welcomePage').style.display = 'block';
    
    // 添加淡入动画
    document.getElementById('welcomePage').style.animation = 'fadeIn 0.5s ease-out';
    
    console.log('显示欢迎页面，用户：', currentUser.name);
}

// 退出登录
function logout() {
    // 确认退出
    if (!confirm('确定要退出登录吗？')) {
        return;
    }
    
    // 清除登录状态
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('currentUser');
    currentUser = null;
    
    // 如果有记住的用户名，保留
    const rememberedUsername = localStorage.getItem('rememberUsername');
    if (rememberedUsername) {
        document.getElementById('loginUsername').value = rememberedUsername;
        document.getElementById('rememberMe').checked = true;
    } else {
        document.getElementById('loginUsername').value = '';
        document.getElementById('rememberMe').checked = false;
    }
    
    // 清空密码
    document.getElementById('loginPassword').value = '';
    
    // 切换回登录页面
    document.getElementById('authArea').style.display = 'block';
    document.getElementById('welcomePage').style.display = 'none';
    
    // 切换到登录标签
    switchTab('login');
    
    showMessage('已成功退出登录！', 'info');
    
    console.log('用户已退出登录');
}

// 导出函数供全局使用（如果需要在控制台调试）
window.switchTab = switchTab;
window.togglePassword = togglePassword;
window.login = login;
window.register = register;
window.logout = logout;
window.showForgotPassword = showForgotPassword;