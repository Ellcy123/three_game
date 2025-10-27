import chalk from 'chalk';
import inquirer from 'inquirer';
import { StateManager } from '../core/StateManager';
import { PlayerStatus } from '../models';

/**
 * 对话系统
 * 负责文本显示、状态展示、用户输入等
 */
export class DialogSystem {
  constructor(private stateManager: StateManager) {}

  /**
   * 显示文本（支持颜色）
   * @param text 要显示的文本
   * @param color 文本颜色
   */
  displayText(text: string, color?: 'green' | 'red' | 'yellow' | 'blue'): void {
    const coloredText = color ? chalk[color](text) : text;
    console.log(`\n${coloredText}\n`);
  }

  /**
   * 显示状态栏
   */
  displayStatus(): void {
    const state = this.stateManager.getState();

    console.log(chalk.cyan('═'.repeat(60)));

    // 显示玩家状态
    state.players.forEach(player => {
      const statusIcon = player.status === PlayerStatus.FREE ? '✓' : '✗';
      const hpBar = '❤️ '.repeat(player.hp);
      const statusText =
        player.status === PlayerStatus.TRAPPED ? '[被困]' : '';

      console.log(
        `${statusIcon} ${player.name}(${player.role}): ${hpBar}${player.hp}/${player.maxHp} ${statusText}`
      );
    });

    // 显示道具
    if (state.inventory.size > 0) {
      const items = Array.from(state.inventory).join(', ');
      console.log(`\n📦 道具: ${items}`);
    }

    // 显示字母收集进度
    if (state.letters.size > 0) {
      const letters = Array.from(state.letters).sort().join('');
      console.log(`\n📝 字母: ${letters} (${state.letters.size}/4)`);
    }

    console.log(chalk.cyan('═'.repeat(60)));
  }

  /**
   * 获取玩家输入
   */
  async getInput(): Promise<string> {
    const answer = await inquirer.prompt([
      {
        type: 'input',
        name: 'command',
        message: '请输入操作 (格式: 道具+道具):',
        validate: (input: string) => {
          if (!input.trim()) {
            return '请输入内容';
          }
          if (!input.includes('+')) {
            return '请使用"+"连接两个道具或角色';
          }
          return true;
        },
      },
    ]);

    return answer.command;
  }

  /**
   * 显示选项
   * @param choices 选项列表
   * @returns 用户选择的索引
   */
  async showChoices(choices: string[]): Promise<number> {
    const answer = await inquirer.prompt([
      {
        type: 'list',
        name: 'choice',
        message: '请选择:',
        choices: choices.map((c, idx) => ({ name: c, value: idx })),
      },
    ]);

    return answer.choice;
  }

  /**
   * 显示欢迎信息
   */
  displayWelcome(): void {
    console.clear();
    console.log(chalk.cyan.bold('\n╔═══════════════════════════════════════════╗'));
    console.log(chalk.cyan.bold('║       《三兄弟的冒险2》                   ║'));
    console.log(chalk.cyan.bold('║     Three Brothers Adventure 2           ║'));
    console.log(chalk.cyan.bold('╚═══════════════════════════════════════════╝\n'));
    console.log(chalk.yellow('一个文字冒险游戏（TRPG风格）\n'));
  }

  /**
   * 询问玩家名称
   */
  async askPlayerNames(): Promise<{ cat: string; dog: string; turtle: string }> {
    const answers = await inquirer.prompt([
      {
        type: 'input',
        name: 'cat',
        message: '请为角色1（猫）取个名字:',
        default: '小猫',
      },
      {
        type: 'input',
        name: 'dog',
        message: '请为角色2（狗）取个名字:',
        default: '小狗',
      },
      {
        type: 'input',
        name: 'turtle',
        message: '请为角色3（龟）取个名字:',
        default: '小龟',
      },
    ]);

    return answers;
  }

  /**
   * 显示通关祝贺
   */
  displayVictory(): void {
    console.log(chalk.green.bold('\n🎉 恭喜通关！ 🎉\n'));
  }

  /**
   * 显示游戏结束
   */
  displayGameOver(): void {
    console.log(chalk.red.bold('\n💀 游戏结束 💀\n'));
    console.log(chalk.yellow('所有角色都已死亡...'));
  }

  /**
   * 显示加载动画
   */
  async showLoading(text: string, duration: number = 1000): Promise<void> {
    // TODO: 使用ora实现加载动画
    console.log(chalk.blue(`⏳ ${text}...`));
    await new Promise(resolve => setTimeout(resolve, duration));
  }
}
