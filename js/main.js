/**
 * 主应用程序
 * 协调各个模块，处理核心业务逻辑
 */

class FileDisguiseApp {
    constructor() {
        this.isProcessing = false;
        this.currentDisguiseType = 'archive';
        this.processedResults = [];
        this.performanceMonitor = new Utils.PerformanceMonitor();
        
        this.init();
    }

    /**
     * 初始化应用程序
     */
    init() {
        this.setupEventListeners();
        this.initializeUI();
        this.checkBrowserSupport();
        this.loadUserPreferences();
        
        console.log('文件伪装大师已启动');
    }

    /**
     * 设置事件监听器
     */
    setupEventListeners() {
        // 文件类型选择
        this.setupFileTypeSelection();
        
        // 处理按钮
        this.setupProcessButton();
        
        // 清空按钮
        this.setupClearButton();
        
        // 下载按钮
        this.setupDownloadButtons();
        
        // 新建处理按钮
        this.setupNewProcessButton();
        
        // 页面卸载前保存数据
        this.setupBeforeUnload();
    }

    /**
     * 设置文件类型选择
     */
    setupFileTypeSelection() {
        const typeButtons = document.querySelectorAll('.type-btn');
        
        typeButtons.forEach(button => {
            button.addEventListener('click', () => {
                // 移除所有活动状态
                typeButtons.forEach(btn => btn.classList.remove('active'));
                
                // 添加活动状态到当前按钮
                button.classList.add('active');
                
                // 更新当前类型
                this.currentDisguiseType = button.dataset.type;
                
                // 显示类型提示
                const typeText = this.currentDisguiseType === 'archive' ? '压缩包' : '视频';
                Utils.showNotification(`已选择伪装为${typeText}文件`, 'info');
            });
        });
    }

    /**
     * 设置处理按钮
     */
    setupProcessButton() {
        const processBtn = document.getElementById('processBtn');
        if (!processBtn) return;

        processBtn.addEventListener('click', () => {
            this.startProcessing();
        });
    }

    /**
     * 设置清空按钮
     */
    setupClearButton() {
        const clearBtn = document.getElementById('clearBtn');
        if (!clearBtn) return;

        clearBtn.addEventListener('click', () => {
            this.clearAllData();
        });
    }

    /**
     * 设置下载按钮
     */
    setupDownloadButtons() {
        // 下载所有按钮
        const downloadAllBtn = document.getElementById('downloadAllBtn');
        if (downloadAllBtn) {
            downloadAllBtn.addEventListener('click', () => {
                this.downloadAllResults();
            });
        }
    }

    /**
     * 设置新建处理按钮
     */
    setupNewProcessButton() {
        const newProcessBtn = document.getElementById('newProcessBtn');
        if (newProcessBtn) {
            newProcessBtn.addEventListener('click', () => {
                this.newProcess();
            });
        }
    }

    /**
     * 设置页面卸载前事件
     */
    setupBeforeUnload() {
        window.addEventListener('beforeunload', (e) => {
            if (this.isProcessing) {
                e.preventDefault();
                e.returnValue = '正在处理文件，确定要离开吗？';
                return e.returnValue;
            }
        });
    }

    /**
     * 初始化UI
     */
    initializeUI() {
        // 初始化主题
        if (window.uiManager) {
            window.uiManager.initTheme();
        }
        
        // 设置默认文件类型
        const archiveBtn = document.querySelector('.type-btn[data-type="archive"]');
        if (archiveBtn) {
            archiveBtn.classList.add('active');
        }
    }

    /**
     * 检查浏览器支持
     */
    checkBrowserSupport() {
        const support = Utils.checkBrowserSupport();
        const browserInfo = Utils.getBrowserInfo();
        
        console.log('浏览器支持情况:', support);
        console.log('浏览器信息:', browserInfo);
        
        // 检查关键功能
        if (!support.fileAPI) {
            Utils.showNotification('浏览器不支持文件API，部分功能可能无法使用', 'warning');
        }
        
        if (!support.dragDrop) {
            Utils.showNotification('浏览器不支持拖拽功能', 'warning');
        }
    }

    /**
     * 加载用户偏好设置
     */
    loadUserPreferences() {
        try {
            const preferences = localStorage.getItem('fileDisguisePreferences');
            if (preferences) {
                const prefs = JSON.parse(preferences);
                this.applyUserPreferences(prefs);
            }
        } catch (error) {
            console.warn('加载用户偏好设置失败:', error);
        }
    }

    /**
     * 应用用户偏好设置
     */
    applyUserPreferences(preferences) {
        // 应用主题
        if (preferences.theme) {
            document.body.setAttribute('data-theme', preferences.theme);
        }
        
        // 应用文件类型偏好
        if (preferences.defaultDisguiseType) {
            this.currentDisguiseType = preferences.defaultDisguiseType;
            this.updateFileTypeSelection();
        }
    }

    /**
     * 更新文件类型选择
     */
    updateFileTypeSelection() {
        const typeButtons = document.querySelectorAll('.type-btn');
        typeButtons.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.type === this.currentDisguiseType) {
                btn.classList.add('active');
            }
        });
    }

    /**
     * 开始处理文件
     */
    async startProcessing() {
        if (this.isProcessing) {
            Utils.showNotification('正在处理中，请稍候...', 'warning');
            return;
        }

        const fileObjects = window.uploadManager.getFileObjects();
        if (fileObjects.length === 0) {
            Utils.showNotification('请先选择要处理的文件', 'warning');
            return;
        }

        this.isProcessing = true;
        this.performanceMonitor.mark('processing-start');
        
        try {
            // 更新UI状态
            this.updateProcessingUI(true);
            
            // 显示进度
            window.uiManager.showProgress(0, fileObjects.length, '开始处理...');
            
            // 处理文件
            const results = await this.processFiles(fileObjects);
            
            // 显示结果
            this.showProcessingResults(results);
            
            Utils.showNotification('文件处理完成！', 'success');
            
        } catch (error) {
            console.error('处理文件失败:', error);
            Utils.showNotification('处理文件时发生错误', 'error');
        } finally {
            this.isProcessing = false;
            this.performanceMonitor.mark('processing-end');
            this.performanceMonitor.measure('total-processing-time', 'processing-start', 'processing-end');
            
            // 更新UI状态
            this.updateProcessingUI(false);
            window.uiManager.hideProgress();
        }
    }

    /**
     * 处理文件
     */
    async processFiles(fileObjects) {
        const results = [];
        const total = fileObjects.length;
        
        for (let i = 0; i < fileObjects.length; i++) {
            const fileObj = fileObjects[i];
            
            try {
                // 更新进度
                window.uiManager.showProgress(i + 1, total, `处理 ${fileObj.info.name}...`);
                
                // 更新文件状态
                window.uploadManager.updateFileStatus(fileObj.id, 'processing');
                
                // 创建伪装文件
                const disguisedFile = await FileHandler.createFileDisguise(
                    fileObj.file, 
                    this.currentDisguiseType
                );
                
                // 创建结果对象
                const result = {
                    id: Utils.generateUniqueId(),
                    originalFile: fileObj.file,
                    disguisedFile: disguisedFile,
                    filename: FileHandler.generateDisguisedFilename(
                        fileObj.info.name, 
                        this.currentDisguiseType
                    ),
                    preview: fileObj.preview.dataUrl,
                    size: disguisedFile.size,
                    success: true
                };
                
                results.push(result);
                
                // 更新文件状态
                window.uploadManager.updateFileStatus(fileObj.id, 'success');
                
                // 添加小延迟
                await new Promise(resolve => setTimeout(resolve, 100));
                
            } catch (error) {
                console.error(`处理文件 ${fileObj.info.name} 失败:`, error);
                
                const result = {
                    id: Utils.generateUniqueId(),
                    originalFile: fileObj.file,
                    error: error.message,
                    success: false
                };
                
                results.push(result);
                
                // 更新文件状态
                window.uploadManager.updateFileStatus(fileObj.id, 'error');
            }
        }
        
        return results;
    }

    /**
     * 显示处理结果
     */
    showProcessingResults(results) {
        this.processedResults = results;
        
        // 显示结果区域
        window.uiManager.showResults(results);
        
        // 显示统计信息
        const successCount = results.filter(r => r.success).length;
        const errorCount = results.filter(r => !r.success).length;
        
        const message = `处理完成: 成功 ${successCount} 个，失败 ${errorCount} 个`;
        Utils.showNotification(message, successCount > 0 ? 'success' : 'error');
    }

    /**
     * 更新处理UI状态
     */
    updateProcessingUI(isProcessing) {
        const processBtn = document.getElementById('processBtn');
        const clearBtn = document.getElementById('clearBtn');
        
        if (processBtn) {
            processBtn.disabled = isProcessing;
            if (isProcessing) {
                processBtn.innerHTML = '<div class="loading-spinner"></div> 处理中...';
            } else {
                processBtn.innerHTML = '<img src="assets/icons/process.png" alt="处理"> 开始伪装';
            }
        }
        
        if (clearBtn) {
            clearBtn.disabled = isProcessing;
        }
    }

    /**
     * 下载所有结果
     */
    downloadAllResults() {
        const successResults = this.processedResults.filter(r => r.success);
        
        if (successResults.length === 0) {
            Utils.showNotification('没有可下载的文件', 'warning');
            return;
        }
        
        // 批量下载
        const downloadFiles = successResults.map(result => ({
            blob: result.disguisedFile,
            filename: result.filename
        }));
        
        Utils.downloadMultipleFiles(downloadFiles);
        Utils.showNotification(`开始下载 ${successResults.length} 个文件`, 'success');
    }

    /**
     * 清空所有数据
     */
    clearAllData() {
        if (this.isProcessing) {
            Utils.showNotification('正在处理中，无法清空', 'warning');
            return;
        }
        
        // 清空文件列表
        if (window.uploadManager) {
            window.uploadManager.clearAllFiles();
        }
        
        // 清空结果
        this.processedResults = [];
        
        // 隐藏结果区域
        const resultSection = document.getElementById('resultSection');
        if (resultSection) {
            resultSection.style.display = 'none';
        }
        
        // 隐藏进度区域
        window.uiManager.hideProgress();
        
        Utils.showNotification('已清空所有数据', 'success');
    }

    /**
     * 新建处理
     */
    newProcess() {
        this.clearAllData();
        
        // 导航到上传区域
        if (window.uiManager) {
            window.uiManager.navigateToSection('upload');
        }
    }

    /**
     * 保存用户偏好设置
     */
    saveUserPreferences() {
        const preferences = {
            theme: document.body.getAttribute('data-theme') || 'light',
            defaultDisguiseType: this.currentDisguiseType
        };
        
        try {
            localStorage.setItem('fileDisguisePreferences', JSON.stringify(preferences));
        } catch (error) {
            console.warn('保存用户偏好设置失败:', error);
        }
    }

    /**
     * 获取应用统计信息
     */
    getAppStats() {
        const uploadStats = window.uploadManager ? window.uploadManager.getUploadStats() : {};
        const processingTime = this.performanceMonitor.getMeasure('total-processing-time');
        
        return {
            uploadStats,
            processingTime,
            processedResults: this.processedResults.length,
            currentDisguiseType: this.currentDisguiseType,
            isProcessing: this.isProcessing
        };
    }

    /**
     * 导出应用数据
     */
    exportAppData() {
        const appData = {
            timestamp: new Date().toISOString(),
            version: '1.0.0',
            stats: this.getAppStats(),
            results: this.processedResults.map(result => ({
                filename: result.filename,
                size: result.size,
                success: result.success,
                error: result.error
            }))
        };
        
        const dataStr = JSON.stringify(appData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        Utils.downloadFile(dataBlob, 'file-disguise-data.json');
        Utils.showNotification('应用数据已导出', 'success');
    }
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    // 创建应用实例
    window.app = new FileDisguiseApp();
    
    // 保存用户偏好设置（页面卸载时）
    window.addEventListener('beforeunload', () => {
        if (window.app) {
            window.app.saveUserPreferences();
        }
    });
    
    console.log('文件伪装大师应用已初始化');
});
