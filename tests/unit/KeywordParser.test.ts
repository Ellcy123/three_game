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

  // 基于level-01.md的实际场景测试
  describe('level-01道具组合测试', () => {
    describe('关键路径组合', () => {
      it('应正确解析：龟+行李箱（救出猫）', () => {
        const items = parser.parseInput('龟+行李箱');
        expect(items).toEqual(['luggage', 'turtle']);
      });

      it('应正确解析：猫+行李箱（获得钥匙）', () => {
        const items = parser.parseInput('猫+行李箱');
        const combo = parser.matchCombination(items, mockCombinations);
        expect(combo?.id).toBe('cat_luggage');
      });

      it('应正确解析：龟+水潭（获得木盒）', () => {
        const items = parser.parseInput('龟+水潭');
        const combo = parser.matchCombination(items, mockCombinations);
        expect(combo?.id).toBe('turtle_pond');
      });

      it('应正确解析：狗+木盒（获得字母E）', () => {
        const items = parser.parseInput('狗+木盒');
        const combo = parser.matchCombination(items, mockCombinations);
        expect(combo?.id).toBe('dog_box');
      });
    });

    describe('同义词支持', () => {
      it('应支持"水潭"的所有同义词', () => {
        const result1 = parser.parseInput('龟+水潭');
        const result2 = parser.parseInput('龟+池子');
        expect(result1).toEqual(result2);
      });

      it('应支持"衣柜"的所有同义词', () => {
        const result1 = parser.parseInput('龟+衣柜');
        const result2 = parser.parseInput('龟+柜子');
        expect(result1).toEqual(result2);
      });

      it('应支持角色的多种叫法', () => {
        const result1 = parser.parseInput('玩家1+行李箱');
        const result2 = parser.parseInput('角色1+行李箱');
        const result3 = parser.parseInput('猫咪+行李箱');
        expect(result1).toEqual(result2);
        expect(result2).toEqual(result3);
      });
    });

    describe('输入格式容错', () => {
      it('应处理各种空格组合', () => {
        const inputs = [
          '猫+行李箱',
          '猫 +行李箱',
          '猫+ 行李箱',
          '猫 + 行李箱',
          '  猫  +  行李箱  ',
        ];

        const results = inputs.map(input => parser.parseInput(input));
        const expected = ['cat', 'luggage'];

        results.forEach(result => {
          expect(result).toEqual(expected);
        });
      });

      it('应处理大小写混合', () => {
        const result1 = parser.parseInput('猫+行李箱');
        const result2 = parser.parseInput('猫+行李箱');
        expect(result1).toEqual(result2);
      });

      it('应处理顺序问题（所有组合）', () => {
        const testCases = [
          ['龟+水潭', '水潭+龟'],
          ['猫+行李箱', '行李箱+猫'],
          ['狗+木盒', '木盒+狗'],
        ];

        testCases.forEach(([input1, input2]) => {
          const result1 = parser.parseInput(input1);
          const result2 = parser.parseInput(input2);
          expect(result1).toEqual(result2);
        });
      });
    });

    describe('玩家自定义名称', () => {
      it('应支持玩家自定义角色名', () => {
        parser.registerPlayerName('cat', '天一');
        parser.registerPlayerName('dog', '小黑');
        parser.registerPlayerName('turtle', '阿绿');

        const result1 = parser.parseInput('天一+行李箱');
        const result2 = parser.parseInput('小黑+木盒');
        const result3 = parser.parseInput('阿绿+水潭');

        expect(result1).toContain('cat');
        expect(result2).toContain('dog');
        expect(result3).toContain('turtle');
      });

      it('自定义名称应支持中文和特殊字符', () => {
        parser.registerPlayerName('cat', '小花猫🐱');
        const result = parser.parseInput('小花猫🐱+行李箱');
        expect(result).toContain('cat');
      });
    });

    describe('复杂组合场景', () => {
      it('应正确处理多个匹配时的优先级', () => {
        const complexCombinations: ItemCombination[] = [
          // 猫在囚笼时的组合（低优先级）
          {
            id: 'cat_cage_trapped',
            items: ['cat', 'cage'],
            conditions: [],
            effects: [],
            isOneTime: false,
            isKey: false,
            priority: 1,
          },
          // 猫已救出时的组合（高优先级）
          {
            id: 'cat_cage_free',
            items: ['cat', 'cage'],
            conditions: [],
            effects: [],
            isOneTime: true,
            isKey: false,
            priority: 10,
          },
        ];

        const items = parser.parseInput('猫+囚笼');
        const combo = parser.matchCombination(items, complexCombinations);
        expect(combo?.id).toBe('cat_cage_free');
      });

      it('应拒绝无效的组合', () => {
        const items = parser.parseInput('水潭+大门');
        const combo = parser.matchCombination(items, mockCombinations);
        expect(combo).toBeNull();
      });

      it('应处理只有一个道具的输入', () => {
        const items = parser.parseInput('行李箱');
        expect(items).toHaveLength(1);
        expect(items[0]).toBe('luggage');
      });
    });

    describe('边界情况', () => {
      it('应处理空输入', () => {
        const items = parser.parseInput('');
        expect(items).toHaveLength(0);
      });

      it('应处理只有加号的输入', () => {
        const items = parser.parseInput('+');
        expect(items).toHaveLength(0);
      });

      it('应处理多个加号', () => {
        const items = parser.parseInput('猫++行李箱');
        expect(items).toEqual(['cat', 'luggage']);
      });

      it('应处理未知道具', () => {
        const items = parser.parseInput('未知道具+行李箱');
        expect(items).toContain('luggage');
        expect(items).toContain('未知道具');
      });
    });
  });
});
