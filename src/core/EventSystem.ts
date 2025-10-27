import { StateManager } from './StateManager';
import { Condition, Effect, ItemCombination } from '../models';

/**
 * 事件系统
 * 负责检查前置条件、触发事件和应用效果
 */
export class EventSystem {
  constructor(
    private stateManager: StateManager,
    private dialogSystem: any // 暂时使用any，稍后创建DialogSystem时替换
  ) {}

  /**
   * 检查前置条件
   * @param conditions 条件列表（AND关系）
   * @returns 是否所有条件都满足
   */
  checkConditions(conditions: Condition[]): boolean {
    const state = this.stateManager.getState();

    return conditions.every(condition => {
      switch (condition.type) {
        case 'playerStatus': {
          const player = state.players.find(p => p.id === parseInt(condition.target));
          if (!player) return false;

          if (condition.operator === '!=') {
            return player.status !== condition.value;
          }
          return player.status === condition.value;
        }

        case 'hasItem': {
          const hasItem = state.inventory.has(condition.target);
          if (condition.operator === '!=') {
            return !hasItem;
          }
          return hasItem;
        }

        case 'eventTriggered': {
          const triggered = state.triggeredEvents.has(condition.target);
          if (condition.operator === '!=') {
            return !triggered;
          }
          return triggered;
        }

        case 'areaUnlocked': {
          const unlocked = state.unlockedAreas.has(condition.target);
          if (condition.operator === '!=') {
            return !unlocked;
          }
          return unlocked;
        }

        default:
          return true;
      }
    });
  }

  /**
   * 触发事件
   * @param combination 道具组合
   */
  async triggerEvent(combination: ItemCombination): Promise<void> {
    // 1. 检查前置条件
    if (!this.checkConditions(combination.conditions)) {
      this.dialogSystem.displayText('当前无法执行此操作');
      return;
    }

    // 2. 检查是否已触发（一次性事件）
    if (
      combination.isOneTime &&
      this.stateManager.isEventTriggered(combination.id)
    ) {
      this.dialogSystem.displayText('这个操作已经执行过了');
      return;
    }

    // 3. 应用所有效果
    for (const effect of combination.effects) {
      await this.applyEffect(effect);
    }

    // 4. 标记为已触发
    if (combination.isOneTime) {
      this.stateManager.markEventTriggered(combination.id);
    }
  }

  /**
   * 应用效果
   * @param effect 效果
   */
  async applyEffect(effect: Effect): Promise<void> {
    switch (effect.type) {
      case 'hp_change': {
        if (effect.target && typeof effect.value === 'number') {
          const playerId = parseInt(effect.target);
          this.stateManager.updateHP(playerId, effect.value);
        }
        break;
      }

      case 'get_item': {
        if (effect.target) {
          this.stateManager.addItem(effect.target);
        }
        break;
      }

      case 'lose_item': {
        if (effect.target) {
          this.stateManager.removeItem(effect.target);
        }
        break;
      }

      case 'get_letter': {
        if (effect.target) {
          this.stateManager.addLetter(effect.target);
        }
        break;
      }

      case 'unlock_area': {
        if (effect.target) {
          this.stateManager.unlockArea(effect.target);
        }
        break;
      }

      case 'change_status': {
        if (effect.target) {
          const playerId = parseInt(effect.target);
          this.stateManager.changePlayerStatus(playerId, effect.value);
        }
        break;
      }

      case 'display_text': {
        if (effect.text) {
          this.dialogSystem.displayText(effect.text);
        }
        break;
      }

      case 'trigger_ui': {
        if (effect.target) {
          await this.handleSpecialUI(effect.target);
        }
        break;
      }
    }
  }

  /**
   * 处理特殊UI交互
   * @param _uiType UI类型
   */
  private async handleSpecialUI(_uiType: string): Promise<void> {
    // TODO: 实现特殊UI处理逻辑
    // 如密码输入、选项选择等
  }

  /**
   * 设置DialogSystem（依赖注入）
   */
  setDialogSystem(dialogSystem: any): void {
    this.dialogSystem = dialogSystem;
  }
}
