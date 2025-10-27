/**
 * 玩家角色枚举
 */
export enum Role {
  CAT = 'cat',
  DOG = 'dog',
  TURTLE = 'turtle',
}

/**
 * 玩家状态枚举
 */
export enum PlayerStatus {
  TRAPPED = 'trapped', // 被困
  FREE = 'free',       // 自由
  DEAD = 'dead',       // 死亡
}

/**
 * 玩家数据模型
 */
export interface Player {
  /** 玩家ID (1=猫, 2=狗, 3=龟) */
  id: number;

  /** 玩家自定义名称 */
  name: string;

  /** 玩家角色 */
  role: Role;

  /** 当前生命值 */
  hp: number;

  /** 最大生命值 */
  maxHp: number;

  /** 玩家状态 */
  status: PlayerStatus;

  /** 是否可行动 */
  canAct: boolean;

  /** 被困位置（如果被困） */
  trapLocation?: string;
}
