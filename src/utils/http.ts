/**
 * HTTP客户端封装
 * 提供统一的网络请求接口
 */

import type { RequestConfig, ApiResponse, NetworkError } from '@/types';
import { storageManager } from './storage';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.example.com';
const DEFAULT_TIMEOUT = 30000; // 30秒

class HttpClient {
  private baseURL: string;
  private timeout: number;

  constructor(baseURL: string = BASE_URL, timeout: number = DEFAULT_TIMEOUT) {
    this.baseURL = baseURL;
    this.timeout = timeout;
  }

  /**
   * 通用请求方法
   */
  async request<T = any>(config: RequestConfig): Promise<ApiResponse<T>> {
    try {
      // 获取token
      const token = await storageManager.getItem('user_profile');
      const authToken = token ? (token as any).token : null;

      // 构建请求头
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...config.headers
      };

      // 添加认证头
      if (authToken && !config.skipAuth) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }

      // 构建完整URL
      const url = config.url.startsWith('http') 
        ? config.url 
        : `${this.baseURL}${config.url}`;

      // 发起请求
      const response = await new Promise<UniApp.RequestSuccessCallbackResult>((resolve, reject) => {
        uni.request({
          url,
          method: config.method || 'GET',
          data: config.data,
          header: headers,
          timeout: config.timeout || this.timeout,
          success: (res) => resolve(res),
          fail: (err) => reject(err)
        });
      });

      // 处理响应
      if (response.statusCode >= 200 && response.statusCode < 300) {
        return response.data as ApiResponse<T>;
      } else {
        throw this.createNetworkError(
          `请求失败: ${response.statusCode}`,
          'REQUEST_FAILED',
          response.statusCode,
          response.data
        );
      }
    } catch (error: any) {
      // 处理网络错误
      if (error.errMsg) {
        throw this.createNetworkError(
          `网络错误: ${error.errMsg}`,
          'NETWORK_ERROR'
        );
      }
      throw error;
    }
  }

  /**
   * GET请求
   */
  async get<T = any>(url: string, params?: any, config?: Partial<RequestConfig>): Promise<ApiResponse<T>> {
    // 构建查询字符串
    if (params) {
      const queryString = Object.entries(params)
        .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
        .join('&');
      url = `${url}?${queryString}`;
    }

    return this.request<T>({
      url,
      method: 'GET',
      ...config
    });
  }

  /**
   * POST请求
   */
  async post<T = any>(url: string, data?: any, config?: Partial<RequestConfig>): Promise<ApiResponse<T>> {
    return this.request<T>({
      url,
      method: 'POST',
      data,
      ...config
    });
  }

  /**
   * PUT请求
   */
  async put<T = any>(url: string, data?: any, config?: Partial<RequestConfig>): Promise<ApiResponse<T>> {
    return this.request<T>({
      url,
      method: 'PUT',
      data,
      ...config
    });
  }

  /**
   * DELETE请求
   */
  async delete<T = any>(url: string, config?: Partial<RequestConfig>): Promise<ApiResponse<T>> {
    return this.request<T>({
      url,
      method: 'DELETE',
      ...config
    });
  }

  /**
   * 文件上传
   */
  async uploadFile(filePath: string, name: string = 'file', formData?: Record<string, any>): Promise<ApiResponse<{ url: string }>> {
    try {
      // 获取token
      const token = await storageManager.getItem('user_profile');
      const authToken = token ? (token as any).token : null;

      // 构建请求头
      const headers: Record<string, string> = {};
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }

      // 上传文件
      const response = await new Promise<UniApp.UploadFileSuccessCallbackResult>((resolve, reject) => {
        uni.uploadFile({
          url: `${this.baseURL}/upload`,
          filePath,
          name,
          formData,
          header: headers,
          success: (res) => resolve(res),
          fail: (err) => reject(err)
        });
      });

      // 解析响应
      if (response.statusCode >= 200 && response.statusCode < 300) {
        const data = JSON.parse(response.data);
        return data as ApiResponse<{ url: string }>;
      } else {
        throw this.createNetworkError(
          `上传失败: ${response.statusCode}`,
          'UPLOAD_FAILED',
          response.statusCode
        );
      }
    } catch (error: any) {
      if (error.errMsg) {
        throw this.createNetworkError(
          `上传错误: ${error.errMsg}`,
          'UPLOAD_ERROR'
        );
      }
      throw error;
    }
  }

  /**
   * 下载文件
   */
  async downloadFile(url: string): Promise<string> {
    try {
      const response = await new Promise<UniApp.DownloadSuccessData>((resolve, reject) => {
        uni.downloadFile({
          url: url.startsWith('http') ? url : `${this.baseURL}${url}`,
          success: (res) => {
            if (res.statusCode === 200) {
              resolve(res);
            } else {
              reject(new Error(`下载失败: ${res.statusCode}`));
            }
          },
          fail: (err) => reject(err)
        });
      });

      return response.tempFilePath;
    } catch (error: any) {
      throw this.createNetworkError(
        `下载错误: ${error.message || error.errMsg}`,
        'DOWNLOAD_ERROR'
      );
    }
  }

  /**
   * 创建网络错误对象
   */
  private createNetworkError(
    message: string,
    code: string,
    statusCode?: number,
    response?: any
  ): NetworkError {
    const error = new Error(message) as NetworkError;
    error.code = code;
    error.statusCode = statusCode;
    error.response = response;
    return error;
  }

  /**
   * 设置基础URL
   */
  setBaseURL(url: string): void {
    this.baseURL = url;
  }

  /**
   * 设置超时时间
   */
  setTimeout(timeout: number): void {
    this.timeout = timeout;
  }
}

// 导出单例
export const httpClient = new HttpClient();
export default httpClient;
