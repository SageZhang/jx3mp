/**
 * 本地存储管理器
 * 提供类型安全的本地存储操作
 */

import type { StorageError, LocalStorageSchema } from '@/types';

class StorageManager {
  /**
   * 设置存储项
   */
  async setItem<K extends keyof LocalStorageSchema>(
    key: K,
    value: LocalStorageSchema[K]
  ): Promise<void> {
    try {
      const data = JSON.stringify(value);
      await new Promise<void>((resolve, reject) => {
        uni.setStorage({
          key: key as string,
          data,
          success: () => resolve(),
          fail: (err) => {
            const error: StorageError = new Error(`存储失败: ${err.errMsg}`) as StorageError;
            error.code = 'STORAGE_SET_ERROR';
            error.key = key as string;
            reject(error);
          }
        });
      });
    } catch (error) {
      const storageError: StorageError = new Error(`存储数据序列化失败`) as StorageError;
      storageError.code = 'STORAGE_SERIALIZE_ERROR';
      storageError.key = key as string;
      throw storageError;
    }
  }

  /**
   * 获取存储项
   */
  async getItem<K extends keyof LocalStorageSchema>(
    key: K
  ): Promise<LocalStorageSchema[K] | null> {
    try {
      const data = await new Promise<string>((resolve, reject) => {
        uni.getStorage({
          key: key as string,
          success: (res) => resolve(res.data),
          fail: () => resolve('')
        });
      });

      if (!data) {
        return null;
      }

      return JSON.parse(data) as LocalStorageSchema[K];
    } catch (error) {
      const storageError: StorageError = new Error(`读取存储数据失败`) as StorageError;
      storageError.code = 'STORAGE_PARSE_ERROR';
      storageError.key = key as string;
      throw storageError;
    }
  }

  /**
   * 批量设置存储项
   */
  async setMultiple(items: Partial<LocalStorageSchema>): Promise<void> {
    const promises = Object.entries(items).map(([key, value]) =>
      this.setItem(key as keyof LocalStorageSchema, value)
    );
    await Promise.all(promises);
  }

  /**
   * 删除存储项
   */
  async removeItem(key: keyof LocalStorageSchema): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      uni.removeStorage({
        key: key as string,
        success: () => resolve(),
        fail: (err) => {
          const error: StorageError = new Error(`删除存储失败: ${err.errMsg}`) as StorageError;
          error.code = 'STORAGE_REMOVE_ERROR';
          error.key = key as string;
          reject(error);
        }
      });
    });
  }

  /**
   * 清空所有存储
   */
  async clear(): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      uni.clearStorage();
      resolve();
    });
  }

  /**
   * 清理过期缓存
   */
  async clearExpiredCache(): Promise<void> {
    const cacheTimestamp = await this.getItem('cache_timestamp');
    if (!cacheTimestamp) {
      return;
    }

    const now = Date.now();
    const expiredKeys: string[] = [];

    // 检查过期的缓存（超过7天）
    Object.entries(cacheTimestamp).forEach(([key, timestamp]) => {
      if (now - timestamp > 7 * 24 * 60 * 60 * 1000) {
        expiredKeys.push(key);
      }
    });

    // 删除过期缓存
    for (const key of expiredKeys) {
      try {
        await this.removeItem(key as keyof LocalStorageSchema);
        delete cacheTimestamp[key];
      } catch (error) {
        console.error(`清理缓存失败: ${key}`, error);
      }
    }

    // 更新缓存时间戳
    if (expiredKeys.length > 0) {
      await this.setItem('cache_timestamp', cacheTimestamp);
    }
  }

  /**
   * 导出所有数据
   */
  async exportData(): Promise<string> {
    try {
      const storageInfo = await new Promise<any>((resolve, reject) => {
        uni.getStorageInfo({
          success: (res) => resolve(res),
          fail: (err) => reject(err)
        });
      });

      const allData: Record<string, any> = {};

      for (const key of storageInfo.keys) {
        try {
          const value = await this.getItem(key as keyof LocalStorageSchema);
          if (value !== null) {
            allData[key] = value;
          }
        } catch (error) {
          console.error(`导出数据失败: ${key}`, error);
        }
      }

      return JSON.stringify(allData, null, 2);
    } catch (error) {
      const storageError: StorageError = new Error(`导出数据失败`) as StorageError;
      storageError.code = 'STORAGE_EXPORT_ERROR';
      throw storageError;
    }
  }

  /**
   * 导入数据
   */
  async importData(data: string): Promise<void> {
    try {
      const parsedData = JSON.parse(data);

      // 清空现有数据
      await this.clear();

      // 导入新数据
      for (const [key, value] of Object.entries(parsedData)) {
        await this.setItem(key as keyof LocalStorageSchema, value as any);
      }
    } catch (error) {
      const storageError: StorageError = new Error(`导入数据失败`) as StorageError;
      storageError.code = 'STORAGE_IMPORT_ERROR';
      throw storageError;
    }
  }

  /**
   * 获取存储信息
   */
  async getStorageInfo(): Promise<any> {
    return new Promise((resolve, reject) => {
      uni.getStorageInfo({
        success: (res) => resolve(res),
        fail: (err) => reject(err)
      });
    });
  }
}

// 导出单例
export const storageManager = new StorageManager();
export default storageManager;
