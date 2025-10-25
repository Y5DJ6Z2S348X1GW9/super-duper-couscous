/**
 * 工具函数模块
 * 提供通用的工具函数和辅助方法
 */

// 文件大小格式化
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// 获取文件扩展名
function getFileExtension(filename) {
    return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2).toLowerCase();
}

// 验证图片文件类型
function isValidImageFile(file) {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/bmp'];
    return validTypes.includes(file.type);
}

// 验证压缩包文件类型
function isValidArchiveFile(filename) {
    const validExtensions = [
        'zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'lz', 'lzma',
        'cab', 'iso', 'dmg', 'pkg', 'deb', 'rpm', 'msi', 'exe'
    ];
    const extension = getFileExtension(filename);
    return validExtensions.includes(extension);
}

// 验证视频文件类型
function isValidVideoFile(filename) {
    const validExtensions = [
        'mp4', 'avi', 'mkv', 'mov', 'wmv', 'flv', 'webm', 'm4v',
        '3gp', 'ogv', 'ts', 'mts', 'm2ts', 'vob', 'asf', 'rm', 'rmvb'
    ];
    const extension = getFileExtension(filename);
    return validExtensions.includes(extension);
}

// 生成唯一ID
function generateUniqueId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// 防抖函数
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// 节流函数
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// 深拷贝对象
function deepClone(obj) {
    if (obj === null || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return new Date(obj.getTime());
    if (obj instanceof Array) return obj.map(item => deepClone(item));
    if (typeof obj === 'object') {
        const clonedObj = {};
        for (const key in obj) {
            if (obj.hasOwnProperty(key)) {
                clonedObj[key] = deepClone(obj[key]);
            }
        }
        return clonedObj;
    }
}

// 创建下载链接
function createDownloadLink(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    return link;
}

// 触发文件下载
function downloadFile(blob, filename) {
    const link = createDownloadLink(blob, filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
}

// 批量下载文件
function downloadMultipleFiles(files) {
    files.forEach((file, index) => {
        setTimeout(() => {
            downloadFile(file.blob, file.filename);
        }, index * 500); // 延迟下载避免浏览器阻止
    });
}

// 显示通知
function showNotification(message, type = 'info', duration = 3000) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // 添加样式
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;
    
    // 设置背景色
    const colors = {
        success: '#48bb78',
        error: '#e53e3e',
        warning: '#ed8936',
        info: '#4299e1'
    };
    notification.style.backgroundColor = colors[type] || colors.info;
    
    document.body.appendChild(notification);
    
    // 显示动画
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // 自动隐藏
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, duration);
}

// 复制文本到剪贴板
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        showNotification('已复制到剪贴板', 'success');
        return true;
    } catch (err) {
        // 降级方案
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        try {
            document.execCommand('copy');
            showNotification('已复制到剪贴板', 'success');
            return true;
        } catch (err) {
            showNotification('复制失败', 'error');
            return false;
        } finally {
            document.body.removeChild(textArea);
        }
    }
}

// 获取文件MIME类型
function getMimeType(filename) {
    const extension = getFileExtension(filename);
    const mimeTypes = {
        // 图片
        'jpg': 'image/jpeg',
        'jpeg': 'image/jpeg',
        'png': 'image/png',
        'gif': 'image/gif',
        'webp': 'image/webp',
        'bmp': 'image/bmp',
        'svg': 'image/svg+xml',
        
        // 压缩包
        'zip': 'application/zip',
        'rar': 'application/x-rar-compressed',
        '7z': 'application/x-7z-compressed',
        'tar': 'application/x-tar',
        'gz': 'application/gzip',
        'bz2': 'application/x-bzip2',
        'xz': 'application/x-xz',
        
        // 视频
        'mp4': 'video/mp4',
        'avi': 'video/x-msvideo',
        'mkv': 'video/x-matroska',
        'mov': 'video/quicktime',
        'wmv': 'video/x-ms-wmv',
        'flv': 'video/x-flv',
        'webm': 'video/webm',
        'm4v': 'video/x-m4v'
    };
    
    return mimeTypes[extension] || 'application/octet-stream';
}

// 验证文件完整性
function validateFileIntegrity(file, expectedSize) {
    return file.size === expectedSize;
}

// 生成文件哈希值（简单版本）
async function generateFileHash(file) {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// 格式化时间
function formatTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
        return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    } else {
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    }
}

// 检查浏览器支持
function checkBrowserSupport() {
    const features = {
        fileAPI: !!(window.File && window.FileReader && window.FileList && window.Blob),
        dragDrop: 'draggable' in document.createElement('div'),
        clipboard: !!navigator.clipboard,
        webWorkers: !!window.Worker,
        indexedDB: !!window.indexedDB
    };
    
    return features;
}

// 获取浏览器信息
function getBrowserInfo() {
    const userAgent = navigator.userAgent;
    const browsers = {
        chrome: /Chrome/.test(userAgent),
        firefox: /Firefox/.test(userAgent),
        safari: /Safari/.test(userAgent) && !/Chrome/.test(userAgent),
        edge: /Edg/.test(userAgent),
        ie: /Trident/.test(userAgent)
    };
    
    return browsers;
}

// 性能监控
class PerformanceMonitor {
    constructor() {
        this.marks = new Map();
        this.measures = new Map();
    }
    
    mark(name) {
        this.marks.set(name, performance.now());
    }
    
    measure(name, startMark, endMark) {
        const start = this.marks.get(startMark);
        const end = this.marks.get(endMark);
        if (start && end) {
            this.measures.set(name, end - start);
        }
    }
    
    getMeasure(name) {
        return this.measures.get(name);
    }
    
    getAllMeasures() {
        return Object.fromEntries(this.measures);
    }
}

// 错误处理
function handleError(error, context = '') {
    console.error(`Error in ${context}:`, error);
    
    const errorMessage = error.message || '未知错误';
    showNotification(`错误: ${errorMessage}`, 'error');
    
    // 可以在这里添加错误上报逻辑
    if (window.errorReporter) {
        window.errorReporter.report(error, context);
    }
}

// 导出工具函数
window.Utils = {
    formatFileSize,
    getFileExtension,
    isValidImageFile,
    isValidArchiveFile,
    isValidVideoFile,
    generateUniqueId,
    debounce,
    throttle,
    deepClone,
    createDownloadLink,
    downloadFile,
    downloadMultipleFiles,
    showNotification,
    copyToClipboard,
    getMimeType,
    validateFileIntegrity,
    generateFileHash,
    formatTime,
    checkBrowserSupport,
    getBrowserInfo,
    PerformanceMonitor,
    handleError
};
