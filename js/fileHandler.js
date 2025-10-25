/**
 * 文件处理模块
 * 负责文件的伪装、解伪装和验证功能
 */

class FileHandler {
    constructor() {
        this.supportedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/bmp'];
        this.supportedArchiveTypes = [
            'zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'lz', 'lzma',
            'cab', 'iso', 'dmg', 'pkg', 'deb', 'rpm', 'msi', 'exe'
        ];
        this.supportedVideoTypes = [
            'mp4', 'avi', 'mkv', 'mov', 'wmv', 'flv', 'webm', 'm4v',
            '3gp', 'ogv', 'ts', 'mts', 'm2ts', 'vob', 'asf', 'rm', 'rmvb'
        ];
    }

    /**
     * 验证图片文件
     */
    validateImageFile(file) {
        if (!file) {
            throw new Error('文件不存在');
        }

        if (!this.supportedImageTypes.includes(file.type)) {
            throw new Error('不支持的图片格式');
        }

        if (file.size === 0) {
            throw new Error('文件为空');
        }

        if (file.size > 100 * 1024 * 1024) { // 100MB限制
            throw new Error('文件过大，请选择小于100MB的图片');
        }

        return true;
    }

    /**
     * 创建文件伪装
     */
    async createFileDisguise(imageFile, disguiseType) {
        try {
            // 验证图片文件
            this.validateImageFile(imageFile);

            // 读取图片数据
            const imageData = await this.readFileAsArrayBuffer(imageFile);
            
            // 创建伪装文件
            const disguisedFile = await this.generateDisguisedFile(imageData, disguiseType);
            
            return disguisedFile;
        } catch (error) {
            console.error('创建文件伪装失败:', error);
            throw error;
        }
    }

    /**
     * 读取文件为ArrayBuffer
     */
    readFileAsArrayBuffer(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error('文件读取失败'));
            reader.readAsArrayBuffer(file);
        });
    }

    /**
     * 生成伪装文件
     */
    async generateDisguisedFile(imageData, disguiseType) {
        const imageArray = new Uint8Array(imageData);
        
        // 创建伪装文件头
        const disguiseHeader = this.createDisguiseHeader(disguiseType);
        
        // 将图片数据嵌入到伪装文件中
        const disguisedData = this.embedImageInDisguise(imageArray, disguiseHeader, disguiseType);
        
        // 创建Blob对象
        const blob = new Blob([disguisedData], { 
            type: this.getDisguiseMimeType(disguiseType) 
        });
        
        return blob;
    }

    /**
     * 创建伪装文件头
     */
    createDisguiseHeader(disguiseType) {
        const timestamp = Date.now();
        const magicBytes = this.getMagicBytes(disguiseType);
        const headerSize = 64; // 固定头部大小
        
        const header = new Uint8Array(headerSize);
        
        // 写入魔数
        for (let i = 0; i < magicBytes.length; i++) {
            header[i] = magicBytes[i];
        }
        
        // 写入时间戳
        const timestampBytes = new Uint8Array(new Uint32Array([timestamp]).buffer);
        for (let i = 0; i < 4; i++) {
            header[8 + i] = timestampBytes[i];
        }
        
        // 写入版本信息
        header[12] = 1; // 版本号
        header[13] = disguiseType === 'archive' ? 1 : 2; // 类型标识
        
        // 写入保留字段
        for (let i = 14; i < headerSize; i++) {
            header[i] = 0;
        }
        
        return header;
    }

    /**
     * 获取文件类型的魔数
     */
    getMagicBytes(disguiseType) {
        if (disguiseType === 'archive') {
            // ZIP文件魔数: 50 4B 03 04
            return new Uint8Array([0x50, 0x4B, 0x03, 0x04]);
        } else if (disguiseType === 'video') {
            // MP4文件魔数: 00 00 00 20 66 74 79 70
            return new Uint8Array([0x00, 0x00, 0x00, 0x20, 0x66, 0x74, 0x79, 0x70]);
        }
        return new Uint8Array([0x00, 0x00, 0x00, 0x00]);
    }

    /**
     * 将图片数据嵌入到伪装文件中
     */
    embedImageInDisguise(imageArray, header, disguiseType) {
        const totalSize = header.length + imageArray.length;
        const result = new Uint8Array(totalSize);
        
        // 复制头部
        for (let i = 0; i < header.length; i++) {
            result[i] = header[i];
        }
        
        // 嵌入图片数据
        for (let i = 0; i < imageArray.length; i++) {
            result[header.length + i] = imageArray[i];
        }
        
        return result;
    }

    /**
     * 获取伪装文件的MIME类型
     */
    getDisguiseMimeType(disguiseType) {
        if (disguiseType === 'archive') {
            return 'application/zip';
        } else if (disguiseType === 'video') {
            return 'video/mp4';
        }
        return 'application/octet-stream';
    }

    /**
     * 验证伪装文件
     */
    async validateDisguisedFile(file, expectedType) {
        try {
            const arrayBuffer = await this.readFileAsArrayBuffer(file);
            const data = new Uint8Array(arrayBuffer);
            
            // 检查文件头
            const magicBytes = this.getMagicBytes(expectedType);
            for (let i = 0; i < magicBytes.length; i++) {
                if (data[i] !== magicBytes[i]) {
                    throw new Error('文件格式不匹配');
                }
            }
            
            // 检查版本信息
            if (data[12] !== 1) {
                throw new Error('不支持的版本');
            }
            
            // 检查类型标识
            const expectedTypeId = expectedType === 'archive' ? 1 : 2;
            if (data[13] !== expectedTypeId) {
                throw new Error('文件类型不匹配');
            }
            
            return true;
        } catch (error) {
            console.error('验证伪装文件失败:', error);
            throw error;
        }
    }

    /**
     * 从伪装文件中提取图片
     */
    async extractImageFromDisguise(disguisedFile) {
        try {
            const arrayBuffer = await this.readFileAsArrayBuffer(disguisedFile);
            const data = new Uint8Array(arrayBuffer);
            
            // 跳过头部，提取图片数据
            const headerSize = 64;
            const imageData = data.slice(headerSize);
            
            // 创建图片Blob
            const imageBlob = new Blob([imageData], { type: 'image/jpeg' });
            
            return imageBlob;
        } catch (error) {
            console.error('提取图片失败:', error);
            throw error;
        }
    }

    /**
     * 批量处理文件
     */
    async processMultipleFiles(imageFiles, disguiseType, progressCallback) {
        const results = [];
        const total = imageFiles.length;
        
        for (let i = 0; i < imageFiles.length; i++) {
            try {
                const disguisedFile = await this.createFileDisguise(imageFiles[i], disguiseType);
                const result = {
                    originalFile: imageFiles[i],
                    disguisedFile: disguisedFile,
                    filename: this.generateDisguisedFilename(imageFiles[i].name, disguiseType),
                    success: true
                };
                results.push(result);
                
                // 更新进度
                if (progressCallback) {
                    progressCallback(i + 1, total, imageFiles[i].name);
                }
                
                // 添加小延迟避免阻塞UI
                await new Promise(resolve => setTimeout(resolve, 10));
                
            } catch (error) {
                const result = {
                    originalFile: imageFiles[i],
                    error: error.message,
                    success: false
                };
                results.push(result);
                
                if (progressCallback) {
                    progressCallback(i + 1, total, `${imageFiles[i].name} (失败)`);
                }
            }
        }
        
        return results;
    }

    /**
     * 生成伪装文件名
     */
    generateDisguisedFilename(originalName, disguiseType) {
        const nameWithoutExt = originalName.replace(/\.[^/.]+$/, '');
        
        if (disguiseType === 'archive') {
            return `${nameWithoutExt}.zip`;
        } else if (disguiseType === 'video') {
            return `${nameWithoutExt}.mp4`;
        }
        
        return `${nameWithoutExt}.bin`;
    }

    /**
     * 获取文件信息
     */
    getFileInfo(file) {
        return {
            name: file.name,
            size: file.size,
            type: file.type,
            lastModified: file.lastModified,
            formattedSize: Utils.formatFileSize(file.size)
        };
    }

    /**
     * 检查文件完整性
     */
    async checkFileIntegrity(file) {
        try {
            const arrayBuffer = await this.readFileAsArrayBuffer(file);
            const data = new Uint8Array(arrayBuffer);
            
            // 检查文件大小
            if (data.length < 64) {
                throw new Error('文件太小');
            }
            
            // 检查头部信息
            const headerSize = 64;
            const header = data.slice(0, headerSize);
            
            // 验证魔数
            const magicBytes = this.getMagicBytes('archive'); // 默认检查ZIP格式
            let isValid = true;
            for (let i = 0; i < magicBytes.length; i++) {
                if (header[i] !== magicBytes[i]) {
                    isValid = false;
                    break;
                }
            }
            
            if (!isValid) {
                // 尝试视频格式
                const videoMagicBytes = this.getMagicBytes('video');
                isValid = true;
                for (let i = 0; i < videoMagicBytes.length; i++) {
                    if (header[i] !== videoMagicBytes[i]) {
                        isValid = false;
                        break;
                    }
                }
            }
            
            return {
                isValid,
                fileSize: data.length,
                headerSize: headerSize,
                dataSize: data.length - headerSize
            };
        } catch (error) {
            console.error('检查文件完整性失败:', error);
            throw error;
        }
    }

    /**
     * 创建文件预览
     */
    createFilePreview(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const preview = {
                    dataUrl: e.target.result,
                    width: 0,
                    height: 0
                };
                
                // 创建图片对象获取尺寸
                const img = new Image();
                img.onload = () => {
                    preview.width = img.width;
                    preview.height = img.height;
                    resolve(preview);
                };
                img.onerror = () => resolve(preview);
                img.src = e.target.result;
            };
            reader.onerror = () => reject(new Error('预览创建失败'));
            reader.readAsDataURL(file);
        });
    }
}

// 创建全局实例
window.FileHandler = new FileHandler();
