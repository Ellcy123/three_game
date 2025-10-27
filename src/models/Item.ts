/**
 * 道具数据模型
 */
export interface Item {
  /** 道具唯一标识 */
  id: string;

  /** 道具名称 */
  name: string;

  /** 道具描述 */
  description?: string;

  /** 是否可见 */
  visible: boolean;

  /** 是否已被获取 */
  obtained: boolean;
}
