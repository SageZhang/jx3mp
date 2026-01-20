# 核心工具类文档

本目录包含剑网3副本管家的核心基础设施和工具类。

## 目录结构

```
utils/
├── storage.ts          # 本地存储管理器
├── http.ts             # HTTP客户端封装
├── wechat.ts           # 微信API封装
├── errorHandler.ts     # 全局错误处理器
├── request.ts          # 旧版请求封装（保留兼容）
└── index.ts            # 统一导出
```

## 核心模块

### 1. StorageManager (storage.ts)

本地存储管理器，提供类型安全的存储操作。

**主要功能:**
- 类型安全的存储操作
- 数据序列化/反序列化
- 批量操作支持
- 缓存过期清理
- 数据导入/导出

**使用示例:**

```typescript
import { storageManager } from '@/utils/storage';

// 保存数据
await storageManager.setItem('user_profile', userData);

// 读取数据
const user = await storageManager.getItem('user_profile');

// 批量保存
await storageManager.setMultiple({
  user_profile: userData,
  user_settings: settings
});

// 导出数据
const exportData = await storageManager.exportData();

// 导入数据
await storageManager.importData(exportData);
```

### 2. HttpClient (http.ts)

HTTP客户端封装，提供统一的网络请求接口。

**主要功能:**
- RESTful API支持 (GET, POST, PUT, DELETE)
- 自动token管理
- 请求/响应拦截
- 文件上传/下载
- 错误处理

**使用示例:**

```typescript
import { httpClient } from '@/utils/http';

// GET请求
const response = await httpClient.get('/api/dungeons', { page: 1 });

// POST请求
const result = await httpClient.post('/api/records', recordData);

// 文件上传
const uploadResult = await httpClient.uploadFile(filePath, 'image');

// 文件下载
const localPath = await httpClient.downloadFile('/api/export');
```

### 3. WechatAPI (wechat.ts)

微信小程序API的Promise化封装。

**主要功能:**
- 用户登录和授权
- 用户信息获取
- 分享功能
- 图片保存
- 加速度传感器
- 震动反馈
- UI交互（Toast、Modal等）

**使用示例:**

```typescript
import { wechatAPI } from '@/utils/wechat';

// 用户登录
const { code } = await wechatAPI.login();

// 获取用户信息
const userInfo = await wechatAPI.getUserProfile();

// 保存图片
await wechatAPI.saveImageToPhotosAlbum(imagePath);

// 监听加速度
wechatAPI.startAccelerometer((data) => {
  console.log('加速度:', data.x, data.y, data.z);
});

// 震动反馈
wechatAPI.vibrateShort('medium');

// 显示提示
wechatAPI.showToast('操作成功', 'success');
```

### 4. GlobalErrorHandler (errorHandler.ts)

全局错误处理器，统一处理各类错误。

**主要功能:**
- 网络错误处理
- 数据解析错误处理
- 权限错误处理
- 存储错误处理
- 错误日志记录
- 用户友好的错误提示

**使用示例:**

```typescript
import { globalErrorHandler } from '@/utils/errorHandler';

try {
  // 业务逻辑
} catch (error) {
  globalErrorHandler.handleError(error, 'MyComponent');
}

// 获取错误日志
const errorLog = globalErrorHandler.getErrorLog();
```

## 类型定义

所有类型定义位于 `src/types/index.ts`，包括：

- `ApiResponse<T>`: API响应类型
- `RequestConfig`: 请求配置
- `NetworkError`: 网络错误
- `StorageError`: 存储错误
- `WechatUserInfo`: 微信用户信息
- 等等...

## 最佳实践

### 1. 错误处理

始终使用try-catch包裹异步操作，并使用全局错误处理器：

```typescript
try {
  const data = await httpClient.get('/api/data');
  // 处理数据
} catch (error) {
  globalErrorHandler.handleError(error as Error, 'DataFetch');
}
```

### 2. 存储操作

使用类型安全的存储操作：

```typescript
// ✅ 正确
await storageManager.setItem('user_profile', userData);

// ❌ 错误
uni.setStorageSync('user_profile', userData);
```

### 3. 网络请求

使用httpClient而不是直接使用uni.request：

```typescript
// ✅ 正确
const response = await httpClient.get('/api/data');

// ❌ 错误
uni.request({ url: '/api/data', ... });
```

### 4. 微信API

使用Promise化的wechatAPI：

```typescript
// ✅ 正确
const { code } = await wechatAPI.login();

// ❌ 错误
uni.login({ success: (res) => { ... } });
```

## 配置

### 环境变量

在 `.env` 文件中配置：

```env
VITE_API_BASE_URL=https://api.example.com
```

### TypeScript配置

确保 `tsconfig.json` 包含路径别名：

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

## 测试

每个工具类都应该有对应的单元测试和属性测试。测试文件位于同目录下，使用 `.test.ts` 后缀。

## 维护

- 保持向后兼容性
- 添加新功能时更新文档
- 遵循TypeScript最佳实践
- 保持代码简洁和可读性
