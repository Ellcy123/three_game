import { StateManager } from '../../src/core/StateManager';
import { GameState, Role, PlayerStatus } from '../../src/models';

describe('StateManager', () => {
  let manager: StateManager;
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
        {
          id: 2,
          name: '测试狗',
          role: Role.DOG,
          hp: 8,
          maxHp: 8,
          status: PlayerStatus.FREE,
          canAct: true,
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

    manager = new StateManager(mockInitialState);
  });

  describe('getState', () => {
    it('应返回状态的深拷贝', () => {
      const state1 = manager.getState();
      const state2 = manager.getState();
      expect(state1).not.toBe(state2);
      expect(state1.players).not.toBe(state2.players);
    });
  });

  describe('getPlayer', () => {
    it('应返回正确的玩家', () => {
      const player = manager.getPlayer(1);
      expect(player).toBeDefined();
      expect(player?.name).toBe('测试猫');
    });

    it('应在玩家不存在时返回undefined', () => {
      const player = manager.getPlayer(999);
      expect(player).toBeUndefined();
    });
  });

  describe('updateHP', () => {
    it('应正确更新生命值', () => {
      manager.updateHP(1, -3);
      const player = manager.getPlayer(1);
      expect(player?.hp).toBe(5);
    });

    it('第一关应锁定HP最低为1', () => {
      manager.updateHP(1, -10);
      const player = manager.getPlayer(1);
      expect(player?.hp).toBe(1);
      expect(player?.status).not.toBe(PlayerStatus.DEAD);
    });

    it('应触发hp_changed事件', done => {
      manager.on('hp_changed', (data: any) => {
        expect(data.playerId).toBe(1);
        expect(data.change).toBe(-3);
        expect(data.newHp).toBe(5);
        done();
      });
      manager.updateHP(1, -3);
    });
  });

  describe('changePlayerStatus', () => {
    it('应改变玩家状态', () => {
      manager.changePlayerStatus(1, PlayerStatus.TRAPPED);
      const player = manager.getPlayer(1);
      expect(player?.status).toBe(PlayerStatus.TRAPPED);
      expect(player?.canAct).toBe(false);
    });

    it('FREE状态应允许行动', () => {
      manager.changePlayerStatus(1, PlayerStatus.FREE);
      const player = manager.getPlayer(1);
      expect(player?.canAct).toBe(true);
    });
  });

  describe('道具管理', () => {
    it('应添加道具到背包', () => {
      manager.addItem('key');
      expect(manager.hasItem('key')).toBe(true);
    });

    it('应移除道具', () => {
      manager.addItem('key');
      manager.removeItem('key');
      expect(manager.hasItem('key')).toBe(false);
    });
  });

  describe('字母收集', () => {
    it('应添加字母', () => {
      manager.addLetter('C');
      const state = manager.getState();
      expect(state.letters.has('C')).toBe(true);
    });

    it('应检查是否收集齐所有字母', () => {
      expect(manager.hasAllLetters()).toBe(false);

      manager.addLetter('C');
      manager.addLetter('E');
      manager.addLetter('H');
      manager.addLetter('O');

      expect(manager.hasAllLetters()).toBe(true);
    });

    it('应统一字母大小写', () => {
      manager.addLetter('c');
      const state = manager.getState();
      expect(state.letters.has('C')).toBe(true);
    });
  });

  describe('区域管理', () => {
    it('应解锁区域', () => {
      manager.unlockArea('small_room');
      expect(manager.isAreaUnlocked('small_room')).toBe(true);
    });
  });

  describe('事件记录', () => {
    it('应标记事件已触发', () => {
      manager.markEventTriggered('test_event');
      expect(manager.isEventTriggered('test_event')).toBe(true);
    });
  });

  // TODO: 添加存档/读档测试
  describe('存档功能', () => {
    it.todo('应正确保存游戏');
    it.todo('应正确加载游戏');
  });
});
