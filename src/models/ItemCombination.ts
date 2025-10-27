/**
 * 条件类型
 */
export type ConditionType =
  | 'playerStatus'   // 玩家状态检查
  | 'hasItem'        // 拥有道具检查
  | 'eventTriggered' // 事件已触发检查
  | 'areaUnlocked';  // 区域已解锁检查

/**
 * 条件操作符
 */
export type ConditionOperator = '==' | '!=' | '>' | '<' | 'includes';

/**
 * 前置条件
 */
export interface Condition {
  /** 条件类型 */
  type: ConditionType;

  /** 目标对象（玩家ID/道具名/事件ID/区域名） */
  target: string;

  /** 操作符 */
  operator?: ConditionOperator;

  /** 期望值 */
  value: any;
}

/**
 * 效果类型
 */
export type EffectType =
  | 'hp_change'      // 生命值变化
  | 'unlock_area'    // 解锁区域
  | 'get_item'       // 获得道具
  | 'lose_item'      // 失去道具
  | 'get_letter'     // 获得字母
  | 'display_text'   // 显示文本
  | 'change_status'  // 改变状态
  | 'trigger_ui';    // 触发UI

/**
 * 选项分支
 */
export interface Choice {
  /** 选项文本 */
  text: string;

  /** 选项效果 */
  effects: Effect[];
}

/**
 * 效果
 */
export interface Effect {
  /** 效果类型 */
  type: EffectType;

  /** 目标对象 */
  target?: string;

  /** 数值/状态值 */
  value?: any;

  /** 显示文本 */
  text?: string;

  /** 分支选项 */
  choices?: Choice[];
}

/**
 * 道具组合
 */
export interface ItemCombination {
  /** 唯一标识（如 "turtle_luggage"） */
  id: string;

  /** 组合的道具/角色（标准化名称） */
  items: string[];

  /** 前置条件（AND关系） */
  conditions: Condition[];

  /** 效果列表 */
  effects: Effect[];

  /** 是否一次性事件 */
  isOneTime: boolean;

  /** 是否关键路径 */
  isKey: boolean;

  /** 优先级（多个匹配时） */
  priority: number;
}
