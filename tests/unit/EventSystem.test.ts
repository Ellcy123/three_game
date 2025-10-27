import { EventSystem } from '../../src/core/EventSystem';
import { StateManager } from '../../src/core/StateManager';
import { GameState, Role, PlayerStatus, ItemCombination, Condition } from '../../src/models';

describe('EventSystem', () => {
  let eventSystem: EventSystem;
  let stateManager: StateManager;
  let mockDialogSystem: any;
  let mockInitialState: GameState;

  beforeEach(() => {
    mockInitialState = {
      players: [
        {
          id: 1,
          name: '测试猫',
          role: Role.CAT,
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

    stateManager = new StateManager(mockInitialState);

    mockDialogSystem = {
      displayText: jest.fn(),
    };

    eventSystem = new EventSystem(stateManager, mockDialogSystem);
  });

  describe('checkConditions', () => {
    it('应正确检查playerStatus条件', () => {
      const conditions: Condition[] = [
        { type: 'playerStatus', target: '1', value: PlayerStatus.FREE },
      ];

      expect(eventSystem.checkConditions(conditions)).toBe(true);

      stateManager.changePlayerStatus(1, PlayerStatus.TRAPPED);
      expect(eventSystem.checkConditions(conditions)).toBe(false);
    });

    it('应正确检查hasItem条件', () => {
      const conditions: Condition[] = [{ type: 'hasItem', target: 'key', value: true }];

      expect(eventSystem.checkConditions(conditions)).toBe(false);

      stateManager.addItem('key');
      expect(eventSystem.checkConditions(conditions)).toBe(true);
    });

    it('应正确检查eventTriggered条件', () => {
      const conditions: Condition[] = [
        { type: 'eventTriggered', target: 'test_event', value: true },
      ];

      expect(eventSystem.checkConditions(conditions)).toBe(false);

      stateManager.markEventTriggered('test_event');
      expect(eventSystem.checkConditions(conditions)).toBe(true);
    });

    it('应正确检查areaUnlocked条件', () => {
      const conditions: Condition[] = [
        { type: 'areaUnlocked', target: 'small_room', value: true },
      ];

      expect(eventSystem.checkConditions(conditions)).toBe(false);

      stateManager.unlockArea('small_room');
      expect(eventSystem.checkConditions(conditions)).toBe(true);
    });

    it('应支持多重条件（AND关系）', () => {
      const conditions: Condition[] = [
        { type: 'playerStatus', target: '1', value: PlayerStatus.FREE },
        { type: 'hasItem', target: 'key', value: true },
      ];

      expect(eventSystem.checkConditions(conditions)).toBe(false);

      stateManager.addItem('key');
      expect(eventSystem.checkConditions(conditions)).toBe(true);
    });

    it('应支持!=操作符', () => {
      const conditions: Condition[] = [
        { type: 'hasItem', target: 'key', operator: '!=', value: true },
      ];

      expect(eventSystem.checkConditions(conditions)).toBe(true);

      stateManager.addItem('key');
      expect(eventSystem.checkConditions(conditions)).toBe(false);
    });
  });

  describe('triggerEvent', () => {
    it('应应用所有效果', async () => {
      const combo: ItemCombination = {
        id: 'test_combo',
        items: ['cat', 'luggage'],
        conditions: [],
        effects: [
          { type: 'get_item', target: 'key' },
          { type: 'hp_change', target: '1', value: -1 },
        ],
        isOneTime: false,
        isKey: false,
        priority: 1,
      };

      await eventSystem.triggerEvent(combo);

      const state = stateManager.getState();
      expect(state.inventory.has('key')).toBe(true);
      expect(state.players[0].hp).toBe(7);
    });

    it('应阻止条件不满足的事件', async () => {
      const combo: ItemCombination = {
        id: 'test_combo',
        items: ['cat', 'luggage'],
        conditions: [{ type: 'hasItem', target: 'key', value: true }],
        effects: [{ type: 'get_letter', target: 'C' }],
        isOneTime: false,
        isKey: false,
        priority: 1,
      };

      await eventSystem.triggerEvent(combo);

      const state = stateManager.getState();
      expect(state.letters.has('C')).toBe(false);
      expect(mockDialogSystem.displayText).toHaveBeenCalledWith('当前无法执行此操作');
    });

    it('应阻止重复触发一次性事件', async () => {
      const combo: ItemCombination = {
        id: 'test_combo',
        items: ['cat', 'luggage'],
        conditions: [],
        effects: [{ type: 'get_item', target: 'key' }],
        isOneTime: true,
        isKey: false,
        priority: 1,
      };

      await eventSystem.triggerEvent(combo);
      await eventSystem.triggerEvent(combo);

      expect(mockDialogSystem.displayText).toHaveBeenCalledWith('这个操作已经执行过了');
    });

    it('应允许重复触发可复用事件', async () => {
      const combo: ItemCombination = {
        id: 'test_combo',
        items: ['cat', 'luggage'],
        conditions: [],
        effects: [{ type: 'hp_change', target: '1', value: 1 }],
        isOneTime: false,
        isKey: false,
        priority: 1,
      };

      await eventSystem.triggerEvent(combo);
      await eventSystem.triggerEvent(combo);

      const state = stateManager.getState();
      expect(state.players[0].hp).toBe(10); // 8 + 1 + 1
    });
  });

  describe('applyEffect', () => {
    it.todo('应正确应用所有效果类型');
    it.todo('应处理display_text效果');
    it.todo('应处理trigger_ui效果');
  });
});
