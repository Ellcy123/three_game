import { KeywordParser } from '../../src/core/KeywordParser';
import { ItemCombination } from '../../src/models';

describe('KeywordParser', () => {
  let parser: KeywordParser;
  let mockSynonyms: Record<string, string[]>;
  let mockCombinations: ItemCombination[];

  beforeEach(() => {
    // 完整的同义词映射（基于level-01.md）
    mockSynonyms = {
      cat: ['猫', '玩家1', '角色1', '猫咪', '小猫'],
      dog: ['狗', '玩家2', '角色2', '狗狗', '小狗'],
      turtle: ['龟', '玩家3', '角色3', '乌龟', '小龟'],
      luggage: ['行李箱', '箱子'],
      pond: ['水潭', '池子'],
      wardrobe: ['衣柜', '柜子'],
      cage: ['囚笼', '笼子', '铁笼'],
      key: ['钥匙'],
      box: ['木盒', '盒子'],
      monitor: ['显示器', '屏幕'],
      computer: ['电脑', '计算机'],
      vase: ['花瓶'],
      door: ['大门', '门'],
    };

    mockCombinations = [
      {
        id: 'cat_luggage',
        items: ['cat', 'luggage'],
        conditions: [],
        effects: [],
        isOneTime: true,
        isKey: true,
        priority: 10,
      },
      {
        id: 'turtle_pond',
        items: ['turtle', 'pond'],
        conditions: [],
        effects: [],
        isOneTime: false,
        isKey: true,
        priority: 10,
      },
      {
        id: 'dog_box',
        items: ['dog', 'box'],
        conditions: [],
        effects: [],
        isOneTime: true,
        isKey: true,
        priority: 10,
      },
    ];

    parser = new KeywordParser(mockSynonyms);
  });

  describe('parseInput', () => {
    it('应去除空格并统一小写', () => {
      const result = parser.parseInput('猫 + 行李箱');
      expect(result).toContain('cat');
      expect(result).toContain('luggage');
    });

    it('应处理同义词', () => {
      const result = parser.parseInput('玩家1+行李箱');
      expect(result).toContain('cat');
      expect(result).toContain('luggage');
    });

    it('应解决顺序问题', () => {
      const result1 = parser.parseInput('猫+行李箱');
      const result2 = parser.parseInput('行李箱+猫');
      expect(result1).toEqual(result2);
    });

    it('应处理多余的空格', () => {
      const result = parser.parseInput('  猫  +  行李箱  ');
      expect(result).toHaveLength(2);
    });
  });

  describe('matchCombination', () => {
    it('应返回匹配的组合', () => {
      const items = parser.parseInput('猫+行李箱');
      const combo = parser.matchCombination(items, mockCombinations);
      expect(combo).not.toBeNull();
      expect(combo?.id).toBe('cat_luggage');
    });

    it('应在无匹配时返回null', () => {
      const items = parser.parseInput('猫+狗');
      const combo = parser.matchCombination(items, mockCombinations);
      expect(combo).toBeNull();
    });

    it('应按优先级返回组合', () => {
      const combinations: ItemCombination[] = [
        {
          id: 'combo_low',
          items: ['cat', 'luggage'],
          conditions: [],
          effects: [],
          isOneTime: false,
          isKey: false,
          priority: 1,
        },
        {
          id: 'combo_high',
          items: ['cat', 'luggage'],
          conditions: [],
          effects: [],
          isOneTime: true,
          isKey: true,
          priority: 10,
        },
      ];

      const items = parser.parseInput('猫+行李箱');
      const combo = parser.matchCombination(items, combinations);
      expect(combo?.id).toBe('combo_high');
    });
  });

  describe('registerPlayerName', () => {
    it('应注册玩家自定义名称', () => {
      parser.registerPlayerName('cat', '天一');
      const result = parser.parseInput('天一+行李箱');
      expect(result).toContain('cat');
    });
  });

  describe('getStandardName', () => {
    it('应返回标准名称', () => {
      expect(parser.getStandardName('猫')).toBe('cat');
      expect(parser.getStandardName('玩家1')).toBe('cat');
    });

    it('应返回原值如果没有映射', () => {
      expect(parser.getStandardName('unknown')).toBe('unknown');
    });
  });
});
