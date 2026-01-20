const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.example.com';

interface RequestOptions extends UniApp.RequestOptions {
  skipAuth?: boolean;
}

const request = <T = any>(options: RequestOptions): Promise<T> => {
  return new Promise((resolve, reject) => {
    // 请求拦截器
    const token = uni.getStorageSync('token');
    const header = {
      'Content-Type': 'application/json',
      ...options.header,
    };

    if (token && !options.skipAuth) {
      header['Authorization'] = `Bearer ${token}`;
    }

    uni.request({
      url: options.url.startsWith('http') ? options.url : `${BASE_URL}${options.url}`,
      method: options.method || 'GET',
      data: options.data,
      header,
      success: (res) => {
        // 响应拦截器
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data as T);
        } else if (res.statusCode === 401) {
          // 未登录处理
          uni.showToast({ title: '请先登录', icon: 'none' });
          // 可以触发登出逻辑
          reject(res);
        } else {
          uni.showToast({ title: `请求失败: ${res.statusCode}`, icon: 'none' });
          reject(res);
        }
      },
      fail: (err) => {
        uni.showToast({ title: '网络错误', icon: 'none' });
        reject(err);
      },
    });
  });
};

export default request;
