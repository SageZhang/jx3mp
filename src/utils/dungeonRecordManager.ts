/**
 * 副本记录管理器
 * 提供副本记录的增删改查功能
 */

import type { DungeonRecord, RecordFilter, RecordSortBy } from '@/types';
import { storageManager } from './storage';
import { dataValidator } from './validator';

class DungeonRecordManager {
  /**
   * 添加副本记录
   */
  async addRecord(record: Omit<DungeonRecord, 'id' | 'netIncome'>): Promise<string> {
    // 验证数据
    const validation = dataValidator.validateDungeonRecord(record);
    if (!validation.isValid) {
      throw new Error(`数据验证失败: ${validation.errors.map(e => e.message).join(', ')}`);
    }

    // 生成ID
    const id = `record_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // 计算净收益
    const netIncome = record.revenue - record.cost;

    // 创建完整记录
    const fullRecord: DungeonRecord = {
      ...record,
      id,
      netIncome
    };

    // 获取现有记录
    const records = await this.getRecords();
    records.push(fullRecord);

    // 保存到storage
    await storageManager.setItem('dungeon_records', records);

    // 更新索引
    await this.updateRecordIndex(fullRecord);

    return id;
  }

  /**
   * 获取副本记录列表
   */
  async getRecords(filter?: RecordFilter): Promise<DungeonRecord[]> {
    try {
      const records = await storageManager.getItem('dungeon_records') || [];
      
      if (!filter) {
        return records;
      }

      // 应用筛选条件
      return records.filter((record: DungeonRecord) => {
        // 日期范围筛选
        if (filter.dateRange) {
          const [start, end] = filter.dateRange;
          const recordDate = new Date(record.timestamp);
          if (recordDate < start || recordDate > end) {
            return false;
          }
        }

        // 副本类型筛选
        if (filter.dungeonTypes && filter.dungeonTypes.length > 0) {
          if (!filter.dungeonTypes.includes(record.dungeonType)) {
            return false;
          }
        }

        // 最小收益筛选
        if (filter.minRevenue !== undefined && record.revenue < filter.minRevenue) {
          return false;
        }

        // 角色名称筛选
        if (filter.characterName && record.characterName !== filter.characterName) {
          return false;
        }

        return true;
      });
    } catch (error) {
      console.error('获取副本记录失败:', error);
      return [];
    }
  }

  /**
   * 获取单条记录
   */
  async getRecord(id: string): Promise<DungeonRecord | null> {
    const records = await this.getRecords();
    return records.find(r => r.id === id) || null;
  }

  /**
   * 更新副本记录
   */
  async updateRecord(id: string, updates: Partial<DungeonRecord>): Promise<void> {
    // 验证更新数据
    if (Object.keys(updates).length > 0) {
      const validation = dataValidator.validateDungeonRecord(updates);
      if (!validation.isValid) {
        throw new Error(`数据验证失败: ${validation.errors.map(e => e.message).join(', ')}`);
      }
    }

    // 获取现有记录
    const records = await this.getRecords();
    const index = records.findIndex(r => r.id === id);

    if (index === -1) {
      throw new Error('记录不存在');
    }

    // 更新记录
    const updatedRecord = {
      ...records[index],
      ...updates
    };

    // 重新计算净收益
    if (updates.revenue !== undefined || updates.cost !== undefined) {
      updatedRecord.netIncome = updatedRecord.revenue - updatedRecord.cost;
    }

    records[index] = updatedRecord;

    // 保存到storage
    await storageManager.setItem('dungeon_records', records);

    // 更新索引
    await this.updateRecordIndex(updatedRecord);
  }

  /**
   * 删除副本记录
   */
  async deleteRecord(id: string): Promise<void> {
    // 获取现有记录
    const records = await this.getRecords();
    const filteredRecords = records.filter(r => r.id !== id);

    if (filteredRecords.length === records.length) {
      throw new Error('记录不存在');
    }

    // 保存到storage
    await storageManager.setItem('dungeon_records', filteredRecords);

    // 更新索引
    await this.rebuildRecordIndex(filteredRecords);
  }

  /**
   * 排序记录
   */
  sortRecords(records: DungeonRecord[], sortBy: RecordSortBy, ascending: boolean = false): DungeonRecord[] {
    const sorted = [...records];

    sorted.sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'time':
          comparison = a.timestamp - b.timestamp;
          break;
        case 'revenue':
          comparison = a.revenue - b.revenue;
          break;
        case 'dungeon':
          comparison = a.dungeonName.localeCompare(b.dungeonName);
          break;
      }

      return ascending ? comparison : -comparison;
    });

    return sorted;
  }

  /**
   * 导出记录
   */
  async exportRecords(format: 'json' | 'csv' = 'json'): Promise<string> {
    const records = await this.getRecords();

    if (format === 'json') {
      return JSON.stringify(records, null, 2);
    } else {
      // CSV格式
      const headers = ['ID', '副本名称', '副本类型', '收益', '成本', '净收益', '时间', '角色', '团牌', '备注'];
      const rows = records.map(r => [
        r.id,
        r.dungeonName,
        r.dungeonType,
        r.revenue,
        r.cost,
        r.netIncome,
        new Date(r.timestamp).toLocaleString(),
        r.characterName || '',
        r.guildTag || '',
        r.notes || ''
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');

      return csvContent;
    }
  }

  /**
   * 导入记录
   */
  async importRecords(data: string, format: 'json' | 'csv' = 'json'): Promise<number> {
    let importedRecords: DungeonRecord[] = [];

    if (format === 'json') {
      try {
        importedRecords = JSON.parse(data);
      } catch (error) {
        throw new Error('JSON格式无效');
      }
    } else {
      // CSV格式解析
      const lines = data.split('\n');
      if (lines.length < 2) {
        throw new Error('CSV文件为空');
      }

      // 跳过标题行
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        const cells = line.split(',').map(cell => cell.replace(/^"|"$/g, ''));
        if (cells.length < 7) continue;

        importedRecords.push({
          id: cells[0],
          dungeonName: cells[1],
          dungeonType: cells[2] as any,
          revenue: parseFloat(cells[3]),
          cost: parseFloat(cells[4]),
          netIncome: parseFloat(cells[5]),
          timestamp: new Date(cells[6]).getTime(),
          characterName: cells[7] || undefined,
          guildTag: cells[8] || undefined,
          notes: cells[9] || undefined
        });
      }
    }

    // 验证导入的记录
    for (const record of importedRecords) {
      const validation = dataValidator.validateDungeonRecord(record);
      if (!validation.isValid) {
        throw new Error(`导入的记录验证失败: ${validation.errors.map(e => e.message).join(', ')}`);
      }
    }

    // 获取现有记录
    const existingRecords = await this.getRecords();

    // 合并记录（去重）
    const existingIds = new Set(existingRecords.map(r => r.id));
    const newRecords = importedRecords.filter(r => !existingIds.has(r.id));

    const allRecords = [...existingRecords, ...newRecords];

    // 保存到storage
    await storageManager.setItem('dungeon_records', allRecords);

    // 重建索引
    await this.rebuildRecordIndex(allRecords);

    return newRecords.length;
  }

  /**
   * 更新记录索引
   */
  private async updateRecordIndex(record: DungeonRecord): Promise<void> {
    const dateKey = new Date(record.timestamp).toISOString().split('T')[0];
    const index = await storageManager.getItem('records_index') || {};

    if (!index[dateKey]) {
      index[dateKey] = [];
    }

    if (!index[dateKey].includes(record.id)) {
      index[dateKey].push(record.id);
    }

    await storageManager.setItem('records_index', index);
  }

  /**
   * 重建记录索引
   */
  private async rebuildRecordIndex(records: DungeonRecord[]): Promise<void> {
    const index: Record<string, string[]> = {};

    for (const record of records) {
      const dateKey = new Date(record.timestamp).toISOString().split('T')[0];
      if (!index[dateKey]) {
        index[dateKey] = [];
      }
      index[dateKey].push(record.id);
    }

    await storageManager.setItem('records_index', index);
  }

  /**
   * 获取统计数据
   */
  async getStatistics(): Promise<{
    totalRecords: number;
    totalRevenue: number;
    totalCost: number;
    totalNetIncome: number;
    averageRevenue: number;
  }> {
    const records = await this.getRecords();

    const totalRecords = records.length;
    const totalRevenue = records.reduce((sum, r) => sum + r.revenue, 0);
    const totalCost = records.reduce((sum, r) => sum + r.cost, 0);
    const totalNetIncome = totalRevenue - totalCost;
    const averageRevenue = totalRecords > 0 ? totalRevenue / totalRecords : 0;

    return {
      totalRecords,
      totalRevenue,
      totalCost,
      totalNetIncome,
      averageRevenue
    };
  }
}

// 导出单例
export const dungeonRecordManager = new DungeonRecordManager();
export default dungeonRecordManager;
