import { GameState, Role, PlayerStatus, ItemCombination } from '../../src/models';

/**
 * 测试用的初始游戏状态
 */
export const mockInitialState: GameState = {
  players: [
    {
      id: 1,
      name: '测试猫',
      role: Role.CAT,
      hp: 8,
      maxHp: 8,
      status: PlayerStatus.TRAPPED,
      canAct: false,
      trapLocation: 'luggage',
    },
    {
      id: 2,
      name: '测试狗',
      role: Role.DOG,
      hp: 8,
      maxHp: 8,
      status: PlayerStatus.TRAPPED,
      canAct: false,
      trapLocation: 'cage',
    },
    {
      id: 3,
      name: '测试龟',
      role: Role.TURTLE,
      hp: 8,
      maxHp: 8,
      status: PlayerStatus.FREE,
      canAct: true,
    },
  ],
  inventory: new Set(),
  letters: new Set(),
  triggeredEvents: new Set(),
  unlockedAreas: new Set(),
  currentLevel: 1,
  levelData: {},
};

/**
 * 测试用的同义词映射
 */
export const mockSynonyms: Record<string, string[]> = {
  cat: ['猫', '玩家1', '角色1', '猫咪'],
  dog: ['狗', '玩家2', '角色2', '狗狗'],
  turtle: ['龟', '玩家3', '角色3', '乌龟'],
  luggage: ['行李箱', '箱子'],
  cage: ['囚笼', '笼子'],
  key: ['钥匙'],
};

/**
 * 测试用的道具组合
 */
export const mockCombinations: ItemCombination[] = [
  {
    id: 'turtle_luggage',
    items: ['turtle', 'luggage'],
    conditions: [{ type: 'playerStatus', target: '1', value: PlayerStatus.TRAPPED }],
    effects: [
      { type: 'display_text', text: '发现密码锁...' },
      { type: 'trigger_ui', target: 'password_input_luggage' },
    ],
    isOneTime: true,
    isKey: true,
    priority: 10,
  },
  {
    id: 'cat_luggage',
    items: ['cat', 'luggage'],
    conditions: [
      { type: 'playerStatus', target: '1', value: PlayerStatus.FREE },
      { type: 'eventTriggered', target: 'turtle_luggage', value: true },
    ],
    effects: [
      { type: 'display_text', text: '猫从破损的行李箱中找到了一把生锈的钥匙' },
      { type: 'get_item', target: 'key' },
    ],
    isOneTime: true,
    isKey: true,
    priority: 10,
  },
];
