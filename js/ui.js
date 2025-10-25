/**
 * UI交互模块
 * 处理用户界面交互和动画效果
 */

class UIManager {
    constructor() {
        this.currentSection = 'home';
        this.animations = new Map();
        this.notifications = [];
        this.modals = new Map();
        
        this.init();
    }

    /**
     * 初始化UI管理器
     */
    init() {
        this.setupNavigation();
        this.setupAnimations();
        this.setupModals();
        this.setupKeyboardShortcuts();
        this.setupScrollEffects();
    }

    /**
     * 设置导航功能
     */
    setupNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        const sections = document.querySelectorAll('section[id]');

        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                this.navigateToSection(targetId);
            });
        });

        // 监听滚动事件，自动高亮导航
        window.addEventListener('scroll', Utils.throttle(() => {
            this.updateActiveNavigation();
        }, 100));
    }

    /**
     * 导航到指定区域
     */
    navigateToSection(sectionId) {
        const section = document.getElementById(sectionId);
        if (!section) return;

        // 更新导航状态
        this.updateNavigationState(sectionId);
        
        // 滚动到目标区域
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });

        // 添加进入动画
        this.animateSectionEntry(section);
    }

    /**
     * 更新导航状态
     */
    updateNavigationState(activeId) {
        const navLinks = document.querySelectorAll('.nav-link');
        
        navLinks.forEach(link => {
            const href = link.getAttribute('href').substring(1);
            if (href === activeId) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        this.currentSection = activeId;
    }

    /**
     * 更新活动导航（基于滚动位置）
     */
    updateActiveNavigation() {
        const sections = document.querySelectorAll('section[id]');
        const scrollPos = window.scrollY + 100;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                this.updateNavigationState(sectionId);
            }
        });
    }

    /**
     * 设置动画效果
     */
    setupAnimations() {
        // 页面加载动画
        this.animatePageLoad();
        
        // 设置滚动动画观察器
        this.setupScrollAnimations();
        
        // 设置悬停动画
        this.setupHoverAnimations();
    }

    /**
     * 页面加载动画
     */
    animatePageLoad() {
        const elements = document.querySelectorAll('.hero, .upload-container, .help-container');
        
        elements.forEach((element, index) => {
            element.style.opacity = '0';
            element.style.transform = 'translateY(30px)';
            
            setTimeout(() => {
                element.style.transition = 'all 0.6s ease';
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }, index * 200);
        });
    }

    /**
     * 设置滚动动画
     */
    setupScrollAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-fade-in-up');
                }
            });
        }, observerOptions);

        // 观察需要动画的元素
        const animatedElements = document.querySelectorAll(
            '.feature-item, .file-item, .help-item, .result-item'
        );
        
        animatedElements.forEach(element => {
            observer.observe(element);
        });
    }

    /**
     * 设置悬停动画
     */
    setupHoverAnimations() {
        // 按钮悬停效果
        const buttons = document.querySelectorAll('.btn');
        buttons.forEach(button => {
            button.classList.add('hover-lift');
        });

        // 卡片悬停效果
        const cards = document.querySelectorAll('.upload-container, .help-container, .result-container');
        cards.forEach(card => {
            card.classList.add('hover-lift');
        });

        // 文件项悬停效果
        const fileItems = document.querySelectorAll('.file-item');
        fileItems.forEach(item => {
            item.classList.add('hover-scale');
        });
    }

    /**
     * 区域进入动画
     */
    animateSectionEntry(section) {
        const animatedElements = section.querySelectorAll(
            '.feature-item, .help-item, .file-item, .result-item'
        );
        
        animatedElements.forEach((element, index) => {
            element.style.opacity = '0';
            element.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                element.style.transition = 'all 0.5s ease';
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }

    /**
     * 设置模态框
     */
    setupModals() {
        // 创建模态框容器
        const modalContainer = document.createElement('div');
        modalContainer.className = 'modal-backdrop';
        modalContainer.id = 'modalContainer';
        document.body.appendChild(modalContainer);
    }

    /**
     * 显示模态框
     */
    showModal(content, options = {}) {
        const modalContainer = document.getElementById('modalContainer');
        if (!modalContainer) return;

        const modal = document.createElement('div');
        modal.className = 'modal-content';
        modal.innerHTML = content;

        // 设置选项
        const {
            title = '提示',
            closable = true,
            size = 'medium'
        } = options;

        // 添加标题
        if (title) {
            const titleElement = document.createElement('div');
            titleElement.className = 'modal-title';
            titleElement.textContent = title;
            modal.insertBefore(titleElement, modal.firstChild);
        }

        // 添加关闭按钮
        if (closable) {
            const closeButton = document.createElement('button');
            closeButton.className = 'modal-close';
            closeButton.innerHTML = '×';
            closeButton.onclick = () => this.hideModal(modal);
            modal.appendChild(closeButton);
        }

        // 设置尺寸
        modal.classList.add(`modal-${size}`);

        modalContainer.appendChild(modal);
        modalContainer.classList.add('active');

        // 显示动画
        setTimeout(() => {
            modal.classList.add('active');
        }, 10);

        return modal;
    }

    /**
     * 隐藏模态框
     */
    hideModal(modal) {
        if (!modal) return;

        modal.classList.remove('active');
        
        setTimeout(() => {
            if (modal.parentNode) {
                modal.parentNode.removeChild(modal);
            }
            
            const modalContainer = document.getElementById('modalContainer');
            if (modalContainer && modalContainer.children.length === 0) {
                modalContainer.classList.remove('active');
            }
        }, 300);
    }

    /**
     * 设置键盘快捷键
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // ESC键关闭模态框
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
            
            // Ctrl+U 打开文件选择
            if (e.ctrlKey && e.key === 'u') {
                e.preventDefault();
                const fileInput = document.getElementById('fileInput');
                if (fileInput) {
                    fileInput.click();
                }
            }
            
            // Ctrl+N 新建处理
            if (e.ctrlKey && e.key === 'n') {
                e.preventDefault();
                this.newProcess();
            }
        });
    }

    /**
     * 设置滚动效果
     */
    setupScrollEffects() {
        let lastScrollTop = 0;
        const header = document.querySelector('.header');
        
        window.addEventListener('scroll', Utils.throttle(() => {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            
            if (scrollTop > lastScrollTop && scrollTop > 100) {
                // 向下滚动，隐藏头部
                header.style.transform = 'translateY(-100%)';
            } else {
                // 向上滚动，显示头部
                header.style.transform = 'translateY(0)';
            }
            
            lastScrollTop = scrollTop;
        }, 100));
    }

    /**
     * 显示进度条
     */
    showProgress(current, total, message = '') {
        const progressSection = document.getElementById('progressSection');
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        
        if (!progressSection || !progressFill || !progressText) return;

        const percentage = (current / total) * 100;
        
        progressFill.style.width = `${percentage}%`;
        progressText.textContent = message || `处理中... ${current}/${total}`;
        
        progressSection.style.display = 'block';
        progressSection.classList.add('animate-fade-in-up');
    }

    /**
     * 隐藏进度条
     */
    hideProgress() {
        const progressSection = document.getElementById('progressSection');
        if (progressSection) {
            progressSection.style.display = 'none';
        }
    }

    /**
     * 显示结果区域
     */
    showResults(results) {
        const resultSection = document.getElementById('resultSection');
        const resultFiles = document.getElementById('resultFiles');
        
        if (!resultSection || !resultFiles) return;

        resultFiles.innerHTML = '';
        
        results.forEach(result => {
            if (result.success) {
                const resultItem = this.createResultItem(result);
                resultFiles.appendChild(resultItem);
            }
        });
        
        resultSection.style.display = 'block';
        resultSection.classList.add('animate-fade-in-up');
    }

    /**
     * 创建结果项
     */
    createResultItem(result) {
        const item = document.createElement('div');
        item.className = 'result-item animate-fade-in-up';
        
        item.innerHTML = `
            <img src="${result.preview}" alt="预览" class="result-preview">
            <div class="result-info">
                <div class="result-name">${result.filename}</div>
                <div class="result-size">${Utils.formatFileSize(result.size)}</div>
            </div>
            <button class="btn btn-sm btn-primary" onclick="uiManager.downloadResult('${result.id}')">
                下载
            </button>
        `;
        
        return item;
    }

    /**
     * 下载结果文件
     */
    downloadResult(resultId) {
        // 这里需要从结果存储中获取文件
        Utils.showNotification('下载功能待实现', 'info');
    }

    /**
     * 新建处理
     */
    newProcess() {
        // 清空文件列表
        if (window.uploadManager) {
            window.uploadManager.clearAllFiles();
        }
        
        // 隐藏结果区域
        const resultSection = document.getElementById('resultSection');
        if (resultSection) {
            resultSection.style.display = 'none';
        }
        
        // 隐藏进度区域
        this.hideProgress();
        
        // 导航到上传区域
        this.navigateToSection('upload');
        
        Utils.showNotification('已开始新的处理', 'success');
    }

    /**
     * 关闭所有模态框
     */
    closeAllModals() {
        const modalContainer = document.getElementById('modalContainer');
        if (modalContainer) {
            modalContainer.classList.remove('active');
            modalContainer.innerHTML = '';
        }
    }

    /**
     * 显示加载状态
     */
    showLoading(element, text = '加载中...') {
        if (!element) return;
        
        element.innerHTML = `
            <div class="loading-spinner"></div>
            <span>${text}</span>
        `;
        element.classList.add('loading');
    }

    /**
     * 隐藏加载状态
     */
    hideLoading(element, originalContent = '') {
        if (!element) return;
        
        element.classList.remove('loading');
        if (originalContent) {
            element.innerHTML = originalContent;
        }
    }

    /**
     * 添加成功动画
     */
    addSuccessAnimation(element) {
        element.classList.add('success-glow');
        setTimeout(() => {
            element.classList.remove('success-glow');
        }, 2000);
    }

    /**
     * 添加错误动画
     */
    addErrorAnimation(element) {
        element.classList.add('error-shake');
        setTimeout(() => {
            element.classList.remove('error-shake');
        }, 500);
    }

    /**
     * 切换主题
     */
    toggleTheme() {
        const body = document.body;
        const currentTheme = body.getAttribute('data-theme') || 'light';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        body.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        
        Utils.showNotification(`已切换到${newTheme === 'light' ? '浅色' : '深色'}主题`, 'success');
    }

    /**
     * 初始化主题
     */
    initTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.body.setAttribute('data-theme', savedTheme);
    }
}

// 创建全局实例
window.uiManager = new UIManager();
