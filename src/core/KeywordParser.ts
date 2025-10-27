import { ItemCombination } from '../models';

/**
 * 关键词解析器
 * 负责解析玩家输入，匹配道具组合
 */
export class KeywordParser {
  private synonymMap: Map<string, string>;

  /**
   * 构造函数
   * @param synonyms 同义词映射（如 {"猫": ["玩家1", "角色1", "猫咪"]}）
   */
  constructor(synonyms: Record<string, string[]>) {
    this.synonymMap = new Map();
    this.initializeSynonyms(synonyms);
  }

  /**
   * 初始化同义词映射
   */
  private initializeSynonyms(synonyms: Record<string, string[]>): void {
    for (const [standard, aliases] of Object.entries(synonyms)) {
      // 标准名称映射到自己
      this.synonymMap.set(standard.toLowerCase(), standard.toLowerCase());

      // 所有别名映射到标准名称
      aliases.forEach(alias => {
        this.synonymMap.set(alias.toLowerCase(), standard.toLowerCase());
      });
    }
  }

  /**
   * 解析玩家输入
   * @param input 原始输入（如 "猫 + 行李箱"）
   * @returns 标准化的道具数组（如 ["cat", "luggage"]），排序后
   */
  parseInput(input: string): string[] {
    // 1. 去除空格、统一小写
    const normalized = input.replace(/\s+/g, '').toLowerCase();

    // 2. 按"+"分割
    const parts = normalized.split('+').filter(p => p.length > 0);

    // 3. 映射同义词
    const standardized = parts.map(part => {
      return this.synonymMap.get(part) || part;
    });

    // 4. 排序（解决顺序问题）
    return standardized.sort();
  }

  /**
   * 匹配道具组合
   * @param items 标准化的道具数组
   * @param combinations 可用的组合列表
   * @returns 匹配的组合，如果没有匹配则返回null
   */
  matchCombination(
    items: string[],
    combinations: ItemCombination[]
  ): ItemCombination | null {
    // 1. 查找所有items完全匹配的组合
    const matches = combinations.filter(combo => {
      const sortedComboItems = [...combo.items].sort();
      return (
        sortedComboItems.length === items.length &&
        sortedComboItems.every((item, index) => item === items[index])
      );
    });

    if (matches.length === 0) {
      return null;
    }

    // 2. 按优先级排序（降序）
    matches.sort((a, b) => b.priority - a.priority);

    // 3. 返回第一个匹配的组合
    return matches[0];
  }

  /**
   * 注册玩家自定义名称
   * @param role 角色标准名称（如 "cat"）
   * @param customName 玩家自定义名称
   */
  registerPlayerName(role: string, customName: string): void {
    this.synonymMap.set(customName.toLowerCase(), role.toLowerCase());
  }

  /**
   * 获取标准名称
   * @param alias 别名
   * @returns 标准名称，如果没有映射则返回原值
   */
  getStandardName(alias: string): string {
    return this.synonymMap.get(alias.toLowerCase()) || alias.toLowerCase();
  }
}
