// by YOLO - 3D容器扩展（迁移版本 - 直接运行在拓展内部）
// 版本v4 - 移除iframe架构，直接集成Three.js和Cannon.js到拓展内部

// 统一的库加载管理器
class LibraryManager {
    constructor() {
        this.loadedLibraries = new Set();
        this.loadingPromises = new Map();
        this.isInitialized = false;
        this.loadTimeout = 30000; // 30秒超时
        this.progressBar = null;
        this.totalLibraries = 0;
        this.loadedCount = 0;
    }

    // 创建进度条
    createProgressBar() {
        if (this.progressBar) return;

        // 创建进度条容器
        const progressContainer = document.createElement('div');
        progressContainer.id = 'library-loading-progress';
        progressContainer.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            z-index: 10000;
            background: rgba(0, 0, 0, 0.8);
            padding: 20px;
            border-radius: 0px;
            color: white;
            font-family: Arial, sans-serif;
            text-align: center;
            min-width: 300px;
        `;

        // 创建标题
        const title = document.createElement('div');
        title.textContent = '正在加载 3D 库...';
        title.style.cssText = `
            margin-bottom: 15px;
            font-size: 16px;
            font-weight: bold;
        `;

        // 创建进度条背景
        const progressBg = document.createElement('div');
        progressBg.style.cssText = `
            width: 100%;
            height: 20px;
            background: #333;
            border-radius: 0px;
            overflow: hidden;
            margin-bottom: 10px;
        `;

        // 创建进度条填充
        const progressFill = document.createElement('div');
        progressFill.style.cssText = `
            width: 0%;
            height: 100%;
            background: linear-gradient(90deg, #ffffffff, #ffffffff);
            border-radius: 0px;
            transition: width 0.3s ease;
        `;

        // 创建进度文本
        const progressText = document.createElement('div');
        progressText.style.cssText = `
            font-size: 14px;
            color: #ccc;
        `;

        progressBg.appendChild(progressFill);
        progressContainer.appendChild(title);
        progressContainer.appendChild(progressBg);
        progressContainer.appendChild(progressText);

        document.body.appendChild(progressContainer);

        this.progressBar = {
            container: progressContainer,
            fill: progressFill,
            text: progressText,
            title: title
        };
    }

    // 更新进度条
    updateProgress(current, total, currentLibrary = '') {
        if (!this.progressBar) return;

        const percentage = Math.round((current / total) * 100);
        this.progressBar.fill.style.width = `${percentage}%`;
        this.progressBar.text.textContent = `${current}/${total} (${percentage}%)`;
        
        if (currentLibrary) {
            this.progressBar.title.textContent = `正在加载: ${currentLibrary}`;
        }
    }

    // 隐藏进度条
    hideProgressBar() {
        if (this.progressBar) {
            this.progressBar.container.remove();
            this.progressBar = null;
        }
    }

    // 库配置，按依赖顺序排列
    getLibraryConfig() {
        return [
            {
                name: 'THREE',
                check: () => window.THREE,
                urls: [
                    'https://unpkg.com/three@0.128.0/build/three.min.js',
                    'https://pan.axxpan.top/api/v3/file/get/70936/three.min.js?sign=gCU230q8Di6O3-aG-PMH08SjCqf43nledsNM6PGgMrU%3D%3A0',
                    'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
                ]
            },
            {
                name: 'CANNON',
                check: () => window.CANNON,
                module: true,
                urls: [
                    'https://cdn.jsdelivr.net/npm/cannon-es@0.20.0/dist/cannon-es.js'
                ]
            },
            {
                name: 'GLTFLoader',
                check: () => window.THREE && window.THREE.GLTFLoader,
                urls: [
                    'https://unpkg.com/three@0.128.0/examples/js/loaders/GLTFLoader.js',
                    'https://pan.axxpan.top/api/v3/file/get/70938/GLTFLoader.js?sign=ZBRJ3AgxC7tI6D4B6tnO0u9aqQOLIzuutH9gqPM0MMc%3D%3A0'
                ],
                dependencies: ['THREE']
            },
            {
                name: 'OBJLoader',
                check: () => window.THREE && window.THREE.OBJLoader,
                urls: [
                    'https://unpkg.com/three@0.128.0/examples/js/loaders/OBJLoader.js',
                    'https://pan.axxpan.top/api/v3/file/get/70937/OBJLoader.js?sign=7LA0mRUcEnzFw65TAw7pK74rW9VI-f_Vm1PLKhANkcE%3D%3A0'
                ],
                dependencies: ['THREE']
            },
            {
                name: 'OrbitControls',
                check: () => window.THREE && window.THREE.OrbitControls,
                urls: [
                    'https://unpkg.com/three@0.128.0/examples/js/controls/OrbitControls.js',
                    'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js'
                ],
                dependencies: ['THREE']
            },
            {
                name: 'EffectComposer',
                check: () => window.THREE && window.THREE.EffectComposer,
                urls: [
                    'https://unpkg.com/three@0.128.0/examples/js/postprocessing/EffectComposer.js',
                    'https://pan.axxpan.top/api/v3/file/get/70954/EffectComposer.js?sign=NGIKCh-tRxhINmXyD0QPbzbttEm-w_bqMt-Mfj4gZu0%3D%3A0'
                ],
                dependencies: ['THREE']
            },
            {
                name: 'RenderPass',
                check: () => window.THREE && window.THREE.RenderPass,
                urls: [
                    'https://unpkg.com/three@0.128.0/examples/js/postprocessing/RenderPass.js',
                    'https://pan.axxpan.top/api/v3/file/get/70955/RenderPass.js?sign=BOWb_zXrzNgkuDfTbPwjdYwTcxrf9yCAJ22L-UO6WQY%3D%3A0'
                ],
                dependencies: ['THREE', 'EffectComposer']
            },
            {
                name: 'ShaderPass',
                check: () => window.THREE && window.THREE.ShaderPass,
                urls: [
                    'https://unpkg.com/three@0.128.0/examples/js/postprocessing/ShaderPass.js',
                    'https://pan.axxpan.top/api/v3/file/get/70953/ShaderPass.js?sign=ilvXvENALhlKWH1lUKG3qybOH6DT5UkfdmTHp5dB2wQ%3D%3A0'
                ],
                dependencies: ['THREE', 'EffectComposer']
            },
            {
                name: 'UnrealBloomPass',
                check: () => window.THREE && window.THREE.UnrealBloomPass,
                urls: [
                    'https://unpkg.com/three@0.128.0/examples/js/postprocessing/UnrealBloomPass.js',
                    'https://pan.axxpan.top/api/v3/file/get/70956/UnrealBloomPass.js?sign=Uz8IAXxnRlOKRjAnNUluZ3yaPg3PKtCk6owZO9t4ezk%3D%3A0'
                ],
                dependencies: ['THREE', 'EffectComposer', 'ShaderPass']
            },
            {
                name: 'Sky',
                check: () => window.THREE && window.THREE.Sky,
                urls: [
                    'https://unpkg.com/three@0.128.0/examples/js/objects/Sky.js',
                    'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/objects/Sky.js',
                    'https://threejs.org/examples/js/objects/Sky.js'
                ],
                dependencies: ['THREE']
            },
            {
                name: 'ReflectorForSSRPass',
                check: () => window.THREE && window.THREE.ReflectorForSSRPass,
                urls: [
                    'https://unpkg.com/three@0.128.0/examples/js/objects/ReflectorForSSRPass.js',
                    'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/objects/ReflectorForSSRPass.js'
                ],
                dependencies: ['THREE']
            }
        ];
    }

    // 加载单个库
    async loadLibrary(config) {
        if (this.loadedLibraries.has(config.name)) {
            return true;
        }

        if (this.loadingPromises.has(config.name)) {
            return await this.loadingPromises.get(config.name);
        }

        // 检查是否已经存在
        if (config.check()) {
            this.loadedLibraries.add(config.name);
            return true;
        }

        const loadPromise = this._loadFromUrls(config);
        this.loadingPromises.set(config.name, loadPromise);

        try {
            await loadPromise;
            this.loadedLibraries.add(config.name);
            this.loadingPromises.delete(config.name);
            console.log(`✅ ${config.name} 加载成功`);
            return true;
        } catch (error) {
            this.loadingPromises.delete(config.name);
            console.error(`❌ ${config.name} 加载失败:`, error);
            throw error;
        }
    }

    // 从多个URL尝试加载
    async _loadFromUrls(config) {
        for (let i = 0; i < config.urls.length; i++) {
            try {
                if (config.module) {
                    await this._loadModule(config.urls[i], config.name);
                } else {
                    await this._loadScript(config.urls[i]);
                }
                
                // 等待库初始化
                await this._waitForLibrary(config.check, 5000);
                return;
            } catch (error) {
                console.warn(`${config.name} 从 ${config.urls[i]} 加载失败，尝试下一个源...`);
                if (i === config.urls.length - 1) {
                    throw new Error(`所有 ${config.name} CDN 源都加载失败`);
                }
            }
        }
    }

    // 加载脚本
    _loadScript(url) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = url;
            script.onerror = () => reject(new Error(`脚本加载失败: ${url}`));
            
            // 设置超时
            const timeout = setTimeout(() => {
                script.remove();
                reject(new Error(`脚本加载超时: ${url}`));
            }, this.loadTimeout);

            script.onload = () => {
                clearTimeout(timeout);
                resolve();
            };

            document.head.appendChild(script);
        });
    }

    // 加载 ES 模块（用于 cannon-es）
    _loadModule(url, globalName) {
        return new Promise(async (resolve, reject) => {
            const timeout = setTimeout(() => {
                reject(new Error(`模块加载超时: ${url}`));
            }, this.loadTimeout);
            try {
                const mod = await import(/* webpackIgnore: true */ url);
                // 将模块对象挂到 window 上以兼容现有 CANNON.* 的调用
                window[globalName] = mod;
                clearTimeout(timeout);
                resolve();
            } catch (error) {
                clearTimeout(timeout);
                console.warn(`动态 import 失败，尝试使用 <script type="module"> 方式加载: ${url}`);
                try {
                    const code = `import * as Module from '${url}'; window['${globalName}'] = Module;`;
                    const blob = new Blob([code], { type: 'text/javascript' });
                    const blobUrl = URL.createObjectURL(blob);
                    const script = document.createElement('script');
                    script.type = 'module';
                    script.src = blobUrl;
                    script.onload = () => {
                        URL.revokeObjectURL(blobUrl);
                        resolve();
                    };
                    script.onerror = () => {
                        URL.revokeObjectURL(blobUrl);
                        reject(new Error(`模块脚本加载失败: ${url}`));
                    };
                    document.head.appendChild(script);
                } catch (e2) {
                    reject(e2);
                }
            }
        });
    }

    // 等待库初始化
    _waitForLibrary(checkFn, timeout = 5000) {
        return new Promise((resolve, reject) => {
            const startTime = Date.now();
            
            const check = () => {
                if (checkFn()) {
                    resolve();
                } else if (Date.now() - startTime > timeout) {
                    reject(new Error('库初始化超时'));
                } else {
                    setTimeout(check, 50);
                }
            };
            
            check();
        });
    }

    // 初始化所有库
    async initializeAll() {
        if (this.isInitialized) {
            return true;
        }

        console.log('🚀 开始加载 3D 库...');
        const libraries = this.getLibraryConfig();
        
        // 创建进度条
        this.createProgressBar();
        this.totalLibraries = libraries.length;
        this.loadedCount = 0;
        this.updateProgress(0, this.totalLibraries);

        try {
            // 按依赖顺序加载
            for (const config of libraries) {
                // 更新进度条显示当前加载的库
                this.updateProgress(this.loadedCount, this.totalLibraries, config.name);
                
                // 先加载依赖
                if (config.dependencies) {
                    for (const dep of config.dependencies) {
                        const depConfig = libraries.find(lib => lib.name === dep);
                        if (depConfig && !this.loadedLibraries.has(dep)) {
                            await this.loadLibrary(depConfig);
                        }
                    }
                }
                
                // 加载当前库
                await this.loadLibrary(config);
                this.loadedCount++;
                this.updateProgress(this.loadedCount, this.totalLibraries, config.name);
            }

            this.isInitialized = true;
            
            // 显示完成状态
            this.updateProgress(this.totalLibraries, this.totalLibraries, '加载完成！');
            
            // 延迟隐藏进度条
            setTimeout(() => {
                this.hideProgressBar();
            }, 1000);
            
            console.log('🎉 所有 3D 库加载完成！');
            return true;
        } catch (error) {
            // 出错时也隐藏进度条
            this.hideProgressBar();
            console.error('💥 库加载失败:', error);
            throw error;
        }
    }

    // 检查所有库是否已加载
    isAllLoaded() {
        const libraries = this.getLibraryConfig();
        return this.isInitialized && libraries.every(config => config.check());
    }

    // 等待所有库加载完成
    async waitForAll() {
        if (this.isAllLoaded()) {
            return true;
        }

        if (!this.isInitialized) {
            // 如果还没有初始化，显示进度条并开始加载
            await this.initializeAll();
        } else {
            // 如果正在初始化中，等待完成
            while (!this.isAllLoaded()) {
                await new Promise(resolve => setTimeout(resolve, 100));
            }
        }

        // 双重检查
        return this.isAllLoaded();
    }
}

// 全局库管理器实例
const libraryManager = new LibraryManager();

class ThreeDContainerExtension {
    constructor() {
        this.containers = new Map();
        this.textureCache = new Map();
        this.propertyCallbacks = new Map();
        this.physicsWorlds = new Map();
        this.sceneManagers = new Map();
        this.renderLoopId = null;
        this.librariesLoaded = false;
        this.needsRender = false;
        this.canvasDirty = false;
        
        // 设置全局变量以供 Three3DSkin 访问
        window.threeDExtensionInstance = this;
        
        // Scratch 渲染系统集成
        this.vm = Scratch.vm;
        this.renderer = this.vm.renderer;
        this.runtime = this.vm.runtime;
        this.drawableId = null;
        this.skinId = null;
        this.isRendererIntegrated = false;
        
        // 检查库是否已经加载
        if (libraryManager.isAllLoaded()) {
            // 检查 WebGL 支持
            if (this.checkWebGLSupport()) {
                this.librariesLoaded = true;
                this.integrateWithScratchRenderer();
                this.startRenderLoop();
                console.log('3D容器扩展初始化完成');
            } else {
                console.error('WebGL 不受支持，3D 功能将不可用');
                this.showWebGLError();
            }
        } else {
            console.log('等待 3D 库加载...');
            // 使用新的库管理器
            this.initializeLibraries().catch(error => {
                console.error('库初始化失败:', error);
            });
        }
    }

    checkWebGLSupport() {
        try {
            const canvas = document.createElement('canvas');
            const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
            if (!gl) {
                console.error('WebGL 上下文创建失败');
                return false;
            }
            
            // 检查基本的 WebGL 功能
            const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
            if (debugInfo) {
                console.log('WebGL 渲染器:', gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL));
                console.log('WebGL 供应商:', gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL));
            }
            
            return true;
        } catch (error) {
            console.error('WebGL 支持检测失败:', error);
            return false;
        }
    }

    showWebGLError() {
        // 在控制台显示详细的错误信息
        console.warn('=== WebGL 支持检测失败 ===');
        console.warn('可能的原因：');
        console.warn('1. 浏览器不支持 WebGL');
        console.warn('2. WebGL 被禁用');
        console.warn('3. 显卡驱动程序过旧');
        console.warn('4. 硬件加速被禁用');
        console.warn('请尝试：');
        console.warn('- 更新浏览器到最新版本');
        console.warn('- 启用硬件加速');
        console.warn('- 更新显卡驱动程序');
    }

    // 使用统一库管理器初始化
    async initializeLibraries() {
        try {
            await libraryManager.initializeAll();
            
            // 检查 WebGL 支持
            if (this.checkWebGLSupport()) {
                this.librariesLoaded = true;
                console.log('🎉 3D扩展初始化完成！');
                this.integrateWithScratchRenderer();
                this.startRenderLoop();
            } else {
                console.error('WebGL 不受支持，3D 功能将不可用');
                this.showWebGLError();
                throw new Error('WebGL 不受支持');
            }
        } catch (error) {
            console.error('💥 3D扩展初始化失败:', error);
            throw error;
        }
    }

    // 等待库加载完成
    async waitForLibraries() {
        try {
            await libraryManager.waitForAll();
            this.librariesLoaded = true;
            return true;
        } catch (error) {
            console.error('等待库加载失败:', error);
            throw error;
        }
    }

    // 集成到 Scratch 渲染系统
    integrateWithScratchRenderer() {
        if (this.isRendererIntegrated) return;
        
        try {
            // 参考 Babylon：插入独立的 three3d 图层到 video 后方
            let videoIndex = this.renderer._groupOrdering.indexOf("video");
            if (videoIndex === -1) videoIndex = this.renderer._groupOrdering.length - 1;

            // 如果渲染器没有 three3d 图层组，先创建一个占位组
            if (!this.renderer._layerGroups["three3d"]) {
                // 对齐 simple3D：使用 video 组的 drawListOffset
                const videoOffset = this.renderer._layerGroups["video"]?.drawListOffset ?? 0;
                this.renderer._layerGroups["three3d"] = { groupIndex: 0, drawListOffset: videoOffset };
            }
            // 插入 three3d 到分组顺序
            this.renderer._groupOrdering.splice(videoIndex + 1, 0, "three3d");
            // 重新计算所有组的 groupIndex（带空值保护）
            for (let i = 0; i < this.renderer._groupOrdering.length; i++) {
                const g = this.renderer._groupOrdering[i];
                if (!this.renderer._layerGroups[g]) {
                    this.renderer._layerGroups[g] = { groupIndex: i, drawListOffset: 0 };
                } else {
                    this.renderer._layerGroups[g].groupIndex = i;
                }
            }

            // 创建 skin 与 drawable（归属 three3d 图层）
            this.skinId = this.renderer._nextSkinId++;
            this.skin = new Three3DSkin(this.skinId, this.renderer);
            this.renderer._allSkins[this.skinId] = this.skin;

            this.drawableId = this.renderer.createDrawable("three3d");
            this.renderer.updateDrawableSkinId(this.drawableId, this.skinId);
            this.renderer.updateDrawableVisible(this.drawableId, true);
            this.renderer.updateDrawablePosition(this.drawableId, [0, 0]);
            this.renderer.updateDrawableScale(this.drawableId, [100, 100]);
            if (this.renderer.markDrawableAsNoninteractive) {
                this.renderer.markDrawableAsNoninteractive(this.drawableId);
            }
            const drawable = this.renderer._allDrawables[this.drawableId];
            drawable.customDrawableName = "Three3D Layer";
            // 对齐 simple3D：当Scratch切换高质量渲染时同步skin画布尺寸
            const extensionRef = this;
            const proto = Object.getPrototypeOf(drawable);
            if (proto && proto.setHighQuality) {
                drawable.setHighQuality = function(...args) {
                    proto.setHighQuality.apply(this, args);
                    if (extensionRef.skin) extensionRef.skin.resizeCanvas();
                };
            }

            // 集成重绘机制：仅在 dirty 时触发
            const api = this.runtime.ext_three3dapi || (this.runtime.ext_three3dapi = {});
            if (!api.redraw) {
                const originalDraw = this.renderer.draw;
                this.renderer.draw = function() {
                    if (this.dirty && api.redraw) api.redraw();
                    return originalDraw.call(this);
                };
            }

            api.redraw = () => {
                if (this.canvasDirty && this.skin) {
                    this.skin.updateContent();
                    this.canvasDirty = false;
                }
            };

            this.isRendererIntegrated = true;
            
            // 立即调用一次重绘
            api.redraw();
        } catch (error) {
            console.error("Failed to add Three3D layer:", error);
            throw error;
        }
    }

    // 3D场景管理器
    createSceneManager(containerId) {
        if (!this.librariesLoaded) {
            throw new Error('库尚未加载完成');
        }

        const sceneManager = new ThreeSceneManager(containerId, this);
        this.sceneManagers.set(containerId, sceneManager);
        return sceneManager;
    }

    // 渲染循环
    startRenderLoop() {
        if (this.renderLoopRunning) return;
        
        this.renderLoopRunning = true;
        this.lastTime = performance.now();
        
        const renderFrame = (currentTime) => {
            if (!this.renderLoopRunning) return;
            
            const deltaTime = (currentTime - this.lastTime) / 1000;
            this.lastTime = currentTime;
            
            // 更新所有场景的动画、物理和碰撞检测
            this.sceneManagers.forEach(sceneManager => {
                sceneManager.updateAnimations(deltaTime);
                sceneManager.updatePhysics(deltaTime);
                sceneManager.updateCollisionDetection();
            });
            
            // 持续渲染所有场景
            if (this.sceneManagers.size > 0) {
                this.renderAllScenes();
            }
            
            this.renderLoopId = requestAnimationFrame(renderFrame);
        };
        
        this.renderLoopId = requestAnimationFrame(renderFrame);
        console.log('3D渲染循环已启动');
    }

    renderAllContainers() {
        this.sceneManagers.forEach(sceneManager => {
            sceneManager.render();
        });
    }

    renderAllScenes() {
        this.sceneManagers.forEach(sm => sm.render());
        if (this.skin && this.sceneManagers.size > 0) this.skin.updateContent();
    }

    setNeedsRender() {
        this.needsRender = true;
        if (this.renderer) this.renderer.dirty = true;
    }

    stopRenderLoop() {
        this.renderLoopRunning = false;
        if (this.renderLoopId) {
            cancelAnimationFrame(this.renderLoopId);
            this.renderLoopId = null;
        }
        console.log('3D渲染循环已停止');
    }

    // 在 ThreeDContainerExtension 类中添加以下方法

    setModelPhysics(args) {
        const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
        const modelId = Scratch.Cast.toString(args.MODEL_ID);
        const physicsType = Scratch.Cast.toString(args.PHYSICS_TYPE);
        const mass = Scratch.Cast.toNumber(args.MASS);
        
        const containerData = this.containers.get(containerId);
        if (containerData) {
            containerData.sceneManager.setModelPhysics(modelId, physicsType, mass);
            this.setNeedsRender();
        }
    }

    // 添加专门的地图碰撞设置方法
    setMapCollision(args) {
        const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
        const modelId = Scratch.Cast.toString(args.MODEL_ID);
        
        const containerData = this.containers.get(containerId);
        if (containerData) {
            const model = containerData.sceneManager.models && containerData.sceneManager.models.get(modelId);
            if (model) model.userData.isMapCollision = true;
            // 使用复杂网格碰撞创建，精度更高（已修复缩放适配）
            containerData.sceneManager.createComplexCollisionForGLTF(modelId);
            this.setNeedsRender();
        }
    }

    // 新增：设置碰撞优化力度（性能/均衡/高质量）
    setCollisionOptimization(args) {
        const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
        const levelText = Scratch.Cast.toString(args.LEVEL);
        const containerData = this.containers.get(containerId);
        if (!containerData) return;
        const mapping = {
            '性能': 'performance',
            '均衡': 'balanced',
            '高质量': 'quality'
        };
        const level = mapping[levelText] || 'balanced';
        containerData.sceneManager.collisionOptimizationLevel = level;
        console.log(`容器 ${containerId} 设置碰撞优化力度为: ${level}`);
    }

    // ========== 物理约束相关接口 ==========
    createElasticConstraint(args) {
        const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
        const constraintId = Scratch.Cast.toString(args.CONSTRAINT_ID);
        const modelA = Scratch.Cast.toString(args.MODEL_A);
        const modelB = Scratch.Cast.toString(args.MODEL_B);
        const rest = Scratch.Cast.toNumber(args.REST);
        const k = Scratch.Cast.toNumber(args.K);
        const d = Scratch.Cast.toNumber(args.D);
        const br = Scratch.Cast.toNumber(args.BREAK);
        const allowRotText = Scratch.Cast.toString(args.ALLOW_ROT);
        const allowRotation = allowRotText === '开启' || allowRotText === '允许' || allowRotText === '是' || allowRotText === 'true';

        const containerData = this.containers.get(containerId);
        if (!containerData) return;
        const ok = containerData.sceneManager.addElasticConstraint(constraintId, modelA, modelB, {
            restLength: rest,
            stiffness: k,
            damping: d,
            breakFactor: br,
            allowRotation
        });
        if (!ok) console.warn(`容器 ${containerId} 创建弹性约束失败: ${constraintId}`);
        this.setNeedsRender();
    }

    removeConstraintById(args) {
        const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
        const constraintId = Scratch.Cast.toString(args.CONSTRAINT_ID);
        const containerData = this.containers.get(containerId);
        if (!containerData) return;
        const ok = containerData.sceneManager.removeConstraint(constraintId);
        if (!ok) console.warn(`容器 ${containerId} 移除约束失败或不存在: ${constraintId}`);
        this.setNeedsRender();
    }

    whenElasticConstraintDestroyed() {
        // 事件帽由 runtime.startHats 触发，此方法可返回 true 以允许事件触发。
        return true;
    }

    getLastDestroyedConstraintId(args) {
        // 可选容器参数：如果未提供则返回最近的全局事件
        const containerId = args && args.CONTAINER_ID ? Scratch.Cast.toString(args.CONTAINER_ID) : null;
        if (containerId) {
            const containerData = this.containers.get(containerId);
            const sm = containerData && containerData.sceneManager;
            return (sm && sm.lastConstraintEvent && sm.lastConstraintEvent.id) ? sm.lastConstraintEvent.id : '';
        }
        // 全局查找最近事件
        let last = null;
        this.sceneManagers.forEach(sm => { if (sm.lastConstraintEvent) last = sm.lastConstraintEvent; });
        return last ? last.id : '';
    }

    getLastDestroyedConstraintReason(args) {
        const containerId = args && args.CONTAINER_ID ? Scratch.Cast.toString(args.CONTAINER_ID) : null;
        if (containerId) {
            const containerData = this.containers.get(containerId);
            const sm = containerData && containerData.sceneManager;
            return (sm && sm.lastConstraintEvent && sm.lastConstraintEvent.reason) ? sm.lastConstraintEvent.reason : '';
        }
        let last = null;
        this.sceneManagers.forEach(sm => { if (sm.lastConstraintEvent) last = sm.lastConstraintEvent; });
        return last ? last.reason : '';
    }

    getInfo() {
        return {
            id: 'threedcontainer',
            name: '3D容器',
            color1: '#4C97FF',
            color2: '#4280D7',
            color3: '#3373CC',
            blockIconURI: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACgAAAAoCAYAAACM/rhtAAAAAXNSR0IArs4c6QAAAARzQklUCAgICHwIZIgAAAAJcEhZcwAAXFkAAFxZAStO/ZEAAADHSURBVFiF7djBCQIxEEDRH7EkGxC0AcEGLMFCLMEGBBtQsAF7Gi962iQ72XF3cph/DQnvkoEEoiiqllo3iIjMAQFIKQ0865YDREQ229v/RN/er2NxbaU9ZE7c6VxeVwG9cKAAeuJgBOiNgwqwBxwUgL3gIDNmfnOudvWn1oqDwhzcH55Wy6DHfTdpn3oOehVAawG0FkBrAbQWQGsB1HS95F900AGwhgNn4BgOHIEaHDgBtThwALbgYGFgKw4yn0dLfw5FUWTsAwQaUB1enbxwAAAAAElFTkSuQmCC',
            menuIconURI: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACgAAAAoCAYAAACM/rhtAAAAAXNSR0IArs4c6QAAAARzQklUCAgICHwIZIgAAAAJcEhZcwAAXFkAAFxZAStO/ZEAAAGZSURBVFiF7ZkxTsMwFEBfEHAeUnEAisjEVgmxcwRWGGHlCOwIiY2pEe0BEOmNYHIVHH/7J7HjIPGmxnas129/y3YKBE7Ovr6luhTstovCVd4pnFrMxhbdP+QWszGiB7lFQhQwv+gZdttFcdj3pWZTpnABoFw2nbKiT/SaTcnp8jWqFMDn5gpwC6rnYEq5m1u5XiWYSw4UgjnlICCYWw48gnOQA0FwLnIAnXXQrHMm9WPSVw4cggDVqh7r0mH9djHoPXEO+jq068zzUAkfqnXQFqhW9a+yFBE3eAVdQgZTllIOAoJtsdQiEsEIGrEpouVC3G7ZMlq59lSI8YeCSeLKUGluVqt6LxUr2kFBOxnMb2lJCdVHF7Sxhc2zHdVYEVRt+UPzceh81SAKaoZIM5RjZdVZ3Ma1aEvtHu9L7h66Zw0touD7yznHR9Mcm5+f3Acm8AheXn+IHcbcFPjkIPPNQkgORibJkLYGjRwMTJIh7dpo5SDDEPeRg4kF+8qB43Zr6sshH87brb6dpOb/hnUsf+cS3WYunyF+AMvA2MuwXVPuAAAAAElFTkSuQmCC',
            docsURI: 'https://b23.tv/AFmKa88',
            blocks: [
                // ========== 容器管理 ==========
                {
                    blockType: Scratch.BlockType.LABEL,
                    text: "🏗️ 容器管理",
                },
                {
                    opcode: 'createContainer',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '创建3D容器 [ID]',
                    arguments: { ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' } }
                },
                {
                    opcode: 'setContainerSize',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [ID] 大小 宽 [WIDTH] 高 [HEIGHT]',
                    arguments: {
                        ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        WIDTH: { type: Scratch.ArgumentType.NUMBER, defaultValue: '480' },
                        HEIGHT: { type: Scratch.ArgumentType.NUMBER, defaultValue: '360' }
                    }
                },
                {
                    opcode: 'setContainerPosition',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [ID] 位置 X [X] Y [Y]',
                    arguments: {
                        ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        X: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' }
                    }
                },
                {
                    opcode: 'showContainer',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '显示容器 [ID]',
                    arguments: { ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' } }
                },
                {
                    opcode: 'hideContainer',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '隐藏容器 [ID]',
                    arguments: { ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' } }
                },
                {
                    opcode: 'deleteContainer',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '删除容器 [ID]',
                    arguments: { ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' } }
                },
                {
                    opcode: 'setContainerBackground',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [ID] 背景 [STYLE] 颜色 [COLOR]',
                    arguments: {
                        ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        STYLE: { type: Scratch.ArgumentType.STRING, menu: 'backgroundStyle' },
                        COLOR: { type: Scratch.ArgumentType.COLOR, defaultValue: '#87CEEB' }
                    }
                },
                {
                    opcode: 'setContainerPhysics',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [ID] 物理模拟 [ENABLED]',
                    arguments: {
                        ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        ENABLED: { type: Scratch.ArgumentType.STRING, menu: 'booleanMenu' }
                    }
                },
                {
                    opcode: 'setReflectionEnabled',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [ID] 水面反射 [ENABLED]',
                    arguments: {
                        ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        ENABLED: { type: Scratch.ArgumentType.STRING, menu: 'booleanMenu' }
                    }
                },
                {
                    opcode: 'setAntialiasing',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [ID] 抗锯齿 [ENABLED]',
                    arguments: {
                        ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        ENABLED: { type: Scratch.ArgumentType.STRING, menu: 'booleanMenu' }
                    }
                },
                {
                    opcode: 'setVSync',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [ID] 垂直同步 [ENABLED]',
                    arguments: {
                        ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        ENABLED: { type: Scratch.ArgumentType.STRING, menu: 'booleanMenu' }
                    }
                },

                // ========== 📷 摄像机控制 ==========
                {
                    opcode: 'cameraLabel',
                    blockType: Scratch.BlockType.LABEL,
                    text: '📷 摄像机控制'
                },
                {
                    opcode: 'setCameraPosition',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [ID] 相机位置 X [X] Y [Y] Z [Z]',
                    arguments: {
                        ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        X: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: '500' }
                    }
                },
                {
                    opcode: 'setCameraRotation',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [ID] 相机旋转 X [X] Y [Y] Z [Z] 度',
                    arguments: {
                        ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        X: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' }
                    }
                },
                {
                    opcode: 'setCameraFOV',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [ID] 相机视野角度 [FOV]',
                    arguments: {
                        ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        FOV: { type: Scratch.ArgumentType.NUMBER, defaultValue: '75' }
                    }
                },
                {
                    opcode: 'setCameraTarget',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [ID] 相机目标点 X [X] Y [Y] Z [Z]',
                    arguments: {
                        ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        X: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' }
                    }
                },
                {
                    opcode: 'resetCameraTarget',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '重置容器 [ID] 相机目标（使用旋转控制）',
                    arguments: {
                        ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' }
                    }
                },
                {
                    opcode: 'setCameraPitchLimit',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [ID] 相机垂直角度限制 [ENABLED]',
                    arguments: {
                        ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        ENABLED: { type: Scratch.ArgumentType.BOOLEAN, defaultValue: true }
                    }
                },

                // ========== 🎲 3D模型创建 ==========
                {
                    opcode: 'modelCreationLabel',
                    blockType: Scratch.BlockType.LABEL,
                    text: '🎲 3D模型创建'
                },
                {
                    opcode: 'addCube',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '在容器 [CONTAINER_ID] 添加立方体 [MODEL_ID] 位置 X [X] Y [Y] Z [Z] 大小 [WIDTH] [HEIGHT] [DEPTH] 颜色 [COLOR]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'cube1' },
                        X: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        WIDTH: { type: Scratch.ArgumentType.NUMBER, defaultValue: '100' },
                        HEIGHT: { type: Scratch.ArgumentType.NUMBER, defaultValue: '100' },
                        DEPTH: { type: Scratch.ArgumentType.NUMBER, defaultValue: '100' },
                        COLOR: { type: Scratch.ArgumentType.COLOR, defaultValue: '#ff0000' }
                    }
                },
                {
                    opcode: 'addSphere',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '在容器 [CONTAINER_ID] 添加球体 [MODEL_ID] 位置 X [X] Y [Y] Z [Z] 大小 [SIZE] 颜色 [COLOR]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'sphere1' },
                        X: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        SIZE: { type: Scratch.ArgumentType.NUMBER, defaultValue: '50' },
                        COLOR: { type: Scratch.ArgumentType.COLOR, defaultValue: '#0000FF' }
                    }
                },
                {
                    opcode: 'addWater',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '在容器 [CONTAINER_ID] 添加水面 [MODEL_ID] 位置 X [X] Y [Y] Z [Z] 宽 [WIDTH] 深 [DEPTH] 颜色 [COLOR]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'water1' },
                        X: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        WIDTH: { type: Scratch.ArgumentType.NUMBER, defaultValue: '200' },
                        DEPTH: { type: Scratch.ArgumentType.NUMBER, defaultValue: '200' },
                        COLOR: { type: Scratch.ArgumentType.COLOR, defaultValue: '#006994' }
                    }
                },
                {
                    opcode: 'addParticle',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '向容器 [CONTAINER_ID] 添加粒子 [PARTICLE_ID] 位置X [X] Y [Y] Z [Z] 颜色 [COLOR] 亮度 [INTENSITY] 扩散度 [SPREAD]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        PARTICLE_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'particle1' },
                        X: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        COLOR: { type: Scratch.ArgumentType.COLOR, defaultValue: '#FFFF00' },
                        INTENSITY: { type: Scratch.ArgumentType.NUMBER, defaultValue: '1' },
                        SPREAD: { type: Scratch.ArgumentType.NUMBER, defaultValue: '1' }
                    }
                },
                {
                    opcode: 'importModel',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '导入GLTF模型到容器 [CONTAINER_ID] 建模ID [MODEL_ID] 文件 [FILE_URL] 缩放 [SCALE]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' },
                        FILE_URL: { type: Scratch.ArgumentType.STRING, defaultValue: '' },
                        SCALE: { type: Scratch.ArgumentType.NUMBER, defaultValue: '1.0' }
                    }
                },
                {
                    opcode: 'loadGLTFModel',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '向容器 [CONTAINER_ID] 加载GLTF模型 [MODEL_ID] Base64数据 [BASE64_DATA] 位置X [X] Y [Y] Z [Z] 缩放 [SCALE]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' },
                        BASE64_DATA: { type: Scratch.ArgumentType.STRING, defaultValue: 'data:application/octet-stream;base64,' },
                        X: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        SCALE: { type: Scratch.ArgumentType.NUMBER, defaultValue: '1' }
                    }
                },

                // ========== ⚡ 物理系统 ==========
                {
                    opcode: 'physicsLabel',
                    blockType: Scratch.BlockType.LABEL,
                    text: '⚡ 物理系统'
                },
                // ========== 🔗 物理约束 ==========
                {
                    opcode: 'physicsConstraintLabel',
                    blockType: Scratch.BlockType.LABEL,
                    text: '🔗 物理约束'
                },
                {
                    opcode: 'createElasticConstraint',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '在容器 [CONTAINER_ID] 创建弹性约束 [CONSTRAINT_ID] 模型A [MODEL_A] 模型B [MODEL_B] 参考长度 [REST] 刚度 [K] 阻尼 [D] 断裂比例 [BREAK] 允许旋转 [ALLOW_ROT]'
                    ,arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        CONSTRAINT_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'c1' },
                        MODEL_A: { type: Scratch.ArgumentType.STRING, defaultValue: 'cube1' },
                        MODEL_B: { type: Scratch.ArgumentType.STRING, defaultValue: 'cube2' },
                        REST: { type: Scratch.ArgumentType.NUMBER, defaultValue: 100 },
                        K: { type: Scratch.ArgumentType.NUMBER, defaultValue: 50 },
                        D: { type: Scratch.ArgumentType.NUMBER, defaultValue: 2 },
                        BREAK: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0.6 },
                        ALLOW_ROT: { type: Scratch.ArgumentType.STRING, menu: 'booleanMenu', defaultValue: '允许' }
                    }
                },
                {
                    opcode: 'removeConstraintById',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '移除容器 [CONTAINER_ID] 约束 [CONSTRAINT_ID]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        CONSTRAINT_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'c1' }
                    }
                },
                {
                    opcode: 'whenElasticConstraintDestroyed',
                    blockType: Scratch.BlockType.EVENT,
                    text: '当弹性约束被破坏'
                },
                {
                    opcode: 'getLastDestroyedConstraintId',
                    blockType: Scratch.BlockType.REPORTER,
                    text: '最近被破坏约束ID'
                },
                {
                    opcode: 'getLastDestroyedConstraintReason',
                    blockType: Scratch.BlockType.REPORTER,
                    text: '最近被破坏约束原因'
                },
                {
                    opcode: 'setModelPhysics',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 模型 [MODEL_ID] 物理 [ENABLED] 质量 [MASS]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'cube1' },
                        ENABLED: { type: Scratch.ArgumentType.STRING, menu: 'booleanMenu' },
                        MASS: { type: Scratch.ArgumentType.NUMBER, defaultValue: '1' }
                    }
                },
                {
                    opcode: 'setGlobalGravity',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 全局重力 X [GX] Y [GY] Z [GZ]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        GX: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        GY: { type: Scratch.ArgumentType.NUMBER, defaultValue: '-9.82' },
                        GZ: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' }
                    }
                },
                {
                    opcode: 'setGlobalFriction',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 全局摩擦力 [FRICTION]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        FRICTION: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0.3 }
                    }
                },
                {
                    opcode: 'setGlobalRestitution',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 全局弹性(反弹系数) [RESTITUTION]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        RESTITUTION: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0.2 }
                    }
                },
                {
                    opcode: 'setModelContactProperties',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 模型 [MODEL_ID] 摩擦力 [FRICTION] 弹性 [RESTITUTION]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'cube1' },
                        FRICTION: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0.3 },
                        RESTITUTION: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0.2 }
                    }
                },
                {
                    opcode: 'setModelDamping',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 模型 [MODEL_ID] 线性阻尼 [LD] 角阻尼 [AD]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'cube1' },
                        LD: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0.25 },
                        AD: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0.25 }
                    }
                },
                {
                    opcode: 'setGlobalDamping',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 全局线性阻尼 [LD] 角阻尼 [AD]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        LD: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0.25 },
                        AD: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0.25 }
                    }
                },
                {
                    opcode: 'setModelAngularVelocityLimit',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 模型 [MODEL_ID] 最大角速度 [WMAX]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'cube1' },
                        WMAX: { type: Scratch.ArgumentType.NUMBER, defaultValue: 10 }
                    }
                },
                {
                    opcode: 'setGlobalAngularVelocityLimit',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 全局最大角速度 [WMAX]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        WMAX: { type: Scratch.ArgumentType.NUMBER, defaultValue: 10 }
                    }
                },
                {
                    opcode: 'applyForce',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '对容器 [CONTAINER_ID] 模型 [MODEL_ID] 施加力 X [FX] Y [FY] Z [FZ]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'cube1' },
                        FX: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        FY: { type: Scratch.ArgumentType.NUMBER, defaultValue: '100' },
                        FZ: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' }
                    }
                },
                {
                    opcode: 'setModelVelocity',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 模型 [MODEL_ID] 速度 X [VX] Y [VY] Z [VZ]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'cube1' },
                        VX: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        VY: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        VZ: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' }
                    }
                },
                {
                    opcode: 'setModelVelocityX',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 模型 [MODEL_ID] 速度X [VX]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'cube1' },
                        VX: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' }
                    }
                },
                {
                    opcode: 'setModelVelocityY',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 模型 [MODEL_ID] 速度Y [VY]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'cube1' },
                        VY: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' }
                    }
                },
                {
                    opcode: 'setModelVelocityZ',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 模型 [MODEL_ID] 速度Z [VZ]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'cube1' },
                        VZ: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' }
                    }
                },
                {
                    opcode: 'removeModelPhysics',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '取消容器 [CONTAINER_ID] 模型 [MODEL_ID] 物理化',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' }
                    }
                },
                {
                    opcode: 'fixPhysicsAlignment',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '修复容器 [CONTAINER_ID] 模型 [MODEL_ID] 的物理对齐',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'all' }
                    }
                },
                {
                    opcode: 'setMapCollision',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 模型 [MODEL_ID] 为地图碰撞',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' }
                    }
                },
                {
                    opcode: 'setCollisionOptimization',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 碰撞优化力度 [LEVEL]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        LEVEL: { type: Scratch.ArgumentType.STRING, menu: 'optLevelMenu' }
                    }
                },

                // ========== 🔄 模型变换 ==========
                {
                    opcode: 'transformLabel',
                    blockType: Scratch.BlockType.LABEL,
                    text: '🔄 模型变换'
                },
                {
                    opcode: 'setModelPosition',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 模型 [MODEL_ID] 位置 X [X] Y [Y] Z [Z]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'cube1' },
                        X: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' }
                    }
                },
                {
                    opcode: 'setModelRotation',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 模型 [MODEL_ID] 旋转 X [X] Y [Y] Z [Z]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'cube1' },
                        X: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' }
                    }
                },
                {
                    opcode: 'removeModel',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '从容器 [CONTAINER_ID] 移除模型 [MODEL_ID]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'cube1' }
                    }
                },
                {
                    opcode: 'setContainerBackground',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [ID] 背景 [STYLE] 颜色 [COLOR]',
                    arguments: {
                        ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        STYLE: { type: Scratch.ArgumentType.STRING, menu: 'backgroundStyle' },
                        COLOR: { type: Scratch.ArgumentType.COLOR, defaultValue: '#87CEEB' }
                    }
                },
                {
                    opcode: 'setContainerPhysics',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [ID] 物理模拟 [ENABLED]',
                    arguments: {
                        ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        ENABLED: { type: Scratch.ArgumentType.STRING, menu: 'booleanMenu' }
                    }
                },
                {
                    opcode: 'setReflectionEnabled',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [ID] 水面反射 [ENABLED]',
                    arguments: {
                        ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        ENABLED: { type: Scratch.ArgumentType.STRING, menu: 'booleanMenu' }
                    }
                },
                {
                    opcode: 'showContainer',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '显示容器 [ID]',
                    arguments: { ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' } }
                },
                {
                    opcode: 'hideContainer',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '隐藏容器 [ID]',
                    arguments: { ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' } }
                },
                {
                    opcode: 'deleteContainer',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '删除容器 [ID]',
                    arguments: { ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' } }
                },


                {
                    opcode: 'setDirectionalLight',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 方向光 [LIGHT_ID] 位置X [X] Y [Y] Z [Z] 目标X [TARGET_X] Y [TARGET_Y] Z [TARGET_Z] 强度 [INTENSITY] 颜色 [COLOR]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        LIGHT_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'directional1' },
                        X: { type: Scratch.ArgumentType.NUMBER, defaultValue: '100' },
                        Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: '100' },
                        Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: '50' },
                        TARGET_X: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        TARGET_Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        TARGET_Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        INTENSITY: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0.8' },
                        COLOR: { type: Scratch.ArgumentType.COLOR, defaultValue: '#FFFFFF' }
                    }
                },
                {
                    opcode: 'setSpotLight',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 聚光 [LIGHT_ID] 位置X [X] Y [Y] Z [Z] 目标X [TARGET_X] Y [TARGET_Y] Z [TARGET_Z] 角度 [ANGLE] 边缘 [PENUMBRA] 衰减 [DECAY] 距离 [DISTANCE] 强度 [INTENSITY] 颜色 [COLOR]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        LIGHT_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'spot1' },
                        X: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: '10' },
                        Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        TARGET_X: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        TARGET_Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        TARGET_Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        ANGLE: { type: Scratch.ArgumentType.NUMBER, defaultValue: '30' },
                        PENUMBRA: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0.1' },
                        DECAY: { type: Scratch.ArgumentType.NUMBER, defaultValue: '2' },
                        DISTANCE: { type: Scratch.ArgumentType.NUMBER, defaultValue: '200' },
                        INTENSITY: { type: Scratch.ArgumentType.NUMBER, defaultValue: '1' },
                        COLOR: { type: Scratch.ArgumentType.COLOR, defaultValue: '#FFFFFF' }
                    }
                },
                {
                    blockType: Scratch.BlockType.LABEL,
                    text: "材质系统",
                },
                {
                    opcode: 'setModelMaterial',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 模型 [MODEL_ID] 材质 [MATERIAL_TYPE]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'cube1' },
                        MATERIAL_TYPE: { type: Scratch.ArgumentType.STRING, menu: 'materialTypeMenu' }
                    }
                },
                {
                    opcode: 'addParticle',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '向容器 [CONTAINER_ID] 添加粒子 [PARTICLE_ID] 位置X [X] Y [Y] Z [Z] 颜色 [COLOR] 亮度 [INTENSITY] 扩散度 [SPREAD]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        PARTICLE_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'particle1' },
                        X: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        COLOR: { type: Scratch.ArgumentType.COLOR, defaultValue: '#FFFF00' },
                        INTENSITY: { type: Scratch.ArgumentType.NUMBER, defaultValue: '1' },
                        SPREAD: { type: Scratch.ArgumentType.NUMBER, defaultValue: '1' }
                    }
                },
                {
                    opcode: 'loadGLTFModel',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '向容器 [CONTAINER_ID] 加载GLTF模型 [MODEL_ID] Base64数据 [BASE64_DATA] 位置X [X] Y [Y] Z [Z] 缩放 [SCALE]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' },
                        BASE64_DATA: { type: Scratch.ArgumentType.STRING, defaultValue: 'data:application/octet-stream;base64,' },
                        X: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        SCALE: { type: Scratch.ArgumentType.NUMBER, defaultValue: '1' }
                    }
                },
                {
                    opcode: 'setModelPhysics',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 模型 [MODEL_ID] 物理类型 [PHYSICS_TYPE] 质量 [MASS]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' },
                        PHYSICS_TYPE: { type: Scratch.ArgumentType.STRING, menu: 'physicsTypeMenu' },
                        MASS: { type: Scratch.ArgumentType.NUMBER, defaultValue: '1' }
                    }
                },
                // ========== 🎬 动画系统 ==========
                {
                    opcode: 'animationLabel',
                    blockType: Scratch.BlockType.LABEL,
                    text: '🎬 动画系统'
                },
                {
                    opcode: 'playModelAnimation',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '播放容器 [CONTAINER_ID] 模型 [MODEL_ID] 动画 [ANIMATION_NAME] 循环模式 [LOOP_MODE]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' },
                        ANIMATION_NAME: { type: Scratch.ArgumentType.STRING, defaultValue: 'Animation' },
                        LOOP_MODE: { type: Scratch.ArgumentType.STRING, menu: 'animationLoopMenu' }
                    }
                },
                {
                    opcode: 'stopModelAnimation',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '停止容器 [CONTAINER_ID] 模型 [MODEL_ID] 动画',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' }
                    }
                },
                {
                    opcode: 'getModelAnimations',
                    blockType: Scratch.BlockType.REPORTER,
                    text: '获取容器 [CONTAINER_ID] 模型 [MODEL_ID] 动画列表',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' }
                    }
                },
                // ========== 🎯 碰撞检测 ==========
                {
                    opcode: 'collisionLabel',
                    blockType: Scratch.BlockType.LABEL,
                    text: '🎯 碰撞检测'
                },
                {
                    opcode: 'checkModelCollision',
                    blockType: Scratch.BlockType.BOOLEAN,
                    text: '容器 [CONTAINER_ID] 模型 [MODEL_ID1] 与 [MODEL_ID2] 发生碰撞',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID1: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' },
                        MODEL_ID2: { type: Scratch.ArgumentType.STRING, defaultValue: 'model2' }
                    }
                },
                {
                    opcode: 'getModelDistance',
                    blockType: Scratch.BlockType.REPORTER,
                    text: '容器 [CONTAINER_ID] 模型 [MODEL_ID1] 与 [MODEL_ID2] 的距离',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID1: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' },
                        MODEL_ID2: { type: Scratch.ArgumentType.STRING, defaultValue: 'model2' }
                    }
                },
                {
                    opcode: 'checkModelInRange',
                    blockType: Scratch.BlockType.BOOLEAN,
                    text: '容器 [CONTAINER_ID] 模型 [MODEL_ID] 在位置X [X] Y [Y] Z [Z] 范围 [RANGE] 内',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' },
                        X: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        RANGE: { type: Scratch.ArgumentType.NUMBER, defaultValue: '5' }
                    }
                },
                {
                    opcode: 'getAllCollisions',
                    blockType: Scratch.BlockType.REPORTER,
                    text: '获取容器 [CONTAINER_ID] 所有碰撞模型对',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' }
                    }
                },


                // ========== 💡 光照系统 ==========
                {
                    opcode: 'lightingLabel',
                    blockType: Scratch.BlockType.LABEL,
                    text: '💡 光照系统'
                },
                {
                    opcode: 'addLight',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '向容器 [CONTAINER_ID] 添加光源 [LIGHT_ID] 类型 [TYPE] 位置X [X] Y [Y] Z [Z] 颜色 [COLOR] 亮度 [INTENSITY]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        LIGHT_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'light1' },
                        TYPE: { type: Scratch.ArgumentType.STRING, menu: 'lightTypeMenu' },
                        X: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: '10' },
                        Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        COLOR: { type: Scratch.ArgumentType.COLOR, defaultValue: '#FFFFFF' },
                        INTENSITY: { type: Scratch.ArgumentType.NUMBER, defaultValue: '1' }
                    }
                },
                {
                    opcode: 'setAmbientLight',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 环境光 强度 [INTENSITY] 颜色 [COLOR]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        INTENSITY: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0.6' },
                        COLOR: { type: Scratch.ArgumentType.COLOR, defaultValue: '#404040' }
                    }
                },
                {
                    opcode: 'setLightPosition',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 的光源 [LIGHT_ID] 位置 X [X] Y [Y] Z [Z]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        LIGHT_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'light1' },
                        X: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' }
                    }
                },
                {
                    opcode: 'setLightIntensity',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 的光源 [LIGHT_ID] 亮度为 [INTENSITY]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        LIGHT_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'light1' },
                        INTENSITY: { type: Scratch.ArgumentType.NUMBER, defaultValue: '1' }
                    }
                },
                {
                    opcode: 'setLightColor',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 的光源 [LIGHT_ID] 颜色为 [COLOR]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        LIGHT_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'light1' },
                        COLOR: { type: Scratch.ArgumentType.COLOR, defaultValue: '#FFFFFF' }
                    }
                },

                // ========== 🎨 材质和特效 ==========
                {
                    opcode: 'materialLabel',
                    blockType: Scratch.BlockType.LABEL,
                    text: '🎨 材质和特效'
                },
                {
                    opcode: 'applyFilter',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '对容器 [CONTAINER_ID] 应用滤镜 [FILTER_TYPE]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        FILTER_TYPE: { type: Scratch.ArgumentType.STRING, menu: 'filterTypeMenu' }
                    }
                },
                {
                    opcode: 'applyFilterWithIntensity',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '对容器 [CONTAINER_ID] 应用滤镜 [FILTER_TYPE] 强度 [INTENSITY]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        FILTER_TYPE: { type: Scratch.ArgumentType.STRING, menu: 'filterTypeMenu' },
                        INTENSITY: { type: Scratch.ArgumentType.NUMBER, defaultValue: 1.0 }
                    }
                },
                {
                    opcode: 'enableSkybox',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '容器 [CONTAINER_ID] [ENABLE] 天空盒',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        ENABLE: { type: Scratch.ArgumentType.STRING, menu: 'booleanMenu' }
                    }
                },
                {
                    opcode: 'setSunPosition',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 太阳位置 X [X] Y [Y] Z [Z]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        X: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' },
                        Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: '10' },
                        Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: '0' }
                    }
                },

                // ========== 🔧 模型属性 ==========
                {
                    opcode: 'propertiesLabel',
                    blockType: Scratch.BlockType.LABEL,
                    text: '🔧 模型属性'
                },
                {
                    opcode: 'setModelRenderSide',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 模型 [MODEL_ID] 渲面 [SIDE]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' },
                        SIDE: { type: Scratch.ArgumentType.STRING, menu: 'renderSideMenu' }
                    }
                },
                {
                    opcode: 'setModelOpacity',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 模型 [MODEL_ID] 透明度 [ALPHA]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' },
                        ALPHA: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0.2 }
                    }
                },
                {
                    opcode: 'setModelCastShadow',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 模型 [MODEL_ID] 是否遮挡光线 [ENABLED]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' },
                        ENABLED: { type: Scratch.ArgumentType.STRING, menu: 'booleanMenu' }
                    }
                },
                {
                    opcode: 'showCollisionBoxes',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '容器 [CONTAINER_ID] [SHOW] 全局碰撞箱',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        SHOW: { type: Scratch.ArgumentType.STRING, menu: 'showCollisionBoxMenu' }
                    }
                },
                {
                    opcode: 'removeModelPhysics',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '取消容器 [CONTAINER_ID] 模型 [MODEL_ID] 物理化',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' }
                    }
                },

                // ========== 📊 数据获取 ==========
                {
                    opcode: 'dataLabel',
                    blockType: Scratch.BlockType.LABEL,
                    text: '📊 数据获取'
                },
                {
                    opcode: 'getModelPositionX',
                    blockType: Scratch.BlockType.REPORTER,
                    text: '获取容器 [CONTAINER_ID] 模型 [MODEL_ID] 位置 x',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' }
                    }
                },
                {
                    opcode: 'getModelPositionY',
                    blockType: Scratch.BlockType.REPORTER,
                    text: '获取容器 [CONTAINER_ID] 模型 [MODEL_ID] 位置 y',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' }
                    }
                },
                {
                    opcode: 'getModelPositionZ',
                    blockType: Scratch.BlockType.REPORTER,
                    text: '获取容器 [CONTAINER_ID] 模型 [MODEL_ID] 位置 z',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' }
                    }
                },
                {
                    opcode: 'getModelRotationX',
                    blockType: Scratch.BlockType.REPORTER,
                    text: '获取容器 [CONTAINER_ID] 模型 [MODEL_ID] 旋转 x',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' }
                    }
                },
                {
                    opcode: 'getModelRotationY',
                    blockType: Scratch.BlockType.REPORTER,
                    text: '获取容器 [CONTAINER_ID] 模型 [MODEL_ID] 旋转 y',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' }
                    }
                },
                {
                    opcode: 'getModelRotationZ',
                    blockType: Scratch.BlockType.REPORTER,
                    text: '获取容器 [CONTAINER_ID] 模型 [MODEL_ID] 旋转 z',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' }
                    }
                },
                {
                    opcode: 'getModelScaleX',
                    blockType: Scratch.BlockType.REPORTER,
                    text: '获取容器 [CONTAINER_ID] 模型 [MODEL_ID] 缩放 x',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' }
                    }
                },
                {
                    opcode: 'getModelScaleY',
                    blockType: Scratch.BlockType.REPORTER,
                    text: '获取容器 [CONTAINER_ID] 模型 [MODEL_ID] 缩放 y',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' }
                    }
                },
                {
                    opcode: 'getModelScaleZ',
                    blockType: Scratch.BlockType.REPORTER,
                    text: '获取容器 [CONTAINER_ID] 模型 [MODEL_ID] 缩放 z',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' }
                    }
                },
                {
                    blockType: Scratch.BlockType.LABEL,
                    text: "滤镜效果",
                },
                {
                    opcode: 'applyFilter',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '对容器 [CONTAINER_ID] 应用滤镜 [FILTER_TYPE]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        FILTER_TYPE: { type: Scratch.ArgumentType.STRING, menu: 'filterTypeMenu' }
                    }
                },
                {
                    opcode: 'applyFilterWithIntensity',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '对容器 [CONTAINER_ID] 应用滤镜 [FILTER_TYPE] 强度 [INTENSITY]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        FILTER_TYPE: { type: Scratch.ArgumentType.STRING, menu: 'filterTypeMenu' },
                        INTENSITY: { type: Scratch.ArgumentType.NUMBER, defaultValue: 1.0 }
                    }
                },
                {
                    opcode: 'setFilterIntensity',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 滤镜强度为 [INTENSITY]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        INTENSITY: { type: Scratch.ArgumentType.NUMBER, defaultValue: 1.0 }
                    }
                },
                {
                    opcode: 'getFilterIntensity',
                    blockType: Scratch.BlockType.REPORTER,
                    text: '容器 [CONTAINER_ID] 滤镜强度',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' }
                    }
                },
                {
                    opcode: 'disableFilter',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '禁用容器 [CONTAINER_ID] 的滤镜',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' }
                    }
                },
                {
                    opcode: 'getCurrentFilter',
                    blockType: Scratch.BlockType.REPORTER,
                    text: '容器 [CONTAINER_ID] 当前滤镜',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' }
                    }
                },
                {
                    opcode: 'isFilterEnabled',
                    blockType: Scratch.BlockType.BOOLEAN,
                    text: '容器 [CONTAINER_ID] 滤镜已启用?',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' }
                    }
                },
                // ========== 🌅 天空盒和环境 ==========
                {
                    opcode: 'skyboxLabel',
                    blockType: Scratch.BlockType.LABEL,
                    text: '🌅 天空盒和环境'
                },
                {
                    opcode: 'enableSkybox',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '容器 [CONTAINER_ID] [ENABLE] 天空盒',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        ENABLE: { type: Scratch.ArgumentType.STRING, menu: 'booleanMenu' }
                    }
                },
                {
                    opcode: 'setSunPosition',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 太阳位置 方位角 [AZIMUTH] 仰角 [ELEVATION]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        AZIMUTH: { type: Scratch.ArgumentType.NUMBER, defaultValue: 180 },
                        ELEVATION: { type: Scratch.ArgumentType.NUMBER, defaultValue: 30 }
                    }
                },
                {
                    opcode: 'setSunByDayAngle',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 日光角度 [DAY_ANGLE] (0-360°)',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        DAY_ANGLE: { type: Scratch.ArgumentType.NUMBER, defaultValue: 90 }
                    }
                },
                {
                    opcode: 'setSunNoonVertical',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 太阳正午直射',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' }
                    }
                },
                {
                    opcode: 'setShadowQuality',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 阴影质量 [QUALITY]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        QUALITY: { type: Scratch.ArgumentType.STRING, menu: 'qualityPreset' }
                    }
                },
                {
                    opcode: 'setSkyTurbidity',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 天空浑浊度 [TURBIDITY]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        TURBIDITY: { type: Scratch.ArgumentType.NUMBER, defaultValue: 10 }
                    }
                },
                {
                    opcode: 'setSkyRayleigh',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 天空瑞利散射 [RAYLEIGH]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        RAYLEIGH: { type: Scratch.ArgumentType.NUMBER, defaultValue: 3 }
                    }
                },
                {
                    opcode: 'setSkyTimeOfDay',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 天空时段 [TIME_OF_DAY]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        TIME_OF_DAY: { type: Scratch.ArgumentType.STRING, menu: 'timeOfDayMenu' }
                    }
                },
                {
                    opcode: 'setSkyCustomTime',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 天空自定义时间 [HOUR] 时 [MINUTE] 分',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        HOUR: { type: Scratch.ArgumentType.NUMBER, defaultValue: 12 },
                        MINUTE: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 }
                    }
                },
                {
                    opcode: 'enableSkyClouds',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '容器 [CONTAINER_ID] [ENABLE] 天空云朵',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        ENABLE: { type: Scratch.ArgumentType.STRING, menu: 'booleanMenu' }
                    }
                },
                {
                    opcode: 'setSkyCloudDensity',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 云朵密度 [DENSITY]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        DENSITY: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0.5 }
                    }
                },
                {
                    opcode: 'setSkyCloudType',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 云朵类型 [CLOUD_TYPE]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        CLOUD_TYPE: { type: Scratch.ArgumentType.STRING, menu: 'cloudTypeMenu' }
                    }
                },
                {
                    opcode: 'enableSkyStars',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '容器 [CONTAINER_ID] [ENABLE] 天空星星',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        ENABLE: { type: Scratch.ArgumentType.STRING, menu: 'booleanMenu' }
                    }
                },
                {
                    opcode: 'setSkyStarIntensity',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '设置容器 [CONTAINER_ID] 星星亮度 [INTENSITY]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        INTENSITY: { type: Scratch.ArgumentType.NUMBER, defaultValue: 1.0 }
                    }
                },
                {
                    opcode: 'addMetallicReflection',
                    blockType: Scratch.BlockType.COMMAND,
                    text: '为容器 [CONTAINER_ID] 模型 [MODEL_ID] 添加金属反射 金属度 [METALNESS] 粗糙度 [ROUGHNESS]',
                    arguments: {
                        CONTAINER_ID: { type: Scratch.ArgumentType.STRING, defaultValue: '3D1' },
                        MODEL_ID: { type: Scratch.ArgumentType.STRING, defaultValue: 'model1' },
                        METALNESS: { type: Scratch.ArgumentType.NUMBER, defaultValue: 1.0 },
                        ROUGHNESS: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0.1 }
                    }
                }
            ],
            menus: {
                booleanMenu: {
                    acceptReporters: false,
                    items: ['开启', '关闭']
                },
                backgroundStyle: {
                    acceptReporters: false,
                    items: ['纯色', '渐变', '天空盒', '透明']
                },
                qualityPreset: {
                acceptReporters: false,
                items: ['低', '中', '高', '超高']
            },
            lightTypeMenu: {
                acceptReporters: false,
                items: ['环境光', '方向光', '点光源', '聚光灯']
            },
            physicsTypeMenu: {
                acceptReporters: false,
                items: ['简单碰撞箱', '复杂网格碰撞', '地图碰撞']
            },
            animationLoopMenu: {
                acceptReporters: false,
                items: ['单次播放', '循环播放', '往返播放']
            },
            filterTypeMenu: {
                acceptReporters: false,
                items: ['复古', '灰度', '复古色调', '黑金', '鲜艳', '褪色', '电影', '老电视', '漫画', '素描']
            },
            renderSideMenu: {
                acceptReporters: false,
                items: ['正面', '反面', '双面']
            },
            
            showCollisionBoxMenu: {
                acceptReporters: false,
                items: ['显示', '隐藏']
            },
            timeOfDayMenu: {
                acceptReporters: false,
                items: ['黎明', '上午', '正午', '下午', '黄昏', '夜晚', '深夜', '自定义']
            },
            cloudTypeMenu: {
                acceptReporters: false,
                items: ['贴图云', '粒子云']
            },
            materialTypeMenu: {
                acceptReporters: false,
                items: ['普通材质', '金属材质', '塑料材质', '水面材质']
            },
            optLevelMenu: {
                acceptReporters: false,
                items: ['性能', '均衡', '高质量']
            }
            }
        };
    }



    fixPhysicsAlignment(args) {
    const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
    const modelId = Scratch.Cast.toString(args.MODEL_ID);
    
    const containerData = this.containers.get(containerId);
    if (containerData && containerData.sceneManager) {
        if (modelId === 'all') {
            // 修复所有模型
            containerData.sceneManager.fixAllPhysicsBodies();
        } else {
            // 修复指定模型
            const model = containerData.sceneManager.models.get(modelId) || 
                         containerData.sceneManager.objects.get(modelId);
            if (model) {
                containerData.sceneManager.fixPhysicsBodyAlignment(model);
            }
        }
        this.setNeedsRender();
    }
    }
    // 直接实现的方法（不再使用postMessage）
    async createContainer(args) {
        const id = Scratch.Cast.toString(args.ID);
        
        // 使用统一库管理器检查和等待库加载
        if (!libraryManager.isAllLoaded()) {
            console.log('库尚未加载，等待加载完成...');
            try {
                await libraryManager.waitForAll();
                this.librariesLoaded = true;
            } catch (error) {
                console.error('等待库加载失败:', error);
                return;
            }
        }

        // 确保 Scratch 渲染器集成已完成
        if (!this.isRendererIntegrated) {
            await this.integrateWithScratchRenderer();
        }

        // 创建场景管理器（不需要 DOM 容器）
        const sceneManager = this.createSceneManager(id);
        sceneManager.initializeScene(null); // 传入 null，因为不需要 DOM 容器

        // 存储容器信息
        this.containers.set(id, {
            sceneManager: sceneManager,
            width: 480,
            height: 360,
            x: 0,
            y: 0
        });

        console.log(`3D容器 ${id} 创建成功，已集成到 Scratch 渲染系统`);
        this.setNeedsRender();
    }

    setContainerSize(args) {
        const id = Scratch.Cast.toString(args.ID);
        const width = Scratch.Cast.toNumber(args.WIDTH);
        const height = Scratch.Cast.toNumber(args.HEIGHT);

        const containerData = this.containers.get(id);
        if (containerData) {
            containerData.width = width;
            containerData.height = height;
            
            // 更新渲染器大小
            containerData.sceneManager.setSize(width, height);
            
            // 更新 skin 大小
            if (this.skin) {
                this.skin.size = [width, height];
                this.skin.resizeCanvas();
            }
            
            this.setNeedsRender();
        }
    }

    setContainerPosition(args) {
        const id = Scratch.Cast.toString(args.ID);
        const x = Scratch.Cast.toNumber(args.X);
        const y = Scratch.Cast.toNumber(args.Y);

        const containerData = this.containers.get(id);
        if (containerData) {
            containerData.x = x;
            containerData.y = y;
            // 位置信息保存，但不再操作 DOM 元素
            // 在 Scratch 渲染系统中，位置由 drawable 管理
        }
    }

    addCube(args) {
        const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
        const modelId = Scratch.Cast.toString(args.MODEL_ID);
        const x = Scratch.Cast.toNumber(args.X);
        const y = Scratch.Cast.toNumber(args.Y);
        const z = Scratch.Cast.toNumber(args.Z);
        const width = Scratch.Cast.toNumber(args.WIDTH);
        const height = Scratch.Cast.toNumber(args.HEIGHT);
        const depth = Scratch.Cast.toNumber(args.DEPTH);
        const color = Scratch.Cast.toString(args.COLOR);

        const containerData = this.containers.get(containerId);
        if (containerData) {
            containerData.sceneManager.addCube(modelId, x, y, z, width, height, depth, color);
            this.setNeedsRender();
        }
    }

    setCameraPosition(args) {
        const id = Scratch.Cast.toString(args.ID);
        const x = Scratch.Cast.toNumber(args.X);
        const y = Scratch.Cast.toNumber(args.Y);
        const z = Scratch.Cast.toNumber(args.Z);

        const containerData = this.containers.get(id);
        if (containerData) {
            containerData.sceneManager.setCameraPosition(x, y, z);
            this.setNeedsRender();
        }
    }

    setCameraRotation(args) {
        const id = Scratch.Cast.toString(args.ID);
        const x = Scratch.Cast.toNumber(args.X);
        const y = Scratch.Cast.toNumber(args.Y);
        const z = Scratch.Cast.toNumber(args.Z);

        const containerData = this.containers.get(id);
        if (containerData) {
            containerData.sceneManager.setCameraRotation(x, y, z);
            this.setNeedsRender();
        }
    }

    setCameraFOV(args) {
        const id = Scratch.Cast.toString(args.ID);
        const fov = Scratch.Cast.toNumber(args.FOV);

        const containerData = this.containers.get(id);
        if (containerData) {
            containerData.sceneManager.setCameraFOV(fov);
            this.setNeedsRender();
        }
    }

    setCameraTarget(args) {
        const id = Scratch.Cast.toString(args.ID);
        const x = Scratch.Cast.toNumber(args.X);
        const y = Scratch.Cast.toNumber(args.Y);
        const z = Scratch.Cast.toNumber(args.Z);

        const containerData = this.containers.get(id);
        if (containerData) {
            containerData.sceneManager.setCameraTarget(x, y, z);
            this.setNeedsRender();
        }
    }

    resetCameraTarget(args) {
        const id = Scratch.Cast.toString(args.ID);

        const containerData = this.containers.get(id);
        if (containerData) {
            containerData.sceneManager.resetCameraTarget();
            this.setNeedsRender();
        }
    }

    setCameraPitchLimit(args) {
        const id = Scratch.Cast.toString(args.ID);
        const enabled = Scratch.Cast.toBoolean(args.ENABLED);

        const containerData = this.containers.get(id);
        if (containerData) {
            containerData.sceneManager.setCameraPitchLimit(enabled);
        }
    }

    addSphere(args) {
        const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
        const modelId = Scratch.Cast.toString(args.MODEL_ID);
        const x = Scratch.Cast.toNumber(args.X);
        const y = Scratch.Cast.toNumber(args.Y);
        const z = Scratch.Cast.toNumber(args.Z);
        const size = Scratch.Cast.toNumber(args.SIZE);
        const color = Scratch.Cast.toString(args.COLOR);

        const containerData = this.containers.get(containerId);
        if (containerData) {
            containerData.sceneManager.addSphere(modelId, x, y, z, size, color);
            this.setNeedsRender();
        }
    }

    addWater(args) {
        const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
        const modelId = Scratch.Cast.toString(args.MODEL_ID);
        const x = Scratch.Cast.toNumber(args.X);
        const y = Scratch.Cast.toNumber(args.Y);
        const z = Scratch.Cast.toNumber(args.Z);
        const width = Scratch.Cast.toNumber(args.WIDTH);
        const depth = Scratch.Cast.toNumber(args.DEPTH);
        const color = Scratch.Cast.toString(args.COLOR);

        const containerData = this.containers.get(containerId);
        if (containerData) {
            containerData.sceneManager.addWater(modelId, x, y, z, width, depth, color);
            this.setNeedsRender();
        }
    }

    importModel(args) {
        const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
        const modelId = Scratch.Cast.toString(args.MODEL_ID);
        const fileUrl = Scratch.Cast.toString(args.FILE_URL);
        const scale = Scratch.Cast.toNumber(args.SCALE);

        const containerData = this.containers.get(containerId);
        if (containerData) {
            containerData.sceneManager.importModel(modelId, fileUrl, scale);
            this.setNeedsRender();
        }
    }

    setModelPosition(args) {
        const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
        const modelId = Scratch.Cast.toString(args.MODEL_ID);
        const x = Scratch.Cast.toNumber(args.X);
        const y = Scratch.Cast.toNumber(args.Y);
        const z = Scratch.Cast.toNumber(args.Z);

        const containerData = this.containers.get(containerId);
        if (containerData) {
            containerData.sceneManager.setModelPosition(modelId, x, y, z);
            this.setNeedsRender();
        }
    }

    setModelRotation(args) {
        const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
        const modelId = Scratch.Cast.toString(args.MODEL_ID);
        const x = Scratch.Cast.toNumber(args.X);
        const y = Scratch.Cast.toNumber(args.Y);
        const z = Scratch.Cast.toNumber(args.Z);

        const containerData = this.containers.get(containerId);
        if (containerData) {
            containerData.sceneManager.setModelRotation(modelId, x, y, z);
            this.setNeedsRender();
        }
    }

    removeModel(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);

            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.removeModel(modelId);
                this.setNeedsRender();
            }
        }

        setContainerBackground(args) {
            const containerId = Scratch.Cast.toString(args.ID);
            const style = Scratch.Cast.toString(args.STYLE);
            const color = Scratch.Cast.toString(args.COLOR);

            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setBackground(style, color);
                this.setNeedsRender();
            }
        }

        setContainerPhysics(args) {
            const containerId = Scratch.Cast.toString(args.ID);
            const enabled = Scratch.Cast.toString(args.ENABLED) === '开启';

            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setPhysicsEnabled(enabled);
                this.setNeedsRender();
            }
        }

        setReflectionEnabled(args) {
            const containerId = Scratch.Cast.toString(args.ID);
            const enabled = Scratch.Cast.toString(args.ENABLED) === '开启';

            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setReflectionEnabled(enabled);
                this.setNeedsRender();
            }
        }

        showContainer(args) {
            const containerId = Scratch.Cast.toString(args.ID);
            const containerData = this.containers.get(containerId);
            if (containerData && containerData.canvas) {
                containerData.canvas.style.display = 'block';
            }
        }

        hideContainer(args) {
            const containerId = Scratch.Cast.toString(args.ID);
            const containerData = this.containers.get(containerId);
            if (containerData && containerData.canvas) {
                containerData.canvas.style.display = 'none';
            }
        }

        deleteContainer(args) {
            const containerId = Scratch.Cast.toString(args.ID);
            const containerData = this.containers.get(containerId);
            if (containerData) {
                // 停止渲染循环
                if (containerData.sceneManager) {
                    containerData.sceneManager.dispose();
                }
                
                // 移除canvas
                if (containerData.canvas && containerData.canvas.parentNode) {
                    containerData.canvas.parentNode.removeChild(containerData.canvas);
                }
                
                // 从容器映射中删除
                this.containers.delete(containerId);
                console.log(`容器 ${containerId} 已删除`);
            }
        }

        setModelMaterial(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            const materialType = Scratch.Cast.toString(args.MATERIAL_TYPE);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setModelMaterial(modelId, materialType);
                this.setNeedsRender();
            }
        }

        applyForce(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            const fx = Scratch.Cast.toNumber(args.FX);
            const fy = Scratch.Cast.toNumber(args.FY);
            const fz = Scratch.Cast.toNumber(args.FZ);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.applyForce(modelId, fx, fy, fz);
                this.setNeedsRender();
            }
        }

        setModelVelocity(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            const vx = Scratch.Cast.toNumber(args.VX);
            const vy = Scratch.Cast.toNumber(args.VY);
            const vz = Scratch.Cast.toNumber(args.VZ);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setModelVelocity(modelId, vx, vy, vz);
                this.setNeedsRender();
            }
        }

        setGlobalGravity(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const gx = Scratch.Cast.toNumber(args.GX);
            const gy = Scratch.Cast.toNumber(args.GY);
            const gz = Scratch.Cast.toNumber(args.GZ);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setGlobalGravity(gx, gy, gz);
                this.setNeedsRender();
            }
        }

        setGlobalFriction(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const friction = Scratch.Cast.toNumber(args.FRICTION);
            const c = this.containers.get(containerId);
            if (c) {
                c.sceneManager.setGlobalFriction(friction);
                this.setNeedsRender();
            }
        }

        setGlobalRestitution(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const restitution = Scratch.Cast.toNumber(args.RESTITUTION);
            const c = this.containers.get(containerId);
            if (c) {
                c.sceneManager.setGlobalRestitution(restitution);
                this.setNeedsRender();
            }
        }

        setModelContactProperties(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            const friction = Scratch.Cast.toNumber(args.FRICTION);
            const restitution = Scratch.Cast.toNumber(args.RESTITUTION);
            const c = this.containers.get(containerId);
            if (c) {
                c.sceneManager.setModelContactProperties(modelId, friction, restitution);
                this.setNeedsRender();
            }
        }

        setModelDamping(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            const ld = Scratch.Cast.toNumber(args.LD);
            const ad = Scratch.Cast.toNumber(args.AD);
            const c = this.containers.get(containerId);
            if (c) {
                c.sceneManager.setModelDamping(modelId, ld, ad);
                this.setNeedsRender();
            }
        }

        setGlobalDamping(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const ld = Scratch.Cast.toNumber(args.LD);
            const ad = Scratch.Cast.toNumber(args.AD);
            const c = this.containers.get(containerId);
            if (c) {
                c.sceneManager.setGlobalDamping(ld, ad);
                this.setNeedsRender();
            }
        }

        setModelAngularVelocityLimit(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            const wmax = Scratch.Cast.toNumber(args.WMAX);
            const c = this.containers.get(containerId);
            if (c) {
                c.sceneManager.setModelAngularVelocityLimit(modelId, wmax);
                this.setNeedsRender();
            }
        }

        setGlobalAngularVelocityLimit(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const wmax = Scratch.Cast.toNumber(args.WMAX);
            const c = this.containers.get(containerId);
            if (c) {
                c.sceneManager.setGlobalAngularVelocityLimit(wmax);
                this.setNeedsRender();
            }
        }

        addLight(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const lightId = Scratch.Cast.toString(args.LIGHT_ID);
            const type = Scratch.Cast.toString(args.TYPE);
            const x = Scratch.Cast.toNumber(args.X);
            const y = Scratch.Cast.toNumber(args.Y);
            const z = Scratch.Cast.toNumber(args.Z);
            const color = Scratch.Cast.toString(args.COLOR);
            const intensity = Scratch.Cast.toNumber(args.INTENSITY);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.addLight(lightId, type, x, y, z, color, intensity);
                this.setNeedsRender();
            }
        }

        setLightPosition(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const lightId = Scratch.Cast.toString(args.LIGHT_ID);
            const x = Scratch.Cast.toNumber(args.X);
            const y = Scratch.Cast.toNumber(args.Y);
            const z = Scratch.Cast.toNumber(args.Z);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setLightPosition(lightId, x, y, z);
                this.setNeedsRender();
            }
        }

        setLightIntensity(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const lightId = Scratch.Cast.toString(args.LIGHT_ID);
            const intensity = Scratch.Cast.toNumber(args.INTENSITY);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setLightIntensity(lightId, intensity);
                this.setNeedsRender();
            }
        }

        setLightColor(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const lightId = Scratch.Cast.toString(args.LIGHT_ID);
            const color = Scratch.Cast.toString(args.COLOR);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setLightColor(lightId, color);
                this.setNeedsRender();
            }
        }

        // 新增：调整阴影质量
        setShadowQuality(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const quality = Scratch.Cast.toString(args.QUALITY);
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setShadowQuality(quality);
                this.setNeedsRender();
            }
        }

        // 新增：分别设置模型速度的 X/Y/Z 分量
        setModelVelocityX(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            const vx = Scratch.Cast.toNumber(args.VX);
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setModelVelocityX(modelId, vx);
                this.setNeedsRender();
            }
        }

        setModelVelocityY(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            const vy = Scratch.Cast.toNumber(args.VY);
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setModelVelocityY(modelId, vy);
                this.setNeedsRender();
            }
        }

        setModelVelocityZ(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            const vz = Scratch.Cast.toNumber(args.VZ);
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setModelVelocityZ(modelId, vz);
                this.setNeedsRender();
            }
        }

        // 新增：设置模型透明度
        setModelOpacity(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            const alpha = Scratch.Cast.toNumber(args.ALPHA);
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setModelOpacity(modelId, alpha);
                this.setNeedsRender();
            }
        }

        // 新增：设置模型是否遮挡光线（是否投射阴影）
        setModelCastShadow(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            const enabledStr = Scratch.Cast.toString(args.ENABLED);
            const enable = enabledStr === '开启';
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setModelCastShadow(modelId, enable);
                this.setNeedsRender();
            }
        }

        setAmbientLight(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const intensity = Scratch.Cast.toNumber(args.INTENSITY);
            const color = Scratch.Cast.toString(args.COLOR);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setAmbientLight(intensity, color);
                this.setNeedsRender();
            }
        }

        setDirectionalLight(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const lightId = Scratch.Cast.toString(args.LIGHT_ID);
            const x = Scratch.Cast.toNumber(args.X);
            const y = Scratch.Cast.toNumber(args.Y);
            const z = Scratch.Cast.toNumber(args.Z);
            const targetX = Scratch.Cast.toNumber(args.TARGET_X);
            const targetY = Scratch.Cast.toNumber(args.TARGET_Y);
            const targetZ = Scratch.Cast.toNumber(args.TARGET_Z);
            const intensity = Scratch.Cast.toNumber(args.INTENSITY);
            const color = Scratch.Cast.toString(args.COLOR);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setDirectionalLight(lightId, x, y, z, targetX, targetY, targetZ, intensity, color);
                this.setNeedsRender();
            }
        }

        setSpotLight(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const lightId = Scratch.Cast.toString(args.LIGHT_ID);
            const x = Scratch.Cast.toNumber(args.X);
            const y = Scratch.Cast.toNumber(args.Y);
            const z = Scratch.Cast.toNumber(args.Z);
            const targetX = Scratch.Cast.toNumber(args.TARGET_X);
            const targetY = Scratch.Cast.toNumber(args.TARGET_Y);
            const targetZ = Scratch.Cast.toNumber(args.TARGET_Z);
            const angle = Scratch.Cast.toNumber(args.ANGLE);
            const penumbra = Scratch.Cast.toNumber(args.PENUMBRA);
            const decay = Scratch.Cast.toNumber(args.DECAY);
            const distance = Scratch.Cast.toNumber(args.DISTANCE);
            const intensity = Scratch.Cast.toNumber(args.INTENSITY);
            const color = Scratch.Cast.toString(args.COLOR);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setSpotLight(lightId, x, y, z, targetX, targetY, targetZ, angle, penumbra, decay, distance, intensity, color);
                this.setNeedsRender();
            }
        }

        addParticle(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const particleId = Scratch.Cast.toString(args.PARTICLE_ID);
            const x = Scratch.Cast.toNumber(args.X);
            const y = Scratch.Cast.toNumber(args.Y);
            const z = Scratch.Cast.toNumber(args.Z);
            const color = Scratch.Cast.toString(args.COLOR);
            const intensity = Scratch.Cast.toNumber(args.INTENSITY);
            const spread = Scratch.Cast.toNumber(args.SPREAD);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.addParticle(particleId, x, y, z, color, intensity, spread);
                this.setNeedsRender();
            }
        }

        loadGLTFModel(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            const base64Data = Scratch.Cast.toString(args.BASE64_DATA);
            const x = Scratch.Cast.toNumber(args.X);
            const y = Scratch.Cast.toNumber(args.Y);
            const z = Scratch.Cast.toNumber(args.Z);
            const scale = Scratch.Cast.toNumber(args.SCALE);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.loadGLTFFromBase64(modelId, base64Data, x, y, z, scale)
                    .then(() => {
                        this.setNeedsRender();
                    })
                    .catch(error => {
                        console.error('GLTF模型加载失败:', error);
                    });
            }
        }

        setModelPhysics(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            const physicsType = Scratch.Cast.toString(args.PHYSICS_TYPE);
            const mass = Scratch.Cast.toNumber(args.MASS);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setModelPhysics(modelId, physicsType, mass);
                this.setNeedsRender();
            }
        }

        playModelAnimation(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            const animationName = Scratch.Cast.toString(args.ANIMATION_NAME);
            const loopMode = Scratch.Cast.toString(args.LOOP_MODE);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.playAnimation(modelId, animationName, loopMode);
                this.setNeedsRender();
            }
        }

        stopModelAnimation(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.stopAnimation(modelId);
                this.setNeedsRender();
            }
        }

        getModelAnimations(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                const animations = containerData.sceneManager.getAnimationList(modelId);
                return JSON.stringify(animations);
            }
            return '[]';
        }

        checkModelCollision(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId1 = Scratch.Cast.toString(args.MODEL_ID1);
            const modelId2 = Scratch.Cast.toString(args.MODEL_ID2);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                return containerData.sceneManager.checkCollision(modelId1, modelId2);
            }
            return false;
        }

        getModelDistance(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId1 = Scratch.Cast.toString(args.MODEL_ID1);
            const modelId2 = Scratch.Cast.toString(args.MODEL_ID2);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                return containerData.sceneManager.getModelDistance(modelId1, modelId2);
            }
            return -1;
        }

        checkModelInRange(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            const x = Scratch.Cast.toNumber(args.X);
            const y = Scratch.Cast.toNumber(args.Y);
            const z = Scratch.Cast.toNumber(args.Z);
            const range = Scratch.Cast.toNumber(args.RANGE);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                return containerData.sceneManager.checkModelInRange(modelId, x, y, z, range);
            }
            return false;
        }

        getAllCollisions(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                const collisions = containerData.sceneManager.getAllCollisions();
                return JSON.stringify(collisions);
            }
            return '[]';
        }

        // 设置模型位置
        setModelPosition(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            const x = Scratch.Cast.toNumber(args.X);
            const y = Scratch.Cast.toNumber(args.Y);
            const z = Scratch.Cast.toNumber(args.Z);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setModelPosition(modelId, x, y, z);
            }
        }

        // 设置模型旋转
        setModelRotation(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            const x = Scratch.Cast.toNumber(args.X);
            const y = Scratch.Cast.toNumber(args.Y);
            const z = Scratch.Cast.toNumber(args.Z);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setModelRotation(modelId, x, y, z);
            }
        }

        // 设置模型缩放
        setModelScale(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            const x = Scratch.Cast.toNumber(args.X);
            const y = Scratch.Cast.toNumber(args.Y);
            const z = Scratch.Cast.toNumber(args.Z);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setModelScale(modelId, x, y, z);
            }
        }

        // 设置模型渲面
        setModelRenderSide(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            const side = Scratch.Cast.toString(args.SIDE);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setModelRenderSide(modelId, side);
            }
        }

        // 显示/隐藏全局碰撞箱
        showCollisionBoxes(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const show = Scratch.Cast.toString(args.SHOW);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.showCollisionBoxes(show === '显示');
            }
        }

        // 取消模型物理化
        removeModelPhysics(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.removeModelPhysics(modelId);
            }
        }

        // 获取模型位置X
        getModelPositionX(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                const position = containerData.sceneManager.getModelPosition(modelId);
                return position.x;
            }
            return 0;
        }

        // 获取模型位置Y
        getModelPositionY(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                const position = containerData.sceneManager.getModelPosition(modelId);
                return position.y;
            }
            return 0;
        }

        // 获取模型位置Z
        getModelPositionZ(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                const position = containerData.sceneManager.getModelPosition(modelId);
                return position.z;
            }
            return 0;
        }

        // 获取模型旋转X
        getModelRotationX(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                const rotation = containerData.sceneManager.getModelRotation(modelId);
                return rotation.x;
            }
            return 0;
        }

        // 获取模型旋转Y
        getModelRotationY(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                const rotation = containerData.sceneManager.getModelRotation(modelId);
                return rotation.y;
            }
            return 0;
        }

        // 获取模型旋转Z
        getModelRotationZ(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                const rotation = containerData.sceneManager.getModelRotation(modelId);
                return rotation.z;
            }
            return 0;
        }

        // 获取模型缩放X
        getModelScaleX(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                const scale = containerData.sceneManager.getModelScale(modelId);
                return scale.x;
            }
            return 1;
        }

        // 获取模型缩放Y
        getModelScaleY(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                const scale = containerData.sceneManager.getModelScale(modelId);
                return scale.y;
            }
            return 1;
        }

        // 获取模型缩放Z
        getModelScaleZ(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                const scale = containerData.sceneManager.getModelScale(modelId);
                return scale.z;
            }
            return 1;
        }

        // 应用滤镜
        applyFilter(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const filterType = Scratch.Cast.toString(args.FILTER_TYPE);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                // 映射中文滤镜名称到英文
                const filterMap = {
                    '复古': 'sepia',
                    '灰度': 'grayscale',
                    '复古色调': 'vintage',
                    '黑金': 'blackgold',
                    '鲜艳': 'vivid',
                    '褪色': 'faded',
                    '电影': 'cinematic',
                    '老电视': 'oldtv',
                    '漫画': 'comic',
                    '素描': 'sketch'
                };
                
                const englishFilterType = filterMap[filterType] || filterType;
                containerData.sceneManager.applyFilter(englishFilterType);
            }
        }

        // 禁用滤镜
        disableFilter(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.disableFilter();
            }
        }

        // 获取当前滤镜
        getCurrentFilter(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                const currentFilter = containerData.sceneManager.getCurrentFilter();
                
                // 映射英文滤镜名称到中文
                const filterMap = {
                    'sepia': '复古',
                    'grayscale': '灰度',
                    'vintage': '复古色调',
                    'blackgold': '黑金',
                    'vivid': '鲜艳',
                    'faded': '褪色',
                    'cinematic': '电影',
                    'oldtv': '老电视',
                    'comic': '漫画',
                    'sketch': '素描'
                };
                
                return filterMap[currentFilter] || currentFilter || '无';
            }
            return '无';
        }

        // 检查滤镜是否启用
        isFilterEnabled(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                return containerData.sceneManager.isFilterEnabled();
            }
            return false;
        }

        // 应用带强度的滤镜
        applyFilterWithIntensity(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const filterType = Scratch.Cast.toString(args.FILTER_TYPE);
            const intensity = Math.max(0, Math.min(100, Scratch.Cast.toNumber(args.INTENSITY)));
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                // 映射中文滤镜名称到英文
                const filterMap = {
                    '复古': 'sepia',
                    '灰度': 'grayscale',
                    '复古色调': 'vintage',
                    '黑金': 'blackgold',
                    '鲜艳': 'vivid',
                    '褪色': 'faded',
                    '电影': 'cinematic',
                    '老电视': 'oldtv',
                    '漫画': 'comic',
                    '素描': 'sketch'
                };
                
                const englishFilterType = filterMap[filterType] || filterType;
                containerData.sceneManager.applyFilter(englishFilterType, intensity);
            }
        }

        // 设置滤镜强度
        setFilterIntensity(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const intensity = Math.max(0, Math.min(100, Scratch.Cast.toNumber(args.INTENSITY)));
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setFilterIntensity(intensity);
            }
        }

        // 获取滤镜强度
        getFilterIntensity(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                return containerData.sceneManager.getFilterIntensity();
            }
            return 1.0;
        }

        // 启用/禁用天空盒
        enableSkybox(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const enable = Scratch.Cast.toString(args.ENABLE) === '开启';
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.enableSkybox(enable);
            }
        }

        // 设置太阳位置
        setSunPosition(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const azimuth = Scratch.Cast.toNumber(args.AZIMUTH);
            const elevation = Scratch.Cast.toNumber(args.ELEVATION);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                // 如果仰角为空或不是有效数字，则将“AZIMUTH”视为单一的日光角度（0~360°）
                const elevationStr = Scratch.Cast.toString(args.ELEVATION);
                const hasElevation = elevationStr !== undefined && elevationStr !== null && elevationStr !== '';
                if (!hasElevation || Number.isNaN(elevation)) {
                    containerData.sceneManager.setSunByDayAngle(azimuth);
                } else {
                    containerData.sceneManager.setSunPosition(azimuth, elevation);
                }
            }
        }

        // 设置日光角度（0-360°，单参模式）
        setSunByDayAngle(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const angle = Scratch.Cast.toNumber(args.DAY_ANGLE);
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setSunByDayAngle(angle);
            }
        }

        // 设置太阳为正午直射（仰角强制为90°，方位角沿用当前值）
        setSunNoonVertical(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setSunNoonVertical();
            }
        }

        // 设置天空浑浊度
        setSkyTurbidity(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const turbidity = Scratch.Cast.toNumber(args.TURBIDITY);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setSkyTurbidity(turbidity);
            }
        }

        // 设置天空瑞利散射
        setSkyRayleigh(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const rayleigh = Scratch.Cast.toNumber(args.RAYLEIGH);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setSkyRayleigh(rayleigh);
            }
        }

        // 设置抗锯齿
        setAntialiasing(args) {
            const containerId = Scratch.Cast.toString(args.ID);
            const enabled = args.ENABLED === '开启';
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setAntialiasing(enabled);
            }
        }

        // 设置垂直同步
        setVSync(args) {
            const containerId = Scratch.Cast.toString(args.ID);
            const enabled = args.ENABLED === '开启';
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setVSync(enabled);
            }
        }

        // 设置天空时段
        setSkyTimeOfDay(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const timeOfDay = Scratch.Cast.toString(args.TIME_OF_DAY);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setSkyTimeOfDay(timeOfDay);
            }
        }

        // 设置天空自定义时间
        setSkyCustomTime(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const hour = Scratch.Cast.toNumber(args.HOUR);
            const minute = Scratch.Cast.toNumber(args.MINUTE);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setSkyCustomTime(hour, minute);
            }
        }

        // 启用/禁用天空云朵
        enableSkyClouds(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const enabled = args.ENABLE === '开启';
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.enableSkyClouds(enabled);
            }
        }

        // 设置云朵密度
        setSkyCloudDensity(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const density = Scratch.Cast.toNumber(args.DENSITY);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setSkyCloudDensity(density);
            }
        }

        // 设置云朵类型
        setSkyCloudType(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const cloudType = Scratch.Cast.toString(args.CLOUD_TYPE);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setSkyCloudType(cloudType);
            }
        }

        // 启用/禁用天空星星
        enableSkyStars(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const enabled = args.ENABLE === '开启';
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.enableSkyStars(enabled);
            }
        }

        // 设置星星亮度
        setSkyStarIntensity(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const intensity = Scratch.Cast.toNumber(args.INTENSITY);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.setSkyStarIntensity(intensity);
            }
        }

        // 为模型添加金属反射
        addMetallicReflection(args) {
            const containerId = Scratch.Cast.toString(args.CONTAINER_ID);
            const modelId = Scratch.Cast.toString(args.MODEL_ID);
            const metalness = Scratch.Cast.toNumber(args.METALNESS);
            const roughness = Scratch.Cast.toNumber(args.ROUGHNESS);
            
            const containerData = this.containers.get(containerId);
            if (containerData) {
                containerData.sceneManager.addMetallicReflection(modelId, metalness, roughness);
            }
        }
}

// 3D场景管理器类
class ThreeSceneManager {
    constructor(containerId, extension) {
        this.containerId = containerId;
        this.extension = extension;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.objects = new Map();
        this.models = new Map();
        this.lights = new Map();
        this.particles = new Map();
        this.physicsWorld = null;
        this.physicsEnabled = false;
        this.reflectionEnabled = false;
        this.defaultMaterial = null;
        // 物理调试标志（默认关闭以提升性能）
        this.enablePhysicsDebug = false;
        
        // 摄像机旋转属性
        this.cameraRotationX = 0;
        this.cameraRotationY = 0;
        this.cameraRotationZ = 0;
        this.cameraTarget = new THREE.Vector3(0, 0, 0);
        this.limitPitch = true; // 是否限制垂直角度
        
        // 滤镜相关属性
        this.composer = null;
        this.renderPass = null;
        this.currentFilterPass = null;
        this.currentFilter = null;
        
        // 碰撞箱显示相关属性
        this.collisionBoxes = new Map(); // 存储碰撞箱的可视化对象
        this.showingCollisionBoxes = false;
        this.filtersEnabled = false;
        
        // 天空盒和太阳系统属性
        this.sky = null;
        this.sun = new THREE.Vector3();
        this.sunLight = null;
        this.skyEnabled = false;
        this.shadowMapSize = 2048;
        // 固定阴影相机范围（可选）：开启后阴影不再随场景/摄像机变化
        this.fixedShadowFrustumEnabled = false;
        this.fixedShadowCenter = new THREE.Vector3(0, 0, 0);
        // 默认固定范围（可根据地图大小调整）
        this.fixedShadowSize = new THREE.Vector3(600, 300, 600);
        
        // 渲染设置属性
        this.antialiasingEnabled = true;
        this.vsyncEnabled = true;
        
        // 天空时段和效果属性
        this.currentTimeOfDay = '正午';
        this.customHour = 12;
        this.customMinute = 0;
        this.cloudsEnabled = false;
        this.cloudDensity = 0.5;
        this.cloudType = '贴图云'; // 默认贴图云
        this.starsEnabled = false;
        this.starIntensity = 1.0;
        this.cloudParticles = [];

        // 约束管理与事件触发相关状态
        this.constraints = new Map(); // key: constraintId -> { id, type, bodyA, bodyB, restLength, stiffness, damping, breakFactor, allowRotation, cannonConstraint }
        this._destroyedConstraintsEvents = []; // 本帧破坏的约束事件队列
        this.lastConstraintEvent = null; // 最近一次约束事件详情
        this.starParticles = null;
        // 碰撞优化力度（默认均衡）
        this.collisionOptimizationLevel = 'balanced';
    }

    initializeScene(containerElement) {
        // 创建场景
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87CEEB);

        // 创建相机
        this.camera = new THREE.PerspectiveCamera(75, 480/360, 0.1, 10000);
        this.camera.position.set(0, 0, 500);

        // 创建 WebGL 渲染器（参考 test.js 的简化方式）
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            preserveDrawingBuffer: true,
            powerPreference: 'high-performance'
        });
        this.renderer.autoClear = true;
        this.renderer.setSize(480, 360);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        // 色彩空间与色调映射，提升光照一致性
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.0;

        // 加载Water.js库
        this.loadWaterLibrary();

        // 添加基础光源
        this.addBasicLights();

        // 初始化物理世界
        this.initializePhysics();

        // 初始化滤镜系统
        this.initializeFilters();

        console.log(`场景管理器 ${this.containerId} 初始化完成`);
    }

    loadWaterLibrary() {
        // 检查是否已经加载了Water类
        if (window.THREE && window.THREE.Water) {
            console.log('Water.js 已加载');
            return Promise.resolve();
        }

        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://unpkg.com/three@0.128.0/examples/js/objects/Water.js';
            script.onload = () => {
                console.log('Water.js 库加载成功');
                resolve();
            };
            script.onerror = (error) => {
                console.warn('外部Water.js加载失败，使用本地版本');
                // 如果外部加载失败，尝试加载本地版本
                const localScript = document.createElement('script');
                localScript.src = './plugins/Water.js';
                localScript.onload = () => {
                    console.log('本地Water.js库加载成功');
                    resolve();
                };
                localScript.onerror = () => {
                    console.error('Water.js库加载失败');
                    reject(error);
                };
                document.head.appendChild(localScript);
            };
            document.head.appendChild(script);
        });
    }

    checkWebGLSupport() {
        try {
            const canvas = document.createElement('canvas');
            const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
            if (!gl) {
                console.error('WebGL 上下文创建失败');
                return false;
            }
            
            // 检查基本的 WebGL 功能
            const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
            if (debugInfo) {
                console.log('WebGL 渲染器:', gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL));
                console.log('WebGL 供应商:', gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL));
            }
            
            return true;
        } catch (error) {
            console.error('WebGL 支持检测失败:', error);
            return false;
        }
    }

    addBasicLights() {
        // 添加环境光 - 极低强度以营造恐怖游戏氛围，突出手电筒效果
        const ambientLight = new THREE.AmbientLight(0x202040, 0.15);
        this.scene.add(ambientLight);
        this.lights.set('ambient', ambientLight);
        
        // 创建环境贴图用于反射效果
        this.createEnvironmentMap();
    }

    initializeSky() {
        if (!window.THREE.Sky) {
            console.warn('Sky.js 未加载，无法创建天空盒');
            return;
        }

        // 创建天空
        this.sky = new THREE.Sky();
        this.sky.scale.setScalar(450000);
        this.scene.add(this.sky);

        // 获取天空的uniforms
        const skyUniforms = this.sky.material.uniforms;

        // 设置天空参数
        skyUniforms['turbidity'].value = 10;
        skyUniforms['rayleigh'].value = 2;
        skyUniforms['mieCoefficient'].value = 0.005;
        skyUniforms['mieDirectionalG'].value = 0.8;

        // 创建太阳光 - 修复初始化
        this.sunLight = new THREE.DirectionalLight(0xffffff, 1);
        this.sunLight.position.set(0, 100, 0); // 初始位置在头顶
        this.sunLight.target.position.set(0, 0, 0); // 目标点为场景中心
        this.scene.add(this.sunLight.target); // 重要：必须将目标点添加到场景
        
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.width = 2048;
        this.sunLight.shadow.mapSize.height = 2048;
        this.sunLight.shadow.camera.near = 0.5;
        this.sunLight.shadow.camera.far = 500;
        this.sunLight.shadow.camera.left = -100;
        this.sunLight.shadow.camera.right = 100;
        this.sunLight.shadow.camera.top = 100;
        this.sunLight.shadow.camera.bottom = -100;
        
        this.scene.add(this.sunLight);
        this.lights.set('sun', this.sunLight);

        // 改善阴影质量
        this.sunLight.shadow.bias = -0.0005;
        this.sunLight.shadow.normalBias = 0.03;

        // 初始化一次阴影相机的范围
        this.updateSunShadowCameraBounds();

        // 设置默认太阳位置
        this.setSunPosition(90, 45);

        this.skyEnabled = true;
    }

    setSunPosition(azimuth, elevation) {
        // 允许极小误差自动夹紧仰角到90，确保正午严格竖直
        if (isFinite(elevation) && Math.abs(elevation - 90) < 0.0001) {
            elevation = 90;
        }
        if (!this.sky || !this.sunLight) {
            console.warn('天空盒未初始化');
            return;
        }

        // 修复：正确的球坐标计算
        // 将角度转换为弧度
        const azimuthRad = THREE.MathUtils.degToRad(azimuth);
        const elevationRad = THREE.MathUtils.degToRad(elevation);
        
        // 计算太阳方向向量
        // 注意：在Three.js中，Y轴向上，所以：
        // - 方位角0°对应-Z方向，90°对应-X方向，180°对应+Z方向，270°对应+X方向
        // - 仰角0°对应地平线，90°对应正上方
        const x = Math.cos(elevationRad) * Math.sin(azimuthRad);
        const y = Math.sin(elevationRad);
        const z = Math.cos(elevationRad) * Math.cos(azimuthRad);
        
        this.sun.set(x, y, z).normalize();

        // 更新天空的太阳位置
        this.sky.material.uniforms['sunPosition'].value.copy(this.sun);

        // 修复：正确设置方向光的位置和方向
        const sunDistance = 1000; // 使用更大的距离确保方向正确
        
        // 设置太阳光位置（在太阳方向上的远处点）
        this.sunLight.position.copy(this.sun).multiplyScalar(sunDistance);
        
        // 关键修复：设置方向光的目标点为场景中心
        this.sunLight.target.position.set(0, 0, 0);
        
        // 确保目标点被添加到场景并更新矩阵
        if (!this.sunLight.target.parent) {
            this.scene.add(this.sunLight.target);
        }
        this.sunLight.target.updateMatrixWorld();

        // 更新太阳光本身，确保方向正确
        this.sunLight.updateMatrixWorld();

        // 根据太阳高度调整光照强度
        const sunHeight = Math.max(0, this.sun.y);
        this.sunLight.intensity = Math.max(0.1, sunHeight * 2);
        
        // 日出日落时偏橙红色，正午时偏白色
        if (sunHeight < 0.3) {
            this.sunLight.color.setHSL(0.1, 0.7, 0.9); // 橙红色
        } else {
            this.sunLight.color.setHSL(0.1, 0.1, 1.0); // 白色
        }

        // 更新环境光强度


        // 太阳位置变化后，更新阴影相机投影
        this.updateSunShadowCameraBounds();
        this.sunLight.shadow.camera.updateProjectionMatrix();
        
        console.log(`太阳方向向量: (${this.sun.x.toFixed(3)}, ${this.sun.y.toFixed(3)}, ${this.sun.z.toFixed(3)})`);
        console.log(`光照位置: (${this.sunLight.position.x.toFixed(2)}, ${this.sunLight.position.y.toFixed(2)}, ${this.sunLight.position.z.toFixed(2)})`);
        console.log(`光照目标: (${this.sunLight.target.position.x.toFixed(2)}, ${this.sunLight.target.position.y.toFixed(2)}, ${this.sunLight.target.position.z.toFixed(2)})`);
        console.log(`光照强度: ${this.sunLight.intensity.toFixed(2)}`);
    }

    // 使用单一日光角度（0~360°）设置太阳
    setSunByDayAngle(angleDeg) {
        if (!isFinite(angleDeg)) return;
        const a = ((angleDeg % 360) + 360) % 360; // 规范到 0~360
        // 仰角按正弦映射：0→0°（日出）、90→90°（正午直射）、180→0°（日落）、夜间为负仰角
        let elevation;
        if (a <= 180) {
            elevation = Math.sin(a * Math.PI / 180) * 90;
        } else {
            elevation = -Math.sin((a - 180) * Math.PI / 180) * 90;
        }
        // 保证正午时严格竖直：当 a==90 时直接设仰角为 90，避免浮点误差引起轻微倾斜
        if (Math.abs(a - 90) < 1e-6) elevation = 90;
        // 对齐水面着色器方向（sunDirection 朝向地面）
        const dir = new THREE.Vector3();
        const theta = a * Math.PI / 180;
        const phi = (90 - elevation) * Math.PI / 180;
        dir.set(
            Math.sin(phi) * Math.cos(theta),
            Math.cos(phi),
            Math.sin(phi) * Math.sin(theta)
        ).normalize();
        // 更新水面全局着色器方向（若存在）
        if (this.water) {
            if (this.water.material && this.water.material.uniforms && this.water.material.uniforms.sunDirection) {
                this.water.material.uniforms.sunDirection.value.copy(dir);
            }
            if (this.water.material && this.water.material.uniforms && this.water.material.uniforms.sunColor) {
                this.water.material.uniforms.sunColor.value.set(1.0, 1.0, 0.95);
            }
        }
        const azimuth = a; // 水平旋转按角度绕 Y 轴
        this.setSunPosition(azimuth, elevation);
    }

    // 强制正午直射：仰角=90°，方位角保持当前值或指定值
    setSunNoonVertical(azimuthOverride) {
        let az = azimuthOverride;
        if (!isFinite(az)) {
            // 从当前太阳向量推导方位角
            az = Math.atan2(this.sun.z, this.sun.x) * 180 / Math.PI;
            if (!isFinite(az)) az = 0;
        }
        this.setSunPosition(az, 90);
    }

    // 根据场景内容动态设置方向光阴影相机范围
    updateSunShadowCameraBounds(padding = 50) {
        if (!this.sunLight || !this.sunLight.shadow || !this.sunLight.shadow.camera) return;
        const cam = this.sunLight.shadow.camera;
        try {
            // 固定阴影范围模式：不随场景/摄像机变化
            if (this.fixedShadowFrustumEnabled && this.fixedShadowCenter && this.fixedShadowSize) {
                const center = this.fixedShadowCenter.clone();
                const size = this.fixedShadowSize.clone();
                // 对齐光源目标到固定中心
                this.sunLight.target.position.copy(center);
                this.sunLight.target.updateMatrixWorld();

                // 使用设定的太阳方向
                const dir = new THREE.Vector3().copy(this.sun);
                if (dir.lengthSq() < 1e-6) {
                    dir.copy(this.sunLight.position).sub(this.sunLight.target.position);
                }
                if (dir.lengthSq() < 1e-6) dir.set(0, -1, 0);
                dir.normalize();

                const halfX = Math.max(1, size.x * 0.5);
                const halfY = Math.max(1, size.y * 0.5);
                const halfZ = Math.max(1, size.z * 0.5);
                const distance = halfZ + padding + 50;

                // 放置光源与阴影相机
                this.sunLight.position.copy(center.clone().add(dir.multiplyScalar(distance)));
                this.sunLight.updateMatrixWorld();
                const cam = this.sunLight.shadow.camera;
                cam.position.copy(this.sunLight.position);
                cam.up.set(0, 1, 0);
                cam.lookAt(center);
                cam.updateMatrixWorld(true);

                // 固定的正交范围
                cam.left = -halfX; cam.right = halfX; cam.top = halfY; cam.bottom = -halfY;
                cam.near = Math.max(0.1, distance - halfZ - padding);
                cam.far = Math.max(cam.near + 10, distance + halfZ + padding);
                cam.updateProjectionMatrix();
                return;
            }
            const box = new THREE.Box3();
            let hasAny = false;
            for (const child of this.scene.children) {
                if (child === this.sky || child === this.sunLight || child === this.sunLight.target) continue;
                if (child.isLight || child.isHelper) continue;
                // 排除水面对象，避免巨大水面影响阴影相机范围与稳定性
                if (child.isWater || (child.userData && child.userData.type === 'water')) continue;
                const childBox = this.getModelWorldBBox(child);
                if (!childBox.isEmpty()) {
                    if (!hasAny) {
                        box.copy(childBox);
                        hasAny = true;
                    } else {
                        box.union(childBox);
                    }
                }
            }

            if (!hasAny) {
                cam.left = -100; cam.right = 100; cam.top = 100; cam.bottom = -100;
                cam.near = 0.5; cam.far = 500;
                cam.updateProjectionMatrix();
                return;
            }

            const size = new THREE.Vector3();
            box.getSize(size);
            const center = new THREE.Vector3();
            box.getCenter(center);

            // 将方向光目标对准场景中心，改善阴影覆盖
            this.sunLight.target.position.copy(center);
            this.sunLight.target.updateMatrixWorld();

            const halfX = Math.max(size.x, size.z) * 0.5 + padding;
            const halfY = size.y * 0.5 + padding;

            // 重新定位方向光到场景包围盒中心的前方，确保阴影覆盖远离原点的模型
            const targetPos = center.clone();
            const dir = new THREE.Vector3().copy(this.sunLight.position).sub(this.sunLight.target.position);
            if (dir.lengthSq() < 1e-6 && this.sun) { dir.copy(this.sun); }
            dir.normalize();
            const radius = Math.max(halfX, halfY);
            this.sunLight.position.copy(targetPos.clone().add(dir.multiplyScalar(radius * 2 + padding)));

            // 确保阴影相机与方向光方向一致，避免出现“对半切”的阴影覆盖问题
            this.sunLight.updateMatrixWorld();
            cam.position.copy(this.sunLight.position);
            cam.up.set(0, 1, 0);
            cam.lookAt(this.sunLight.target.position);
            cam.updateMatrixWorld(true);

            // 在方向光视角下计算包围盒，得到更准确的相机左右/上下/近远范围
            const points = [
                new THREE.Vector3(box.min.x, box.min.y, box.min.z),
                new THREE.Vector3(box.min.x, box.min.y, box.max.z),
                new THREE.Vector3(box.min.x, box.max.y, box.min.z),
                new THREE.Vector3(box.min.x, box.max.y, box.max.z),
                new THREE.Vector3(box.max.x, box.min.y, box.min.z),
                new THREE.Vector3(box.max.x, box.min.y, box.max.z),
                new THREE.Vector3(box.max.x, box.max.y, box.min.z),
                new THREE.Vector3(box.max.x, box.max.y, box.max.z),
            ];
            const inv = new THREE.Matrix4();
            if (typeof inv.invert === 'function') {
                inv.copy(cam.matrixWorld).invert();
            } else if (typeof inv.getInverse === 'function') {
                inv.getInverse(cam.matrixWorld);
            }
            let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
            for (const p of points) {
                p.applyMatrix4(inv);
                if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x;
                if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y;
                if (p.z < minZ) minZ = p.z; if (p.z > maxZ) maxZ = p.z;
            }

            cam.left = minX - padding;
            cam.right = maxX + padding;
            cam.top = maxY + padding;
            cam.bottom = minY - padding;

            // 相机正对 -Z 方向，near/far 使用正距离
            cam.near = Math.max(0.1, -maxZ + 0.1);
            cam.far = Math.max(cam.near + 10, -minZ + padding);

            cam.updateProjectionMatrix();
        } catch (e) {
            console.warn('更新太阳阴影相机范围失败:', e);
        }
    }

    // 阴影固定模式相关方法
    enableFixedShadowFrustum(enabled) {
        this.fixedShadowFrustumEnabled = !!enabled;
        this.updateSunShadowCameraBounds();
    }
    setFixedShadowCenter(x, y, z) {
        if (!this.fixedShadowCenter) this.fixedShadowCenter = new THREE.Vector3();
        this.fixedShadowCenter.set(x, y, z);
        if (this.fixedShadowFrustumEnabled) this.updateSunShadowCameraBounds();
    }
    setFixedShadowSize(width, height, depth) {
        if (!this.fixedShadowSize) this.fixedShadowSize = new THREE.Vector3();
        this.fixedShadowSize.set(Math.max(1, width), Math.max(1, height), Math.max(1, depth));
        if (this.fixedShadowFrustumEnabled) this.updateSunShadowCameraBounds();
    }

    enableSkybox(enabled) {
        if (!this.sky) {
            if (enabled) {
                this.initializeSky();
            }
            return;
        }

        this.skyEnabled = enabled;
        this.sky.visible = enabled;
        if (this.sunLight) {
            this.sunLight.visible = enabled;
        }

        // 如果禁用天空盒，恢复原始背景色
        if (!enabled) {
            this.scene.background = new THREE.Color(0x87CEEB);
        } else {
            this.scene.background = null; // 使用天空盒作为背景
        }
    }

    initializeReflectionSystem() {
        if (!window.THREE.ReflectorForSSRPass) {
            console.warn('ReflectorForSSRPass.js 未加载，无法创建反射系统');
            return;
        }

        // 创建反射渲染目标
        this.reflectionRenderTarget = new THREE.WebGLRenderTarget(512, 512, {
            minFilter: THREE.LinearFilter,
            magFilter: THREE.LinearFilter,
            format: THREE.RGBFormat
        });

        this.reflectionEnabled = true;
    }

    addMetallicReflection(object, reflectivity = 0.8) {
        if (!this.reflectionEnabled) {
            this.initializeReflectionSystem();
        }

        if (!window.THREE.ReflectorForSSRPass) {
            console.warn('ReflectorForSSRPass.js 未加载，无法添加反射');
            return;
        }

        // 遍历对象的所有材质
        object.traverse((child) => {
            if (child.isMesh && child.material) {
                const materials = Array.isArray(child.material) ? child.material : [child.material];
                
                materials.forEach((material) => {
                    if (material && material.isMeshStandardMaterial || material && material.isMeshPhysicalMaterial) {
                        // 设置金属材质属性
                        material.metalness = Math.max(material.metalness || 0, 0.8);
                        material.roughness = Math.min(material.roughness || 1, 0.2);
                        material.reflectivity = reflectivity;
                        
                        // 如果有环境贴图，增强反射效果
                        if (this.scene.environment) {
                            material.envMap = this.scene.environment;
                            material.envMapIntensity = 1.5;
                        }
                        
                        // 启用需要更新的标志
                        material.needsUpdate = true;
                    }
                });
            }
        });
    }


// 在 ThreeSceneManager 类中添加以下方法

    // 为GLTF模型创建复杂碰撞体
    // 在 ThreeSceneManager 类中添加这个方法
// 改进的复杂碰撞体创建方法
createComplexCollisionForGLTF(modelId) {
    const model = this.models.get(modelId);
    if (!model) {
        console.warn(`GLTF模型 ${modelId} 不存在`);
        return;
    }

    console.log(`开始为GLTF模型 ${modelId} 创建复杂碰撞体...`);
    
    try {
        // 移除现有的物理体
        if (model.userData.physicsBody) {
            this.physicsWorld.removeBody(model.userData.physicsBody);
            model.userData.physicsBody = null;
        }

        // 确保模型的世界矩阵已更新
        model.updateMatrixWorld(true);
        // 计算根节点的世界位置与旋转（不含缩放），用于将世界坐标转换到物理体局部坐标（保留缩放）
        const rootPosWorld = new THREE.Vector3();
        const rootQuatWorld = new THREE.Quaternion();
        const rootScaleWorld = new THREE.Vector3();
        model.matrixWorld.decompose(rootPosWorld, rootQuatWorld, rootScaleWorld);
        
        // 创建物理体
        const body = new CANNON.Body({
            mass: 0, // 静态物体，质量为0
            material: this.defaultMaterial
        });

        // 优化物理体设置
        body.collisionResponse = true;
        body.type = CANNON.Body.STATIC;
        body.allowSleep = false;
        body.wakeUp();

        let totalShapes = 0;
let convexCount = 0;
let trimeshCount = 0;
let boxCount = 0;
let skippedCount = 0;
const isMapCollision = !!(model.userData && model.userData.isMapCollision);

console.log(`开始遍历模型 ${modelId} 的子网格...`);
console.log(`模型位置: (${model.position.x}, ${model.position.y}, ${model.position.z})`);
console.log(`地图碰撞标志: ${isMapCollision}`);

        // 遍历模型的所有子网格
        model.traverse((child) => {
            if (child.isMesh && child.geometry) {
                const geometry = child.geometry;
                
                // 确保子网格的世界矩阵已更新
                child.updateMatrixWorld(true);
                
                const vertexCount = geometry.attributes.position ? geometry.attributes.position.count : 0;
                
                console.log(`处理子网格 ${child.name || '未命名'}: ${vertexCount} 个顶点`);

                // 跳过顶点数为0的几何体
                if (vertexCount === 0) {
                    console.log(`跳过顶点数为0的子网格: ${child.name || '未命名'}`);
                    skippedCount++;
                    return;
                }

                let shape;
                let usingTrimesh = false;
                
                try {
                    // 选择碰撞体类型：优先为简单几何体使用包围盒，以兼容 Box、Cylinder 等动态体的碰撞
                    const nameLower = (child.name || '').toLowerCase();
                    const isLikelyBox = nameLower.includes('cube') || nameLower.includes('box') || nameLower.includes('立方') || nameLower.includes('方块');
                    const isLikelyConeOrCyl = nameLower.includes('cone') || nameLower.includes('锥') || nameLower.includes('cyl');
                    const isLikelyCone = nameLower.includes('cone') || nameLower.includes('锥');
                    const preferBox = isLikelyBox || (isLikelyConeOrCyl && false) || vertexCount <= 64; // 非方体优先走凸包/圆柱，不再将圆锥/圆柱归为包围盒

                    // 先分解出子网格与模型的变换，用于后续偏移与旋转计算
                    const childPosition = new THREE.Vector3();
                    const childQuaternion = new THREE.Quaternion();
                    const childScale = new THREE.Vector3();
                    child.matrixWorld.decompose(childPosition, childQuaternion, childScale);

                    const modelPosition = new THREE.Vector3();
                    const modelQuaternion = new THREE.Quaternion();
                    const modelScale = new THREE.Vector3();
                    model.matrixWorld.decompose(modelPosition, modelQuaternion, modelScale);

                    const relativePosition = new THREE.Vector3().copy(childPosition).sub(modelPosition);
                    const relativeQuaternion = new THREE.Quaternion().copy(modelQuaternion).invert().multiply(childQuaternion);
                    // 关键修正：offset 必须在物理体的局部坐标系下表达
                    const relativePositionLocal = relativePosition.clone().applyQuaternion(new THREE.Quaternion().copy(modelQuaternion).invert());

                    if (isMapCollision) {
                        // 地图碰撞强制使用三角网格，确保没有朝向错误的面导致穿透
                        shape = this.createTrimeshFromGeometry(geometry, child.matrixWorld, rootPosWorld, rootQuatWorld, 'quality');
                        const offset = new CANNON.Vec3(0, 0, 0);
                        const orientation = new CANNON.Quaternion(0, 0, 0, 1);
                        body.addShape(shape, offset, orientation);
                        totalShapes++;
                        usingTrimesh = true;
                        trimeshCount++;
                        console.log(`地图碰撞：为子网格创建三角网格，顶点数: ${vertexCount}`);
                    } else if (isLikelyConeOrCyl) {
                        // 锥体/圆柱优先使用 Cylinder 近似，提高与 Box 的稳定性
                        const bboxLocal = new THREE.Box3();
                        const posAttr = geometry.attributes.position;
                        for (let i = 0; i < posAttr.count; i++) {
                            const v = new THREE.Vector3().fromBufferAttribute(posAttr, i);
                            bboxLocal.expandByPoint(v);
                        }
                        const sizeLocal = bboxLocal.getSize(new THREE.Vector3());
                        const centerLocal = bboxLocal.getCenter(new THREE.Vector3());

                        const radiusBottom = Math.max(sizeLocal.x * childScale.x, sizeLocal.z * childScale.z) / 2;
                        const height = Math.max(0.0001, sizeLocal.y * childScale.y);
                        const radiusTop = isLikelyCone ? Math.max(0.0001, radiusBottom * 0.02) : radiusBottom;
                        const cylinder = new CANNON.Cylinder(radiusTop, radiusBottom, height, 16);
                        shape = cylinder;
                        boxCount++; // 计入简单形状类别，不计凸包

                        // Cylinder 偏移与旋转：相对位置(局部) + 旋转后的中心
                        const centerScaled = new THREE.Vector3(
                            centerLocal.x * childScale.x,
                            centerLocal.y * childScale.y,
                            centerLocal.z * childScale.z
                        );
                        const centerRotated = centerScaled.clone().applyQuaternion(relativeQuaternion);
                        const finalOffset = new THREE.Vector3().copy(relativePositionLocal).add(centerRotated);

                        const offset = new CANNON.Vec3(finalOffset.x, finalOffset.y, finalOffset.z);
                        const orientation = new CANNON.Quaternion(
                            relativeQuaternion.x,
                            relativeQuaternion.y,
                            relativeQuaternion.z,
                            relativeQuaternion.w
                        );

                        body.addShape(shape, offset, orientation);
                        totalShapes++;
                        console.log(`为子网格创建 Cylinder 近似: radiusTop=${radiusTop.toFixed(2)} radiusBottom=${radiusBottom.toFixed(2)} height=${height.toFixed(2)}`);

                    } else if (!isLikelyBox) {
                        // 非方体：优先尝试使用凸包；失败则在函数内部自动回退到 Trimesh
                        shape = this.createConvexPolyhedronFromGeometry(geometry, child.matrixWorld, rootPosWorld, rootQuatWorld);
                        if (shape) {
                            const offset = new CANNON.Vec3(0, 0, 0);
                            const orientation = new CANNON.Quaternion(0, 0, 0, 1);
                            body.addShape(shape, offset, orientation);
                            totalShapes++;

                            // 根据类型计数
                            if (shape instanceof CANNON.Trimesh) {
                                usingTrimesh = true;
                                trimeshCount++;
                                console.log(`为子网格创建三角网格/凸包回退碰撞体，顶点数: ${vertexCount}`);
                            } else {
                                convexCount++;
                                console.log(`为子网格创建凸包碰撞体，顶点数: ${vertexCount}`);
                            }

                            // 记录用于可视化：不再手动 push，直接使用 body.addShape 自动维护的 shapeOffsets/shapeOrientations
                        }
                    } else {
                        // 简单几何体使用包围盒，支持与 Box/Cylinder 等形状稳定碰撞
                        // 在几何局部空间计算包围盒尺寸与中心
                        const bboxLocal = new THREE.Box3();
                        const posAttr = geometry.attributes.position;
                        for (let i = 0; i < posAttr.count; i++) {
                            const v = new THREE.Vector3().fromBufferAttribute(posAttr, i);
                            bboxLocal.expandByPoint(v);
                        }
                        const sizeLocal = bboxLocal.getSize(new THREE.Vector3());
                        const centerLocal = bboxLocal.getCenter(new THREE.Vector3());

                        // 将尺寸与中心应用子网格的缩放
                        const halfExtents = new CANNON.Vec3(
                            Math.max(0.0001, (sizeLocal.x * childScale.x) / 2),
                            Math.max(0.0001, (sizeLocal.y * childScale.y) / 2),
                            Math.max(0.0001, (sizeLocal.z * childScale.z) / 2)
                        );
                        shape = new CANNON.Box(halfExtents);
                        boxCount++;
                        console.log(`为子网格创建包围盒碰撞体，顶点数: ${vertexCount}`);

                        // 计算形状相对于模型的偏移：相对位置(局部) + 旋转后的中心（考虑缩放）
                        const centerScaled = new THREE.Vector3(
                            centerLocal.x * childScale.x,
                            centerLocal.y * childScale.y,
                            centerLocal.z * childScale.z
                        );
                        const centerRotated = centerScaled.clone().applyQuaternion(relativeQuaternion);
                        const finalOffset = new THREE.Vector3().copy(relativePositionLocal).add(centerRotated);

                        const offset = new CANNON.Vec3(finalOffset.x, finalOffset.y, finalOffset.z);
                        const orientation = new CANNON.Quaternion(
                            relativeQuaternion.x,
                            relativeQuaternion.y,
                            relativeQuaternion.z,
                            relativeQuaternion.w
                        );

                        body.addShape(shape, offset, orientation);
                        totalShapes++;

                        // 记录用于可视化：不再手动 push，直接使用 body.addShape 自动维护的 shapeOffsets/shapeOrientations

                        console.log(`子网格世界位置: (${childPosition.x.toFixed(2)}, ${childPosition.y.toFixed(2)}, ${childPosition.z.toFixed(2)})`);
                        console.log(`相对位置(世界): (${relativePosition.x.toFixed(2)}, ${relativePosition.y.toFixed(2)}, ${relativePosition.z.toFixed(2)})  相对位置(局部): (${relativePositionLocal.x.toFixed(2)}, ${relativePositionLocal.y.toFixed(2)}, ${relativePositionLocal.z.toFixed(2)})`);
                        console.log(`局部中心: (${centerLocal.x.toFixed(2)}, ${centerLocal.y.toFixed(2)}, ${centerLocal.z.toFixed(2)})  缩放: (${childScale.x.toFixed(2)}, ${childScale.y.toFixed(2)}, ${childScale.z.toFixed(2)})`);
                        console.log(`最终偏移: (${finalOffset.x.toFixed(2)}, ${finalOffset.y.toFixed(2)}, ${finalOffset.z.toFixed(2)})`);
                        console.log(`相对旋转(四元数): (${relativeQuaternion.x.toFixed(4)}, ${relativeQuaternion.y.toFixed(4)}, ${relativeQuaternion.z.toFixed(4)}, ${relativeQuaternion.w.toFixed(4)})`);
                        console.log(`半尺寸: (${halfExtents.x.toFixed(2)}, ${halfExtents.y.toFixed(2)}, ${halfExtents.z.toFixed(2)})`);
                    }
                } catch (error) {
                    console.warn(`为子网格 ${child.name || '未命名'} 创建碰撞体失败:`, error);
                    const fallbackShape = this.createFallbackShape(child);
                    if (fallbackShape) {
                        // 将回退形状按子网格的相对位置与旋转添加
                        const childPosition = new THREE.Vector3();
                        const childQuaternion = new THREE.Quaternion();
                        const childScale = new THREE.Vector3();
                        child.matrixWorld.decompose(childPosition, childQuaternion, childScale);

                        const modelPosition = new THREE.Vector3();
                        const modelQuaternion = new THREE.Quaternion();
                        const modelScale = new THREE.Vector3();
                        model.matrixWorld.decompose(modelPosition, modelQuaternion, modelScale);

                        const relativePosition = new THREE.Vector3().copy(childPosition).sub(modelPosition);
                        const relativeQuaternion = new THREE.Quaternion().copy(modelQuaternion).invert().multiply(childQuaternion);
                        const relativePositionLocal = relativePosition.clone().applyQuaternion(new THREE.Quaternion().copy(modelQuaternion).invert());

                        const offset = new CANNON.Vec3(relativePositionLocal.x, relativePositionLocal.y, relativePositionLocal.z);
                        const orientation = new CANNON.Quaternion(
                            relativeQuaternion.x,
                            relativeQuaternion.y,
                            relativeQuaternion.z,
                            relativeQuaternion.w
                        );
                        body.addShape(fallbackShape, offset, orientation);
                        totalShapes++;
                        boxCount++;
                        console.log(`为子网格创建回退碰撞体`);

                        // 记录用于可视化：不再手动 push，直接使用 body.addShape 自动维护的 shapeOffsets/shapeOrientations
                    }
                }

                // 如果未创建形状
                if (!shape) {
                    console.warn(`无法为子网格 ${child.name || '未命名'} 创建任何碰撞体`);
                    skippedCount++;
                }
            }
        });

        console.log(`为模型 ${modelId} 创建了 ${totalShapes} 个碰撞形状 (${convexCount} 个凸包, ${trimeshCount} 个三角网格, ${boxCount} 个包围盒, 跳过 ${skippedCount} 个)`);

        if (totalShapes === 0) {
            console.warn(`模型 ${modelId} 没有可用的碰撞形状，使用默认包围盒`);
            this.createFallbackCollisionForGLTF(modelId);
            return;
        }

        // 设置物理体位置与模型一致
        body.position.copy(model.position);
        body.quaternion.copy(model.quaternion);

        // 添加到物理世界
        this.physicsWorld.addBody(body);
        model.userData.physicsBody = body;
        
        // 强制更新AABB
        if (typeof body.updateAABB === 'function') {
            body.updateAABB();
        }
        
        body.wakeUp();

        console.log(`成功为模型 ${modelId} 创建复杂碰撞体`);
        console.log(`物理体位置: (${body.position.x}, ${body.position.y}, ${body.position.z})`);

    } catch (error) {
        console.error(`为模型 ${modelId} 创建复杂碰撞体失败:`, error);
        this.createFallbackCollisionForGLTF(modelId);
    }
}
// 添加这些缺失的方法到 ThreeSceneManager 类中

// 从几何体创建三角网格碰撞体
createTrimeshFromGeometry(geometry, childWorldMatrix, rootPosWorld, rootQuatWorld, overrideLevel) {
    try {
        console.log(`开始创建三角网格碰撞体...`);
        if (!geometry.attributes.position) throw new Error('几何体没有位置属性');
        const posAttr = geometry.attributes.position;
        const idxAttr = geometry.index;

        // 相对变换：仅移除根节点的平移与旋转，保留缩放
        const rootRT = new THREE.Matrix4().compose(rootPosWorld, rootQuatWorld, new THREE.Vector3(1,1,1));
        const invRootRT = new THREE.Matrix4().copy(rootRT).invert();
        const relativeMatrix = new THREE.Matrix4().copy(invRootRT).multiply(childWorldMatrix);

        // 收集并转换顶点到物理体局部坐标
        const points = [];
        for (let i = 0; i < posAttr.count; i++) {
            const v = new THREE.Vector3().fromBufferAttribute(posAttr, i);
            v.applyMatrix4(relativeMatrix);
            points.push(v);
        }

        // 计算包围盒以确定简化步长
        const bbox = new THREE.Box3();
        for (const p of points) bbox.expandByPoint(p);
        const size = bbox.getSize(new THREE.Vector3());
        const maxAxis = Math.max(size.x, size.y, size.z);
        const level = overrideLevel || this.collisionOptimizationLevel || 'balanced';
        const frac = level === 'performance' ? 0.005 : (level === 'quality' ? 0.0001 : 0.001);
        const gridStep = Math.max(1e-6, maxAxis * frac);

        const qkey = (v) => `${Math.round(v.x / gridStep) * gridStep},${Math.round(v.y / gridStep) * gridStep},${Math.round(v.z / gridStep) * gridStep}`;
        const vertMap = new Map();
        const uniqueVerts = [];
        const newIndices = [];
        const addVert = (vec) => {
            const k = qkey(vec);
            let id = vertMap.get(k);
            if (id === undefined) {
                id = uniqueVerts.length;
                vertMap.set(k, id);
                uniqueVerts.push(new CANNON.Vec3(vec.x, vec.y, vec.z));
            }
            return id;
        };

        if (idxAttr) {
            for (let i = 0; i < idxAttr.count; i += 3) {
                const a = idxAttr.getX(i);
                const b = idxAttr.getX(i + 1);
                const c = idxAttr.getX(i + 2);
                const ia = addVert(points[a]);
                const ib = addVert(points[b]);
                const ic = addVert(points[c]);
                if (ia !== ib && ib !== ic && ic !== ia) newIndices.push(ia, ib, ic);
            }
        } else {
            for (let i = 0; i < points.length; i += 3) {
                const ia = addVert(points[i]);
                const ib = addVert(points[i + 1]);
                const ic = addVert(points[i + 2]);
                if (ia !== ib && ib !== ic && ic !== ia) newIndices.push(ia, ib, ic);
            }
        }

        if (uniqueVerts.length < 3 || newIndices.length < 3) {
            throw new Error(`简化后顶点或索引不足: 顶点${uniqueVerts.length}, 索引${newIndices.length}`);
        }

        const vertices = [];
        for (const v of uniqueVerts) vertices.push(v.x, v.y, v.z);
        console.log(`创建简化三角网格: 原始 ${posAttr.count} 顶点 -> ${uniqueVerts.length} 唯一顶点, 三角形 ${newIndices.length/3}`);

        const trimesh = new CANNON.Trimesh(vertices, newIndices);
        trimesh.updateAABB();
        if (typeof trimesh.updateBoundingSphereRadius === 'function') trimesh.updateBoundingSphereRadius();
        console.log('三角网格碰撞体创建成功');
        return trimesh;
    } catch (error) {
        console.warn('创建三角网格失败，使用包围盒回退:', error);
        return this.createBoundingBoxFromGeometry(geometry);
    }
}

// 新增：从几何体创建凸包（ConvexPolyhedron）
createConvexPolyhedronFromGeometry(geometry, childWorldMatrix, rootPosWorld, rootQuatWorld) {
    try {
        console.log('开始创建凸包碰撞体...');
        if (!geometry.attributes.position) throw new Error('几何体没有位置属性');
        const posAttr = geometry.attributes.position;
        const idxAttr = geometry.index;

        // 相对变换：仅移除根节点的平移与旋转，保留缩放
        const rootRT = new THREE.Matrix4().compose(rootPosWorld, rootQuatWorld, new THREE.Vector3(1,1,1));
        const invRootRT = new THREE.Matrix4().copy(rootRT).invert();
        const relativeMatrix = new THREE.Matrix4().copy(invRootRT).multiply(childWorldMatrix);
        
        // 将所有顶点转换到物理体局部坐标
        const points = [];
        for (let i = 0; i < posAttr.count; i++) {
            const p = new THREE.Vector3().fromBufferAttribute(posAttr, i);
            p.applyMatrix4(relativeMatrix);
            points.push(p);
        }
        
        // 根据优化级别进行顶点去重（比例 epsilon）
        const bbox = new THREE.Box3();
        for (const p of points) bbox.expandByPoint(p);
        const size = bbox.getSize(new THREE.Vector3());
        const maxAxis = Math.max(size.x, size.y, size.z);
        const level = this.collisionOptimizationLevel || 'balanced';
        const eps = Math.max(1e-6, maxAxis * (level === 'performance' ? 0.005 : (level === 'quality' ? 0.0001 : 0.001)));
        const key = (v) => `${Math.round(v.x/eps)*eps},${Math.round(v.y/eps)*eps},${Math.round(v.z/eps)*eps}`;
        const indexMap = new Map();
        const uniqueVerts = [];
        for (const p of points) {
            const k = key(p);
            if (!indexMap.has(k)) {
                indexMap.set(k, uniqueVerts.length);
                uniqueVerts.push(new CANNON.Vec3(p.x, p.y, p.z));
            }
        }
        
        if (uniqueVerts.length < 4) throw new Error('顶点不足以构成凸包');
        
        // 使用几何的三角面作为凸包面；若几何非凸，后续会回退到 Trimesh
        const faces = [];
        if (idxAttr) {
            for (let i = 0; i < idxAttr.count; i += 3) {
                const a = idxAttr.getX(i);
                const b = idxAttr.getX(i+1);
                const c = idxAttr.getX(i+2);
                const ia = indexMap.get(key(points[a]));
                const ib = indexMap.get(key(points[b]));
                const ic = indexMap.get(key(points[c]));
                if (ia !== ib && ib !== ic && ic !== ia) faces.push([ia, ib, ic]);
            }
        } else {
            for (let i = 0; i < points.length; i += 3) {
                const ia = indexMap.get(key(points[i]));
                const ib = indexMap.get(key(points[i+1]));
                const ic = indexMap.get(key(points[i+2]));
                if (ia !== ib && ib !== ic && ic !== ia) faces.push([ia, ib, ic]);
            }
        }
        
        // 纠正面绕序：确保法线朝外（右手法则，围绕形心向外）
        const center = uniqueVerts.reduce((acc, v) => acc.vadd(v), new CANNON.Vec3(0,0,0));
        center.scale(1 / uniqueVerts.length, center);
        for (let i = 0; i < faces.length; i++) {
            const [ia, ib, ic] = faces[i];
            const a = uniqueVerts[ia];
            const b = uniqueVerts[ib];
            const c = uniqueVerts[ic];
            const ab = b.vsub(a);
            const ac = c.vsub(a);
            const normal = ab.cross(ac);
            const centroid = new CANNON.Vec3(
                (a.x + b.x + c.x) / 3,
                (a.y + b.y + c.y) / 3,
                (a.z + b.z + c.z) / 3
            );
            const outward = centroid.vsub(center);
            if (normal.dot(outward) < 0) {
                // 翻转面，使法线朝外
                faces[i] = [ia, ic, ib];
            }
        }

        const convex = new CANNON.ConvexPolyhedron({ vertices: uniqueVerts, faces });
        if (typeof convex.computeNormals === 'function') convex.computeNormals();
        if (typeof convex.computeEdges === 'function') convex.computeEdges();
        if (typeof convex.updateBoundingSphereRadius === 'function') convex.updateBoundingSphereRadius();
        console.log(`凸包顶点: 原始 ${posAttr.count} -> 唯一 ${uniqueVerts.length}, 面数 ${faces.length}`);
        return convex;
    } catch (err) {
        console.warn('创建凸包失败，改用三角网格:', err);
        return this.createTrimeshFromGeometry(geometry, childWorldMatrix, rootPosWorld, rootQuatWorld);
    }
}

// 从几何体创建包围盒碰撞体（使用几何体局部坐标，无旋转变换）
createBoundingBoxFromGeometry(geometry) {
    try {
        // 计算几何体的包围盒
        const bbox = new THREE.Box3();
        const positionAttribute = geometry.attributes.position;
        
        if (!positionAttribute || positionAttribute.count === 0) {
            throw new Error('无效的几何体');
        }

        // 直接使用几何体的局部顶点来计算包围盒（不应用变换）
        for (let i = 0; i < positionAttribute.count; i++) {
            const vertex = new THREE.Vector3();
            vertex.fromBufferAttribute(positionAttribute, i);
            bbox.expandByPoint(vertex);
        }

        const size = bbox.getSize(new THREE.Vector3());
        const center = bbox.getCenter(new THREE.Vector3());
        
        // 创建包围盒形状（注意：这里返回形状，偏移将在addShape时处理）
        const halfExtents = new CANNON.Vec3(size.x / 2, size.y / 2, size.z / 2);
        const boxShape = new CANNON.Box(halfExtents);
        
        return boxShape;

    } catch (error) {
        console.warn('创建包围盒失败，使用默认形状:', error);
        return new CANNON.Box(new CANNON.Vec3(0.5, 0.5, 0.5));
    }
}

// 回退碰撞体创建方法
createFallbackCollisionForGLTF(modelId) {
    const model = this.models.get(modelId);
    if (!model) return;

    console.log(`为模型 ${modelId} 创建回退碰撞体`);
    
    // 使用简单包围盒
    const bbox = this.getModelWorldBBox(model);
    const size = bbox.getSize(new THREE.Vector3());
    
    const shape = new CANNON.Box(new CANNON.Vec3(
        Math.max(0.1, size.x / 2),
        Math.max(0.1, size.y / 2),
        Math.max(0.1, size.z / 2)
    ));

    const body = new CANNON.Body({
        mass: 0,
        material: this.defaultMaterial,
        shape: shape
    });

    body.position.copy(model.position);
    body.quaternion.copy(model.quaternion);
    
    this.physicsWorld.addBody(body);
    model.userData.physicsBody = body;
}

    // 从几何体创建包围盒碰撞体（使用几何体局部坐标，无旋转变换）
    createBoundingBoxFromGeometry(geometry) {
        try {
            // 计算几何体的包围盒
            const bbox = new THREE.Box3();
            const positionAttribute = geometry.attributes.position;
            
            if (!positionAttribute || positionAttribute.count === 0) {
                throw new Error('无效的几何体');
            }

            // 使用几何体的局部顶点来计算包围盒（不应用变换）
            for (let i = 0; i < positionAttribute.count; i++) {
                const vertex = new THREE.Vector3();
                vertex.fromBufferAttribute(positionAttribute, i);
                bbox.expandByPoint(vertex);
            }

            const size = bbox.getSize(new THREE.Vector3());
            const center = bbox.getCenter(new THREE.Vector3());
            
            // 计算相对于原点的偏移
            const offset = new CANNON.Vec3(center.x, center.y, center.z);
            
            // 创建包围盒形状
            const halfExtents = new CANNON.Vec3(size.x / 2, size.y / 2, size.z / 2);
            const boxShape = new CANNON.Box(halfExtents);
            
            return boxShape;

        } catch (error) {
            console.warn('创建包围盒失败，使用默认形状:', error);
            return new CANNON.Box(new CANNON.Vec3(0.5, 0.5, 0.5));
        }
    }

    // 回退碰撞体创建方法
    createFallbackCollisionForGLTF(modelId) {
        const model = this.models.get(modelId);
        if (!model) return;

        console.log(`为模型 ${modelId} 创建回退碰撞体`);
        
        // 使用简单包围盒
        const bbox = this.getModelWorldBBox(model);
        const size = bbox.getSize(new THREE.Vector3());
        
        const shape = new CANNON.Box(new CANNON.Vec3(
            Math.max(0.1, size.x / 2),
            Math.max(0.1, size.y / 2),
            Math.max(0.1, size.z / 2)
        ));

        const body = new CANNON.Body({
            mass: 0,
            material: this.defaultMaterial,
            shape: shape
        });

        body.position.copy(model.position);
        body.quaternion.copy(model.quaternion);
        
        this.physicsWorld.addBody(body);
        model.userData.physicsBody = body;
    }

    // 新增：针对静态地形/三角网格的优化碰撞创建（体素占据 + 轴向合并）
    // level 可选值：'performance'（更少形状）、'balanced'（默认）、'quality'（更多形状/更贴合）
    createOptimizedTerrainCollision(modelId, level = 'balanced') {
        const model = this.models.get(modelId);
        if (!model) {
            console.warn(`GLTF模型 ${modelId} 不存在`);
            return;
        }

        // 移除旧物理体
        if (model.userData.physicsBody) {
            this.physicsWorld.removeBody(model.userData.physicsBody);
            model.userData.physicsBody = null;
        }

        // 使用世界坐标采样并转换到“物理体局部坐标”（仅去除平移和旋转，不保留缩放），以便将模型缩放烘焙到形状尺寸
        model.updateMatrixWorld(true);
        const rootPosWorld = new THREE.Vector3();
        const rootQuatWorld = new THREE.Quaternion();
        const rootScaleWorld = new THREE.Vector3();
        model.matrixWorld.decompose(rootPosWorld, rootQuatWorld, rootScaleWorld);
        const invRootQuatWorld = rootQuatWorld.clone().invert();

        // 计算在物理体局部坐标下的整体包围盒（缩放已自然体现在世界坐标中）
        let minX = Infinity, minY = Infinity, minZ = Infinity;
        let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
        let vertexCountTotal = 0;
        const vWorld = new THREE.Vector3();
        const vLocalBody = new THREE.Vector3();

        model.traverse((child) => {
            if (child.isMesh && child.geometry && child.geometry.attributes && child.geometry.attributes.position) {
                child.updateMatrixWorld(true);
                const posAttr = child.geometry.attributes.position;
                for (let i = 0; i < posAttr.count; i++) {
                    vWorld.fromBufferAttribute(posAttr, i);
                    vWorld.applyMatrix4(child.matrixWorld); // 顶点转到世界坐标（包含模型缩放）
                    vLocalBody.copy(vWorld).sub(rootPosWorld).applyQuaternion(invRootQuatWorld); // 转到物理体局部
                    if (vLocalBody.x < minX) minX = vLocalBody.x; if (vLocalBody.x > maxX) maxX = vLocalBody.x;
                    if (vLocalBody.y < minY) minY = vLocalBody.y; if (vLocalBody.y > maxY) maxY = vLocalBody.y;
                    if (vLocalBody.z < minZ) minZ = vLocalBody.z; if (vLocalBody.z > maxZ) maxZ = vLocalBody.z;
                    vertexCountTotal++;
                }
            }
        });

        if (vertexCountTotal === 0 || !isFinite(minX) || !isFinite(maxX)) {
            console.warn(`模型 ${modelId} 没有有效顶点，回退到包围盒`);
            this.createFallbackCollisionForGLTF(modelId);
            return;
        }

        const sizeX = Math.max(1e-4, maxX - minX);
        const sizeY = Math.max(1e-4, maxY - minY);
        const sizeZ = Math.max(1e-4, maxZ - minZ);
        const volume = sizeX * sizeY * sizeZ;

        // 体素数量根据模型缩放（体积缩放）自适应，避免模型放大后体素尺寸过大
        const baseTarget = level === 'quality' ? 2000 : (level === 'performance' ? 400 : 800);
        const scaleVolume = Math.max(1e-6, rootScaleWorld.x * rootScaleWorld.y * rootScaleWorld.z);
        const targetVoxelCount = Math.min(500000, Math.max(200, Math.floor(baseTarget * scaleVolume)));
        let voxelSize = Math.cbrt(volume / Math.max(1, targetVoxelCount));
        // 安全上下限，避免体素过小或过大；同时让最大体素更保守一些
        const maxAxis = Math.max(sizeX, sizeY, sizeZ);
        voxelSize = Math.max(0.02, Math.min(maxAxis / 16, voxelSize));
        if (!isFinite(voxelSize) || voxelSize <= 0) voxelSize = 1.0;

        // 各轴采用各自体素尺寸，纵向更细致，增强贴地效果
        const voxelX = voxelSize;
        const voxelY = voxelSize * 0.5;
        const voxelZ = voxelSize;

        const Nx = Math.max(1, Math.ceil(sizeX / voxelX));
        const Ny = Math.max(1, Math.ceil(sizeY / voxelY));
        const Nz = Math.max(1, Math.ceil(sizeZ / voxelZ));
        const occ = new Uint8Array(Nx * Ny * Nz);

        // 第二遍采样：填充占据网格（同样使用世界坐标 → 物理体局部坐标转换）
        // 为避免“仅在顶点处有占据”导致的大面积空缺，这里改为按三角面片进行采样（含边与内部），并对邻域进行轻微膨胀
        const sampleStep = Math.max(1e-3, Math.min(voxelX, voxelY, voxelZ) * 0.75); // 采样步长，越小越密
        const dilateR = 1; // 邻域膨胀半径（体素单位），提升连贯性
        const markOccWithNeighbors = (ix, iy, iz) => {
            for (let dx = -dilateR; dx <= dilateR; dx++) {
                for (let dy = -dilateR; dy <= dilateR; dy++) {
                    for (let dz = -dilateR; dz <= dilateR; dz++) {
                        const x2 = ix + dx, y2 = iy + dy, z2 = iz + dz;
                        if (x2 >= 0 && x2 < Nx && y2 >= 0 && y2 < Ny && z2 >= 0 && z2 < Nz) {
                            occ[x2 + Nx * (y2 + Ny * z2)] = 1;
                        }
                    }
                }
            }
        };

        model.traverse((child) => {
            if (child.isMesh && child.geometry && child.geometry.attributes && child.geometry.attributes.position) {
                child.updateMatrixWorld(true);
                const posAttr = child.geometry.attributes.position;
                const indexAttr = child.geometry.index ? child.geometry.index.array : null;

                const Aw = new THREE.Vector3();
                const Bw = new THREE.Vector3();
                const Cw = new THREE.Vector3();
                const ALocal = new THREE.Vector3();
                const BLocal = new THREE.Vector3();
                const CLocal = new THREE.Vector3();
                const ABw = new THREE.Vector3();
                const ACw = new THREE.Vector3();

                const processTriangle = (ia, ib, ic) => {
                    // 顶点世界坐标
                    Aw.fromBufferAttribute(posAttr, ia).applyMatrix4(child.matrixWorld);
                    Bw.fromBufferAttribute(posAttr, ib).applyMatrix4(child.matrixWorld);
                    Cw.fromBufferAttribute(posAttr, ic).applyMatrix4(child.matrixWorld);

                    // 过滤退化三角形
                    ABw.subVectors(Bw, Aw);
                    ACw.subVectors(Cw, Aw);
                    const area2 = ABw.clone().cross(ACw).length();
                    if (area2 < 1e-6) return;

                    // 世界坐标转物理体局部坐标
                    ALocal.copy(Aw).sub(rootPosWorld).applyQuaternion(invRootQuatWorld);
                    BLocal.copy(Bw).sub(rootPosWorld).applyQuaternion(invRootQuatWorld);
                    CLocal.copy(Cw).sub(rootPosWorld).applyQuaternion(invRootQuatWorld);

                    // 根据边长确定采样密度
                    const lenAB = ABw.length();
                    const lenAC = ACw.length();
                    let nu = Math.max(1, Math.ceil(lenAB / sampleStep));
                    let nv = Math.max(1, Math.ceil(lenAC / sampleStep));
                    // 防止单个大三角过密
                    const maxSamplesPerTri = 4096;
                    if (nu * nv > maxSamplesPerTri) {
                        const scale = Math.sqrt((nu * nv) / maxSamplesPerTri);
                        nu = Math.max(1, Math.ceil(nu / scale));
                        nv = Math.max(1, Math.ceil(nv / scale));
                    }

                    // 在三角面片上进行均匀采样（barycentric 格式：P = A + u*(B-A) + v*(C-A)，约束 u+v<=1）
                    for (let iu = 0; iu <= nu; iu++) {
                        for (let iv = 0; iv <= nv; iv++) {
                            const u = iu / nu;
                            const v = iv / nv;
                            if (u + v > 1) continue; // 保持在三角形内
                            const Px = ALocal.x + u * (BLocal.x - ALocal.x) + v * (CLocal.x - ALocal.x);
                            const Py = ALocal.y + u * (BLocal.y - ALocal.y) + v * (CLocal.y - ALocal.y);
                            const Pz = ALocal.z + u * (BLocal.z - ALocal.z) + v * (CLocal.z - ALocal.z);

                            const ix = Math.min(Nx - 1, Math.max(0, Math.floor((Px - minX) / voxelX)));
                            const iy = Math.min(Ny - 1, Math.max(0, Math.floor((Py - minY) / voxelY)));
                            const iz = Math.min(Nz - 1, Math.max(0, Math.floor((Pz - minZ) / voxelZ)));
                            markOccWithNeighbors(ix, iy, iz);
                        }
                    }
                };

                if (indexAttr) {
                    for (let i = 0; i < indexAttr.length; i += 3) {
                        processTriangle(indexAttr[i], indexAttr[i + 1], indexAttr[i + 2]);
                    }
                } else {
                    // 无索引：顺序每三个顶点组成一个三角
                    for (let i = 0; i < posAttr.count; i += 3) {
                        processTriangle(i, i + 1, i + 2);
                    }
                }
            }
        });

        const maxShapes = level === 'quality' ? 2400 : (level === 'performance' ? 300 : 1200);

        const body = new CANNON.Body({
            mass: 0,
            material: this.defaultMaterial
        });
        body.type = CANNON.Body.STATIC;
        body.collisionResponse = true;
        body.allowSleep = false;

        const makeBox = (sx, sy, sz, cx, cy, cz) => {
            const shape = new CANNON.Box(new CANNON.Vec3(
                Math.max(0.0001, sx / 2),
                Math.max(0.0001, sy / 2),
                Math.max(0.0001, sz / 2)
            ));
            body.addShape(shape, new CANNON.Vec3(cx, cy, cz), new CANNON.Quaternion(0, 0, 0, 1));
        };

        let shapeCount = 0;
        // 轴向合并（X轴）以减少形状数量
        for (let iz = 0; iz < Nz && shapeCount < maxShapes; iz++) {
            for (let iy = 0; iy < Ny && shapeCount < maxShapes; iy++) {
                let x = 0;
                while (x < Nx && shapeCount < maxShapes) {
                    while (x < Nx && occ[x + Nx * (iy + Ny * iz)] === 0) x++;
                    if (x >= Nx) break;
                    const start = x;
                    while (x < Nx && occ[x + Nx * (iy + Ny * iz)] !== 0) x++;
                    const end = x;

                    const minx = minX + start * voxelX;
                    const sizex = (end - start) * voxelX;
                    const miny = minY + iy * voxelY;
                    const minz = minZ + iz * voxelZ;
                    const cx = minx + sizex / 2;
                    const cy = miny + voxelY / 2;
                    const cz = minz + voxelZ / 2;

                    makeBox(sizex, voxelY, voxelZ, cx, cy, cz);
                    shapeCount++;
                }
            }
        }

        if (shapeCount === 0) {
            console.warn(`优化地图碰撞失败，回退到包围盒`);
            this.createFallbackCollisionForGLTF(modelId);
            return;
        }

        // 将物理体放置到模型的世界位置与朝向（与渲染一致）
        body.position.copy(rootPosWorld);
        body.quaternion.copy(rootQuatWorld);
        this.physicsWorld.addBody(body);
        model.userData.physicsBody = body;
        if (typeof body.updateAABB === 'function') body.updateAABB();
        body.wakeUp();

        console.log(`使用体素+轴向合并创建地形碰撞(考虑模型缩放): voxelX=${voxelX.toFixed(3)} voxelY=${voxelY.toFixed(3)} voxelZ=${voxelZ.toFixed(3)} 体素网格 ${Nx}x${Ny}x${Nz} 生成Box数=${shapeCount} (上限 ${maxShapes}) 顶点总数=${vertexCountTotal}`);
    }

    // 在 setModelPhysics 方法中添加对GLTF模型复杂碰撞的支持
// 替换 setModelPhysics 方法中的条件判断部分
    setModelPhysics(modelId, physicsType = 'simple', mass = 0) {
        if (this.enablePhysicsDebug) {
            console.log(`开始为模型 ${modelId} 设置物理碰撞，类型: ${physicsType}, 质量: ${mass}`);
        }
        
        try {
            const model = this.models.get(modelId) || this.objects.get(modelId);
            if (!model) {
                console.warn(`模型 ${modelId} 不存在`);
                return;
            }

            if (this.enablePhysicsDebug) {
                console.log(`找到模型 ${modelId}:`, model);
            }

            // 移除现有的物理体
            if (model.userData.physicsBody) {
                if (this.enablePhysicsDebug) {
                    console.log(`移除模型 ${modelId} 的现有物理体`);
                }
                this.physicsWorld.removeBody(model.userData.physicsBody);
                model.userData.physicsBody = null;
            }

            // 检查是否是GLTF模型且要求复杂碰撞或地图碰撞
            const isGLTFModel = this.models.has(modelId);
            const isComplexCollision = physicsType === '复杂网格碰撞' || physicsType === '地图碰撞';

            if (this.enablePhysicsDebug) {
                console.log(`isGLTFModel: ${isGLTFModel}, isComplexCollision: ${isComplexCollision}`);
            }

            if (isGLTFModel && physicsType === '地图碰撞') {
                if (this.enablePhysicsDebug) {
                    console.log(`为GLTF模型 ${modelId} 创建复杂网格碰撞（地图碰撞）`);
                }
                model.userData.isMapCollision = true;
                this.createComplexCollisionForGLTF(modelId);
                return; // 地图碰撞直接返回
            }
            if (isGLTFModel && physicsType === '复杂网格碰撞') {
                if (this.enablePhysicsDebug) {
                    console.log(`为GLTF模型 ${modelId} 创建复杂网格碰撞`);
                }
                this.createComplexCollisionForGLTF(modelId);
                return; // 复杂网格碰撞直接返回
            }

            // 如果走到这里，说明是简单碰撞体创建
            if (this.enablePhysicsDebug) {
                console.log(`为模型 ${modelId} 创建简单碰撞体`);
            }
            let shape;
        
            // 原有简单碰撞逻辑保持不变
            if (model.userData.geometryInfo) {
                const geoInfo = model.userData.geometryInfo;
                if (geoInfo.type === 'box') {
                    shape = new CANNON.Box(new CANNON.Vec3(geoInfo.width/2, geoInfo.height/2, geoInfo.depth/2));
                } else if (geoInfo.type === 'sphere') {
                    shape = new CANNON.Sphere(geoInfo.radius);
                }
            } else {
                // 原有简单碰撞逻辑
                shape = this.createSimpleCollisionShape(model);
            }

            // 确保shape已创建
            if (!shape) {
                console.error(`无法为模型 ${modelId} 创建物理形状，使用默认形状`);
                shape = new CANNON.Box(new CANNON.Vec3(0.5, 0.5, 0.5));
            }

            if (this.enablePhysicsDebug) {
                console.log(`成功创建物理形状，类型: ${shape.type || 'unknown'}`);
            }

            // 使用改进的物理体创建方法
            const body = this.createPhysicsBodyForModel(model, shape, mass);
            this.physicsWorld.addBody(body);
            model.userData.physicsBody = body;
            // 关联所有者ID，便于后续查找限速参数
            body._ownerRef = modelId;
            
            // 强制对齐物理体和模型
            this.fixPhysicsBodyAlignment(model);
            
            if (this.enablePhysicsDebug) {
                console.log(`成功为模型 ${modelId} 创建物理体`);
            }
            
            // 如果正在显示碰撞箱，创建可视化
            if (this.showingCollisionBoxes) {
                this.createCollisionBoxVisualization(modelId, model);
            }
            
            // 添加调试信息（内部已做开关判断）
            this.addPhysicsDebugInfo(modelId, model, body);
            
        } catch (error) {
            console.error(`为模型 ${modelId} 设置物理碰撞时发生错误:`, error);
        }
    }

    updateMetallicMaterials() {
        // 更新所有金属材质的环境贴图
        this.scene.traverse((object) => {
            if (object.isMesh && object.material) {
                const materials = Array.isArray(object.material) ? object.material : [object.material];
                
                materials.forEach((material) => {
                    if (material && (material.isMeshStandardMaterial || material.isMeshPhysicalMaterial) && 
                        material.metalness > 0.5) {
                        
                        if (this.scene.environment) {
                            material.envMap = this.scene.environment;
                            material.envMapIntensity = 1.5;
                            material.needsUpdate = true;
                        }
                    }
                });
            }
        });
    }

    createEnvironmentMap() {
        // 创建简单的环境贴图用于反射
        const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
        pmremGenerator.compileEquirectangularShader();
        
        // 创建简单的天空盒环境
        const scene = new THREE.Scene();
        const geometry = new THREE.SphereGeometry(500, 32, 16);
        
        // 创建渐变天空材质
        const material = new THREE.ShaderMaterial({
            uniforms: {
                topColor: { value: new THREE.Color(0x0077ff) },
                bottomColor: { value: new THREE.Color(0xffffff) },
                offset: { value: 33 },
                exponent: { value: 0.6 }
            },
            vertexShader: `
                varying vec3 vWorldPosition;
                void main() {
                    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
                    vWorldPosition = worldPosition.xyz;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform vec3 topColor;
                uniform vec3 bottomColor;
                uniform float offset;
                uniform float exponent;
                varying vec3 vWorldPosition;
                void main() {
                    float h = normalize(vWorldPosition + offset).y;
                    gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);
                }
            `,
            side: THREE.BackSide
        });
        
        const skybox = new THREE.Mesh(geometry, material);
        scene.add(skybox);
        
        // 生成环境贴图
        const renderTarget = pmremGenerator.fromScene(scene);
        this.scene.environment = renderTarget.texture;
        
        // 清理
        pmremGenerator.dispose();
        scene.remove(skybox);
        geometry.dispose();
        material.dispose();
    }

// 在 ThreeSceneManager 类中添加以下方法

// 改进的物理初始化方法
initializePhysics() {
    if (window.CANNON) {
        this.physicsWorld = new CANNON.World();
        this.physicsWorld.gravity.set(0, -9.82, 0);
        
        // 使用更高效的宽相检测算法
        this.physicsWorld.broadphase = new CANNON.SAPBroadphase(this.physicsWorld);
        
        // 改进求解器设置以提高稳定性
        this.physicsWorld.solver.iterations = 25; // 增加迭代次数
        this.physicsWorld.solver.tolerance = 0.0001; // 降低容差
        
        // 启用睡眠模式以提高性能
        this.physicsWorld.allowSleep = true;
        this.physicsWorld.sleepSpeedLimit = 0.1;
        this.physicsWorld.sleepTimeLimit = 1;
        
        // 设置更精确的默认接触材质
        this.physicsWorld.defaultContactMaterial.friction = 0.3;
        this.physicsWorld.defaultContactMaterial.restitution = 0.2;
        this.physicsWorld.defaultContactMaterial.contactEquationStiffness = 1e9;
        this.physicsWorld.defaultContactMaterial.contactEquationRelaxation = 4;
        this.physicsWorld.defaultContactMaterial.frictionEquationStiffness = 1e9;
        this.physicsWorld.defaultContactMaterial.frictionEquationRelaxation = 4;
        
        // 创建物理材质
        this.defaultMaterial = new CANNON.Material('default');
        this.defaultContactMaterial = new CANNON.ContactMaterial(
            this.defaultMaterial,
            this.defaultMaterial,
            {
                friction: 0.3,
                restitution: 0.2,
                contactEquationStiffness: 1e9,
                contactEquationRelaxation: 4,
                frictionEquationStiffness: 1e9,
                frictionEquationRelaxation: 4
            }
        );
        this.physicsWorld.addContactMaterial(this.defaultContactMaterial);
        
        // 创建地面
        this.createPhysicsGround();
        
        this.physicsEnabled = true;
        console.log(`物理世界 ${this.containerId} 初始化完成`);
    }
}

// 新增：全局接触属性设置
setGlobalFriction(mu) {
    if (!this.physicsWorld) {
        console.warn('物理世界未初始化，无法设置摩擦力');
        return;
    }
    const v = Number(mu);
    if (this.defaultContactMaterial) this.defaultContactMaterial.friction = v;
    if (this.physicsWorld.defaultContactMaterial) this.physicsWorld.defaultContactMaterial.friction = v;
    console.log(`容器 ${this.containerId} 设置全局摩擦力为 ${v}`);
}

setGlobalRestitution(e) {
    if (!this.physicsWorld) {
        console.warn('物理世界未初始化，无法设置弹性（反弹系数）');
        return;
    }
    const v = Number(e);
    if (this.defaultContactMaterial) this.defaultContactMaterial.restitution = v;
    if (this.physicsWorld.defaultContactMaterial) this.physicsWorld.defaultContactMaterial.restitution = v;
    console.log(`容器 ${this.containerId} 设置全局弹性(反弹系数) 为 ${v}`);
}

// 改进的三角网格碰撞形状创建方法
createTrimeshShapeFromModel(model) {
    try {
        console.log('开始提取模型顶点数据...');
        
        const vertices = [];
        const indices = [];
        let indexOffset = 0;

        // 将顶点统一转换到模型的局部坐标系（避免因使用世界坐标导致物理形状偏移）
        model.updateMatrixWorld(true);
        const rootWorldMatrix = model.matrixWorld.clone();
        const invRootWorldMatrix = new THREE.Matrix4().copy(rootWorldMatrix).invert();

        // 遍历模型的所有子网格
        model.traverse((child) => {
            if (child.isMesh && child.geometry) {
                const geometry = child.geometry;
                
                // 确保几何体有位置属性
                if (!geometry.attributes.position) {
                    console.warn('子网格没有位置属性，跳过');
                    return;
                }

                // 计算相对于模型根节点的变换矩阵（将顶点转换到模型局部坐标）
                child.updateMatrixWorld(true);
                const relativeMatrix = new THREE.Matrix4().copy(invRootWorldMatrix).multiply(child.matrixWorld);

                // 提取顶点数据并转换到模型局部坐标
                const positionAttribute = geometry.attributes.position;
                const originalVertexCount = positionAttribute.count;

                for (let i = 0; i < originalVertexCount; i++) {
                    const vertex = new THREE.Vector3();
                    vertex.fromBufferAttribute(positionAttribute, i);

                    vertex.applyMatrix4(relativeMatrix);

                    vertices.push(vertex.x, vertex.y, vertex.z);
                }

                // 提取索引数据
                if (geometry.index) {
                    const indexAttribute = geometry.index;
                    for (let i = 0; i < indexAttribute.count; i++) {
                        indices.push(indexAttribute.getX(i) + indexOffset);
                    }
                } else {
                    // 如果没有索引，创建三角形索引
                    for (let i = 0; i < originalVertexCount; i += 3) {
                        indices.push(i + indexOffset, i + 1 + indexOffset, i + 2 + indexOffset);
                    }
                }

                indexOffset += originalVertexCount;
            }
        });

        // 检查是否有足够的顶点数据
        if (vertices.length < 9) {
            console.warn('顶点数据不足，使用包围盒回退方案');
            return this.createFallbackShape(model);
        }

        if (indices.length < 3) {
            console.warn('索引数据不足，使用包围盒回退方案');
            return this.createFallbackShape(model);
        }

        console.log(`成功提取 ${vertices.length/3} 个顶点, ${indices.length/3} 个三角形`);

        // 转换为CANNON.js需要的格式
        const cannonVertices = [];
        for (let i = 0; i < vertices.length; i += 3) {
            cannonVertices.push(vertices[i], vertices[i + 1], vertices[i + 2]);
        }

        const cannonIndices = [];
        for (let i = 0; i < indices.length; i++) {
            cannonIndices.push(indices[i]);
        }

        // 创建三角网格形状
        const trimeshShape = new CANNON.Trimesh(cannonVertices, cannonIndices);
        
        // 优化三角网格性能
        trimeshShape.updateAABB();
        trimeshShape.updateBoundingSphereRadius();
        
        console.log('三角网格碰撞形状创建成功');
        return trimeshShape;

    } catch (error) {
        console.error('创建三角网格形状失败:', error);
        return this.createFallbackShape(model);
    }
}





// 新增方法：同步物理和渲染
syncPhysicsWithRender() {
    // 同步普通对象
    this.objects.forEach((object) => {
        if (object.userData && object.userData.physicsBody) {
            const body = object.userData.physicsBody;
            
            // 检查物理体是否处于合理范围内
            if (this.isBodyValid(body)) {
                // 同步位置和旋转
                object.position.copy(body.position);
                object.quaternion.copy(body.quaternion);
                // 失效缓存包围盒，避免使用过期的尺寸
                if (object.userData) object.userData.cachedBBoxWorld = null;
            } else {
                this.resetBodyToSafePosition(body);
            }
        }
    });
    
    // 同步GLTF模型
    this.models.forEach((model) => {
        if (model.userData && model.userData.physicsBody) {
            const body = model.userData.physicsBody;
            
            // 检查模型物理体是否处于合理范围内
            if (this.isBodyValid(body)) {
                // 同步位置和旋转
                model.position.copy(body.position);
                model.quaternion.copy(body.quaternion);
                // 失效缓存包围盒
                if (model.userData) model.userData.cachedBBoxWorld = null;
            } else {
                this.resetBodyToSafePosition(body);
            }
        }
    });
}

// 新增方法：检查物理体是否有效
isBodyValid(body) {
    const position = body.position;
    const velocity = body.velocity;
    
    return !(Math.abs(position.x) > 10000 || 
             Math.abs(position.y) > 10000 || 
             Math.abs(position.z) > 10000 ||
             Math.abs(velocity.x) > 1000 || 
             Math.abs(velocity.y) > 1000 || 
             Math.abs(velocity.z) > 1000);
}

// 新增方法：重置物理体到安全位置
resetBodyToSafePosition(body) {
    console.warn('检测到物理体异常，正在重置');
    
    // 重置到安全位置
    body.position.set(0, 5, 0);
    body.velocity.set(0, 0, 0);
    body.angularVelocity.set(0, 0, 0);
}
    createPhysicsGround() {
        if (!this.physicsWorld) return;
        
        const groundShape = new CANNON.Plane();
        const groundBody = new CANNON.Body({ mass: 0, material: this.defaultMaterial });
        groundBody.addShape(groundShape);
        groundBody.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), -Math.PI / 2);
        groundBody.position.set(0, -100, 0);
        this.physicsWorld.addBody(groundBody);
    }

    addCube(modelId, x, y, z, width, height, depth, color) {
        // 创建几何体和材质
        const geometry = new THREE.BoxGeometry(width, height, depth);
        const material = new THREE.MeshStandardMaterial({ 
            color: this.hexToColor(color),
            metalness: 0.0,
            roughness: 0.8
        });
        material.flatShading = false;
        material.vertexColors = false;
        material.needsUpdate = true;

        // 创建网格
        const cube = new THREE.Mesh(geometry, material);
        cube.position.set(x, y, z);
        cube.castShadow = true;
        cube.receiveShadow = true;
        if (!geometry.attributes.normal) {
            geometry.computeVertexNormals();
        }
        // 预计算包围盒，避免后续对该几何重复计算
        if (!geometry.boundingBox) geometry.computeBoundingBox();
        if (!geometry.boundingSphere) geometry.computeBoundingSphere();

        // 存储几何信息用于后续物理设置
        cube.userData.geometryInfo = {
            type: 'box',
            width: width,
            height: height,
            depth: depth
        };

        // 添加到场景
        this.scene.add(cube);
        this.objects.set(modelId, cube);
        // 缓存一次世界包围盒，供后续物理快速对齐使用
        try { this.precomputeModelBounds(cube); } catch (e) { if (this.enablePhysicsDebug) console.warn('预计算包围盒失败:', e); }

        if (this.enablePhysicsDebug) {
            console.log(`立方体 ${modelId} 添加到容器 ${this.containerId}`);
        }
    }

    setCameraPosition(x, y, z) {
        if (this.camera) {
            this.camera.position.set(x, y, z);
            this.updateCameraLookAt();
        }
    }

    setCameraRotation(x, y, z) {
        if (this.camera) {
            let pitchRad = x * Math.PI / 180;
            
            // 如果启用了垂直角度限制，防止过度俯仰
            if (this.limitPitch) {
                const maxPitch = 89 * Math.PI / 180; // 最大俯仰角度89度
                pitchRad = Math.max(-maxPitch, Math.min(maxPitch, pitchRad));
            }
            
            this.cameraRotationX = pitchRad;
            this.cameraRotationY = y * Math.PI / 180;
            this.cameraRotationZ = z * Math.PI / 180;
            this.updateCameraLookAt();
        }
    }

    setCameraPitchLimit(enabled) {
        this.limitPitch = enabled;
    }

    setCameraFOV(fov) {
        if (this.camera) {
            this.camera.fov = fov;
            this.camera.updateProjectionMatrix();
        }
    }

    setCameraTarget(x, y, z) {
        if (this.camera) {
            this.cameraTarget.set(x, y, z);
            this.updateCameraLookAt();
        }
    }

    resetCameraTarget() {
        if (this.camera) {
            this.cameraTarget.set(0, 0, 0);
            this.updateCameraLookAt();
        }
    }

    updateCameraLookAt() {
        if (!this.camera) return;
        
        // 如果设置了特定目标，直接看向目标点
        if (this.cameraTarget.length() > 0) {
            this.camera.lookAt(this.cameraTarget);
            return;
        }
        
        // 第一人称摄像机控制 - 使用球坐标系避免万向节锁
        const phi = this.cameraRotationX;   // 垂直角度（俯仰）
        const theta = this.cameraRotationY; // 水平角度（偏航）
        const roll = this.cameraRotationZ;  // 滚转角度
        
        // 计算前向向量（使用球坐标转换，Y轴向上）
        const forward = new THREE.Vector3(
            Math.sin(theta) * Math.cos(phi),
            -Math.sin(phi), // 负号确保正X角度向下看
            Math.cos(theta) * Math.cos(phi)
        );
        
        // 计算目标点
        const target = new THREE.Vector3();
        target.copy(this.camera.position).add(forward);
        
        // 设置摄像机朝向
        this.camera.lookAt(target);
        
        // 应用滚转（如果需要）
        if (roll !== 0) {
            this.camera.rotateZ(roll);
        }
    }

    addSphere(modelId, x, y, z, size, color) {
        const geometry = new THREE.SphereGeometry(size, 32, 32);
        const material = new THREE.MeshStandardMaterial({ 
            color: this.hexToColor(color),
            metalness: 0.0,
            roughness: 0.8
        });
        material.flatShading = false;
        material.vertexColors = false;
        material.needsUpdate = true;
        const sphere = new THREE.Mesh(geometry, material);
        sphere.position.set(x, y, z);
        sphere.castShadow = true;
        sphere.receiveShadow = true;
        if (!geometry.attributes.normal) {
            geometry.computeVertexNormals();
        }
        // 预计算包围盒，避免后续对该几何重复计算
        if (!geometry.boundingBox) geometry.computeBoundingBox();
        if (!geometry.boundingSphere) geometry.computeBoundingSphere();
        
        // 存储几何信息用于后续物理设置
        sphere.userData.geometryInfo = {
            type: 'sphere',
            radius: size
        };
        
        this.scene.add(sphere);
        this.objects.set(modelId, sphere);
        // 缓存一次世界包围盒，供后续物理快速对齐使用
        try { this.precomputeModelBounds(sphere); } catch (e) { if (this.enablePhysicsDebug) console.warn('预计算包围盒失败:', e); }
        if (this.enablePhysicsDebug) {
            console.log(`球体 ${modelId} 添加到容器 ${this.containerId}`);
        }
    }

    addWater(modelId, x, y, z, width, depth, color) {
        // 创建水面几何体，增加细分以获得更好的涟漪效果
        const geometry = new THREE.PlaneGeometry(width, depth, 64, 64);
        
        let water;
        
        // 检查是否有Water类可用
        if (window.THREE && window.THREE.Water) {
            // 使用高级Water.js实现涟漪效果
            const waterNormals = this.createWaterNormalTexture();
            
            water = new THREE.Water(geometry, {
                textureWidth: 1024,  // 提高纹理分辨率以获得更好的反射效果
                textureHeight: 1024,
                waterNormals: waterNormals,
                alpha: 0.8,  // 稍微降低透明度，增强反射可见性
                sunDirection: new THREE.Vector3(0.0, -1.0, 0.0),  // 改为向下的方向，适合手电筒照射
                sunColor: 0xffffff,
                waterColor: this.hexToColor(color).getHex(),
                distortionScale: 1.8,  // 适度降低扭曲强度，让反射更清晰
                fog: this.scene.fog !== undefined,
                // 添加更多反射相关参数
                reflectivity: 0.9,  // 直接在创建时设置高反射率
                shininess: 100,     // 增加光泽度
                clipBias: 0.0,      // 减少裁剪偏移，获得更准确的反射
                flowDirection: new THREE.Vector2(1.0, 1.0),  // 添加水流方向
                flowSpeed: 0.03     // 设置水流速度
            });
            
            // 设置正确的渲染顺序和透明度
            water.material.transparent = true;
            water.material.opacity = 0.8;
            water.material.depthWrite = false;  // 关闭深度写入，避免遮挡后面的物体
            water.renderOrder = 1000;  // 设置较高的渲染顺序，确保最后渲染
            
            // 调整材质属性以适配手电筒光照并增强反光效果
            if (water.material.uniforms) {
                // 增加反射强度，让手电筒光线在水面产生明显反射
                if (water.material.uniforms.reflectivity) {
                    water.material.uniforms.reflectivity.value = 0.9;
                }
                // 降低散射效果，让光照更集中和尖锐
                if (water.material.uniforms.scattering) {
                    water.material.uniforms.scattering.value = 0.3;
                }
                // 添加菲涅尔反射效果，让水面具有真实的反光
                if (water.material.uniforms.fresnelBias) {
                    water.material.uniforms.fresnelBias.value = 0.1;
                }
                if (water.material.uniforms.fresnelScale) {
                    water.material.uniforms.fresnelScale.value = 1.0;
                }
                if (water.material.uniforms.fresnelPower) {
                    water.material.uniforms.fresnelPower.value = 2.0;
                }
            }
            
            // 设置材质的光照属性以获得真实的水面反光效果
            water.material.roughness = 0.02;  // 进一步降低粗糙度，增加镜面反射
            water.material.metalness = 0.0;   // 水不是金属，设为0
            water.material.envMapIntensity = 0.8;  // 提高环境贴图强度以增强反射
            
            // 添加高光效果
            if (water.material.defines) {
                water.material.defines.USE_SPECULARMAP = '';
            }
            
            // 设置反射相关属性
            water.material.reflectivity = 0.8;
            water.material.refractionRatio = 0.98;  // 水的折射率
            
            // 优化着色器参数以增强反光效果
            if (water.material.uniforms) {
                // 增强高光强度和锐度
                if (water.material.uniforms.size) {
                    water.material.uniforms.size.value = 0.8;  // 减小尺寸增加细节
                }
                // 优化菲涅尔反射参数
                if (water.material.uniforms.eye) {
                    // eye uniform会在渲染时自动更新
                }
                // 调整阳光颜色以适配手电筒效果
                if (water.material.uniforms.sunColor) {
                    water.material.uniforms.sunColor.value.set(1.0, 1.0, 0.9);  // 稍微偏暖的白光
                }
            }
            
            // 自定义着色器修改以增强反光
            if (water.material.fragmentShader) {
                // 修改着色器中的高光计算参数
                const originalShader = water.material.fragmentShader;
                water.material.fragmentShader = originalShader.replace(
                    'sunLight( surfaceNormal, eyeDirection, 100.0, 2.0, 0.5, diffuseLight, specularLight );',
                    'sunLight( surfaceNormal, eyeDirection, 200.0, 4.0, 0.3, diffuseLight, specularLight );'
                ).replace(
                    'float rf0 = 0.3;',
                    'float rf0 = 0.04;'  // 降低基础反射率，让菲涅尔效果更明显
                ).replace(
                    'vec3 albedo = mix( ( sunColor * diffuseLight * 0.3 + scatter ) * getShadowMask(), ( vec3( 0.1 ) + reflectionSample * 0.9 + reflectionSample * specularLight ), reflectance);',
                    'vec3 albedo = mix( ( sunColor * diffuseLight * 0.2 + scatter ) * getShadowMask(), ( vec3( 0.05 ) + reflectionSample * 0.95 + reflectionSample * specularLight * 2.0 ), reflectance);'
                );
                water.material.needsUpdate = true;
            }
            
            // 设置水面动画
            water.material.uniforms['time'].value = 0.0;
            
            // 添加动画更新
            if (!this.waterAnimations) {
                this.waterAnimations = new Map();
            }
            
            const animationData = {
                water: water,
                startTime: Date.now()
            };
            this.waterAnimations.set(modelId, animationData);
            
        } else {
            // 降级到基础实现
            console.warn('Water.js未加载，使用基础水面实现');
            const material = new THREE.MeshPhysicalMaterial({ 
                color: this.hexToColor(color),
                transmission: 0.9,
                transparent: true, 
                opacity: 0.8,
                roughness: 0.1,
                metalness: 0.1,
                ior: 1.33,
                side: THREE.DoubleSide
            });
            water = new THREE.Mesh(geometry, material);
        }
        
        water.position.set(x, y, z);
        water.rotation.x = -Math.PI / 2; // 水平放置
        water.receiveShadow = true;
        
        this.scene.add(water);
        this.objects.set(modelId, water);
        console.log(`水面 ${modelId} 添加到容器 ${this.containerId}`);
    }

    createWaterNormalTexture() {
        // 使用官方高质量水面法线贴图
        const loader = new THREE.TextureLoader();
        
        // 尝试加载官方法线贴图
        try {
            const texture = loader.load(
                'https://threejs.org/examples/textures/waternormals.jpg',
                // 加载成功回调
                function(texture) {
                    console.log('官方水面法线贴图加载成功');
                },
                // 进度回调
                function(progress) {
                    // console.log('法线贴图加载进度:', progress);
                },
                // 错误回调 - 降级到程序生成的法线贴图
                function(error) {
                    console.warn('官方法线贴图加载失败，使用程序生成的法线贴图:', error);
                    return this.createFallbackWaterNormalTexture();
                }.bind(this)
            );
            
            texture.wrapS = THREE.RepeatWrapping;
            texture.wrapT = THREE.RepeatWrapping;
            texture.repeat.set(4, 4);  // 重复贴图以获得更好的效果
            
            return texture;
            
        } catch (error) {
            console.warn('法线贴图加载器创建失败，使用程序生成的法线贴图:', error);
            return this.createFallbackWaterNormalTexture();
        }
    }
    
    createFallbackWaterNormalTexture() {
        // 降级方案：创建程序生成的水面法线贴图
        const size = 128;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const context = canvas.getContext('2d');
        const imageData = context.createImageData(size, size);
        
        for (let i = 0; i < imageData.data.length; i += 4) {
            const x = (i / 4) % size;
            const y = Math.floor((i / 4) / size);
            const scale = 0.05;
            
            // 生成法线贴图数据
            const normalX = (Math.sin(x * scale * 8) * Math.cos(y * scale * 8)) * 0.5 +
                           (Math.sin(x * scale * 16 + 1000) * Math.cos(y * scale * 16 + 1000)) * 0.3 +
                           (Math.sin(y * scale * 12 + 5000) * Math.cos(x * scale * 12 + 5000)) * 0.2;
            
            const normalY = (Math.cos(x * scale * 8) * Math.sin(y * scale * 8)) * 0.5 +
                           (Math.cos(x * scale * 16 + 1000) * Math.sin(y * scale * 16 + 1000)) * 0.3 +
                           (Math.sin(y * scale * 12 + 5000) * Math.cos(x * scale * 12 + 5000)) * 0.2;
            
            imageData.data[i] = Math.max(0, Math.min(255, 128 + normalX * 127));
            imageData.data[i + 1] = Math.max(0, Math.min(255, 128 + normalY * 127));
            imageData.data[i + 2] = 255;
            imageData.data[i + 3] = 255;
        }
        
        context.putImageData(imageData, 0, 0);
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        
        return texture;
    }

    importModel(modelId, fileUrl, scale) {
        if (!window.THREE.GLTFLoader) {
            console.warn('GLTF Loader not available');
            return;
        }
        
        const loader = new THREE.GLTFLoader();
        loader.load(
            fileUrl,
            (gltf) => {
                const model = gltf.scene;
                model.scale.setScalar(scale);
                model.traverse((child) => {
                    if (child.isMesh) {
                        // 保证参与阴影渲染且不被剔除
                        child.frustumCulled = false;
                        child.castShadow = true;
                        child.receiveShadow = true;
                    }
                });
                this.scene.add(model);
                // 导入模型后更新阴影相机范围
                this.updateSunShadowCameraBounds();
                this.objects.set(modelId, model);
                console.log(`模型 ${modelId} 导入到容器 ${this.containerId}`);
            },
            (progress) => {
                console.log('Loading progress:', progress);
            },
            (error) => {
                console.error('Error loading model:', error);
            }
        );
    }

    setModelPosition(modelId, x, y, z) {
        const model = this.objects.get(modelId) || this.models.get(modelId);
        if (model) {
            const px = parseFloat(x), py = parseFloat(y), pz = parseFloat(z);
            model.position.set(px, py, pz);
            // 失效缓存的世界包围盒
            if (model.userData) model.userData.cachedBBoxWorld = null;
            // 如果有物理体，同步更新物理体位置
            if (model.userData && model.userData.physicsBody) {
                model.userData.physicsBody.position.set(px, py, pz);
            }
        }
    }

    setModelRotation(modelId, x, y, z) {
        const model = this.objects.get(modelId) || this.models.get(modelId);
        if (model) {
            const rx = THREE.MathUtils.degToRad(parseFloat(x));
            const ry = THREE.MathUtils.degToRad(parseFloat(y));
            const rz = THREE.MathUtils.degToRad(parseFloat(z));
            model.rotation.set(rx, ry, rz);
            // 失效缓存的世界包围盒
            if (model.userData) model.userData.cachedBBoxWorld = null;
            // 如果有物理体，同步更新物理体旋转
            if (model.userData && model.userData.physicsBody && model.userData.physicsBody.quaternion) {
                // 有些环境的 CANNON.Quaternion 支持 setFromEuler；若不支持，可考虑通过 THREE.Quaternion 转换
                if (typeof model.userData.physicsBody.quaternion.setFromEuler === 'function') {
                    model.userData.physicsBody.quaternion.setFromEuler(rx, ry, rz);
                } else {
                    const tq = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz));
                    model.userData.physicsBody.quaternion.set(tq.x, tq.y, tq.z, tq.w);
                }
            }
        }
    }

    removeModel(modelId) {
            const model = this.objects.get(modelId);
            if (model) {
                this.scene.remove(model);
                this.objects.delete(modelId);
                
                // 清理几何体和材质
                model.traverse((child) => {
                    if (child.isMesh) {
                        if (child.geometry) {
                            child.geometry.dispose();
                        }
                        if (child.material) {
                            if (Array.isArray(child.material)) {
                                child.material.forEach(mat => mat.dispose());
                            } else {
                                child.material.dispose();
                            }
                        }
                    }
                });
                console.log(`模型 ${modelId} 从容器 ${this.containerId} 移除`);
            }
        }

        setBackground(style, color) {
            const colorObj = this.hexToColor(color);
            
            switch (style) {
                case '纯色':
                    this.scene.background = colorObj;
                    break;
                case '渐变':
                    // 创建渐变背景
                    const canvas = document.createElement('canvas');
                    canvas.width = 512;
                    canvas.height = 512;
                    const context = canvas.getContext('2d');
                    const gradient = context.createLinearGradient(0, 0, 0, 512);
                    gradient.addColorStop(0, color);
                    gradient.addColorStop(1, '#ffffff');
                    context.fillStyle = gradient;
                    context.fillRect(0, 0, 512, 512);
                    
                    const texture = new THREE.CanvasTexture(canvas);
                    this.scene.background = texture;
                    break;
                case '天空盒':
                    // 创建简单的天空盒
                    const skyGeometry = new THREE.SphereGeometry(1000, 32, 32);
                    const skyMaterial = new THREE.MeshBasicMaterial({
                        color: colorObj,
                        side: THREE.BackSide
                    });
                    const skyBox = new THREE.Mesh(skyGeometry, skyMaterial);
                    this.scene.add(skyBox);
                    break;
                case '透明':
                    this.scene.background = null;
                    break;
                default:
                    this.scene.background = colorObj;
            }
            console.log(`容器 ${this.containerId} 背景设置为 ${style}`);
        }

        setPhysicsEnabled(enabled) {
            this.physicsEnabled = enabled;
            if (enabled && !this.physicsWorld) {
                this.initializePhysics();
            }
            console.log(`容器 ${this.containerId} 物理模拟 ${enabled ? '开启' : '关闭'}`);
        }

        setReflectionEnabled(enabled) {
            this.reflectionEnabled = enabled;
            // 这里可以添加水面反射的具体实现
            console.log(`容器 ${this.containerId} 水面反射 ${enabled ? '开启' : '关闭'}`);
        }


        setModelMaterial(modelId, materialType) {
            const model = this.objects.get(modelId);
            if (!model) return;

            let material;
            const originalColor = model.material.color ? model.material.color.clone() : new THREE.Color(0xffffff);

            switch (materialType) {
                case '普通材质':
                    material = new THREE.MeshLambertMaterial({
                        color: originalColor,
                        transparent: false
                    });
                    break;

                case '金属材质':
                    material = new THREE.MeshStandardMaterial({
                        color: originalColor,
                        metalness: 0.8,
                        roughness: 0.2,
                        envMapIntensity: 1.0
                    });
                    // 添加环境贴图用于反射
                    if (this.scene.environment) {
                        material.envMap = this.scene.environment;
                    }
                    break;

                case '塑料材质':
                    material = new THREE.MeshPhongMaterial({
                        color: originalColor,
                        shininess: 100,
                        specular: new THREE.Color(0x111111),
                        transparent: false
                    });
                    break;

                case '水面材质':
                    // 检查是否有Water类可用并且模型有合适的几何体
                    if (window.THREE && window.THREE.Water && model.geometry && 
                        (model.geometry.type === 'PlaneGeometry' || model.geometry.type === 'PlaneBufferGeometry' || 
                         model.geometry.type === 'BoxGeometry' || model.geometry.type === 'BoxBufferGeometry')) {
                        
                        // 使用高级Water.js实现
                        const waterNormals = this.createWaterNormalTexture();
                        
                        // 创建新的Water对象来替换原有模型
                        let waterGeometry;
                        
                        // 如果是BoxGeometry，创建对应的平面几何体
                        if (model.geometry.type === 'BoxGeometry' || model.geometry.type === 'BoxBufferGeometry') {
                            const params = model.geometry.parameters;
                            // 使用Box的宽度和深度创建平面，增加细分以获得更好的水面效果
                            waterGeometry = new THREE.PlaneGeometry(
                                params.width, 
                                params.depth, 
                                Math.max(32, Math.floor(params.width / 10)), 
                                Math.max(32, Math.floor(params.depth / 10))
                            );
                            // 旋转平面使其水平
                            waterGeometry.rotateX(-Math.PI / 2);
                        } else {
                            // 对于已经是平面的几何体，直接克隆
                            waterGeometry = model.geometry.clone();
                        }
                        const water = new THREE.Water(waterGeometry, {
                            textureWidth: 1024,  // 提高纹理分辨率以获得更好的反射效果
                            textureHeight: 1024,
                            waterNormals: waterNormals,
                            alpha: 0.8,  // 稍微降低透明度，增强反射可见性
                            sunDirection: new THREE.Vector3(0.0, -1.0, 0.0),  // 改为向下的方向，适合手电筒照射
                            sunColor: 0xffffff,
                            waterColor: originalColor.getHex(),
                            distortionScale: 1.8,  // 适度降低扭曲强度，让反射更清晰
                            fog: this.scene.fog !== undefined,
                            // 添加更多反射相关参数
                            reflectivity: 0.9,  // 直接在创建时设置高反射率
                            shininess: 100,     // 增加光泽度
                            clipBias: 0.0,      // 减少裁剪偏移，获得更准确的反射
                            flowDirection: new THREE.Vector2(1.0, 1.0),  // 添加水流方向
                            flowSpeed: 0.03     // 设置水流速度
                        });
                        
                        // 设置正确的渲染顺序和透明度
                        water.material.transparent = true;
                        water.material.opacity = 0.8;
                        water.material.depthWrite = false;  // 关闭深度写入，避免遮挡后面的物体
                        
                        // 调整材质属性以适配手电筒光照并增强反光效果
                        if (water.material.uniforms) {
                            // 增加反射强度，让手电筒光线在水面产生明显反射
                            if (water.material.uniforms.reflectivity) {
                                water.material.uniforms.reflectivity.value = 0.9;
                            }
                            // 降低散射效果，让光照更集中和尖锐
                            if (water.material.uniforms.scattering) {
                                water.material.uniforms.scattering.value = 0.3;
                            }
                            // 添加菲涅尔反射效果，让水面具有真实的反光
                            if (water.material.uniforms.fresnelBias) {
                                water.material.uniforms.fresnelBias.value = 0.1;
                            }
                            if (water.material.uniforms.fresnelScale) {
                                water.material.uniforms.fresnelScale.value = 1.0;
                            }
                            if (water.material.uniforms.fresnelPower) {
                                water.material.uniforms.fresnelPower.value = 2.0;
                            }
                        }
                        
                        // 设置材质的光照属性以获得真实的水面反光效果
                        water.material.roughness = 0.02;  // 进一步降低粗糙度，增加镜面反射
                        water.material.metalness = 0.0;   // 水不是金属，设为0
                        water.material.envMapIntensity = 0.8;  // 提高环境贴图强度以增强反射
                        
                        // 添加高光效果
                        if (water.material.defines) {
                            water.material.defines.USE_SPECULARMAP = '';
                        }
                        
                        // 设置反射相关属性
                        water.material.reflectivity = 0.8;
                        water.material.refractionRatio = 0.98;  // 水的折射率
                        
                        // 优化着色器参数以增强反光效果
                        if (water.material.uniforms) {
                            // 增强高光强度和锐度
                            if (water.material.uniforms.size) {
                                water.material.uniforms.size.value = 0.8;  // 减小尺寸增加细节
                            }
                            // 优化菲涅尔反射参数
                            if (water.material.uniforms.eye) {
                                // eye uniform会在渲染时自动更新
                            }
                            // 调整阳光颜色以适配手电筒效果
                            if (water.material.uniforms.sunColor) {
                                water.material.uniforms.sunColor.value.set(1.0, 1.0, 0.9);  // 稍微偏暖的白光
                            }
                        }
                        
                        // 自定义着色器修改以增强反光
                        if (water.material.fragmentShader) {
                            // 修改着色器中的高光计算参数
                            const originalShader = water.material.fragmentShader;
                            water.material.fragmentShader = originalShader.replace(
                                'sunLight( surfaceNormal, eyeDirection, 100.0, 2.0, 0.5, diffuseLight, specularLight );',
                                'sunLight( surfaceNormal, eyeDirection, 200.0, 4.0, 0.3, diffuseLight, specularLight );'
                            ).replace(
                                'float rf0 = 0.3;',
                                'float rf0 = 0.04;'  // 降低基础反射率，让菲涅尔效果更明显
                            ).replace(
                                'vec3 albedo = mix( ( sunColor * diffuseLight * 0.3 + scatter ) * getShadowMask(), ( vec3( 0.1 ) + reflectionSample * 0.9 + reflectionSample * specularLight ), reflectance);',
                                'vec3 albedo = mix( ( sunColor * diffuseLight * 0.2 + scatter ) * getShadowMask(), ( vec3( 0.05 ) + reflectionSample * 0.95 + reflectionSample * specularLight * 2.0 ), reflectance);'
                            );
                            water.material.needsUpdate = true;
                        }
                        
                        water.renderOrder = 1000;  // 设置较高的渲染顺序，确保最后渲染
                        
                        // 复制原模型的变换
                        water.position.copy(model.position);
                        water.rotation.copy(model.rotation);
                        water.scale.copy(model.scale);
                        
                        // 移除原模型并添加新的水面
                        this.scene.remove(model);
                        this.scene.add(water);
                        this.objects.set(modelId, water);
                        
                        // 添加到水面动画管理
                        if (!this.waterAnimations) {
                            this.waterAnimations = new Map();
                        }
                        
                        const animationData = {
                            water: water,
                            startTime: Date.now()
                        };
                        this.waterAnimations.set(modelId, animationData);
                        
                        console.log(`模型 ${modelId} 已转换为高级水面材质`);
                        return; // 直接返回，不需要设置material
                        
                    } else {
                        // 降级到基础水面材质
                        material = new THREE.MeshPhysicalMaterial({
                            color: originalColor,
                            transmission: 0.9,
                            transparent: true,
                            opacity: 0.8,
                            roughness: 0.1,
                            metalness: 0.1,
                            ior: 1.33,
                            envMapIntensity: 1.0
                        });
                        
                        // 添加简单的水面波纹动画
                        if (!model.userData.waterAnimation && model.geometry && model.geometry.attributes.position) {
                            model.userData.waterAnimation = {
                                time: 0,
                                originalPosition: model.position.clone()
                            };
                            
                            // 创建水面波纹动画
                            const animateWater = () => {
                                if (model.userData.waterAnimation) {
                                    model.userData.waterAnimation.time += 0.01;
                                    const time = model.userData.waterAnimation.time;
                                    
                                    // 简单的波纹效果
                                    const positions = model.geometry.attributes.position.array;
                                    const originalPositions = model.userData.originalPositions || positions.slice();
                                    
                                    if (!model.userData.originalPositions) {
                                        model.userData.originalPositions = originalPositions;
                                    }
                                    
                                    for (let i = 0; i < positions.length; i += 3) {
                                        const x = originalPositions[i];
                                        const z = originalPositions[i + 2];
                                        positions[i + 1] = originalPositions[i + 1] + 
                                            Math.sin(time + x * 0.01) * 2 + 
                                            Math.cos(time + z * 0.01) * 1.5;
                                    }
                                    
                                    model.geometry.attributes.position.needsUpdate = true;
                                    model.geometry.computeVertexNormals();
                                    
                                    requestAnimationFrame(animateWater);
                                }
                            };
                            
                            animateWater();
                        }
                        
                        // 添加环境贴图用于反射
                        if (this.scene.environment) {
                            material.envMap = this.scene.environment;
                        }
                    }
                    break;

                default:
                    material = new THREE.MeshLambertMaterial({
                        color: originalColor
                    });
            }

            // 应用新材质
            if (model.material) {
                model.material.dispose();
            }
            model.material = material;
            
            // 如果是GLTF模型，需要遍历所有子网格
            if (model.type === 'Group') {
                model.traverse((child) => {
                    if (child.isMesh) {
                        if (child.material) {
                            child.material.dispose();
                        }
                        child.material = material.clone();
                    }
                });
            }
        }

        // 新增：设置模型透明度，用于隐藏玩家模型或半透明效果
        setModelOpacity(modelId, alpha) {
            const model = this.objects.get(modelId) || this.models.get(modelId);
            if (!model) return;
            const a = Math.min(1, Math.max(0, alpha));
            const applyOpacity = (mesh) => {
                if (mesh.material) {
                    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
                    for (const mat of materials) {
                        if ('opacity' in mat) {
                            mat.transparent = a < 1 || mat.transparent === true;
                            mat.opacity = a;
                            // 优化透明渲染，避免排序问题
                            mat.depthWrite = a === 1;
                            mat.needsUpdate = true;
                        }
                    }
                }
            };
            if (model.isMesh) {
                applyOpacity(model);
            }
            if (model.type === 'Group' || model.isObject3D) {
                model.traverse((child) => {
                    if (child.isMesh) applyOpacity(child);
                });
            }
        }

        // 新增：设置模型是否投射阴影（遮挡光线）
        setModelCastShadow(modelId, enable) {
            const model = this.objects.get(modelId) || this.models.get(modelId);
            if (!model) return;
            const flag = !!enable;
            // 对模型及其所有子网格应用castShadow
            if (model.isMesh) {
                model.castShadow = flag;
            }
            if (model.type === 'Group' || model.isObject3D) {
                model.traverse((child) => {
                    if (child.isMesh) {
                        child.castShadow = flag;
                    }
                });
            }
            // 如有太阳光阴影相机，更新其包围体，避免阴影贴图范围不合理
            if (this.directionalLight) {
                this.updateSunShadowCameraBounds();
            }
        }

        // 新增：调整太阳光阴影质量（含阴影贴图大小和偏移优化）
        setShadowQuality(quality) {
            // 兼容多种质量字符串，避免菜单项不一致导致阴影失效
            const qStr = typeof quality === 'string' ? quality : null;
            const synonyms = {
                '性能': '低',
                '性能优先': '低',
                '极致优化': '低',
                '均衡': '中',
                '平衡模式': '中',
                '高质量': '高',
                '质量优先': '高',
                '极致质量': '超高',
                '低': '低',
                '中': '中',
                '高': '高',
                '超高': '超高'
            };
            const normalized = qStr ? (synonyms[qStr] || qStr) : null;

            let size;
            if (typeof quality === 'number') {
                size = Math.max(512, Math.min(4096, Math.floor(quality)));
            } else {
                const map = { '低': 1024, '中': 2048, '高': 4096, '超高': 4096 };
                size = map[normalized] || 2048;
            }

            // 根据设备能力进行安全裁剪，避免过大贴图在部分平台上出现异常
            if (this.renderer && this.renderer.capabilities) {
                const maxTex = Math.max(1024, Math.min(4096, this.renderer.capabilities.maxTextureSize || 2048));
                size = Math.min(size, maxTex);
            }

            this.shadowMapSize = size;

            if (this.renderer) {
                this.renderer.shadowMap.enabled = true;
                const THREERef = THREE;
                // 兼容性考虑：统一使用 PCFSoftShadowMap，避免不同平台在高分辨率下出现阴影丢失
                this.renderer.shadowMap.type = THREERef.PCFSoftShadowMap;
            }

            // 同步所有投射阴影的光源的阴影贴图尺寸（包括点光源/聚光灯）
            for (const [id, l] of this.lights) {
                if (l && l.shadow) {
                    l.castShadow = true;
                    l.shadow.mapSize.width = size;
                    l.shadow.mapSize.height = size;

                    // 软化阴影边缘（PCF 使用 radius）
                    l.shadow.radius = size >= 2048 ? 4 : 2;

                    if (l instanceof THREE.DirectionalLight) {
                        l.shadow.bias = size <= 1024 ? -0.0006 : size <= 2048 ? -0.0005 : -0.0003;
                        l.shadow.normalBias = size <= 1024 ? 0.04 : size <= 2048 ? 0.03 : 0.02;
                    } else if (l instanceof THREE.SpotLight) {
                        l.shadow.bias = -0.0003;
                        l.shadow.normalBias = 0.02;
                    } else if (l instanceof THREE.PointLight) {
                        l.shadow.bias = -0.0002;
                        l.shadow.normalBias = 0.02;
                    }
                }
            }

            if (this.sunLight && this.sunLight.shadow) {
                const shadow = this.sunLight.shadow;
                shadow.mapSize.width = size;
                shadow.mapSize.height = size;

                // 调整偏移减少阴影痤疮，同时避免“飘阴影”
                if (size <= 1024) {
                    shadow.bias = -0.0006;
                    shadow.normalBias = 0.04;
                } else if (size <= 2048) {
                    shadow.bias = -0.0005;
                    shadow.normalBias = 0.03;
                } else {
                    shadow.bias = -0.0003;
                    shadow.normalBias = 0.02;
                }

                // PCF 模式下适量柔化
                shadow.radius = size >= 2048 ? 4 : 2;

                shadow.needsUpdate = true;
                if (shadow.camera) shadow.camera.updateProjectionMatrix();
            }

            // 阴影质量调整后，重新计算阴影相机范围以覆盖场景
            this.updateSunShadowCameraBounds();
        }

        applyForce(modelId, fx, fy, fz) {
            const model = this.objects.get(modelId) || this.models.get(modelId);
            if (model && model.userData && model.userData.physicsBody) {
                const body = model.userData.physicsBody;
                // 唤醒物理体，确保受力有效
                if (typeof body.wakeUp === 'function') body.wakeUp();
                // 在质心处施加力（世界坐标）
                const force = new CANNON.Vec3(fx, fy, fz);
                body.applyForce(force, body.position);
            }
        }

        setModelVelocity(modelId, vx, vy, vz) {
            const model = this.objects.get(modelId) || this.models.get(modelId);
            if (model && model.userData && model.userData.physicsBody) {
                const body = model.userData.physicsBody;
                body.velocity.set(vx, vy, vz);
                // 设置速度后唤醒物理体
                if (typeof body.wakeUp === 'function') body.wakeUp();
            }
        }

        // 新增：分别设置速度的 X/Y/Z 分量，互不影响其他两个轴
        setModelVelocityX(modelId, vx) {
            const model = this.objects.get(modelId) || this.models.get(modelId);
            if (model && model.userData && model.userData.physicsBody) {
                const body = model.userData.physicsBody;
                body.velocity.x = vx;
                if (typeof body.wakeUp === 'function') body.wakeUp();
            }
        }

        setModelVelocityY(modelId, vy) {
            const model = this.objects.get(modelId) || this.models.get(modelId);
            if (model && model.userData && model.userData.physicsBody) {
                const body = model.userData.physicsBody;
                body.velocity.y = vy;
                if (typeof body.wakeUp === 'function') body.wakeUp();
            }
        }

        setModelVelocityZ(modelId, vz) {
            const model = this.objects.get(modelId) || this.models.get(modelId);
            if (model && model.userData && model.userData.physicsBody) {
                const body = model.userData.physicsBody;
                body.velocity.z = vz;
                if (typeof body.wakeUp === 'function') body.wakeUp();
            }
        }

        setGlobalGravity(gx, gy, gz) {
            if (this.physicsWorld) {
                this.physicsWorld.gravity.set(gx, gy, gz);
            }
        }

        setModelContactProperties(modelId, friction, restitution) {
            const model = this.objects.get(modelId) || this.models.get(modelId);
            if (!model) {
                console.warn(`模型 ${modelId} 不存在，无法设置接触属性`);
                return;
            }
            if (!this.physicsWorld) {
                console.warn('物理世界未初始化，无法设置接触属性');
                return;
            }
            if (!model.userData || !model.userData.physicsBody) {
                console.warn(`模型 ${modelId} 未启用物理(没有 physicsBody)，请先设置物理再设置接触属性`);
                return;
            }

            // 确保每个模型有独立的物理材质
            if (!model.userData.physicsMaterial) {
                model.userData.physicsMaterial = new CANNON.Material(`mat_${modelId}`);
            }
            const body = model.userData.physicsBody;
            body.material = model.userData.physicsMaterial;

            const stiffness = (this.defaultContactMaterial && this.defaultContactMaterial.contactEquationStiffness) || 1e9;
            const relaxation = (this.defaultContactMaterial && this.defaultContactMaterial.contactEquationRelaxation) || 4;
            const fStiffness = (this.defaultContactMaterial && this.defaultContactMaterial.frictionEquationStiffness) || 1e9;
            const fRelaxation = (this.defaultContactMaterial && this.defaultContactMaterial.frictionEquationRelaxation) || 4;

            // 与默认材质的接触对
            if (!model.userData.contactMaterialWithDefault) {
                model.userData.contactMaterialWithDefault = new CANNON.ContactMaterial(
                    model.userData.physicsMaterial,
                    this.defaultMaterial || new CANNON.Material('default'),
                    {
                        friction: Number(friction),
                        restitution: Number(restitution),
                        contactEquationStiffness: stiffness,
                        contactEquationRelaxation: relaxation,
                        frictionEquationStiffness: fStiffness,
                        frictionEquationRelaxation: fRelaxation
                    }
                );
                this.physicsWorld.addContactMaterial(model.userData.contactMaterialWithDefault);
            } else {
                model.userData.contactMaterialWithDefault.friction = Number(friction);
                model.userData.contactMaterialWithDefault.restitution = Number(restitution);
                model.userData.contactMaterialWithDefault.contactEquationStiffness = stiffness;
                model.userData.contactMaterialWithDefault.contactEquationRelaxation = relaxation;
                model.userData.contactMaterialWithDefault.frictionEquationStiffness = fStiffness;
                model.userData.contactMaterialWithDefault.frictionEquationRelaxation = fRelaxation;
            }

            if (typeof body.wakeUp === 'function') body.wakeUp();
            console.log(`模型 ${modelId} 接触属性设置 摩擦力=${friction} 弹性=${restitution}`);
        }

        setModelDamping(modelId, linearDamping, angularDamping) {
            const model = this.objects.get(modelId) || this.models.get(modelId);
            if (!model || !model.userData || !model.userData.physicsBody) {
                console.warn(`模型 ${modelId} 未启用物理或不存在，无法设置阻尼`);
                return;
            }
            const body = model.userData.physicsBody;
            const ld = Math.max(0, Math.min(1, Number(linearDamping)));
            const ad = Math.max(0, Math.min(1, Number(angularDamping)));
            body.linearDamping = ld;
            body.angularDamping = ad;
            if (typeof body.wakeUp === 'function') body.wakeUp();
            console.log(`模型 ${modelId} 阻尼设置 线性D=${ld} 角D=${ad}`);
        }

        setGlobalDamping(linearDamping, angularDamping) {
            if (!this.physicsWorld) {
                console.warn('物理世界未初始化，无法设置全局阻尼');
                return;
            }
            const ld = Math.max(0, Math.min(1, Number(linearDamping)));
            const ad = Math.max(0, Math.min(1, Number(angularDamping)));
            this.physicsWorld.bodies.forEach(body => {
                if (body.type === CANNON.Body.STATIC) return; // 保持静态物体不受阻尼
                body.linearDamping = ld;
                body.angularDamping = ad;
                if (typeof body.wakeUp === 'function') body.wakeUp();
            });
            console.log(`全局阻尼设置 线性D=${ld} 角D=${ad}`);
        }

        setModelAngularVelocityLimit(modelId, wmax) {
            const model = this.objects.get(modelId) || this.models.get(modelId);
            if (!model || !model.userData || !model.userData.physicsBody) {
                console.warn(`模型 ${modelId} 未启用物理或不存在，无法设置最大角速度`);
                return;
            }
            const body = model.userData.physicsBody;
            const limit = Math.max(0, Number(wmax));
            model.userData.angularVelocityLimit = limit;
            // 同时在物理体上记录，避免旧物体没有 _ownerRef 时无法命中
            body.angularVelocityLimit = limit;
            if (typeof body.wakeUp === 'function') body.wakeUp();
            console.log(`模型 ${modelId} 最大角速度限制设置为 ${limit}`);
        }

        setGlobalAngularVelocityLimit(wmax) {
            const limit = Math.max(0, Number(wmax));
            this.globalAngularVelocityLimit = limit;
            console.log(`全局最大角速度限制设置为 ${limit}`);
        }

        addLight(lightId, type, x, y, z, color, intensity) {
            // 移除已存在的同名光源
            if (this.lights.has(lightId)) {
                const existingLight = this.lights.get(lightId);
                this.scene.remove(existingLight);
                this.lights.delete(lightId);
            }

            let light;
            const lightColor = new THREE.Color(color);

            switch (type) {
                case '环境光':
                    light = new THREE.AmbientLight(lightColor, intensity);
                    break;
                case '方向光':
                    light = new THREE.DirectionalLight(lightColor, intensity);
                    light.position.set(x, y, z);
                    light.castShadow = true;
                    if (light.shadow) {
                        const s = this.shadowMapSize || 2048;
                        light.shadow.mapSize.width = s;
                        light.shadow.mapSize.height = s;
                        light.shadow.bias = -0.0005;
                        light.shadow.normalBias = 0.03;
                    }
                    break;
                case '点光源':
                    light = new THREE.PointLight(lightColor, intensity, 100);
                    light.position.set(x, y, z);
                    light.castShadow = true;
                    if (light.shadow) {
                        const s = this.shadowMapSize || 2048;
                        light.shadow.mapSize.width = s;
                        light.shadow.mapSize.height = s;
                        light.shadow.bias = -0.0002;
                        light.shadow.normalBias = 0.02;
                    }
                    break;
                case '聚光灯':
                    light = new THREE.SpotLight(lightColor, intensity);
                    light.position.set(x, y, z);
                    light.angle = Math.PI / 6;
                    light.penumbra = 0.1;
                    light.decay = 2;
                    light.distance = 200;
                    light.castShadow = true;
                    if (light.shadow) {
                        const s = this.shadowMapSize || 2048;
                        light.shadow.mapSize.width = s;
                        light.shadow.mapSize.height = s;
                        light.shadow.bias = -0.0003;
                        light.shadow.normalBias = 0.02;
                    }
                    // 将聚光灯的目标对象添加到场景中
                    this.scene.add(light.target);
                    break;
                default:
                    light = new THREE.PointLight(lightColor, intensity, 100);
                    light.position.set(x, y, z);
            }

            light.name = lightId;
            this.scene.add(light);
            this.lights.set(lightId, light);
        }

        setLightPosition(lightId, x, y, z) {
            const light = this.lights.get(lightId);
            if (light && light.position) {
                light.position.set(x, y, z);
            }
        }

        setLightIntensity(lightId, intensity) {
            const light = this.lights.get(lightId);
            if (light) {
                light.intensity = intensity;
            }
        }

        setLightColor(lightId, color) {
            const light = this.lights.get(lightId);
            if (light) {
                light.color.set(color);
            }
        }

        // 环境光控制
        setAmbientLight(intensity, color) {
            // 查找或创建环境光
            let ambientLight = this.lights.get('ambient');
            if (!ambientLight) {
                ambientLight = new THREE.AmbientLight(color, intensity);
                this.scene.add(ambientLight);
                this.lights.set('ambient', ambientLight);
            } else {
                ambientLight.intensity = intensity;
                ambientLight.color.set(color);
            }
        }

        // 方向光控制
        setDirectionalLight(lightId, x, y, z, targetX, targetY, targetZ, intensity, color) {
            let light = this.lights.get(lightId);
            if (!light || !(light instanceof THREE.DirectionalLight)) {
                // 移除旧光源
                if (light) {
                    this.scene.remove(light);
                }
                // 创建新的方向光
                light = new THREE.DirectionalLight(color, intensity);
                light.castShadow = true;
                light.shadow.mapSize.width = 2048;
                light.shadow.mapSize.height = 2048;
                // 添加柔和阴影设置，减少明暗分界线
                light.shadow.bias = -0.0001;
                light.shadow.radius = 8;  // 增加阴影半径，让阴影边缘更柔和
                light.shadow.blurSamples = 25;  // 增加模糊采样，让阴影更平滑
                this.scene.add(light);
                this.lights.set(lightId, light);
            }
            
            light.position.set(x, y, z);
            light.target.position.set(targetX, targetY, targetZ);
            light.intensity = intensity;
            light.color.set(color);
        }

        // 聚光控制
        setSpotLight(lightId, x, y, z, targetX, targetY, targetZ, angle, penumbra, decay, distance, intensity, color) {
            let light = this.lights.get(lightId);
            if (!light || !(light instanceof THREE.SpotLight)) {
                // 移除旧光源
                if (light) {
                    this.scene.remove(light);
                    // 如果有目标对象，也要移除
                    if (light.target) {
                        this.scene.remove(light.target);
                    }
                }
                // 创建新的聚光
                light = new THREE.SpotLight(color, intensity);
                light.castShadow = true;
                this.scene.add(light);
                // 重要：将聚光灯的目标对象添加到场景中
                this.scene.add(light.target);
                this.lights.set(lightId, light);
            }
            
            light.position.set(x, y, z);
            light.target.position.set(targetX, targetY, targetZ);
            light.angle = angle * Math.PI / 180; // 转换为弧度
            light.penumbra = penumbra;
            light.decay = decay;
            light.distance = distance;
            light.intensity = intensity;
            light.color.set(color);
        }

        addParticle(particleId, x, y, z, color, intensity, spread) {
            // 移除已存在的同名粒子
            if (this.particles.has(particleId)) {
                const existingParticle = this.particles.get(particleId);
                this.scene.remove(existingParticle);
                if (existingParticle.geometry) existingParticle.geometry.dispose();
                if (existingParticle.material) existingParticle.material.dispose();
                this.particles.delete(particleId);
            }

            const particleColor = new THREE.Color(color);
            const geometry = new THREE.SphereGeometry(0.1 * spread, 8, 6);
            const material = new THREE.MeshBasicMaterial({
                color: particleColor,
                transparent: true,
                opacity: intensity
            });

            const particle = new THREE.Mesh(geometry, material);
            particle.position.set(x, y, z);
            particle.name = particleId;
            particle.userData = {
                type: 'particle',
                intensity: intensity,
                spread: spread,
                originalColor: particleColor.clone()
            };

            this.scene.add(particle);
            this.particles.set(particleId, particle);
        }

        // GLTF模型加载和管理
        loadGLTFFromBase64(modelId, base64Data, x = 0, y = 0, z = 0, scale = 1) {
            return new Promise((resolve, reject) => {
                try {
                    // 移除已存在的同名模型
                    if (this.models.has(modelId)) {
                        this.removeModel(modelId);
                    }

                    // 解码Base64数据
                    const binaryString = atob(base64Data.split(',')[1] || base64Data);
                    const bytes = new Uint8Array(binaryString.length);
                    for (let i = 0; i < binaryString.length; i++) {
                        bytes[i] = binaryString.charCodeAt(i);
                    }

                    // 检查GLTFLoader是否可用
                    if (!window.THREE || !window.THREE.GLTFLoader) {
                        reject(new Error('GLTFLoader未加载，请确保库已正确初始化'));
                        return;
                    }

                    // 创建GLTFLoader实例
                    const loader = new THREE.GLTFLoader();
                    
                    // 解析GLB数据
                    loader.parse(bytes.buffer, '', (gltf) => {
                        const model = gltf.scene;
                        model.position.set(x, y, z);
                        model.scale.setScalar(scale);
                        model.name = modelId;
                        
                        // 禁用视锥体剔除并规范材质，防止伪“法线明暗”
                        model.traverse((child) => {
                            if (child.isMesh) {
                                child.frustumCulled = false;
                                child.castShadow = true;
                                child.receiveShadow = true;

                                // 统一材质光照行为，修复伪光照问题
                                const materials = Array.isArray(child.material) ? child.material : [child.material];
                                // 若为骨骼网格，确保材质开启 skinning 支持
                                if (child.isSkinnedMesh) {
                                    materials.forEach(mat => { if (mat && 'skinning' in mat) mat.skinning = true; });
                                }
                                materials.forEach(mat => {
                                    if (mat) {
                                        // 禁用平面着色，确保正确的法线插值
                                        if ('flatShading' in mat) mat.flatShading = false;
                                        // 禁用顶点颜色，避免干扰光照计算
                                        if ('vertexColors' in mat) mat.vertexColors = false;
                                        
                                        // 确保材质正确响应光照
                                        if (mat && mat.isMeshBasicMaterial) {
                                            // 如果是基础材质，转换为标准材质以支持光照
                                            const standardMat = new THREE.MeshStandardMaterial({
                                                map: mat.map,
                                                color: mat.color,
                                                transparent: mat.transparent,
                                                opacity: mat.opacity,
                                                side: mat.side,
                                                skinning: child.isSkinnedMesh ? true : undefined
                                            });
                                            child.material = standardMat;
                                        } else if (mat && (mat.isMeshStandardMaterial || mat.isMeshPhysicalMaterial)) {
                                            // 标准材质和物理材质，确保正确的光照参数
                                            mat.metalness = mat.metalness !== undefined ? mat.metalness : 0.0;
                                            mat.roughness = mat.roughness !== undefined ? mat.roughness : 0.5;
                                            if (child.isSkinnedMesh && 'skinning' in mat) mat.skinning = true;
                                        }
                                        
                                        mat.needsUpdate = true;
                                    }
                                });

                                // 保证有顶点法线，避免GLTFLoader设置flatShading
                                if (child.geometry && !child.geometry.attributes.normal) {
                                    child.geometry.computeVertexNormals();
                                }
                                
                                // 确保几何体的法线正确
                                if (child.geometry && child.geometry.attributes.normal) {
                                    child.geometry.normalizeNormals();
                                }
                            }
                        });
                        
                        // 存储动画数据
                        model.userData = {
                            type: 'gltf',
                            animations: gltf.animations || [],
                            mixer: null,
                            actions: new Map(),
                            currentAnimation: null
                        };

                        // 如果有动画，创建AnimationMixer
                        if (gltf.animations && gltf.animations.length > 0) {
                            model.userData.mixer = new THREE.AnimationMixer(model);
                            
                            // 为每个动画创建action
                            gltf.animations.forEach((clip, index) => {
                                const action = model.userData.mixer.clipAction(clip);
                                model.userData.actions.set(clip.name || `animation_${index}`, action);
                            });
                        }

                        this.scene.add(model);
                        this.models.set(modelId, model);
                        // 预计算几何体包围盒并缓存世界包围盒，加速之后的简单碰撞体创建
                        try { this.precomputeModelBounds(model); } catch (e) { console.warn('预计算包围盒失败:', e); }
                        // 模型加入场景后，更新一次阴影相机范围
                        this.updateSunShadowCameraBounds();
                        
                        resolve({
                            model: model,
                            animations: gltf.animations || [],
                            animationNames: gltf.animations ? gltf.animations.map(clip => clip.name || `animation_${gltf.animations.indexOf(clip)}`) : []
                        });
                    }, (error) => {
                        console.error('GLTF解析失败:', error);
                        reject(error);
                    });
                } catch (error) {
                    console.error('GLTF加载失败:', error);
                    reject(error);
                }
            });
        }

        // 设置模型物理碰撞
// 修复物理体位置和旋转的方法（优化：避免对简单几何重复计算包围盒）
fixPhysicsBodyAlignment(model) {
    if (!model.userData.physicsBody) return;
    const body = model.userData.physicsBody;

    // 同步物理体位置和旋转到模型
    body.position.set(model.position.x, model.position.y, model.position.z);
    body.quaternion.set(model.quaternion.x, model.quaternion.y, model.quaternion.z, model.quaternion.w);

    // 优化：如果有几何信息，直接用几何尺寸估算底部，避免遍历模型计算世界包围盒
    let modelBottom = null;
    const s = (model.scale && model.scale.y) ? model.scale.y : 1;
    const info = model.userData && model.userData.geometryInfo ? model.userData.geometryInfo : null;
    if (info && info.type === 'box' && typeof info.height === 'number') {
        modelBottom = model.position.y - (info.height * s) / 2;
    } else if (info && info.type === 'sphere' && typeof info.radius === 'number') {
        modelBottom = model.position.y - (info.radius * s);
    } else {
        // 仅在缺少几何信息时才计算一次世界包围盒（有缓存时会使用缓存）
        const bbox = this.getModelWorldBBox(model);
        modelBottom = bbox.min.y;
    }

    if (this.enablePhysicsDebug) {
        console.log(`模型底部位置: ${modelBottom}, 物理体位置: (${body.position.x}, ${body.position.y}, ${body.position.z})`);
    }

    // 如果模型底部低于地面，调整位置
    const groundLevel = -100; // 地面高度
    if (modelBottom < groundLevel) {
        const adjustment = groundLevel - modelBottom;
        body.position.y += adjustment;
        model.position.y += adjustment;
        if (this.enablePhysicsDebug) {
            console.log(`调整模型位置以避免穿模，调整量: ${adjustment}`);
        }
    }

    // 强制唤醒物理体并重置速度（保持轻量）
    body.wakeUp();
    body.velocity.set(0, 0, 0);
    body.angularVelocity.set(0, 0, 0);
}

// 改进的物理体创建方法
createPhysicsBodyForModel(model, shape, mass = 0) {
    const body = new CANNON.Body({ 
        mass: mass,
        material: this.defaultMaterial
    });
    
    // 处理不同类型的形状
    if (shape.isCompound) {
        // 复合形状
        for (let i = 0; i < shape.shapes.length; i++) {
            body.addShape(
                shape.shapes[i], 
                shape.offsets[i],
                shape.orientations[i]
            );
        }
        // 将偏移和旋转保存到 body，用于可视化和调试
        body.shapeOffsets = shape.offsets ? shape.offsets.slice() : [];
        body.shapeOrientations = shape.orientations ? shape.orientations.slice() : [];
    } else {
        // 单个形状
        body.addShape(shape);
    }
    
    // 设置物理体位置和旋转与模型完全一致
    body.position.copy(model.position);
    body.quaternion.copy(model.quaternion);
    
    // 对于静态物体（质量=0），设置更强的物理属性
    if (mass === 0) {
        body.type = CANNON.Body.STATIC;
        // 增加静态物体的碰撞检测精度
        body.collisionResponse = true;
        body.sleepSpeedLimit = 0.1;
        body.sleepTimeLimit = 1;
    } else {
        // 动态物体的物理属性
        body.linearDamping = 0.05;
        body.angularDamping = 0.05;
        body.sleepSpeedLimit = 0.2;
        body.sleepTimeLimit = 2;
    }
    
    return body;
}



// 添加物理调试信息
addPhysicsDebugInfo(modelId, model, body) {
    if (!this.enablePhysicsDebug) return;
    console.log(`=== 物理调试信息 - ${modelId} ===`);
    console.log(`模型位置: (${model.position.x}, ${model.position.y}, ${model.position.z})`);
    console.log(`物理体位置: (${body.position.x}, ${body.position.y}, ${body.position.z})`);
    console.log(`模型旋转: (${model.quaternion.x}, ${model.quaternion.y}, ${model.quaternion.z}, ${model.quaternion.w})`);
    console.log(`物理体旋转: (${body.quaternion.x}, ${body.quaternion.y}, ${body.quaternion.z}, ${body.quaternion.w})`);
    console.log(`质量: ${body.mass}`);
    console.log(`类型: ${body.type === CANNON.Body.STATIC ? '静态' : '动态'}`);
    
    // 计算包围盒信息（使用缓存的世界包围盒，避免每次遍历 setFromObject）
    const bbox = this.getModelWorldBBox(model);
    const size = bbox.getSize(new THREE.Vector3());
    const center = bbox.getCenter(new THREE.Vector3());
    console.log(`模型包围盒 - 尺寸: (${size.x}, ${size.y}, ${size.z}), 中心: (${center.x}, ${center.y}, ${center.z})`);
    console.log(`模型包围盒 - 最小点: (${bbox.min.x}, ${bbox.min.y}, ${bbox.min.z})`);
    console.log(`模型包围盒 - 最大点: (${bbox.max.x}, ${bbox.max.y}, ${bbox.max.z})`);
}

// 在 updatePhysics 方法中添加同步修复
updatePhysics(deltaTime) {
    if (this.physicsWorld && this.physicsEnabled) {
        const fixedTimeStep = 1/60;
        const maxSubSteps = 3;
        const clampedDeltaTime = Math.min(deltaTime, 0.1);
        
        try {
            this.physicsWorld.step(fixedTimeStep, clampedDeltaTime, maxSubSteps);

            // 角速度限制（防止过度旋转导致滚动失控）
            if (this.physicsWorld) {
                const gLimit = (this.globalAngularVelocityLimit != null) ? Number(this.globalAngularVelocityLimit) : -1;
                this.physicsWorld.bodies.forEach(body => {
                    if (!body.angularVelocity) return;
                    // 优先使用物理体或模型的专属限制，其次使用全局限制
                    let limit = (body.angularVelocityLimit != null) ? Number(body.angularVelocityLimit) : gLimit;
                    const owner = (body._ownerRef && (this.objects.get(body._ownerRef) || this.models.get(body._ownerRef))) || null;
                    if ((limit == null || limit <= 0) && owner && owner.userData && owner.userData.angularVelocityLimit != null) {
                        limit = Number(owner.userData.angularVelocityLimit);
                    }
                    if (limit == null || limit <= 0) return;
                    const w = body.angularVelocity;
                    const mag = Math.sqrt(w.x*w.x + w.y*w.y + w.z*w.z);
                    if (mag > limit) {
                        const s = limit / mag;
                        w.scale(s, w);
                    }
                });
            }
            
            // 同步物理对象和渲染对象，添加位置修正
            this.objects.forEach((object) => {
                if (object.userData && object.userData.physicsBody) {
                    const body = object.userData.physicsBody;
                    
                    // 检查并修正异常位置
                    if (this.isPhysicsBodyValid(body)) {
                        object.position.copy(body.position);
                        object.quaternion.copy(body.quaternion);
                        // 失效缓存包围盒
                        if (object.userData) object.userData.cachedBBoxWorld = null;
                        // 失效缓存包围盒
                        if (object.userData) object.userData.cachedBBoxWorld = null;
                    } else {
                        console.warn(`检测到物理体异常，重置: ${object.name || '未命名对象'}`);
                        this.resetPhysicsBody(object, body);
                    }
                }
            });
            
            // 同步GLTF模型与物理体
            this.models.forEach((model) => {
                if (model.userData && model.userData.physicsBody) {
                    const body = model.userData.physicsBody;
                    
                    if (this.isPhysicsBodyValid(body)) {
                        model.position.copy(body.position);
                        model.quaternion.copy(body.quaternion);
                        // 失效缓存包围盒
                        if (model.userData) model.userData.cachedBBoxWorld = null;
                    } else {
                        console.warn(`检测到模型物理体异常，重置: ${model.name || '未命名模型'}`);
                        this.resetPhysicsBody(model, body);
                    }
                }
            });
            
            // 更新物理约束（弹簧等）
            this.updateConstraints(clampedDeltaTime);
            
            // 触发约束破坏事件帽（逐个事件触发）
            if (this._destroyedConstraintsEvents && this._destroyedConstraintsEvents.length) {
                const runtime = this.extension && this.extension.runtime;
                const eventOpcodeId = 'threedcontainer_whenElasticConstraintDestroyed';
                if (runtime && runtime.startHats) {
                    for (const ev of this._destroyedConstraintsEvents) {
                        try {
                            runtime.startHats(eventOpcodeId);
                        } catch (e) {
                            console.warn('触发约束破坏事件失败:', e);
                        }
                    }
                }
                // 清空事件队列
                this._destroyedConstraintsEvents.length = 0;
            }
        } catch (error) {
            console.error('物理引擎更新错误:', error);
        }
    }
}

// 检查物理体是否有效
isPhysicsBodyValid(body) {
    const position = body.position;
    const velocity = body.velocity;
    
    return !(
        Math.abs(position.x) > 10000 || 
        Math.abs(position.y) > 10000 || 
        Math.abs(position.z) > 10000 ||
        Math.abs(velocity.x) > 1000 || 
        Math.abs(velocity.y) > 1000 || 
        Math.abs(velocity.z) > 1000
    );
}

// 重置物理体到安全位置
resetPhysicsBody(model, body) {
    body.position.set(0, 5, 0);
    body.velocity.set(0, 0, 0);
    body.angularVelocity.set(0, 0, 0);
    model.position.copy(body.position);
    model.quaternion.copy(body.quaternion);
}

// 添加一个修复所有物理体位置的方法
fixAllPhysicsBodies() {
    console.log('开始修复所有物理体位置...');
    
    this.objects.forEach((object, id) => {
        if (object.userData && object.userData.physicsBody) {
            this.fixPhysicsBodyAlignment(object);
        }
    });
    
    this.models.forEach((model, id) => {
        if (model.userData && model.userData.physicsBody) {
            this.fixPhysicsBodyAlignment(model);
        }
    });
    
    console.log('所有物理体位置修复完成');
}

// 预计算并缓存模型内所有网格的几何包围盒；并提供获取世界包围盒的快速方法
precomputeModelBounds(model) {
    if (!model) return;
    model.updateMatrixWorld(true);
    model.traverse((child) => {
        if (child.isMesh && child.geometry) {
            const geom = child.geometry;
            if (!geom.boundingBox) {
                geom.computeBoundingBox();
            }
            if (!geom.boundingSphere) {
                geom.computeBoundingSphere();
            }
        }
    });
    // 预先缓存一次世界包围盒
    const bbox = this.getModelWorldBBox(model);
    if (!model.userData) model.userData = {};
    model.userData.cachedBBoxWorld = bbox.clone();
}

// 快速获取模型世界包围盒（缓存）
getModelWorldBBox(model) {
    if (!model) return new THREE.Box3();
    if (model.userData && model.userData.cachedBBoxWorld) {
        // 返回副本，避免外部修改缓存对象
        return model.userData.cachedBBoxWorld.clone();
    }
    const bbox = new THREE.Box3();
    model.updateMatrixWorld(true);
    model.traverse((child) => {
        if (child.isMesh && child.geometry) {
            const geom = child.geometry;
            if (!geom.boundingBox) {
                // 仅在缺失时计算一次并缓存到几何体
                geom.computeBoundingBox();
            }
            if (geom.boundingBox) {
                const bbWorld = geom.boundingBox.clone();
                bbWorld.applyMatrix4(child.matrixWorld);
                bbox.expandByPoint(bbWorld.min);
                bbox.expandByPoint(bbWorld.max);
            }
        }
    });
    if (!model.userData) model.userData = {};
    // 缓存世界包围盒以加速后续“简单碰撞体”创建与对齐
    model.userData.cachedBBoxWorld = bbox.clone();
    return bbox;
}

// 创建简单碰撞形状（整体包围盒）
createSimpleCollisionShape(model) {
    const bbox = this.getModelWorldBBox(model);
    const size = bbox.getSize(new THREE.Vector3());
    
    // 检查包围盒是否有效
    if (bbox.isEmpty() || size.x <= 0 || size.y <= 0 || size.z <= 0) {
        console.warn('无效的包围盒，使用默认尺寸');
        return new CANNON.Box(new CANNON.Vec3(0.5, 0.5, 0.5));
    }
    
    if (this.enablePhysicsDebug) {
        console.log(`简单碰撞形状尺寸: ${size.x.toFixed(2)}, ${size.y.toFixed(2)}, ${size.z.toFixed(2)}`);
    }
    return new CANNON.Box(new CANNON.Vec3(size.x / 2, size.y / 2, size.z / 2));
}

// 创建复杂碰撞形状（遍历所有网格）
createComplexCollisionShape(model) {
    const shapes = [];
    const offsets = [];
    const orientations = [];
    
    // 确保模型的世界矩阵已更新
    model.updateMatrixWorld(true);
    
    // 获取根节点的世界变换
    const rootWorldMatrix = model.matrixWorld.clone();
    const invRootWorldMatrix = new THREE.Matrix4().copy(rootWorldMatrix).invert();
    
    console.log(`开始遍历模型网格，类型: ${model.type}`);
    
    // 递归遍历所有子对象
    model.traverse((child) => {
        if (child.isMesh && child.geometry) {
            try {
                // 确保子对象的世界矩阵已更新
                child.updateMatrixWorld(true);
                
                // 获取子网格的几何体
                const geometry = child.geometry;
                
                // 确保几何体有包围盒
                if (!geometry.boundingBox) {
                    geometry.computeBoundingBox();
                }
                
                const bbox = geometry.boundingBox.clone();
                
                // 应用子网格的世界变换到包围盒
                bbox.applyMatrix4(child.matrixWorld);
                
                // 将世界坐标转换回模型局部坐标
                bbox.applyMatrix4(invRootWorldMatrix);
                
                const size = bbox.getSize(new THREE.Vector3());
                const center = bbox.getCenter(new THREE.Vector3());
                
                // 检查包围盒是否有效
                if (size.x > 0 && size.y > 0 && size.z > 0) {
                    // 创建物理形状
                    const childShape = new CANNON.Box(new CANNON.Vec3(
                        size.x / 2,
                        size.y / 2, 
                        size.z / 2
                    ));
                    
                    // 计算偏移（相对于模型原点）
                    const offset = new CANNON.Vec3(center.x, center.y, center.z);
                    
                    // 计算旋转（将子网格的旋转从世界空间转换到模型局部空间）
                    const childWorldQuat = new THREE.Quaternion();
                    childWorldQuat.setFromRotationMatrix(child.matrixWorld);
                    
                    const rootWorldQuat = new THREE.Quaternion();
                    rootWorldQuat.setFromRotationMatrix(rootWorldMatrix);
                    
                    // 计算相对旋转
                    const relativeQuat = childWorldQuat.clone().multiply(rootWorldQuat.clone().invert());
                    
                    const orientation = new CANNON.Quaternion(
                        relativeQuat.x,
                        relativeQuat.y, 
                        relativeQuat.z,
                        relativeQuat.w
                    );
                    
                    shapes.push(childShape);
                    offsets.push(offset);
                    orientations.push(orientation);
                    
                    console.log(`添加网格碰撞形状: 尺寸(${size.x.toFixed(2)}, ${size.y.toFixed(2)}, ${size.z.toFixed(2)}), 偏移(${offset.x.toFixed(2)}, ${offset.y.toFixed(2)}, ${offset.z.toFixed(2)})`);
                }
                
            } catch (error) {
                console.warn(`处理子网格碰撞失败: ${child.name || '未命名'}, 错误: ${error.message}`);
            }
        }
    });
    
    console.log(`总共找到 ${shapes.length} 个网格碰撞形状`);
    
    if (shapes.length === 0) {
        console.warn('未找到有效的网格碰撞形状，回退到简单碰撞箱');
        return this.createSimpleCollisionShape(model);
    }
    
    // 辅助函数：检查向量是否为零
    const isZero = (vec) => vec.x === 0 && vec.y === 0 && vec.z === 0;
    
    // 辅助函数：检查四元数是否为单位四元数
    const isIdentity = (quat) => quat.x === 0 && quat.y === 0 && quat.z === 0 && quat.w === 1;
    
    if (shapes.length === 1) {
        // 只有一个形状，直接使用
        const shape = shapes[0];
        const offset = offsets[0];
        const orientation = orientations[0];
        
        // 检查是否有偏移或旋转
        if (!isZero(offset) || !isIdentity(orientation)) {
            // 如果有偏移或旋转，创建一个简单的复合对象
            return {
                isCompound: true,
                shapes: [shape],
                offsets: [offset],
                orientations: [orientation]
            };
        }
        return shape;
    } else {
        // 多个形状，创建复合形状对象
        try {
            // 创建一个自定义的复合对象，不使用 CANNON.Compound
            const compound = {
                isCompound: true,
                shapes: shapes,
                offsets: offsets,
                orientations: orientations
            };
            
            console.log(`成功创建复合碰撞形状，包含 ${shapes.length} 个子形状`);
            return compound;
        } catch (error) {
            console.warn(`创建复合形状失败: ${error.message}，使用简单碰撞箱`);
            return this.createSimpleCollisionShape(model);
        }
    }
}

// 辅助方法：检查向量是否为零


// 新增方法：从GLTF模型创建三角网格碰撞形状
createTrimeshShapeFromModel(model) {
    try {
        console.log('开始提取模型顶点数据...');
        
        const vertices = [];
        const indices = [];
        let indexOffset = 0;

        // 遍历模型的所有子网格
        model.traverse((child) => {
            if (child.isMesh && child.geometry) {
                const geometry = child.geometry;
                
                // 确保几何体有位置属性
                if (!geometry.attributes.position) {
                    console.warn('子网格没有位置属性，跳过');
                    return;
                }

                // 获取世界变换矩阵
                child.updateMatrixWorld(true);
                const worldMatrix = child.matrixWorld.clone();

                // 提取顶点数据并转换到世界坐标
                const positionAttribute = geometry.attributes.position;
                const originalVertexCount = positionAttribute.count;

                for (let i = 0; i < originalVertexCount; i++) {
                    const vertex = new THREE.Vector3();
                    vertex.fromBufferAttribute(positionAttribute, i);
                    
                    // 转换到世界坐标
                    vertex.applyMatrix4(worldMatrix);
                    
                    vertices.push(vertex.x, vertex.y, vertex.z);
                }

                // 提取索引数据
                if (geometry.index) {
                    const indexAttribute = geometry.index;
                    for (let i = 0; i < indexAttribute.count; i++) {
                        indices.push(indexAttribute.getX(i) + indexOffset);
                    }
                } else {
                    // 如果没有索引，创建三角形索引
                    for (let i = 0; i < originalVertexCount; i += 3) {
                        indices.push(i + indexOffset, i + 1 + indexOffset, i + 2 + indexOffset);
                    }
                }

                indexOffset += originalVertexCount;
            }
        });

        // 检查是否有足够的顶点数据
        if (vertices.length < 9) { // 至少需要3个顶点（9个值）
            console.warn('顶点数据不足，使用包围盒回退方案');
            return this.createFallbackShape(model);
        }

        if (indices.length < 3) {
            console.warn('索引数据不足，使用包围盒回退方案');
            return this.createFallbackShape(model);
        }

        console.log(`成功提取 ${vertices.length/3} 个顶点, ${indices.length/3} 个三角形`);

        // 转换为CANNON.js需要的格式
        const cannonVertices = [];
        for (let i = 0; i < vertices.length; i += 3) {
            cannonVertices.push(vertices[i], vertices[i + 1], vertices[i + 2]);
        }

        const cannonIndices = [];
        for (let i = 0; i < indices.length; i++) {
            cannonIndices.push(indices[i]);
        }

        // 创建三角网格形状
        const trimeshShape = new CANNON.Trimesh(cannonVertices, cannonIndices);
        
        // 优化三角网格性能
        trimeshShape.updateAABB();
        trimeshShape.updateBoundingSphereRadius();
        
        console.log('三角网格碰撞形状创建成功');
        return trimeshShape;

    } catch (error) {
        console.error('创建三角网格形状失败:', error);
        return this.createFallbackShape(model);
    }
}
createFallbackShape(model) {
    console.log('使用包围盒回退方案');
    
    const bbox = this.getModelWorldBBox(model);
    const size = bbox.getSize(new THREE.Vector3());
    
    if (bbox.isEmpty() || size.x === 0 || size.y === 0 || size.z === 0) {
        console.warn('包围盒无效，使用默认形状');
        return new CANNON.Box(new CANNON.Vec3(0.5, 0.5, 0.5));
    }
    
    return new CANNON.Box(new CANNON.Vec3(size.x / 2, size.y / 2, size.z / 2));
}

// 新增方法：优化物理性能
optimizePhysicsForMap() {
    if (!this.physicsWorld) return;
    
    // 使用更高效的宽相检测
    this.physicsWorld.broadphase = new CANNON.SAPBroadphase(this.physicsWorld);
    
    // 优化求解器设置
    this.physicsWorld.solver.iterations = 10;
    this.physicsWorld.solver.tolerance = 0.001;
    
    // 对于静态地图，启用睡眠模式
    this.physicsWorld.allowSleep = true;
    this.physicsWorld.sleepSpeedLimit = 0.1;
    this.physicsWorld.sleepTimeLimit = 1;
    
    console.log('物理引擎已优化用于地图碰撞');
}

// ========== 物理约束（弹性约束） ==========
addElasticConstraint(constraintId, modelIdA, modelIdB, options = {}) {
    try {
        // 同时支持原始几何(this.objects)与GLTF模型(this.models)
        const modelA = this.objects.get(modelIdA) || this.models.get(modelIdA);
        const modelB = this.objects.get(modelIdB) || this.models.get(modelIdB);
        if (!modelA || !modelB) {
            console.warn(`弹性约束创建失败：模型 ${modelIdA} 或 ${modelIdB} 不存在`);
            return false;
        }
        const bodyA = modelA.userData && modelA.userData.physicsBody;
        const bodyB = modelB.userData && modelB.userData.physicsBody;
        if (!bodyA || !bodyB) {
            console.warn(`弹性约束创建失败：模型 ${modelIdA} 或 ${modelIdB} 未物理化`);
            return false;
        }

        const posA = bodyA.position;
        const posB = bodyB.position;
        const dx = posB.x - posA.x;
        const dy = posB.y - posA.y;
        const dz = posB.z - posA.z;
        const dist = Math.sqrt(dx*dx + dy*dy + dz*dz) || 0.0001;

        const constraint = {
            id: String(constraintId),
            type: 'elastic',
            bodyA,
            bodyB,
            restLength: options.restLength != null ? Number(options.restLength) : dist,
            stiffness: options.stiffness != null ? Number(options.stiffness) : 50,
            damping: options.damping != null ? Number(options.damping) : 2,
            breakFactor: options.breakFactor != null ? Number(options.breakFactor) : 0.6, // 允许最大拉伸比例
            allowRotation: options.allowRotation != null ? !!options.allowRotation : true,
            cannonConstraint: null
        };

        // 记录到管理器
        this.constraints.set(String(constraintId), constraint);
        // 双向记录，便于清理
        bodyA.userData = bodyA.userData || {};
        bodyB.userData = bodyB.userData || {};
        bodyA.userData.constraints = bodyA.userData.constraints || new Map();
        bodyB.userData.constraints = bodyB.userData.constraints || new Map();
        bodyA.userData.constraints.set(String(constraintId), constraint);
        bodyB.userData.constraints.set(String(constraintId), constraint);
        console.log(`弹性约束 ${constraintId} 已创建：rest=${constraint.restLength.toFixed(3)} k=${constraint.stiffness} d=${constraint.damping} break=${constraint.breakFactor}`);
        return true;
    } catch (e) {
        console.error('创建弹性约束失败:', e);
        return false;
    }
}

removeConstraint(constraintId) {
    const id = String(constraintId);
    const c = this.constraints.get(id);
    if (!c) return false;
    try {
        if (c.cannonConstraint && this.physicsWorld) {
            try { this.physicsWorld.removeConstraint(c.cannonConstraint); } catch (e) {}
        }
        if (c.bodyA && c.bodyA.userData && c.bodyA.userData.constraints) {
            c.bodyA.userData.constraints.delete(id);
        }
        if (c.bodyB && c.bodyB.userData && c.bodyB.userData.constraints) {
            c.bodyB.userData.constraints.delete(id);
        }
        this.constraints.delete(id);
        return true;
    } catch (e) {
        console.error('移除约束失败:', e);
        return false;
    }
}

updateConstraints(deltaTime) {
    if (!this.physicsEnabled || !this.physicsWorld) return;
    const toRemove = [];
    const events = [];
    const dt = Math.max(0.0001, Number(deltaTime) || 0.016);

    this.constraints.forEach((c, id) => {
        if (c.type !== 'elastic') return;
        const bodyA = c.bodyA;
        const bodyB = c.bodyB;
        if (!bodyA || !bodyB) { toRemove.push(id); return; }

        // 方向与距离
        const dx = bodyB.position.x - bodyA.position.x;
        const dy = bodyB.position.y - bodyA.position.y;
        const dz = bodyB.position.z - bodyA.position.z;
        const dist = Math.sqrt(dx*dx + dy*dy + dz*dz) || 0.0001;
        const nx = dx / dist, ny = dy / dist, nz = dz / dist;
        const extension = dist - c.restLength;

        // 断裂检测：超出拉伸比例
        if (Math.abs(extension) > c.restLength * c.breakFactor) {
            // 记录事件并延迟移除（避免遍历中直接删除）
            events.push({
                type: 'destroyed',
                id: id,
                reason: 'stretch_limit_exceeded',
                containerId: this.containerId
            });
            toRemove.push(id);
            return;
        }

        // 计算弹簧力（胡克定律）
        const k = c.stiffness;
        const springForceMag = -k * extension;

        // 阻尼项（相对速度在约束方向上的分量）
        const dvx = bodyB.velocity.x - bodyA.velocity.x;
        const dvy = bodyB.velocity.y - bodyA.velocity.y;
        const dvz = bodyB.velocity.z - bodyA.velocity.z;
        const vrel = dvx*nx + dvy*ny + dvz*nz;
        const dampingForceMag = -c.damping * vrel;

        // 合力
        let totalMag = springForceMag + dampingForceMag;
        // 限制过大力导致发散
        const MAX_FORCE = 1e4;
        if (totalMag > MAX_FORCE) totalMag = MAX_FORCE;
        if (totalMag < -MAX_FORCE) totalMag = -MAX_FORCE;

        const fx = totalMag * nx;
        const fy = totalMag * ny;
        const fz = totalMag * nz;

        // 作用力（作用点用质心，简化）
        bodyA.applyForce(new CANNON.Vec3(-fx, -fy, -fz), bodyA.position);
        bodyB.applyForce(new CANNON.Vec3(fx, fy, fz), bodyB.position);
        if (typeof bodyA.wakeUp === 'function') bodyA.wakeUp();
        if (typeof bodyB.wakeUp === 'function') bodyB.wakeUp();

        // 如果不允许旋转，逐步阻尼角速度（简化实现）
        if (!c.allowRotation) {
            // 更强的角速度阻尼，防止链条在地面上“走路”
            bodyA.angularVelocity.scale(0.90, bodyA.angularVelocity);
            bodyB.angularVelocity.scale(0.90, bodyB.angularVelocity);
        }
    });

    // 批量移除
    for (const id of toRemove) {
        this.removeConstraint(id);
    }

    // 事件入队，供 updatePhysics 统一触发
    if (events.length) {
        this._destroyedConstraintsEvents.push(...events);
        this.lastConstraintEvent = events[events.length - 1];
    }
}

        // 动画控制方法
        playAnimation(modelId, animationName, loop = 'loop') {
            const model = this.models.get(modelId);
            if (!model || !model.userData.mixer) {
                console.warn(`模型 ${modelId} 不存在或没有动画`);
                return;
            }

            const action = model.userData.actions.get(animationName);
            if (!action) {
                console.warn(`动画 ${animationName} 不存在`);
                return;
            }

            // 停止当前动画
            if (model.userData.currentAnimation) {
                model.userData.currentAnimation.stop();
            }

            // 设置循环模式
            switch (loop) {
                case 'loop':
                    action.setLoop(THREE.LoopRepeat);
                    break;
                case 'once':
                    action.setLoop(THREE.LoopOnce);
                    action.clampWhenFinished = true;
                    break;
                case 'pingpong':
                    action.setLoop(THREE.LoopPingPong);
                    break;
            }

            action.reset();
            action.play();
            model.userData.currentAnimation = action;
        }

        stopAnimation(modelId) {
            const model = this.models.get(modelId);
            if (!model || !model.userData.mixer) {
                console.warn(`模型 ${modelId} 不存在或没有动画`);
                return;
            }

            if (model.userData.currentAnimation) {
                model.userData.currentAnimation.stop();
                model.userData.currentAnimation = null;
            }
        }

        getAnimationList(modelId) {
            const model = this.models.get(modelId);
            if (!model || !model.userData.animations) {
                return [];
            }

            return model.userData.animations.map((clip, index) => 
                clip.name || `animation_${index}`
            );
        }

        // 更新动画（在渲染循环中调用）
        updateAnimations(deltaTime) {
            this.models.forEach((model) => {
                if (model.userData.mixer) {
                    model.userData.mixer.update(deltaTime);
                }
            });
        }

        // 碰撞检测方法
        checkCollision(modelId1, modelId2) {
            const model1 = this.models.get(modelId1);
            const model2 = this.models.get(modelId2);
            
            if (!model1 || !model2) {
                console.warn(`模型 ${modelId1} 或 ${modelId2} 不存在`);
                return false;
            }

            // 如果有物理体，使用物理引擎检测
            if (model1.userData.physicsBody && model2.userData.physicsBody) {
                const body1 = model1.userData.physicsBody;
                const body2 = model2.userData.physicsBody;
                
                // 检查两个物理体是否接触
                for (let contact of this.physicsWorld.contacts) {
                    if ((contact.bi === body1 && contact.bj === body2) ||
                        (contact.bi === body2 && contact.bj === body1)) {
                        return true;
                    }
                }
                return false;
            }

            // 回退到包围盒检测（使用缓存的世界包围盒以避免每帧遍历模型层次）
            const box1 = this.getModelWorldBBox(model1);
            const box2 = this.getModelWorldBBox(model2);
            return box1.intersectsBox(box2);
        }

        // 获取模型间距离
        getModelDistance(modelId1, modelId2) {
            const model1 = this.models.get(modelId1);
            const model2 = this.models.get(modelId2);
            
            if (!model1 || !model2) {
                console.warn(`模型 ${modelId1} 或 ${modelId2} 不存在`);
                return -1;
            }

            return model1.position.distanceTo(model2.position);
        }

        // 检测模型是否在指定范围内
        checkModelInRange(modelId, x, y, z, range) {
            const model = this.models.get(modelId);
            if (!model) {
                console.warn(`模型 ${modelId} 不存在`);
                return false;
            }

            const targetPosition = new THREE.Vector3(x, y, z);
            const distance = model.position.distanceTo(targetPosition);
            return distance <= range;
        }

        // 获取所有碰撞的模型对
        getAllCollisions() {
            const collisions = [];
            const modelIds = Array.from(this.models.keys());
            
            for (let i = 0; i < modelIds.length; i++) {
                for (let j = i + 1; j < modelIds.length; j++) {
                    if (this.checkCollision(modelIds[i], modelIds[j])) {
                        collisions.push({
                            model1: modelIds[i],
                            model2: modelIds[j]
                        });
                    }
                }
            }
            
            return collisions;
        }

        // 设置碰撞回调
        setCollisionCallback(modelId1, modelId2, callback) {
            if (!this.collisionCallbacks) {
                this.collisionCallbacks = new Map();
            }
            
            const key = `${modelId1}_${modelId2}`;
            const reverseKey = `${modelId2}_${modelId1}`;
            
            this.collisionCallbacks.set(key, callback);
            this.collisionCallbacks.set(reverseKey, callback);
        }

        // 更新碰撞检测（在渲染循环中调用）
        updateCollisionDetection() {
            if (!this.collisionCallbacks) return;
            
            this.collisionCallbacks.forEach((callback, key) => {
                const [modelId1, modelId2] = key.split('_');
                if (this.checkCollision(modelId1, modelId2)) {
                    callback(modelId1, modelId2);
                }
            });
        }

        // 设置模型位置
        setModelPosition(modelId, x, y, z) {
            const model = this.models.get(modelId) || this.objects.get(modelId);
            if (model) {
                model.position.set(parseFloat(x), parseFloat(y), parseFloat(z));
                
                // 失效缓存的世界包围盒（避免后续使用过期尺寸）
                if (model.userData) model.userData.cachedBBoxWorld = null;

                // 如果有物理体，同步更新物理体位置
                if (model.userData && model.userData.physicsBody) {
                    model.userData.physicsBody.position.set(parseFloat(x), parseFloat(y), parseFloat(z));
                }
            }
        }

        // 设置模型旋转
        setModelRotation(modelId, x, y, z) {
            const model = this.models.get(modelId) || this.objects.get(modelId);
            if (model) {
                model.rotation.set(
                    THREE.MathUtils.degToRad(parseFloat(x)),
                    THREE.MathUtils.degToRad(parseFloat(y)),
                    THREE.MathUtils.degToRad(parseFloat(z))
                );
                
                // 失效缓存的世界包围盒
                if (model.userData) model.userData.cachedBBoxWorld = null;

                // 如果有物理体，同步更新物理体旋转
                if (model.userData && model.userData.physicsBody) {
                    model.userData.physicsBody.quaternion.setFromEuler(
                        THREE.MathUtils.degToRad(parseFloat(x)),
                        THREE.MathUtils.degToRad(parseFloat(y)),
                        THREE.MathUtils.degToRad(parseFloat(z))
                    );
                }
            }
        }

        // 设置模型缩放
        setModelScale(modelId, x, y, z) {
            const model = this.models.get(modelId) || this.objects.get(modelId);
            if (model) {
                model.scale.set(parseFloat(x), parseFloat(y), parseFloat(z));
                // 失效缓存的世界包围盒
                if (model.userData) model.userData.cachedBBoxWorld = null;
            }
        }

        // 设置模型渲面
        setModelRenderSide(modelId, side) {
            const model = this.models.get(modelId) || this.objects.get(modelId);
            if (model) {
                let sideValue;
                switch (side) {
                    case '正面':
                        sideValue = THREE.FrontSide;
                        break;
                    case '反面':
                        sideValue = THREE.BackSide;
                        break;
                    case '双面':
                        sideValue = THREE.DoubleSide;
                        break;
                    default:
                        sideValue = THREE.FrontSide;
                }

                // 递归设置所有材质的side属性
                model.traverse((child) => {
                    if (child.material) {
                        if (Array.isArray(child.material)) {
                            child.material.forEach(mat => {
                                mat.side = sideValue;
                                mat.needsUpdate = true;
                            });
                        } else {
                            child.material.side = sideValue;
                            child.material.needsUpdate = true;
                        }
                    }
                });
            }
        }

        // 显示/隐藏全局碰撞箱
// 改进的碰撞箱显示方法
showCollisionBoxes(show) {
    this.showingCollisionBoxes = show;
    
    if (show) {
        console.log('显示所有碰撞箱...');
        
        // 显示所有物理体的碰撞箱
        this.models.forEach((model, modelId) => {
            if (model.userData.physicsBody) {
                this.createCollisionBoxVisualization(modelId, model);
            }
        });
        
        this.objects.forEach((object, objectId) => {
            if (object.userData.physicsBody) {
                this.createCollisionBoxVisualization(objectId, object);
            }
        });
        
        console.log(`总共显示了 ${this.collisionBoxes.size} 个碰撞箱`);
    } else {
        // 隐藏所有碰撞箱
        this.collisionBoxes.forEach((boxGroup, id) => {
            this.scene.remove(boxGroup);
        });
        this.collisionBoxes.clear();
        console.log('隐藏所有碰撞箱');
    }
}

        // 创建碰撞箱可视化
// 创建碰撞箱可视化
createCollisionBoxVisualization(id, model) {
    if (!model.userData.physicsBody) return;
    
    const body = model.userData.physicsBody;
    const boxGroup = new THREE.Group();
    
    // 不同颜色的材质
    const wireframeMaterial = new THREE.LineBasicMaterial({ 
        color: 0x00ff00, // 绿色 - 包围盒
        transparent: true,
        opacity: 0.8
    });
    
    const trimeshMaterial = new THREE.LineBasicMaterial({ 
        color: 0xff0000, // 红色 - 三角网格
        transparent: true,
        opacity: 0.6
    });
    
    console.log(`为 ${id} 创建碰撞箱可视化，形状数量: ${body.shapes ? body.shapes.length : 1}`);
    
    // 计算一次物理体的世界位姿
    const bodyPos = new THREE.Vector3(body.position.x, body.position.y, body.position.z);
    const bodyQuat = new THREE.Quaternion(body.quaternion.x, body.quaternion.y, body.quaternion.z, body.quaternion.w);
    
    // 检查是否是复杂碰撞体（有多个形状）
    if (body.shapes && body.shapes.length > 0) {
        // 遍历所有形状
        for (let i = 0; i < body.shapes.length; i++) {
            const shape = body.shapes[i];
            const shapeOffset = body.shapeOffsets ? body.shapeOffsets[i] : new CANNON.Vec3(0, 0, 0);
            const shapeOrientation = body.shapeOrientations ? body.shapeOrientations[i] : new CANNON.Quaternion(0, 0, 0, 1);
            
            const material = shape instanceof CANNON.Trimesh ? trimeshMaterial : wireframeMaterial;
            
            // 计算世界坐标中的位置和旋转（与 cannon-es 的公式一致）
            const offset3 = new THREE.Vector3(shapeOffset.x, shapeOffset.y, shapeOffset.z);
            const worldOffset = offset3.clone().applyQuaternion(bodyQuat);
            const worldPos = bodyPos.clone().add(worldOffset);
            const orientQ = new THREE.Quaternion(shapeOrientation.x, shapeOrientation.y, shapeOrientation.z, shapeOrientation.w);
            const worldQuat = bodyQuat.clone().multiply(orientQ);
            
            // 用世界坐标/旋转来渲染线框，避免父组叠加造成偏差
            this.createShapeWireframe(shape, new CANNON.Vec3(worldPos.x, worldPos.y, worldPos.z), new CANNON.Quaternion(worldQuat.x, worldQuat.y, worldQuat.z, worldQuat.w), material, boxGroup, i);
            console.log(`形状[${i}] worldPos: (${worldPos.x.toFixed(2)}, ${worldPos.y.toFixed(2)}, ${worldPos.z.toFixed(2)})`);
        }
    } else if (body.shape) {
        // 单个形状
        const worldPos = bodyPos.clone();
        const worldQuat = bodyQuat.clone();
        this.createShapeWireframe(body.shape, new CANNON.Vec3(worldPos.x, worldPos.y, worldPos.z), new CANNON.Quaternion(worldQuat.x, worldQuat.y, worldQuat.z, worldQuat.w), 
                                wireframeMaterial, boxGroup, 0);
    }
    
    // 组本身不应用物理体的位姿（避免父子变换叠加误差），所有子线框都使用世界坐标
    boxGroup.position.set(0, 0, 0);
    boxGroup.quaternion.set(0, 0, 0, 1);
    
    this.scene.add(boxGroup);
    this.collisionBoxes.set(id, boxGroup);
    
    console.log(`碰撞箱组加入场景（世界坐标渲染），子元素数量: ${boxGroup.children.length}`);
}

// 改进的 createShapeWireframe 方法
createShapeWireframe(shape, offset, orientation, material, boxGroup) {
    let geometry;
    
    if (shape instanceof CANNON.Box) {
        // 创建盒子线框
        const size = shape.halfExtents;
        geometry = new THREE.BoxGeometry(size.x * 2, size.y * 2, size.z * 2);
        const edges = new THREE.EdgesGeometry(geometry);
        const wireframe = new THREE.LineSegments(edges, material);
        
        // 应用偏移和旋转
        wireframe.position.set(offset.x, offset.y, offset.z);
        wireframe.quaternion.set(orientation.x, orientation.y, orientation.z, orientation.w);
        
        boxGroup.add(wireframe);
        
    } else if (shape instanceof CANNON.Sphere) {
        // 创建球体线框
        geometry = new THREE.SphereGeometry(shape.radius, 16, 12);
        const edges = new THREE.EdgesGeometry(geometry);
        const wireframe = new THREE.LineSegments(edges, material);
        
        // 应用偏移
        wireframe.position.set(offset.x, offset.y, offset.z);
        
        boxGroup.add(wireframe);
        
    } else if (shape instanceof CANNON.ConvexPolyhedron) {
        // 创建凸包线框：根据顶点和面生成边
        const verts = shape.vertices || [];
        const faces = shape.faces || [];
        const edges = new Set();
        const key = (a, b) => a < b ? `${a}-${b}` : `${b}-${a}`;
        for (const face of faces) {
            for (let i = 0; i < face.length; i++) {
                const a = face[i];
                const b = face[(i + 1) % face.length];
                edges.add(key(a, b));
            }
        }
        const positions = [];
        edges.forEach(edgeStr => {
            const [ai, bi] = edgeStr.split('-').map(n => parseInt(n, 10));
            const av = verts[ai];
            const bv = verts[bi];
            if (av && bv) {
                positions.push(av.x, av.y, av.z, bv.x, bv.y, bv.z);
            }
        });
        const lineGeom = new THREE.BufferGeometry();
        lineGeom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        const wireframe = new THREE.LineSegments(lineGeom, material);
        wireframe.position.set(offset.x, offset.y, offset.z);
        wireframe.quaternion.set(orientation.x, orientation.y, orientation.z, orientation.w);
        boxGroup.add(wireframe);
        
    } else if (shape instanceof CANNON.Trimesh) {
        // 创建三角网格线框 - 简化显示，使用包围盒
        console.log(`为三角网格创建简化碰撞箱显示`);
        
        // 计算三角网格的AABB（cannon-es：通过 updateAABB 后读取 shape.aabb）
        shape.updateAABB();
        const aabb = shape.aabb;
        
        // cannon-es 的 AABB 没有 getExtents/getCenter；手动计算尺寸与中心
        const min = aabb.lowerBound;
        const max = aabb.upperBound;
        const sizeX = Math.max(0.0001, max.x - min.x);
        const sizeY = Math.max(0.0001, max.y - min.y);
        const sizeZ = Math.max(0.0001, max.z - min.z);
        
        // 创建包围盒线框
        geometry = new THREE.BoxGeometry(sizeX, sizeY, sizeZ);
        const edges = new THREE.EdgesGeometry(geometry);
        const wireframe = new THREE.LineSegments(edges, material);
        
        // 计算中心点偏移
        const centerX = (min.x + max.x) / 2;
        const centerY = (min.y + max.y) / 2;
        const centerZ = (min.z + max.z) / 2;
        
        wireframe.position.set(
            offset.x + centerX,
            offset.y + centerY, 
            offset.z + centerZ
        );
        wireframe.quaternion.set(orientation.x, orientation.y, orientation.z, orientation.w);
        
        boxGroup.add(wireframe);
    }
}
// 在 ThreeSceneManager 类中添加调试方法
checkPhysicsCollision() {
    if (!this.physicsWorld) return;
    
    console.log('=== 物理世界状态检查 ===');
    console.log(`物理世界中的物体数量: ${this.physicsWorld.bodies.length}`);
    console.log(`重力: (${this.physicsWorld.gravity.x}, ${this.physicsWorld.gravity.y}, ${this.physicsWorld.gravity.z})`);
    
    // 检查所有物理体
    this.physicsWorld.bodies.forEach((body, index) => {
        console.log(`物理体 ${index}:`);
        console.log(`  - 位置: (${body.position.x.toFixed(2)}, ${body.position.y.toFixed(2)}, ${body.position.z.toFixed(2)})`);
        console.log(`  - 质量: ${body.mass}`);
        console.log(`  - 类型: ${body.type === CANNON.Body.STATIC ? '静态' : '动态'}`);
        console.log(`  - 形状数量: ${body.shapes ? body.shapes.length : 1}`);
        console.log(`  - 是否睡眠: ${body.sleepState}`);
    });
}

// 在 updatePhysics 方法中添加碰撞检测日志
updatePhysics(deltaTime) {
    if (this.physicsWorld && this.physicsEnabled) {
        const fixedTimeStep = 1/60;
        const maxSubSteps = 3;
        const clampedDeltaTime = Math.min(deltaTime, 0.1);
        
        try {
            // 保存当前接触点数量用于调试
            const contactCountBefore = this.physicsWorld.contacts.length;
            
            this.physicsWorld.step(fixedTimeStep, clampedDeltaTime, maxSubSteps);
            
            // 如果有新的接触点，记录调试信息
            if (this.physicsWorld.contacts.length > contactCountBefore) {
                //console.log(`检测到 ${this.physicsWorld.contacts.length - contactCountBefore} 个新接触点`);
            }
            
            // 同步物理对象和渲染对象
            this.objects.forEach((object) => {
                if (object.userData && object.userData.physicsBody) {
                    const body = object.userData.physicsBody;
                    
                    if (this.isPhysicsBodyValid(body)) {
                        object.position.copy(body.position);
                        object.quaternion.copy(body.quaternion);
                    } else {
                        console.warn(`检测到物理体异常，重置: ${object.name || '未命名对象'}`);
                        this.resetPhysicsBody(object, body);
                    }
                }
            });
            
            // 同步GLTF模型与物理体
            this.models.forEach((model) => {
                if (model.userData && model.userData.physicsBody) {
                    const body = model.userData.physicsBody;
                    
                    if (this.isPhysicsBodyValid(body)) {
                        // 注意：静态物体不应该同步位置，因为它们不应该移动
                        if (body.type !== CANNON.Body.STATIC) {
                            model.position.copy(body.position);
                            model.quaternion.copy(body.quaternion);
                            // 失效缓存包围盒
                            if (model.userData) model.userData.cachedBBoxWorld = null;
                        }
                    } else {
                        console.warn(`检测到模型物理体异常，重置: ${model.name || '未命名模型'}`);
                        this.resetPhysicsBody(model, body);
                    }
                }
            });

            // 更新物理约束（弹簧等）
            this.updateConstraints(clampedDeltaTime);

            // 触发约束破坏事件帽（逐个事件触发）
            if (this._destroyedConstraintsEvents && this._destroyedConstraintsEvents.length) {
                const runtime = this.extension && this.extension.runtime;
                const eventOpcodeId = 'threedcontainer_whenElasticConstraintDestroyed';
                if (runtime && runtime.startHats) {
                    for (const ev of this._destroyedConstraintsEvents) {
                        try {
                            runtime.startHats(eventOpcodeId);
                        } catch (e) {
                            console.warn('触发约束破坏事件失败:', e);
                        }
                    }
                }
                // 清空事件队列
                this._destroyedConstraintsEvents.length = 0;
            }
        } catch (error) {
            console.error('物理引擎更新错误:', error);
        }
    }
}
// 创建形状线框的辅助方法
// 兼容旧版：本方法使用 body.shapeOffsets/body.shapeOrientations 的局部坐标渲染，仅保留为参考；当前未调用
createShapeWireframeLegacyLocal(shape, body, index, wireframeMaterial, boxGroup) {
    let geometry;
    
    if (shape instanceof CANNON.Box) {
        const size = shape.halfExtents;
        geometry = new THREE.BoxGeometry(size.x * 2, size.y * 2, size.z * 2);
        const edges = new THREE.EdgesGeometry(geometry);
        const wireframe = new THREE.LineSegments(edges, wireframeMaterial);
        if (body.shapeOffsets && body.shapeOffsets[index]) {
            const offset = body.shapeOffsets[index];
            wireframe.position.set(offset.x, offset.y, offset.z);
        }
        if (body.shapeOrientations && body.shapeOrientations[index]) {
            const orientation = body.shapeOrientations[index];
            wireframe.quaternion.set(orientation.x, orientation.y, orientation.z, orientation.w);
        }
        boxGroup.add(wireframe);
    } else if (shape instanceof CANNON.Sphere) {
        geometry = new THREE.SphereGeometry(shape.radius, 16, 12);
        const edges = new THREE.EdgesGeometry(geometry);
        const wireframe = new THREE.LineSegments(edges, wireframeMaterial);
        if (body.shapeOffsets && body.shapeOffsets[index]) {
            const offset = body.shapeOffsets[index];
            wireframe.position.set(offset.x, offset.y, offset.z);
        }
        boxGroup.add(wireframe);
    }
}

        // 取消模型物理化
        removeModelPhysics(modelId) {
            const model = this.models.get(modelId) || this.objects.get(modelId);
            if (!model) {
                console.warn(`模型 ${modelId} 不存在`);
                return;
            }

            // 移除物理体
            if (model.userData.physicsBody) {
                this.physicsWorld.removeBody(model.userData.physicsBody);
                model.userData.physicsBody = null;
                
                // 如果正在显示碰撞箱，也要移除对应的可视化
                if (this.showingCollisionBoxes && this.collisionBoxes.has(modelId)) {
                    const boxGroup = this.collisionBoxes.get(modelId);
                    this.scene.remove(boxGroup);
                    this.collisionBoxes.delete(modelId);
                }
                
                console.log(`已取消模型 ${modelId} 的物理化`);
            } else {
                console.warn(`模型 ${modelId} 没有物理体`);
            }
        }

        // 获取模型位置
        getModelPosition(modelId) {
            const model = this.models.get(modelId) || this.objects.get(modelId);
            if (model) {
                return {
                    x: model.position.x,
                    y: model.position.y,
                    z: model.position.z
                };
            }
            return { x: 0, y: 0, z: 0 };
        }

        // 获取模型旋转
        getModelRotation(modelId) {
            const model = this.models.get(modelId) || this.objects.get(modelId);
            if (model) {
                return {
                    x: THREE.MathUtils.radToDeg(model.rotation.x),
                    y: THREE.MathUtils.radToDeg(model.rotation.y),
                    z: THREE.MathUtils.radToDeg(model.rotation.z)
                };
            }
            return { x: 0, y: 0, z: 0 };
        }

        // 获取模型缩放
        getModelScale(modelId) {
            const model = this.models.get(modelId) || this.objects.get(modelId);
            if (model) {
                return {
                    x: model.scale.x,
                    y: model.scale.y,
                    z: model.scale.z
                };
            }
            return { x: 1, y: 1, z: 1 };
        }

        dispose() {
            // 清理所有3D对象
            this.objects.forEach((object, id) => {
                this.scene.remove(object);
                if (object.geometry) object.geometry.dispose();
                if (object.material) {
                    if (Array.isArray(object.material)) {
                        object.material.forEach(mat => mat.dispose());
                    } else {
                        object.material.dispose();
                    }
                }
            });
            this.objects.clear();
            
            // 清理模型
            this.models.forEach((model, id) => {
                this.scene.remove(model);
                if (model.geometry) model.geometry.dispose();
                if (model.material) {
                    if (Array.isArray(model.material)) {
                        model.material.forEach(mat => mat.dispose());
                    } else {
                        model.material.dispose();
                    }
                }
            });
            this.models.clear();
            
            // 清理灯光
            this.lights.forEach((light, id) => {
                this.scene.remove(light);
                // 如果是聚光灯，也要移除目标对象
                if (light instanceof THREE.SpotLight && light.target) {
                    this.scene.remove(light.target);
                }
            });
            this.lights.clear();
            
            // 清理粒子
            this.particles.forEach((particle, id) => {
                this.scene.remove(particle);
                if (particle.geometry) particle.geometry.dispose();
                if (particle.material) particle.material.dispose();
            });
            this.particles.clear();
            
            // 清理碰撞箱可视化
            this.collisionBoxes.forEach((boxGroup, id) => {
                this.scene.remove(boxGroup);
                boxGroup.traverse((child) => {
                    if (child.geometry) child.geometry.dispose();
                    if (child.material) child.material.dispose();
                });
            });
            this.collisionBoxes.clear();
            
            // 清理渲染器
            if (this.renderer) {
                // 从 DOM 中移除 canvas 元素
                if (this.renderer.domElement && this.renderer.domElement.parentNode) {
                    this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
                }
                this.renderer.dispose();
                this.renderer = null;
            }
            
            // 清理物理世界
            if (this.physicsWorld) {
                this.physicsWorld = null;
            }
            
            // 清理场景
            if (this.scene) {
                this.scene.clear();
                this.scene = null;
            }
            
            console.log(`容器 ${this.containerId} 资源已清理`);
        }

    setSize(width, height) {
        if (this.renderer && this.camera) {
            this.renderer.setSize(width, height);
            this.camera.aspect = width / height;
            this.camera.updateProjectionMatrix();
            
            // 同步更新滤镜系统分辨率
            if (this.composer) {
                this.composer.setSize(width, height);
                console.log('滤镜分辨率已更新:', width, 'x', height);
            }
        }
    }

    // 初始化滤镜系统
    initializeFilters() {
        if (!this.renderer || !this.scene || !this.camera) {
            console.warn('无法初始化滤镜系统：渲染器、场景或相机未准备就绪');
            return;
        }

        // 检查必需的 THREE.js 组件是否可用
        if (!window.THREE) {
            console.error('THREE.js 未加载');
            return;
        }

        // 添加材质安全检查补丁
        const originalTraverse = THREE.Object3D.prototype.traverse;
        THREE.Object3D.prototype.traverse = function(callback) {
            try {
                return originalTraverse.call(this, function(object) {
                    try {
                        callback(object);
                    } catch (error) {
                        if (error.message && error.message.includes('isMeshStandardMaterial')) {
                            console.warn('材质访问错误已忽略:', error.message);
                            return;
                        }
                        throw error;
                    }
                });
            } catch (error) {
                console.error('traverse错误:', error);
            }
        };

        // 如果滤镜组件未加载，定义内联版本
        this.ensureFilterComponents();

        try {
            // 创建 EffectComposer
            this.composer = new THREE.EffectComposer(this.renderer);
            
            // 创建基础渲染通道
            this.renderPass = new THREE.RenderPass(this.scene, this.camera);
            // 如果没有滤镜，RenderPass应该渲染到屏幕
            this.renderPass.renderToScreen = true;
            this.composer.addPass(this.renderPass);
            
            // 确保composer尺寸与renderer一致，避免白屏或尺寸错配
            if (this.renderer.getSize) {
                const size = new THREE.Vector2();
                this.renderer.getSize(size);
                this.composer.setSize(size.x, size.y);
            } else if (this.renderer.domElement) {
                // 使用canvas的实际渲染尺寸，而不是CSS尺寸
                const canvas = this.renderer.domElement;
                const width = canvas.width || canvas.clientWidth || 480;
                const height = canvas.height || canvas.clientHeight || 360;
                this.composer.setSize(width, height);
            }
            
            console.log('滤镜系统初始化成功');
            console.log('滤镜分辨率:', this.composer.renderTarget1.width, 'x', this.composer.renderTarget1.height);
            console.log('渲染器分辨率:', this.renderer.domElement.width, 'x', this.renderer.domElement.height);
        } catch (error) {
            console.error('滤镜系统初始化失败:', error);
            // 清理失败的组件
            this.composer = null;
            this.renderPass = null;
        }
    }

    // 确保滤镜组件可用
    ensureFilterComponents() {
        // 定义 EffectComposer
        if (!THREE.EffectComposer) {
            THREE.EffectComposer = function(renderer, renderTarget) {
                this.renderer = renderer;
                
                // 获取设备像素比，但在TurboWarp环境中限制为1倍以避免模糊
                const pixelRatio = 1; // 在TurboWarp中使用1倍像素比，避免分辨率不匹配
                
                // 获取渲染器的实际尺寸
                let actualWidth, actualHeight;
                if (renderTarget) {
                    actualWidth = renderTarget.width;
                    actualHeight = renderTarget.height;
                } else if (renderer.getSize) {
                    const size = new THREE.Vector2();
                    renderer.getSize(size);
                    actualWidth = size.x;
                    actualHeight = size.y;
                } else if (renderer.domElement) {
                    actualWidth = renderer.domElement.width || renderer.domElement.clientWidth || 480;
                    actualHeight = renderer.domElement.height || renderer.domElement.clientHeight || 360;
                } else {
                    actualWidth = 480;
                    actualHeight = 360;
                }
                
                const width = Math.floor(actualWidth * pixelRatio);
                const height = Math.floor(actualHeight * pixelRatio);
                
                this.renderTarget1 = renderTarget || new THREE.WebGLRenderTarget(width, height, {
                    minFilter: THREE.LinearFilter,
                    magFilter: THREE.LinearFilter,
                    format: THREE.RGBAFormat,
                    stencilBuffer: false
                    // 移除高级特性以确保兼容性和清晰度
                });
                this.renderTarget2 = this.renderTarget1.clone();
                this.writeBuffer = this.renderTarget1;
                this.readBuffer = this.renderTarget2;
                this.passes = [];
                this.copyPass = null; // 延迟创建
                this.pixelRatio = pixelRatio;
            };

            THREE.EffectComposer.prototype = {
                addPass: function(pass) {
                    this.passes.push(pass);
                    pass.setSize(this.renderTarget1.width, this.renderTarget1.height);
                },
                removePass: function(pass) {
                    const index = this.passes.indexOf(pass);
                    if (index !== -1) {
                        this.passes.splice(index, 1);
                    }
                },
                render: function(delta) {
                    let maskActive = false;
                    for (let i = 0; i < this.passes.length; i++) {
                        const pass = this.passes[i];
                        if (pass.enabled === false) continue;
                        
                        pass.render(this.renderer, this.writeBuffer, this.readBuffer, delta, maskActive);
                        
                        if (pass.needsSwap) {
                            if (maskActive) {
                                // 延迟创建 copyPass
                                if (!this.copyPass && THREE.ShaderPass && THREE.CopyShader) {
                                    this.copyPass = new THREE.ShaderPass(THREE.CopyShader);
                                }
                                if (this.copyPass) {
                                    const context = this.renderer.context;
                                    context.stencilFunc(context.NOTEQUAL, 1, 0xffffffff);
                                    this.copyPass.render(this.renderer, this.writeBuffer, this.readBuffer, delta);
                                    context.stencilFunc(context.EQUAL, 1, 0xffffffff);
                                }
                            }
                            this.swapBuffers();
                        }
                    }
                },
                swapBuffers: function() {
                    const tmp = this.readBuffer;
                    this.readBuffer = this.writeBuffer;
                    this.writeBuffer = tmp;
                },
                setSize: function(width, height) {
                    // 在TurboWarp环境中直接使用传入的尺寸，避免分辨率不匹配
                    this.renderTarget1.setSize(width, height);
                    this.renderTarget2.setSize(width, height);
                    for (let i = 0; i < this.passes.length; i++) {
                        this.passes[i].setSize(width, height);
                    }
                }
            };
        }

        // 定义 RenderPass
        if (!THREE.RenderPass) {
            THREE.RenderPass = function(scene, camera, overrideMaterial, clearColor, clearAlpha) {
                this.scene = scene;
                this.camera = camera;
                this.overrideMaterial = overrideMaterial;
                this.clearColor = clearColor;
                this.clearAlpha = clearAlpha !== undefined ? clearAlpha : 0;
                this.clear = true;
                this.clearDepth = false;
                this.needsSwap = false;
            };

            THREE.RenderPass.prototype = {
                render: function(renderer, writeBuffer, readBuffer, delta, maskActive) {
                    const oldAutoClear = renderer.autoClear;
                    renderer.autoClear = false;
                    
                    this.scene.overrideMaterial = this.overrideMaterial;
                    
                    let oldClearColor, oldClearAlpha;
                    if (this.clearColor) {
                        oldClearColor = renderer.getClearColor().getHex();
                        oldClearAlpha = renderer.getClearAlpha();
                        renderer.setClearColor(this.clearColor, this.clearAlpha);
                    }
                    
                    if (this.clearDepth) {
                        renderer.clearDepth();
                    }
                    
                    renderer.setRenderTarget(this.renderToScreen ? null : readBuffer);
                    if (this.clear) renderer.clear();
                    renderer.render(this.scene, this.camera);
                    
                    if (this.clearColor) {
                        renderer.setClearColor(oldClearColor, oldClearAlpha);
                    }
                    
                    this.scene.overrideMaterial = null;
                    renderer.autoClear = oldAutoClear;
                },
                setSize: function(width, height) {}
            };
        }

        // 定义 ShaderPass
        if (!THREE.ShaderPass) {
            // 简单的 uniforms 克隆函数
            const cloneUniforms = function(uniforms) {
                const cloned = {};
                for (const key in uniforms) {
                    const uniform = uniforms[key];
                    cloned[key] = { value: uniform.value };
                }
                return cloned;
            };

            THREE.ShaderPass = function(shader, textureID) {
                this.textureID = textureID !== undefined ? textureID : "tDiffuse";
                if (shader instanceof THREE.ShaderMaterial) {
                    this.uniforms = shader.uniforms;
                    this.material = shader;
                } else if (shader) {
                    this.uniforms = cloneUniforms(shader.uniforms);
                    this.material = new THREE.ShaderMaterial({
                        defines: Object.assign({}, shader.defines),
                        uniforms: this.uniforms,
                        vertexShader: shader.vertexShader,
                        fragmentShader: shader.fragmentShader
                    });
                } else {
                    console.error('ShaderPass: 无效的shader参数');
                    this.material = new THREE.MeshBasicMaterial();
                    this.uniforms = {};
                }
                this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
                this.scene = new THREE.Scene();
                
                // 兼容不同版本的Three.js - PlaneBufferGeometry在新版本中被重命名为PlaneGeometry
                let planeGeometry;
                try {
                    if (THREE.PlaneGeometry) {
                        planeGeometry = new THREE.PlaneGeometry(2, 2);
                    } else if (THREE.PlaneBufferGeometry) {
                        planeGeometry = new THREE.PlaneBufferGeometry(2, 2);
                    } else {
                        console.error('无法找到PlaneGeometry或PlaneBufferGeometry');
                        return;
                    }
                } catch (error) {
                    console.error('创建平面几何体失败:', error);
                    return;
                }
                
                this.quad = new THREE.Mesh(planeGeometry, this.material);
                this.quad.frustumCulled = false;
                this.scene.add(this.quad);
            };

            THREE.ShaderPass.prototype = {
                render: function(renderer, writeBuffer, readBuffer, delta, maskActive) {
                    if (this.uniforms && this.uniforms[this.textureID]) {
                        this.uniforms[this.textureID].value = readBuffer.texture;
                    }
                    if (this.material && this.quad) {
                        this.quad.material = this.material;
                    }
                    if (this.renderToScreen) {
                        renderer.setRenderTarget(null);
                        renderer.render(this.scene, this.camera);
                    } else {
                        renderer.setRenderTarget(writeBuffer);
                        if (this.clear) renderer.clear();
                        renderer.render(this.scene, this.camera);
                    }
                },
                setSize: function(width, height) {}
            };
        }

        // 定义 CopyShader
        if (!THREE.CopyShader) {
            THREE.CopyShader = {
                uniforms: {
                    "tDiffuse": { value: null },
                    "opacity": { value: 1.0 }
                },
                vertexShader: `
                    varying vec2 vUv;
                    void main() {
                        vUv = uv;
                        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                    }
                `,
                fragmentShader: `
                    uniform float opacity;
                    uniform sampler2D tDiffuse;
                    varying vec2 vUv;
                    void main() {
                        vec4 texel = texture2D(tDiffuse, vUv);
                        gl_FragColor = opacity * texel;
                    }
                `
            };
        }
    }

    // 创建复古滤镜
    createSepiaFilter(intensity = 1.0) {
        if (!window.THREE.ShaderPass) {
            console.error('ShaderPass 不可用');
            return null;
        }

        const sepiaShader = {
            uniforms: {
                tDiffuse: { value: null },
                amount: { value: intensity }
            },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform sampler2D tDiffuse;
                uniform float amount;
                varying vec2 vUv;
                void main() {
                    vec4 color = texture2D(tDiffuse, vUv);
                    vec3 c = color.rgb;
                    color.r = dot(c, vec3(.393, .769, .189));
                    color.g = dot(c, vec3(.349, .686, .168));
                    color.b = dot(c, vec3(.272, .534, .131));
                    gl_FragColor = vec4(mix(c, color.rgb, amount), color.a);
                }
            `
        };

        return new THREE.ShaderPass(sepiaShader);
    }

    // 创建灰度滤镜
    createGrayscaleFilter(intensity = 1.0) {
        if (!window.THREE.ShaderPass) {
            console.error('ShaderPass 不可用');
            return null;
        }

        const grayscaleShader = {
            uniforms: {
                tDiffuse: { value: null },
                amount: { value: intensity }
            },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform sampler2D tDiffuse;
                uniform float amount;
                varying vec2 vUv;
                void main() {
                    vec4 color = texture2D(tDiffuse, vUv);
                    float gray = dot(color.rgb, vec3(0.299, 0.587, 0.114));
                    gl_FragColor = vec4(mix(color.rgb, vec3(gray), amount), color.a);
                }
            `
        };

        return new THREE.ShaderPass(grayscaleShader);
    }

    // 创建复古滤镜
    createVintageFilter(intensity = 1.0) {
        if (!window.THREE.ShaderPass) {
            console.error('ShaderPass 不可用');
            return null;
        }

        const vintageShader = {
            uniforms: {
                tDiffuse: { value: null },
                amount: { value: intensity }
            },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform sampler2D tDiffuse;
                uniform float amount;
                varying vec2 vUv;
                void main() {
                    vec4 color = texture2D(tDiffuse, vUv);
                    vec3 c = color.rgb;
                    
                    // 复古色调调整
                    c.r = c.r * 0.9 + 0.1;
                    c.g = c.g * 0.8 + 0.05;
                    c.b = c.b * 0.6;
                    
                    // 添加暖色调
                    c.r += 0.1;
                    c.g += 0.05;
                    
                    gl_FragColor = vec4(mix(color.rgb, c, amount), color.a);
                }
            `
        };

        return new THREE.ShaderPass(vintageShader);
    }

    // 创建黑金滤镜
    createBlackGoldFilter(intensity = 1.0) {
        if (!window.THREE.ShaderPass) {
            console.error('ShaderPass 不可用');
            return null;
        }

        const blackGoldShader = {
            uniforms: {
                tDiffuse: { value: null },
                amount: { value: intensity }
            },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform sampler2D tDiffuse;
                uniform float amount;
                varying vec2 vUv;
                void main() {
                    vec4 color = texture2D(tDiffuse, vUv);
                    vec3 c = color.rgb;
                    
                    // 计算亮度
                    float luminance = dot(c, vec3(0.299, 0.587, 0.114));
                    
                    // 黑金效果
                    vec3 blackGold = vec3(0.0);
                    if (luminance > 0.3) {
                        blackGold = vec3(luminance * 1.2, luminance * 0.8, 0.0);
                    }
                    
                    gl_FragColor = vec4(mix(color.rgb, blackGold, amount), color.a);
                }
            `
        };

        return new THREE.ShaderPass(blackGoldShader);
    }

    // 创建鲜艳滤镜
    createVividFilter(intensity = 1.0) {
        if (!window.THREE.ShaderPass) {
            console.error('ShaderPass 不可用');
            return null;
        }

        const vividShader = {
            uniforms: {
                tDiffuse: { value: null },
                amount: { value: intensity }
            },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform sampler2D tDiffuse;
                uniform float amount;
                varying vec2 vUv;
                void main() {
                    vec4 color = texture2D(tDiffuse, vUv);
                    vec3 c = color.rgb;
                    
                    // 增强饱和度
                    float gray = dot(c, vec3(0.299, 0.587, 0.114));
                    vec3 vivid = mix(vec3(gray), c, 1.5);
                    
                    // 增强对比度
                    vivid = (vivid - 0.5) * 1.2 + 0.5;
                    
                    gl_FragColor = vec4(mix(color.rgb, vivid, amount), color.a);
                }
            `
        };

        return new THREE.ShaderPass(vividShader);
    }

    // 创建褪色滤镜
    createFadedFilter(intensity = 1.0) {
        if (!window.THREE.ShaderPass) {
            console.error('ShaderPass 不可用');
            return null;
        }

        const fadedShader = {
            uniforms: {
                tDiffuse: { value: null },
                amount: { value: intensity }
            },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform sampler2D tDiffuse;
                uniform float amount;
                varying vec2 vUv;
                void main() {
                    vec4 color = texture2D(tDiffuse, vUv);
                    vec3 c = color.rgb;
                    
                    // 降低饱和度和对比度
                    float gray = dot(c, vec3(0.299, 0.587, 0.114));
                    vec3 faded = mix(c, vec3(gray), 0.3);
                    faded = faded * 0.8 + 0.2;
                    
                    gl_FragColor = vec4(mix(color.rgb, faded, amount), color.a);
                }
            `
        };

        return new THREE.ShaderPass(fadedShader);
    }

    // 创建电影滤镜
    createCinematicFilter(intensity = 1.0) {
        if (!window.THREE.ShaderPass) {
            console.error('ShaderPass 不可用');
            return null;
        }

        const cinematicShader = {
            uniforms: {
                tDiffuse: { value: null },
                amount: { value: intensity }
            },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform sampler2D tDiffuse;
                uniform float amount;
                varying vec2 vUv;
                void main() {
                    vec4 color = texture2D(tDiffuse, vUv);
                    vec3 c = color.rgb;
                    
                    // 电影色调
                    c.r = c.r * 1.1;
                    c.g = c.g * 0.95;
                    c.b = c.b * 0.8;
                    
                    // 添加暗角效果
                    float vignette = distance(vUv, vec2(0.5, 0.5));
                    vignette = smoothstep(0.8, 1.2, vignette);
                    c = mix(c, c * 0.3, vignette);
                    
                    gl_FragColor = vec4(mix(color.rgb, c, amount), color.a);
                }
            `
        };

        return new THREE.ShaderPass(cinematicShader);
    }

    // 创建老电视滤镜（带动态花屏效果）
    createOldTVFilter(intensity = 1.0) {
        if (!window.THREE.ShaderPass) {
            console.error('ShaderPass 不可用');
            return null;
        }

        const oldTVShader = {
            uniforms: {
                tDiffuse: { value: null },
                amount: { value: intensity },
                time: { value: 0.0 },
                resolution: { value: new THREE.Vector2(1, 1) }
            },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform sampler2D tDiffuse;
                uniform float amount;
                uniform float time;
                uniform vec2 resolution;
                varying vec2 vUv;
                
                void main() {
                    vec4 color = texture2D(tDiffuse, vUv);
                    
                    // 降低饱和度（老电视色彩）
                    float gray = dot(color.rgb, vec3(0.299, 0.587, 0.114));
                    vec3 oldTV = mix(color.rgb, vec3(gray), amount * 0.5);
                    
                    // 添加扫描线效果
                    //float scanLine = sin(vUv.y * resolution.y * 3.14159 * 2.0) * 0.1 + 0.9;
                    //oldTV *= scanLine;
                    
                    // 添加轻微噪点
                    float noise = fract(sin(dot(vUv + time, vec2(12.9898, 78.233))) * 43758.5453);
                    oldTV += (noise - 0.5) * amount * 0.05;
                    
                    // 添加轻微模糊（老电视分辨率低）
                    vec2 pixelSize = 1.0 / resolution;
                    vec4 blurColor = texture2D(tDiffuse, vUv + pixelSize * 0.5) * 0.25;
                    blurColor += texture2D(tDiffuse, vUv - pixelSize * 0.5) * 0.25;
                    blurColor += texture2D(tDiffuse, vUv + vec2(pixelSize.x, -pixelSize.y) * 0.5) * 0.25;
                    blurColor += texture2D(tDiffuse, vUv - vec2(pixelSize.x, -pixelSize.y) * 0.5) * 0.25;
                    
                    oldTV = mix(oldTV, blurColor.rgb, amount * 0.3);
                    
                    gl_FragColor = vec4(oldTV, color.a);
                }
            `
        };
        
        const pass = new THREE.ShaderPass(oldTVShader);
        
        // 安全检查：确保pass和material正确创建
        if (!pass || !pass.material || !pass.material.uniforms) {
            console.error('老电视滤镜创建失败：ShaderPass或材质未正确初始化');
            return null;
        }
        
        pass.material.uniforms.time.value = 0;
        pass.material.uniforms.resolution.value.set(window.innerWidth, window.innerHeight);
        
        // 添加时间动画和分辨率更新
        const animate = () => {
            if (pass.material && pass.material.uniforms && pass.material.uniforms.time) {
                pass.material.uniforms.time.value += 0.02;
            }
            requestAnimationFrame(animate);
        };
        animate();
        
        // 窗口大小改变时更新分辨率
        const resizeHandler = () => {
            if (pass.material && pass.material.uniforms && pass.material.uniforms.resolution) {
                pass.material.uniforms.resolution.value.set(window.innerWidth, window.innerHeight);
            }
        };
        window.addEventListener('resize', resizeHandler);
        
        return pass;
    }

    // 创建漫画滤镜（带描边效果）
    createComicFilter(intensity = 1.0) {
        if (!window.THREE.ShaderPass) {
            console.error('ShaderPass 不可用');
            return null;
        }

        const comicShader = {
            uniforms: {
                tDiffuse: { value: null },
                amount: { value: intensity },
                resolution: { value: new THREE.Vector2(800, 600) }
            },
                vertexShader: `
                    varying vec2 vUv;
                    void main() {
                        vUv = uv;
                        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                    }
                `,
                fragmentShader: `
                    uniform sampler2D tDiffuse;
                    uniform float amount;
                    uniform vec2 resolution;
                    varying vec2 vUv;
                    
                    // 柔和颜色量化函数
                    vec3 softQuantize(vec3 color, float levels) {
                        return floor(color * levels + 0.5) / levels;
                    }
                    
                    // 自然饱和度调整
                    vec3 adjustSaturation(vec3 color, float saturation) {
                        float gray = dot(color, vec3(0.299, 0.587, 0.114));
                        return mix(vec3(gray), color, saturation);
                    }
                    
                    void main() {
                        vec4 originalColor = texture2D(tDiffuse, vUv);
                        
                        // 边缘检测（使用更柔和的灰度转换）
                        vec2 pixelSize = 1.0 / resolution;
                        float edge = 0.0;
                        
                        // Sobel边缘检测 - 使用更精确的亮度计算
                        float topLeft = dot(texture2D(tDiffuse, vUv + vec2(-pixelSize.x, pixelSize.y)).rgb, vec3(0.299, 0.587, 0.114));
                        float top = dot(texture2D(tDiffuse, vUv + vec2(0.0, pixelSize.y)).rgb, vec3(0.299, 0.587, 0.114));
                        float topRight = dot(texture2D(tDiffuse, vUv + vec2(pixelSize.x, pixelSize.y)).rgb, vec3(0.299, 0.587, 0.114));
                        float left = dot(texture2D(tDiffuse, vUv + vec2(-pixelSize.x, 0.0)).rgb, vec3(0.299, 0.587, 0.114));
                        float right = dot(texture2D(tDiffuse, vUv + vec2(pixelSize.x, 0.0)).rgb, vec3(0.299, 0.587, 0.114));
                        float bottomLeft = dot(texture2D(tDiffuse, vUv + vec2(-pixelSize.x, -pixelSize.y)).rgb, vec3(0.299, 0.587, 0.114));
                        float bottom = dot(texture2D(tDiffuse, vUv + vec2(0.0, -pixelSize.y)).rgb, vec3(0.299, 0.587, 0.114));
                        float bottomRight = dot(texture2D(tDiffuse, vUv + vec2(pixelSize.x, -pixelSize.y)).rgb, vec3(0.299, 0.587, 0.114));
                        
                        float gx = -topLeft - 2.0 * left - bottomLeft + topRight + 2.0 * right + bottomRight;
                        float gy = -topLeft - 2.0 * top - topRight + bottomLeft + 2.0 * bottom + bottomRight;
                        
                        edge = sqrt(gx * gx + gy * gy);
                        
                        // 改进的颜色处理流程
                        vec3 processedColor = originalColor.rgb;
                        
                        // 1. 轻微的颜色量化（使用更多级别保持平滑）
                        processedColor = softQuantize(processedColor, 12.0); // 从8级增加到12级
                        
                        // 2. 轻微降低饱和度，让颜色更自然
                        processedColor = adjustSaturation(processedColor, 0.85); // 轻微降低饱和度
                        
                        // 3. 柔和对比度增强
                        processedColor = pow(processedColor, vec3(0.95)); // 轻微对比度调整
                        
                        // 4. 限制颜色范围，保持自然感
                        processedColor = clamp(processedColor, 0.05, 0.95); // 避免纯黑纯白
                        
                        // 更柔和的边缘描边
                        float edgeStrength = smoothstep(0.08, 0.25, edge); // 调整阈值让描边更自然
                        vec3 finalColor = mix(processedColor, vec3(0.0), edgeStrength * amount * 0.7); // 降低描边强度
                        
                        // 最终颜色微调，添加轻微的色彩平衡
                        finalColor = pow(finalColor, vec3(1.0 / 1.1)); // 轻微伽马校正
                        
                        gl_FragColor = vec4(finalColor, originalColor.a);
                    }
                `
        };

        const pass = new THREE.ShaderPass(comicShader);
        
        // 安全检查：确保pass和material正确创建
        if (!pass || !pass.material || !pass.material.uniforms) {
            console.error('漫画滤镜创建失败：ShaderPass或材质未正确初始化');
            return null;
        }
        
        // 设置分辨率
        pass.material.uniforms.resolution.value.set(window.innerWidth, window.innerHeight);
        
        // 窗口大小改变时更新分辨率
        const resizeHandler = () => {
            if (pass.material && pass.material.uniforms && pass.material.uniforms.resolution) {
                pass.material.uniforms.resolution.value.set(window.innerWidth, window.innerHeight);
            }
        };
        window.addEventListener('resize', resizeHandler);
        
        return pass;
    }

    // 创建素描滤镜
createSketchFilter(intensity = 1.0) {
    if (!window.THREE.ShaderPass) {
        console.error('ShaderPass 不可用');
        return null;
    }

    const sketchShader = {
        uniforms: {
            tDiffuse: { value: null },
            amount: { value: intensity },
            resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) }
        },
        vertexShader: `
            varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `,
        fragmentShader: `
            uniform sampler2D tDiffuse;
            uniform float amount;
            uniform vec2 resolution;
            varying vec2 vUv;
            
            // 改进的噪声函数
            float pencilNoise(vec2 p) {
                return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
            }
            
            // 多层噪声叠加，产生不均匀的铅笔质感
            float layeredNoise(vec2 uv) {
                float noise = 0.0;
                
                // 第一层：大颗粒噪声
                noise += pencilNoise(uv * 12.0) * 0.5; // 增加缩放和权重
                
                // 第二层：中等颗粒
                noise += pencilNoise(uv * 24.0 + vec2(12.34, 56.78)) * 0.4; // 增加缩放和权重
                
                // 第三层：小颗粒
                noise += pencilNoise(uv * 48.0 + vec2(90.12, 34.56)) * 0.3; // 增加缩放和权重
                
                // 第四层：微小颗粒
                noise += pencilNoise(uv * 96.0 + vec2(78.90, 12.34)) * 0.2; // 增加缩放和权重
                
                return noise;
            }
            
            // 方向性笔触 - 模拟铅笔的绘制方向
            float directionalStrokes(vec2 uv, float angle) {
                vec2 dir = vec2(cos(angle), sin(angle));
                float stroke = sin(uv.x * dir.x * 80.0 + uv.y * dir.y * 80.0); // 增加频率
                return smoothstep(-0.3, 0.3, stroke) * 0.3; // 增加强度
            }
            
            // 改进的边缘检测 - 降低灵敏度
            float getEdgeStrength(vec2 uv) {
                vec2 texel = 1.0 / resolution;
                
                float topLeft = dot(texture2D(tDiffuse, uv + vec2(-texel.x, -texel.y)).rgb, vec3(0.299, 0.587, 0.114));
                float top = dot(texture2D(tDiffuse, uv + vec2(0.0, -texel.y)).rgb, vec3(0.299, 0.587, 0.114));
                float topRight = dot(texture2D(tDiffuse, uv + vec2(texel.x, -texel.y)).rgb, vec3(0.299, 0.587, 0.114));
                float left = dot(texture2D(tDiffuse, uv + vec2(-texel.x, 0.0)).rgb, vec3(0.299, 0.587, 0.114));
                float right = dot(texture2D(tDiffuse, uv + vec2(texel.x, 0.0)).rgb, vec3(0.299, 0.587, 0.114));
                float bottomLeft = dot(texture2D(tDiffuse, uv + vec2(-texel.x, texel.y)).rgb, vec3(0.299, 0.587, 0.114));
                float bottom = dot(texture2D(tDiffuse, uv + vec2(0.0, texel.y)).rgb, vec3(0.299, 0.587, 0.114));
                float bottomRight = dot(texture2D(tDiffuse, uv + vec2(texel.x, texel.y)).rgb, vec3(0.299, 0.587, 0.114));
                
                float gx = -topLeft - 2.0 * left - bottomLeft + topRight + 2.0 * right + bottomRight;
                float gy = -topLeft - 2.0 * top - topRight + bottomLeft + 2.0 * bottom + bottomRight;
                
                // 降低边缘检测的强度
                return clamp(length(vec2(gx, gy)) * 1.2, 0.0, 1.0);
            }
            
            float getLuminance(vec3 color) {
                return dot(color, vec3(0.299, 0.587, 0.114));
            }
            
            void main() {
                vec2 uv = vUv;
                vec4 color = texture2D(tDiffuse, uv);
                float luminance = getLuminance(color.rgb);
                
                // 计算边缘强度 - 提高阈值，减少边缘检测范围
                float edgeStrength = getEdgeStrength(uv);
                edgeStrength = smoothstep(0.1, 0.4, edgeStrength); // 提高阈值范围
                
                // 生成铅笔纹理
                vec2 textureUV = uv * 3.0; // 增加缩放使纹理更明显
                float pencilTexture = layeredNoise(textureUV);
                
                // 添加方向性笔触
                float strokes = directionalStrokes(uv, 0.785);
                strokes += directionalStrokes(uv * 1.5, 1.047) * 0.5;
                
                // 结合纹理和笔触 - 增加纹理的权重
                float texturePattern = pencilTexture * 0.8 + strokes * 0.4;
                
                // 根据亮度创建阴影层次
                float shadowIntensity = 1.0 - luminance;
                
                // 不均匀的铅笔效果 - 增加纹理影响
                float textureInfluence = shadowIntensity * 0.7; // 从0.4提高到0.7
                float unevenEffect = mix(1.0, texturePattern, textureInfluence);
                
                float sketch = 1.0;
                
                if (edgeStrength > 0.15) { // 提高边缘检测阈值
                    // 边缘区域 - 使用浅灰色而不是纯黑色
                    sketch = mix(0.3, 0.5, pencilTexture * 0.5); // 增加纹理影响
                } else {
                    // 非边缘区域 - 根据亮度创建阴影，加入不均匀的铅笔质感
                    sketch = luminance * unevenEffect;
                    
                    // 增加中等亮度区域的纹理变化
                    if (luminance > 0.2 && luminance < 0.8) { // 扩大范围
                        sketch *= (0.85 + 0.3 * pencilTexture); // 增加纹理影响
                    }
                    
                    // 降低对比度增强，使画面更明亮
                    sketch = pow(sketch, 0.9 + shadowIntensity * 0.1);
                    
                    // 提高整体亮度，减少灰色感
                    sketch = mix(sketch, 1.0, 0.1);
                }
                
                // 纸张背景纹理 - 增加可见度
                vec2 paperScale = vec2(2.0, 2.0); // 减小缩放使纹理更明显
                float paperTexture = pencilNoise(uv * paperScale) * 0.1 + 0.9; // 增加强度
                sketch *= paperTexture;
                
                // 最终颜色，确保在合理范围内
                sketch = clamp(sketch, 0.0, 1.0);
                
                vec3 finalColor = vec3(sketch);
                
                gl_FragColor = vec4(mix(color.rgb, finalColor, amount), color.a);
            }
        `
    };

    const pass = new THREE.ShaderPass(sketchShader);
    
    if (!pass || !pass.material || !pass.material.uniforms) {
        console.error('素描滤镜创建失败：ShaderPass或材质未正确初始化');
        return null;
    }
    
    pass.material.uniforms.resolution.value.set(window.innerWidth, window.innerHeight);
    
    const resizeHandler = () => {
        if (pass.material && pass.material.uniforms && pass.material.uniforms.resolution) {
            pass.material.uniforms.resolution.value.set(window.innerWidth, window.innerHeight);
        }
    };
    window.addEventListener('resize', resizeHandler);
    
    return pass;
}

    // 应用滤镜
    applyFilter(filterType, intensity = 1.0) {
        if (!this.composer) {
            console.error('滤镜系统未初始化');
            return;
        }

        // 确保强度在有效范围内
        intensity = Math.max(0.0, Math.min(100.0, intensity));

        // 移除当前滤镜
        if (this.currentFilterPass) {
            this.composer.removePass(this.currentFilterPass);
            this.currentFilterPass = null;
            // 临时将RenderPass设置为渲染到屏幕，以防没有新滤镜
            if (this.renderPass) {
                this.renderPass.renderToScreen = true;
            }
        }

        // 创建新滤镜
        let filterPass = null;
        switch (filterType) {
            case 'sepia':
                filterPass = this.createSepiaFilter(intensity);
                break;
            case 'grayscale':
                filterPass = this.createGrayscaleFilter(intensity);
                break;
            case 'vintage':
                filterPass = this.createVintageFilter(intensity);
                break;
            case 'blackgold':
                filterPass = this.createBlackGoldFilter(intensity);
                break;
            case 'vivid':
                filterPass = this.createVividFilter(intensity);
                break;
            case 'faded':
                filterPass = this.createFadedFilter(intensity);
                break;
            case 'cinematic':
                filterPass = this.createCinematicFilter(intensity);
                break;
            case 'oldtv':
                filterPass = this.createOldTVFilter(intensity);
                break;
            case 'comic':
                filterPass = this.createComicFilter(intensity);
                break;
            case 'sketch':
                filterPass = this.createSketchFilter(intensity);
                break;
            default:
                console.warn('未知的滤镜类型:', filterType);
                return;
        }

        if (filterPass) {
            // 当添加滤镜时，RenderPass不应该渲染到屏幕，滤镜通道应该渲染到屏幕
            this.renderPass.renderToScreen = false;
            filterPass.renderToScreen = true;
            this.composer.addPass(filterPass);
            this.currentFilterPass = filterPass;
            this.currentFilter = filterType;
            this.currentIntensity = intensity;
            this.filtersEnabled = true;
            console.log(`已应用滤镜: ${filterType}, 强度: ${intensity}`);
        }
    }

    // 设置滤镜强度
    setFilterIntensity(intensity) {
        if (this.currentFilterPass && this.currentFilterPass.uniforms && this.currentFilterPass.uniforms.amount) {
            intensity = Math.max(0.0, Math.min(100.0, intensity));
            this.currentFilterPass.uniforms.amount.value = intensity;
            this.currentIntensity = intensity;
            console.log(`滤镜强度已设置为: ${intensity}`);
        } else {
            console.warn('没有活动的滤镜或滤镜不支持强度调整');
        }
    }

    // 获取当前滤镜强度
    getFilterIntensity() {
        return this.currentIntensity || 1.0;
    }

    // 禁用滤镜
    disableFilter() {
        if (this.currentFilterPass) {
            this.composer.removePass(this.currentFilterPass);
            this.currentFilterPass = null;
            this.currentFilter = null;
            this.filtersEnabled = false;
            // 当禁用滤镜时，RenderPass应该重新渲染到屏幕
            if (this.renderPass) {
                this.renderPass.renderToScreen = true;
            }
            console.log('滤镜已禁用');
        }
    }

    // 获取当前滤镜
    getCurrentFilter() {
        return this.currentFilter;
    }

    // 检查滤镜是否启用
    isFilterEnabled() {
        return this.filtersEnabled;
    }

    render() {
        if (this.renderer && this.scene && this.camera) {
            // 更新物理
            this.updatePhysics(1/60);
            
            // 更新水面动画
            this.updateWaterAnimations();
            
            // 使用滤镜渲染或普通渲染
            if (this.filtersEnabled && this.composer) {
                this.composer.render();
            } else {
                this.renderer.render(this.scene, this.camera);
            }
        }
    }

    updateWaterAnimations() {
        if (this.waterAnimations) {
            const currentTime = Date.now();
            this.waterAnimations.forEach((animationData, modelId) => {
                const { water, startTime } = animationData;
                if (water && water.material && water.material.uniforms && water.material.uniforms['time']) {
                    // 更新时间uniform以驱动涟漪动画 - 减慢速度营造诡异氛围
                    water.material.uniforms['time'].value = (currentTime - startTime) * 0.0005;
                }
            });
        }
    }

    // 启用/禁用天空盒
    enableSkybox(enable) {
        if (enable) {
            if (!this.sky) {
                this.initializeSky();
            }
            this.skyEnabled = true;
            this.scene.background = this.sky;
        } else {
            this.skyEnabled = false;
            this.scene.background = new THREE.Color(0x87CEEB);
        }
    }

    // 设置天空浑浊度
    setSkyTurbidity(turbidity) {
        if (this.sky && this.sky.material && this.sky.material.uniforms) {
            this.sky.material.uniforms['turbidity'].value = Math.max(0.1, Math.min(20, turbidity));
        }
    }

    // 设置天空瑞利散射
    setSkyRayleigh(rayleigh) {
        if (this.sky && this.sky.material && this.sky.material.uniforms) {
            this.sky.material.uniforms['rayleigh'].value = Math.max(0, Math.min(10, rayleigh));
        }
    }

    // 设置抗锯齿
    setAntialiasing(enabled) {
        this.antialiasingEnabled = enabled;
        if (this.renderer) {
            // 重新创建渲染器以应用抗锯齿设置
            const oldSize = this.renderer.getSize(new THREE.Vector2());
            const container = this.renderer.domElement.parentNode;
            
            // 销毁旧渲染器
            this.renderer.dispose();
            
            // 创建新渲染器
            this.renderer = new THREE.WebGLRenderer({
                antialias: enabled,
                alpha: true,
                preserveDrawingBuffer: true,
                powerPreference: 'high-performance'
            });
            
            // 恢复设置
            this.renderer.autoClear = true;
            this.renderer.setSize(oldSize.x, oldSize.y);
            this.renderer.shadowMap.enabled = true;
            this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            this.renderer.outputEncoding = THREE.sRGBEncoding;
            this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
            this.renderer.toneMappingExposure = 1.0;
            
            // 替换DOM元素
            if (container) {
                container.appendChild(this.renderer.domElement);
            }
        }
    }

    // 设置垂直同步
    setVSync(enabled) {
        this.vsyncEnabled = enabled;
        // 注意：WebGL中垂直同步主要由浏览器控制，这里主要是标记状态
        console.log(`垂直同步${enabled ? '已启用' : '已禁用'}`);
    }

    // 设置天空时段
    setSkyTimeOfDay(timeOfDay) {
        this.currentTimeOfDay = timeOfDay;
        this.updateSkyForTimeOfDay();
    }

    // 设置天空自定义时间
    setSkyCustomTime(hour, minute) {
        this.customHour = Math.max(0, Math.min(23, hour));
        this.customMinute = Math.max(0, Math.min(59, minute));
        if (this.currentTimeOfDay === '自定义') {
            this.updateSkyForTimeOfDay();
        }
    }

    // 根据时段更新天空
    updateSkyForTimeOfDay() {
        if (!this.sky || !this.skyEnabled) return;

        let hour = 12; // 默认正午
        
        // 根据时段设置小时
        switch (this.currentTimeOfDay) {
            case '黎明': hour = 6; break;
            case '上午': hour = 9; break;
            case '正午': hour = 12; break;
            case '下午': hour = 15; break;
            case '黄昏': hour = 18; break;
            case '夜晚': hour = 21; break;
            case '深夜': hour = 0; break;
            case '自定义': hour = this.customHour; break;
        }

        // 统一使用日光角度驱动太阳与天空，确保正午严格竖直
        const dayAngleDeg = (hour / 24) * 360; // 0-360°
        this.setSunByDayAngle(dayAngleDeg);

        // 根据太阳高度调整光照强度和颜色
        if (this.sunLight) {
            const sunHeight = Math.max(0, this.sun.y);
            const intensity = Math.max(0.05, sunHeight); // 最小亮度0.05
            this.sunLight.intensity = intensity;
            if (sunHeight < 0.1) {
                // 夜晚 - 蓝色调
                this.sunLight.color.setHSL(0.6, 0.8, 0.3);
            } else if (sunHeight < 0.3) {
                // 黄昏/黎明 - 橙红色调
                this.sunLight.color.setHSL(0.08, 0.9, 0.8);
            } else {
                // 白天 - 白色
                this.sunLight.color.setHSL(0, 0, 1);
            }
        }

        // 使用当前角度弧度值传递给云/星星可见性逻辑（内部将按高度计算）
        const sunAngle = (dayAngleDeg / 360) * Math.PI * 2;
        this.updateCloudAndStarVisibility(sunAngle);
    }

    // 根据太阳角度更新云朵和星星可见性
    updateCloudAndStarVisibility(sunAngle) {
        // 改为根据当前太阳高度计算，以避免角度映射差异
        const sunHeight = Math.max(0, this.sun.y);
        
        // 控制星星显示 (太阳高度角小于0.2时显示)
        if (this.starsEnabled && this.starParticles) {
            const shouldShowStars = sunHeight < 0.2;
            this.starParticles.visible = shouldShowStars;
            
            // 根据太阳高度调整星星透明度
            if (shouldShowStars) {
                const starOpacity = Math.max(0, (0.2 - sunHeight) / 0.2) * this.starIntensity;
                this.starParticles.material.opacity = starOpacity;
            }
        }
        
        // 控制云朵显示 (白天更明显)
        if (this.cloudsEnabled && this.cloudParticles.length > 0) {
            const cloudOpacity = Math.max(0.3, sunHeight * 0.7 + 0.3);
            this.cloudParticles.forEach(cloud => {
                if (cloud.material) {
                    cloud.material.opacity = cloudOpacity * (this.cloudType === '贴图云' ? 0.8 : 1.0);
                }
            });
        }
    }

    // 启用/禁用天空云朵
    enableSkyClouds(enabled) {
        this.cloudsEnabled = enabled;
        if (enabled) {
            this.createClouds();
        } else {
            this.removeClouds();
        }
    }

    // 创建云朵效果
    createClouds() {
        this.removeClouds(); // 先清除现有云朵

        if (this.cloudType === '贴图云') {
            this.createTextureClouds();
        } else if (this.cloudType === '粒子云') {
            this.createParticleClouds();
        }
    }

    // 创建贴图云（主要云朵系统）
    createTextureClouds() {
        const cloudCount = Math.floor(this.cloudDensity * 50); // 减少数量，提高质量
        
        for (let i = 0; i < cloudCount; i++) {
            // 创建单个云朵
            const cloudGeometry = new THREE.PlaneGeometry(200 + Math.random() * 300, 100 + Math.random() * 150);
            const cloudMaterial = new THREE.MeshLambertMaterial({
                map: this.createAdvancedCloudTexture(),
                transparent: true,
                opacity: 0.7 + Math.random() * 0.3,
                depthWrite: false,
                side: THREE.DoubleSide
            });
            
            const cloud = new THREE.Mesh(cloudGeometry, cloudMaterial);
            
            // 随机位置
            cloud.position.x = (Math.random() - 0.5) * 4000;
            cloud.position.y = 150 + Math.random() * 200;
            cloud.position.z = (Math.random() - 0.5) * 4000;
            
            // 随机旋转
            cloud.rotation.z = Math.random() * Math.PI * 2;
            cloud.rotation.y = Math.random() * Math.PI * 2;
            
            // 随机缩放
            const scale = 0.8 + Math.random() * 0.4;
            cloud.scale.set(scale, scale, scale);
            
            this.cloudParticles.push(cloud);
            this.scene.add(cloud);
        }
    }

    // 创建粒子云
    createParticleClouds() {
        const cloudCount = Math.floor(this.cloudDensity * 800);
        const cloudGeometry = new THREE.BufferGeometry();
        const positions = new Float32Array(cloudCount * 3);
        
        for (let i = 0; i < cloudCount; i++) {
            const i3 = i * 3;
            // 随机分布在天空中的位置
            positions[i3] = (Math.random() - 0.5) * 3000;
            positions[i3 + 1] = Math.random() * 300 + 100;
            positions[i3 + 2] = (Math.random() - 0.5) * 3000;
        }
        
        cloudGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const cloudMaterial = new THREE.PointsMaterial({
            size: 80,
            map: this.createSimpleCloudTexture(),
            transparent: true,
            opacity: 0.6,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });
        
        const clouds = new THREE.Points(cloudGeometry, cloudMaterial);
        this.cloudParticles.push(clouds);
        this.scene.add(clouds);
    }

    // 创建高级云朵纹理
    createAdvancedCloudTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const context = canvas.getContext('2d');
        
        // 创建多层云朵效果
        context.fillStyle = 'rgba(0,0,0,0)';
        context.fillRect(0, 0, 256, 256);
        
        // 主云朵形状
        const gradient1 = context.createRadialGradient(128, 128, 0, 128, 128, 120);
        gradient1.addColorStop(0, 'rgba(255,255,255,0.9)');
        gradient1.addColorStop(0.4, 'rgba(255,255,255,0.7)');
        gradient1.addColorStop(0.7, 'rgba(255,255,255,0.3)');
        gradient1.addColorStop(1, 'rgba(255,255,255,0)');
        
        context.fillStyle = gradient1;
        context.fillRect(0, 0, 256, 256);
        
        // 添加云朵细节
        for (let i = 0; i < 8; i++) {
            const x = 64 + Math.random() * 128;
            const y = 64 + Math.random() * 128;
            const radius = 20 + Math.random() * 40;
            
            const gradient2 = context.createRadialGradient(x, y, 0, x, y, radius);
            gradient2.addColorStop(0, 'rgba(255,255,255,0.6)');
            gradient2.addColorStop(0.5, 'rgba(255,255,255,0.3)');
            gradient2.addColorStop(1, 'rgba(255,255,255,0)');
            
            context.fillStyle = gradient2;
            context.beginPath();
            context.arc(x, y, radius, 0, Math.PI * 2);
            context.fill();
        }
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.needsUpdate = true;
        return texture;
    }

    // 创建简单云朵纹理（用于粒子云）
    createSimpleCloudTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const context = canvas.getContext('2d');
        
        const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
        gradient.addColorStop(0, 'rgba(255,255,255,1)');
        gradient.addColorStop(0.5, 'rgba(255,255,255,0.5)');
        gradient.addColorStop(1, 'rgba(255,255,255,0)');
        
        context.fillStyle = gradient;
        context.fillRect(0, 0, 64, 64);
        
        const texture = new THREE.CanvasTexture(canvas);
        return texture;
    }

    // 移除云朵
    removeClouds() {
        // 移除所有云朵（贴图云和粒子云）
        this.cloudParticles.forEach(cloud => {
            this.scene.remove(cloud);
            if (cloud.geometry) cloud.geometry.dispose();
            if (cloud.material) {
                if (cloud.material.map) cloud.material.map.dispose();
                cloud.material.dispose();
            }
        });
        this.cloudParticles = [];
    }

    // 设置云朵密度
    setSkyCloudDensity(density) {
        this.cloudDensity = Math.max(0, Math.min(1, density));
        if (this.cloudsEnabled) {
            this.createClouds(); // 重新创建云朵
        }
    }

    // 设置云朵类型
    setSkyCloudType(cloudType) {
        this.cloudType = cloudType;
        if (this.cloudsEnabled) {
            this.createClouds(); // 重新创建云朵
        }
    }

    // 启用/禁用天空星星
    enableSkyStars(enabled) {
        this.starsEnabled = enabled;
        if (enabled) {
            this.createStars();
        } else {
            this.removeStars();
        }
    }

    // 创建星星效果
    createStars() {
        this.removeStars(); // 先清除现有星星

        const starCount = 5000;
        const starGeometry = new THREE.BufferGeometry();
        const starPositions = new Float32Array(starCount * 3);
        const starColors = new Float32Array(starCount * 3);
        
        for (let i = 0; i < starCount; i++) {
            const i3 = i * 3;
            
            // 在球面上随机分布星星，使用更大的半径作为天空盒
            const radius = 10000; // 增大半径，作为天空盒
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            
            starPositions[i3] = radius * Math.sin(phi) * Math.cos(theta);
            starPositions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            starPositions[i3 + 2] = radius * Math.cos(phi);
            
            // 随机颜色（主要是白色，有些偏蓝或黄）
            const color = new THREE.Color();
            const temp = Math.random();
            if (temp > 0.8) {
                color.setHSL(0.6, 0.5, 0.8 + Math.random() * 0.2); // 蓝色
            } else if (temp > 0.6) {
                color.setHSL(0.1, 0.3, 0.8 + Math.random() * 0.2); // 黄色
            } else {
                color.setHSL(0, 0, 0.8 + Math.random() * 0.2); // 白色
            }
            
            starColors[i3] = color.r;
            starColors[i3 + 1] = color.g;
            starColors[i3 + 2] = color.b;
        }
        
        starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
        starGeometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
        
        const starMaterial = new THREE.PointsMaterial({
            size: 3,
            vertexColors: true,
            transparent: true,
            opacity: this.starIntensity,
            sizeAttenuation: false, // 关键：禁用距离衰减，让星星大小固定
            depthTest: false, // 禁用深度测试，让星星始终在背景
            depthWrite: false
        });
        
        this.starParticles = new THREE.Points(starGeometry, starMaterial);
        this.starParticles.renderOrder = -1; // 确保星星在背景渲染
        this.scene.add(this.starParticles);
        
        // 根据当前时间决定是否显示
        this.updateSkyForTimeOfDay();
    }

    // 移除星星
    removeStars() {
        if (this.starParticles) {
            this.scene.remove(this.starParticles);
            this.starParticles.geometry.dispose();
            this.starParticles.material.dispose();
            this.starParticles = null;
        }
    }

    // 设置星星亮度
    setSkyStarIntensity(intensity) {
        this.starIntensity = Math.max(0, Math.min(2, intensity));
        if (this.starParticles && this.starParticles.material) {
            this.starParticles.material.opacity = this.starIntensity;
        }
    }

    hexToColor(hex) {
        // 移除 # 符号
        hex = hex.replace('#', '');
        
        // 转换为整数
        const r = parseInt(hex.substr(0, 2), 16) / 255;
        const g = parseInt(hex.substr(2, 2), 16) / 255;
        const b = parseInt(hex.substr(4, 2), 16) / 255;
        
        return new THREE.Color(r, g, b);
    }
}

// Three3D Skin 类 - 用于 Scratch 渲染系统集成
class Three3DSkin extends Scratch.vm.renderer.exports.Skin {
    constructor(id, renderer) {
        
        super(id, renderer);
        this._renderer = renderer;
        const gl = this._renderer.gl;
        
        // 创建 WebGL 纹理
        this._texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, this._texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        
        // 获取原生尺寸
        this._nativeSize = renderer.getNativeSize();
        this._boundOnNativeSizeChanged = this.onNativeSizeChanged.bind(this);
        this._rotationCenter = [this._nativeSize[0] / 2, this._nativeSize[1] / 2];
        
        // 监听尺寸变化
        this._renderer.on('NativeSizeChanged', this._boundOnNativeSizeChanged);
        
        // 创建 canvas 用于接收 Three.js 渲染内容
        this.canvas = document.createElement('canvas');
        this.resizeCanvas();
    }

    dispose() {
        this._renderer.removeListener('NativeSizeChanged', this._boundOnNativeSizeChanged);
        if (this._texture) {
            const gl = this._renderer.gl;
            gl.deleteTexture(this._texture);
            this._texture = null;
        }
        super.dispose();
    }

    set size(newSize) {
        this._nativeSize = newSize;
        this._rotationCenter = [newSize[0] / 2, newSize[1] / 2];
        this.resizeCanvas();
    }

    get size() {
        return this._nativeSize;
    }

    getTexture(scale) {
        return this._texture || super.getTexture();
    }

    updateContent() {
        if (!this.canvas || !this._renderer || !this._renderer.gl) return;
        
        // 通过全局变量获取扩展实例
        if (window.threeDExtensionInstance && window.threeDExtensionInstance.sceneManagers.size > 0) {
            const firstSceneManager = window.threeDExtensionInstance.sceneManagers.values().next().value;
            if (firstSceneManager && firstSceneManager.renderer) {
                const sourceCanvas = firstSceneManager.renderer.domElement;
                const ctx = this.canvas.getContext('2d');
                ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
                ctx.drawImage(sourceCanvas, 0, 0);
            }
        }
        
        const gl = this._renderer.gl;
        if (!this._texture) {
            this._texture = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, this._texture);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        }
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.bindTexture(gl.TEXTURE_2D, this._texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.canvas);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        if (this._silhouette && this._silhouette.update) this._silhouette.update(this.canvas);
        if (this.emitWasAltered) this.emitWasAltered();
    }

    resizeCanvas() {
        if (!this.canvas) return;
        if (this._renderer && this._renderer.useHighQualityRender && this._renderer.canvas) {
            this.canvas.width = this._renderer.canvas.width;
            this.canvas.height = this._renderer.canvas.height;
        } else {
            this.canvas.width = this._nativeSize[0];
            this.canvas.height = this._nativeSize[1];
        }
        this.updateContent();
    }

    onNativeSizeChanged(event) {
        this._nativeSize = event.newSize;
        this._rotationCenter = [this._nativeSize[0] / 2, this._nativeSize[1] / 2];
        this.resizeCanvas();
    }

    // 提供边界信息给 scratch-paint
    getBounds() {
        return {
            left: 0,
            top: 0,
            right: this._nativeSize[0],
            bottom: this._nativeSize[1]
        };
    }
}

// 注册扩展
if (typeof Scratch !== 'undefined' && typeof Scratch.extensions !== 'undefined') {
    Scratch.extensions.register(new ThreeDContainerExtension());
}