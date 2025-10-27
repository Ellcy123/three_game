import { StateManager } from './StateManager';
import { ItemCombination } from '../models';

/**
 * 关卡管理器
 * 负责加载关卡配置、检查通关条件、初始化场景
 */
export class LevelManager {
  private levelData: any;
  private combinations: ItemCombination[] = [];

  constructor(private stateManager: StateManager) {}

  /**
   * 加载关卡
   * @param levelNumber 关卡编号
   */
  async loadLevel(levelNumber: number): Promise<void> {
    // TODO: 实现从YAML文件加载关卡数据
    // const filePath = path.join(process.cwd(), 'data', 'levels', `level-${String(levelNumber).padStart(2, '0')}.yml`);
    // this.levelData = await FileLoader.loadYAML(filePath);
    // this.combinations = this.levelData.combinations;

    this.stateManager.setCurrentLevel(levelNumber);
    this.stateManager.setLevelData(this.levelData);
  }

  /**
   * 获取可用组合
   */
  getCombinations(): ItemCombination[] {
    return this.combinations;
  }

  /**
   * 检查通关条件
   */
  checkCompletion(): boolean {
    const state = this.stateManager.getState();

    // 第一关通关条件：收集齐C、E、H、O四个字母
    if (state.currentLevel === 1) {
      return this.stateManager.hasAllLetters();
    }

    // TODO: 其他关卡的通关条件

    return false;
  }

  /**
   * 初始化关卡
   */
  initLevel(): void {
    if (!this.levelData || !this.levelData.scene) {
      return;
    }

    const scene = this.levelData.scene;

    // 设置玩家初始状态
    if (scene.players) {
      scene.players.forEach((playerData: any) => {
        this.stateManager.changePlayerStatus(playerData.id, playerData.status);
      });
    }

    // 设置初始道具
    if (scene.initialItems) {
      scene.initialItems.forEach((item: string) => {
        this.stateManager.addItem(item);
      });
    }

    // 设置初始解锁区域
    if (scene.unlockedAreas) {
      scene.unlockedAreas.forEach((area: string) => {
        this.stateManager.unlockArea(area);
      });
    }
  }

  /**
   * 获取关卡场景描述
   */
  getSceneDescription(): string {
    if (!this.levelData || !this.levelData.scene) {
      return '';
    }
    return this.levelData.scene.description || '';
  }

  /**
   * 获取关卡名称
   */
  getLevelName(): string {
    if (!this.levelData || !this.levelData.scene) {
      return '';
    }
    return this.levelData.scene.name || '';
  }
}
