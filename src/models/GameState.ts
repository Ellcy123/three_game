import { Player } from './Player';

/**
 * 游戏状态
 */
export interface GameState {
  /** 3个玩家 */
  players: Player[];

  /** 持有的道具 */
  inventory: Set<string>;

  /** 收集的字母（C/E/H/O） */
  letters: Set<string>;

  /** 已触发的事件ID */
  triggeredEvents: Set<string>;

  /** 已解锁的区域 */
  unlockedAreas: Set<string>;

  /** 当前关卡 */
  currentLevel: number;

  /** 关卡配置数据 */
  levelData: any;
}

/**
 * 可序列化的游戏状态（用于存档）
 */
export interface SerializableGameState {
  players: Player[];
  inventory: string[];
  letters: string[];
  triggeredEvents: string[];
  unlockedAreas: string[];
  currentLevel: number;
  levelData: any;
}
