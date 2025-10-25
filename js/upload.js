/**
 * 文件上传模块
 * 处理文件拖拽、选择和上传功能
 */

class UploadManager {
    constructor() {
        this.uploadArea = null;
        this.fileInput = null;
        this.fileList = null;
        this.selectedFiles = [];
        this.maxFiles = 10; // 最大文件数量
        this.maxFileSize = 100 * 1024 * 1024; // 100MB
        this.allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/bmp'];
        
        this.init();
    }

    /**
     * 初始化上传管理器
     */
    init() {
        this.uploadArea = document.getElementById('uploadArea');
        this.fileInput = document.getElementById('fileInput');
        this.fileList = document.getElementById('fileList');
        
        if (!this.uploadArea || !this.fileInput || !this.fileList) {
            console.error('上传元素未找到');
            return;
        }
        
        this.setupEventListeners();
        this.updateUI();
    }

    /**
     * 设置事件监听器
     */
    setupEventListeners() {
        // 点击上传区域
        this.uploadArea.addEventListener('click', () => {
            this.fileInput.click();
        });

        // 文件选择
        this.fileInput.addEventListener('change', (e) => {
            this.handleFileSelect(e.target.files);
        });

        // 拖拽事件
        this.uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.uploadArea.classList.add('dragover');
        });

        this.uploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            this.uploadArea.classList.remove('dragover');
        });

        this.uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            this.uploadArea.classList.remove('dragover');
            this.handleFileSelect(e.dataTransfer.files);
        });

        // 防止页面默认拖拽行为
        document.addEventListener('dragover', (e) => e.preventDefault());
        document.addEventListener('drop', (e) => e.preventDefault());
    }

    /**
     * 处理文件选择
     */
    async handleFileSelect(files) {
        if (!files || files.length === 0) return;

        const newFiles = Array.from(files);
        const validFiles = [];
        const errors = [];

        // 验证每个文件
        for (const file of newFiles) {
            try {
                this.validateFile(file);
                validFiles.push(file);
            } catch (error) {
                errors.push({
                    file: file.name,
                    error: error.message
                });
            }
        }

        // 显示错误信息
        if (errors.length > 0) {
            this.showFileErrors(errors);
        }

        // 添加有效文件
        if (validFiles.length > 0) {
            this.addFiles(validFiles);
        }

        // 清空文件输入
        this.fileInput.value = '';
    }

    /**
     * 验证文件
     */
    validateFile(file) {
        // 检查文件类型
        if (!this.allowedTypes.includes(file.type)) {
            throw new Error('不支持的文件格式');
        }

        // 检查文件大小
        if (file.size > this.maxFileSize) {
            throw new Error('文件过大');
        }

        // 检查文件数量
        if (this.selectedFiles.length >= this.maxFiles) {
            throw new Error('文件数量超限');
        }

        // 检查重复文件
        const isDuplicate = this.selectedFiles.some(selectedFile => 
            selectedFile.name === file.name && selectedFile.size === file.size
        );
        
        if (isDuplicate) {
            throw new Error('文件已存在');
        }

        return true;
    }

    /**
     * 添加文件到列表
     */
    async addFiles(files) {
        for (const file of files) {
            try {
                // 创建文件预览
                const preview = await FileHandler.createFilePreview(file);
                
                // 创建文件对象
                const fileObj = {
                    id: Utils.generateUniqueId(),
                    file: file,
                    preview: preview,
                    info: FileHandler.getFileInfo(file),
                    status: 'ready'
                };
                
                this.selectedFiles.push(fileObj);
            } catch (error) {
                console.error('添加文件失败:', error);
                Utils.showNotification(`添加文件 ${file.name} 失败`, 'error');
            }
        }
        
        this.updateUI();
        this.updateFileList();
    }

    /**
     * 更新UI状态
     */
    updateUI() {
        const hasFiles = this.selectedFiles.length > 0;
        const processBtn = document.getElementById('processBtn');
        
        if (processBtn) {
            processBtn.disabled = !hasFiles;
        }
        
        // 更新上传区域显示
        if (hasFiles) {
            this.uploadArea.style.display = 'none';
        } else {
            this.uploadArea.style.display = 'block';
        }
    }

    /**
     * 更新文件列表显示
     */
    updateFileList() {
        if (!this.fileList) return;

        this.fileList.innerHTML = '';

        if (this.selectedFiles.length === 0) {
            this.fileList.innerHTML = '<p class="no-files">暂无文件</p>';
            return;
        }

        this.selectedFiles.forEach(fileObj => {
            const fileItem = this.createFileItem(fileObj);
            this.fileList.appendChild(fileItem);
        });
    }

    /**
     * 创建文件项元素
     */
    createFileItem(fileObj) {
        const item = document.createElement('div');
        item.className = 'file-item animate-fade-in-up';
        item.dataset.fileId = fileObj.id;

        item.innerHTML = `
            <img src="${fileObj.preview.dataUrl}" alt="预览" class="file-preview">
            <div class="file-info">
                <div class="file-name" title="${fileObj.info.name}">${fileObj.info.name}</div>
                <div class="file-size">${fileObj.info.formattedSize}</div>
                <div class="file-validation ${fileObj.status}">
                    ${this.getStatusText(fileObj.status)}
                </div>
            </div>
            <button class="file-remove" onclick="uploadManager.removeFile('${fileObj.id}')" title="移除文件">
                ×
            </button>
        `;

        return item;
    }

    /**
     * 获取状态文本
     */
    getStatusText(status) {
        const statusTexts = {
            'ready': '准备就绪',
            'processing': '处理中...',
            'success': '处理成功',
            'error': '处理失败'
        };
        return statusTexts[status] || '未知状态';
    }

    /**
     * 移除文件
     */
    removeFile(fileId) {
        const index = this.selectedFiles.findIndex(fileObj => fileObj.id === fileId);
        if (index !== -1) {
            this.selectedFiles.splice(index, 1);
            this.updateUI();
            this.updateFileList();
        Utils.showNotification('文件已移除', 'success');
        }
    }

    /**
     * 清空所有文件
     */
    clearAllFiles() {
        this.selectedFiles = [];
        this.updateUI();
        this.updateFileList();
        Utils.showNotification('已清空所有文件', 'info');
    }

    /**
     * 获取选中的文件
     */
    getSelectedFiles() {
        return this.selectedFiles.map(fileObj => fileObj.file);
    }

    /**
     * 获取文件对象
     */
    getFileObjects() {
        return this.selectedFiles;
    }

    /**
     * 更新文件状态
     */
    updateFileStatus(fileId, status, message = '') {
        const fileObj = this.selectedFiles.find(f => f.id === fileId);
        if (fileObj) {
            fileObj.status = status;
            this.updateFileList();
        }
    }

    /**
     * 显示文件错误
     */
    showFileErrors(errors) {
        const errorMessages = errors.map(error => 
            `${error.file}: ${error.error}`
        ).join('\n');
        
        Utils.showNotification(`文件验证失败:\n${errorMessages}`, 'error', 5000);
    }

    /**
     * 设置最大文件数量
     */
    setMaxFiles(maxFiles) {
        this.maxFiles = maxFiles;
    }

    /**
     * 设置最大文件大小
     */
    setMaxFileSize(maxSize) {
        this.maxFileSize = maxSize;
    }

    /**
     * 设置允许的文件类型
     */
    setAllowedTypes(types) {
        this.allowedTypes = types;
    }

    /**
     * 检查是否支持拖拽
     */
    isDragSupported() {
        return 'draggable' in document.createElement('div');
    }

    /**
     * 获取上传统计信息
     */
    getUploadStats() {
        const totalSize = this.selectedFiles.reduce((sum, fileObj) => 
            sum + fileObj.file.size, 0
        );
        
        return {
            fileCount: this.selectedFiles.length,
            totalSize: totalSize,
            formattedSize: Utils.formatFileSize(totalSize),
            maxFiles: this.maxFiles,
            maxFileSize: this.maxFileSize
        };
    }

    /**
     * 导出文件列表
     */
    exportFileList() {
        const fileList = this.selectedFiles.map(fileObj => ({
            name: fileObj.info.name,
            size: fileObj.info.size,
            type: fileObj.info.type,
            status: fileObj.status
        }));
        
        const dataStr = JSON.stringify(fileList, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        Utils.downloadFile(dataBlob, 'file-list.json');
    }

    /**
     * 导入文件列表
     */
    async importFileList(file) {
        try {
            const text = await file.text();
            const fileList = JSON.parse(text);
            
            // 这里可以实现文件列表的导入逻辑
            Utils.showNotification('文件列表导入功能待实现', 'info');
        } catch (error) {
            Utils.showNotification('导入文件列表失败', 'error');
        }
    }
}

// 创建全局实例
window.uploadManager = new UploadManager();
