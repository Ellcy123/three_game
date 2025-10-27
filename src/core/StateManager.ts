import * as fs from 'fs/promises';
import * as path from 'path';
import { GameState, SerializableGameState, Player, PlayerStatus } from '../models';

/**
 * 状态管理器
 * 负责管理游戏状态、玩家数据、道具、事件记录等
 */
export class StateManager {
  private state: GameState;
  private listeners: Map<string, Function[]>;

  constructor(initialState: GameState) {
    this.state = initialState;
    this.listeners = new Map();
  }

  /**
   * 获取当前状态（深拷贝）
   */
  getState(): GameState {
    return {
      ...this.state,
      players: this.state.players.map(p => ({ ...p })),
      inventory: new Set(this.state.inventory),
      letters: new Set(this.state.letters),
      triggeredEvents: new Set(this.state.triggeredEvents),
      unlockedAreas: new Set(this.state.unlockedAreas),
    };
  }

  /**
   * 获取玩家信息
   */
  getPlayer(id: number): Player | undefined {
    return this.state.players.find(p => p.id === id);
  }

  /**
   * 更新玩家生命值
   */
  updateHP(playerId: number, change: number): void {
    const player = this.state.players.find(p => p.id === playerId);
    if (!player) return;

    player.hp += change;

    // 第一关特殊保护：HP最低为1
    if (this.state.currentLevel === 1 && player.hp <= 0) {
      player.hp = 1;
    }

    // 其他关卡：HP<=0则死亡
    if (player.hp <= 0) {
      player.status = PlayerStatus.DEAD;
      player.canAct = false;
    }

    // 触发生命值变化事件
    this.emit('hp_changed', { playerId, newHp: player.hp, change });
  }

  /**
   * 改变玩家状态
   */
  changePlayerStatus(playerId: number, status: PlayerStatus): void {
    const player = this.state.players.find(p => p.id === playerId);
    if (!player) return;

    player.status = status;
    player.canAct = status === PlayerStatus.FREE;

    this.emit('player_status_changed', { playerId, status });
  }

  /**
   * 添加道具到背包
   */
  addItem(itemName: string): void {
    this.state.inventory.add(itemName);
    this.emit('item_added', { itemName });
  }

  /**
   * 移除道具
   */
  removeItem(itemName: string): void {
    this.state.inventory.delete(itemName);
    this.emit('item_removed', { itemName });
  }

  /**
   * 检查是否拥有道具
   */
  hasItem(itemName: string): boolean {
    return this.state.inventory.has(itemName);
  }

  /**
   * 添加字母
   */
  addLetter(letter: string): void {
    this.state.letters.add(letter.toUpperCase());
    this.emit('letter_collected', { letter, total: this.state.letters.size });
  }

  /**
   * 检查是否收集齐所有字母
   */
  hasAllLetters(): boolean {
    return (
      this.state.letters.has('C') &&
      this.state.letters.has('E') &&
      this.state.letters.has('H') &&
      this.state.letters.has('O')
    );
  }

  /**
   * 解锁区域
   */
  unlockArea(areaName: string): void {
    this.state.unlockedAreas.add(areaName);
    this.emit('area_unlocked', { areaName });
  }

  /**
   * 检查区域是否已解锁
   */
  isAreaUnlocked(areaName: string): boolean {
    return this.state.unlockedAreas.has(areaName);
  }

  /**
   * 标记事件已触发
   */
  markEventTriggered(eventId: string): void {
    this.state.triggeredEvents.add(eventId);
  }

  /**
   * 检查事件是否已触发
   */
  isEventTriggered(eventId: string): boolean {
    return this.state.triggeredEvents.has(eventId);
  }

  /**
   * 设置关卡数据
   */
  setLevelData(levelData: any): void {
    this.state.levelData = levelData;
  }

  /**
   * 设置当前关卡
   */
  setCurrentLevel(level: number): void {
    this.state.currentLevel = level;
  }

  /**
   * 注册事件监听器
   */
  on(event: string, callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  /**
   * 触发事件
   */
  private emit(event: string, data: any): void {
    const callbacks = this.listeners.get(event) || [];
    callbacks.forEach(cb => cb(data));
  }

  /**
   * 保存游戏
   */
  async save(filename: string): Promise<void> {
    const savePath = path.join(process.cwd(), 'saves', filename);

    const serializable: SerializableGameState = {
      players: this.state.players,
      inventory: Array.from(this.state.inventory),
      letters: Array.from(this.state.letters),
      triggeredEvents: Array.from(this.state.triggeredEvents),
      unlockedAreas: Array.from(this.state.unlockedAreas),
      currentLevel: this.state.currentLevel,
      levelData: this.state.levelData,
    };

    await fs.writeFile(savePath, JSON.stringify(serializable, null, 2), 'utf-8');
  }

  /**
   * 加载游戏
   */
  async load(filename: string): Promise<void> {
    const savePath = path.join(process.cwd(), 'saves', filename);
    const content = await fs.readFile(savePath, 'utf-8');
    const data: SerializableGameState = JSON.parse(content);

    this.state = {
      players: data.players,
      inventory: new Set(data.inventory),
      letters: new Set(data.letters),
      triggeredEvents: new Set(data.triggeredEvents),
      unlockedAreas: new Set(data.unlockedAreas),
      currentLevel: data.currentLevel,
      levelData: data.levelData,
    };
  }
}
