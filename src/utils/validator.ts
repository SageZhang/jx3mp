/**
 * 数据验证器
 * 提供数据验证功能
 */

import type { DungeonRecord, ValidationResult, ValidationError, ValidationWarning } from '@/types';

class DataValidator {
  /**
   * 验证副本记录
   */
  validateDungeonRecord(record: Partial<DungeonRecord>): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];

    // 验证副本名称
    if (!record.dungeonName || record.dungeonName.trim() === '') {
      errors.push({
        field: 'dungeonName',
        message: '请选择副本名称',
        code: 'REQUIRED_FIELD'
      });
    }

    // 验证副本类型
    if (!record.dungeonType) {
      errors.push({
        field: 'dungeonType',
        message: '请选择副本类型',
        code: 'REQUIRED_FIELD'
      });
    } else if (!['normal', 'heroic', 'raid'].includes(record.dungeonType)) {
      errors.push({
        field: 'dungeonType',
        message: '副本类型无效',
        code: 'INVALID_VALUE'
      });
    }

    // 验证收益
    if (record.revenue === undefined || record.revenue === null) {
      errors.push({
        field: 'revenue',
        message: '请输入收益',
        code: 'REQUIRED_FIELD'
      });
    } else if (record.revenue < 0) {
      errors.push({
        field: 'revenue',
        message: '收益不能为负数',
        code: 'INVALID_VALUE'
      });
    } else if (record.revenue > 10000000) {
      warnings.push({
        field: 'revenue',
        message: '收益金额较大，请确认是否正确'
      });
    }

    // 验证成本
    if (record.cost === undefined || record.cost === null) {
      errors.push({
        field: 'cost',
        message: '请输入成本',
        code: 'REQUIRED_FIELD'
      });
    } else if (record.cost < 0) {
      errors.push({
        field: 'cost',
        message: '成本不能为负数',
        code: 'INVALID_VALUE'
      });
    } else if (record.cost > 10000000) {
      warnings.push({
        field: 'cost',
        message: '成本金额较大，请确认是否正确'
      });
    }

    // 验证时间戳
    if (!record.timestamp) {
      errors.push({
        field: 'timestamp',
        message: '请选择时间',
        code: 'REQUIRED_FIELD'
      });
    } else {
      const now = Date.now();
      const oneYearAgo = now - 365 * 24 * 60 * 60 * 1000;
      const oneMonthLater = now + 30 * 24 * 60 * 60 * 1000;

      if (record.timestamp < oneYearAgo) {
        warnings.push({
          field: 'timestamp',
          message: '记录时间距今超过一年'
        });
      } else if (record.timestamp > oneMonthLater) {
        errors.push({
          field: 'timestamp',
          message: '记录时间不能超过当前时间太多',
          code: 'INVALID_VALUE'
        });
      }
    }

    // 验证角色名称长度
    if (record.characterName && record.characterName.length > 20) {
      errors.push({
        field: 'characterName',
        message: '角色名称不能超过20个字符',
        code: 'INVALID_LENGTH'
      });
    }

    // 验证团牌长度
    if (record.guildTag && record.guildTag.length > 10) {
      errors.push({
        field: 'guildTag',
        message: '团牌不能超过10个字符',
        code: 'INVALID_LENGTH'
      });
    }

    // 验证备注长度
    if (record.notes && record.notes.length > 200) {
      errors.push({
        field: 'notes',
        message: '备注不能超过200个字符',
        code: 'INVALID_LENGTH'
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * 验证筛选条件
   */
  validateRecordFilter(filter: any): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];

    // 验证日期范围
    if (filter.dateRange) {
      if (!Array.isArray(filter.dateRange) || filter.dateRange.length !== 2) {
        errors.push({
          field: 'dateRange',
          message: '日期范围格式无效',
          code: 'INVALID_FORMAT'
        });
      } else {
        const [start, end] = filter.dateRange;
        if (!(start instanceof Date) || !(end instanceof Date)) {
          errors.push({
            field: 'dateRange',
            message: '日期格式无效',
            code: 'INVALID_FORMAT'
          });
        } else if (start > end) {
          errors.push({
            field: 'dateRange',
            message: '开始日期不能晚于结束日期',
            code: 'INVALID_VALUE'
          });
        }
      }
    }

    // 验证副本类型
    if (filter.dungeonTypes) {
      if (!Array.isArray(filter.dungeonTypes)) {
        errors.push({
          field: 'dungeonTypes',
          message: '副本类型格式无效',
          code: 'INVALID_FORMAT'
        });
      } else {
        const validTypes = ['normal', 'heroic', 'raid'];
        const invalidTypes = filter.dungeonTypes.filter((type: string) => !validTypes.includes(type));
        if (invalidTypes.length > 0) {
          errors.push({
            field: 'dungeonTypes',
            message: `无效的副本类型: ${invalidTypes.join(', ')}`,
            code: 'INVALID_VALUE'
          });
        }
      }
    }

    // 验证最小收益
    if (filter.minRevenue !== undefined && filter.minRevenue !== null) {
      if (typeof filter.minRevenue !== 'number') {
        errors.push({
          field: 'minRevenue',
          message: '最小收益必须是数字',
          code: 'INVALID_TYPE'
        });
      } else if (filter.minRevenue < 0) {
        errors.push({
          field: 'minRevenue',
          message: '最小收益不能为负数',
          code: 'INVALID_VALUE'
        });
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
}

// 导出单例
export const dataValidator = new DataValidator();
export default dataValidator;
