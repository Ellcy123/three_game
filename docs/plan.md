# 《三兄弟的冒险2》实现计划

## 1. 技术选型

### 1.1 编程语言：TypeScript

**选择理由**：
- ✅ **类型安全**：复杂的状态管理（60+道具组合、多重前置条件）需要类型约束防止错误
- ✅ **IDE支持**：强大的自动补全和重构能力，提升开发效率
- ✅ **可维护性**：接口定义清晰，便于多模块协作
- ✅ **生态成熟**：丰富的库支持（JSON Schema验证、状态管理等）

**替代方案对比**：
| 语言 | 优点 | 缺点 | 评分 |
|------|------|------|------|
| TypeScript | 类型安全、工具链完善 | 需要编译 | ⭐⭐⭐⭐⭐ |
| Python | 快速原型开发 | 运行时类型错误风险高 | ⭐⭐⭐ |
| JavaScript | 无需编译、简单 | 缺乏类型约束，易出错 | ⭐⭐ |

### 1.2 运行环境：Node.js

**选择理由**：
- 跨平台（Windows/Mac/Linux）
- 轻量级，适合文字游戏
- 丰富的CLI库支持

### 1.3 核心依赖库

| 库 | 用途 | 版本 |
|---|------|------|
| **inquirer** | 交互式命令行界面（选项、输入） | ^9.0.0 |
| **chalk** | 终端文本着色（增强可读性） | ^5.0.0 |
| **ora** | 加载动画效果 | ^6.0.0 |
| **yaml** | 配置文件解析（道具组合、剧情文本） | ^2.3.0 |
| **jest** | 单元测试框架 | ^29.0.0 |
| **ts-node** | 直接运行TS代码（开发环境） | ^10.9.0 |

### 1.4 UI框架：终端CLI

**选择理由**：
- 符合文字冒险游戏定位
- 开发速度快，无需处理复杂的UI渲染
- 专注核心玩法逻辑

**未来扩展**：可移植到Web（React）或桌面端（Electron）

---

## 2. 项目文件结构

```
three_game/
├── src/                          # 源代码目录
│   ├── core/                     # 核心系统
│   │   ├── GameEngine.ts         # 游戏主引擎
│   │   ├── StateManager.ts       # 状态管理器
│   │   ├── KeywordParser.ts      # 关键词解析器
│   │   ├── EventSystem.ts        # 事件系统
│   │   └── LevelManager.ts       # 关卡管理器
│   │
│   ├── models/                   # 数据模型（类型定义）
│   │   ├── Player.ts             # 玩家数据模型
│   │   ├── Item.ts               # 道具模型
│   │   ├── ItemCombination.ts    # 道具组合模型
│   │   ├── Event.ts              # 事件模型
│   │   ├── Effect.ts             # 效果模型
│   │   └── GameState.ts          # 游戏状态模型
│   │
│   ├── ui/                       # 用户界面
│   │   ├── DialogSystem.ts       # 对话系统
│   │   ├── InputHandler.ts       # 输入处理
│   │   ├── PasswordPrompt.ts     # 密码输入界面
│   │   └── StatusDisplay.ts      # 状态显示（HP、道具）
│   │
│   ├── levels/                   # 关卡实现
│   │   ├── Level01.ts            # 第一关：密室
│   │   └── BaseLevel.ts          # 关卡基类
│   │
│   ├── utils/                    # 工具函数
│   │   ├── Logger.ts             # 日志工具
│   │   ├── FileLoader.ts         # 配置文件加载
│   │   └── Validator.ts          # 数据验证
│   │
│   └── index.ts                  # 程序入口
│
├── data/                         # 配置数据（YAML格式）
│   ├── levels/
│   │   ├── level-01.yml          # 第一关配置
│   │   │   ├── combinations      # 道具组合定义
│   │   │   ├── texts             # 剧情文本
│   │   │   └── scene             # 场景初始化
│   │   └── level-02.yml          # 第二关配置（预留）
│   │
│   ├── players.yml               # 玩家初始数据
│   └── synonyms.yml              # 同义词映射表
│
├── tests/                        # 测试代码
│   ├── unit/                     # 单元测试
│   │   ├── KeywordParser.test.ts
│   │   ├── EventSystem.test.ts
│   │   └── StateManager.test.ts
│   │
│   ├── integration/              # 集成测试
│   │   └── Level01.test.ts
│   │
│   └── fixtures/                 # 测试数据
│       └── mock-level.yml
│
├── docs/                         # 文档
│   ├── game-design.md            # 游戏设计文档
│   ├── level-01.md               # 第一关详细文档
│   ├── plan.md                   # 本实现计划
│   └── api.md                    # API文档（开发后生成）
│
├── saves/                        # 存档目录（运行时生成）
│   └── .gitkeep
│
├── package.json                  # 依赖配置
├── tsconfig.json                 # TypeScript配置
├── jest.config.js                # Jest测试配置
├── .gitignore
├── CLAUDE.md                     # 项目指南
└── README.md                     # 项目说明
```

---

## 3. 核心模块设计

### 3.1 数据模型（models/）

#### Player.ts
```typescript
export enum Role {
  CAT = 'cat',
  DOG = 'dog',
  TURTLE = 'turtle'
}

export enum PlayerStatus {
  TRAPPED = 'trapped',  // 被困
  FREE = 'free',        // 自由
  DEAD = 'dead'         // 死亡
}

export interface Player {
  id: number;                    // 1=猫, 2=狗, 3=龟
  name: string;                  // 玩家自定义名
  role: Role;
  hp: number;                    // 当前生命值
  maxHp: number;                 // 最大生命值
  status: PlayerStatus;
  canAct: boolean;               // 是否可行动
  trapLocation?: string;         // 被困位置（如"luggage"）
}
```

#### ItemCombination.ts
```typescript
export interface Condition {
  type: 'playerStatus' | 'hasItem' | 'eventTriggered' | 'areaUnlocked';
  target: string;                // 目标对象（玩家ID/道具名/事件ID/区域名）
  operator?: '==' | '!=' | '>' | '<' | 'includes';
  value: any;                    // 期望值
}

export interface Effect {
  type: 'hp_change' | 'unlock_area' | 'get_item' | 'get_letter'
        | 'display_text' | 'change_status' | 'trigger_ui' | 'lose_item';
  target?: string;               // 目标对象
  value?: any;                   // 数值/状态值
  text?: string;                 // 显示文本
  choices?: Choice[];            // 分支选项
}

export interface Choice {
  text: string;
  effects: Effect[];
}

export interface ItemCombination {
  id: string;                    // 唯一标识（如"turtle_luggage"）
  items: string[];               // 组合的道具/角色（标准化名称）
  conditions: Condition[];       // 前置条件（AND关系）
  effects: Effect[];             // 效果列表
  isOneTime: boolean;            // 是否一次性
  isKey: boolean;                // 是否关键路径
  priority: number;              // 优先级（多个匹配时）
}
```

#### GameState.ts
```typescript
export interface GameState {
  players: Player[];             // 3个玩家
  inventory: Set<string>;        // 持有的道具
  letters: Set<string>;          // 收集的字母（C/E/H/O）
  triggeredEvents: Set<string>;  // 已触发的事件ID
  unlockedAreas: Set<string>;    // 已解锁的区域
  currentLevel: number;          // 当前关卡
  levelData: any;                // 关卡配置数据
}
```

### 3.2 核心系统（core/）

#### KeywordParser.ts
```typescript
export class KeywordParser {
  private synonymMap: Map<string, string>;  // 同义词映射

  constructor(synonyms: Record<string, string[]>) {
    // 初始化同义词映射（如 {"猫": ["玩家1", "角色1", "猫咪"]}}）
  }

  /**
   * 解析玩家输入
   * @param input - 原始输入（如 "猫 + 行李箱"）
   * @returns 标准化的道具数组（如 ["cat", "luggage"]）
   */
  parseInput(input: string): string[] {
    // 1. 去除空格、统一小写
    // 2. 按"+"分割
    // 3. 映射同义词
    // 4. 排序（解决顺序问题）
  }

  /**
   * 匹配道具组合
   * @param items - 标准化的道具数组
   * @param combinations - 可用的组合列表
   * @returns 匹配的组合（按优先级排序）
   */
  matchCombination(
    items: string[],
    combinations: ItemCombination[]
  ): ItemCombination | null {
    // 1. 查找所有items完全匹配的组合
    // 2. 按优先级排序
    // 3. 返回第一个匹配的组合
  }

  /**
   * 注册玩家自定义名称
   */
  registerPlayerName(role: Role, name: string): void {
    // 动态添加同义词映射
  }
}
```

#### StateManager.ts
```typescript
export class StateManager {
  private state: GameState;
  private listeners: Map<string, Function[]>;  // 事件监听器

  constructor(initialState: GameState) {
    this.state = initialState;
    this.listeners = new Map();
  }

  /**
   * 获取当前状态（深拷贝）
   */
  getState(): GameState {
    return JSON.parse(JSON.stringify(this.state));
  }

  /**
   * 更新玩家生命值
   */
  updateHP(playerId: number, change: number): void {
    const player = this.state.players.find(p => p.id === playerId);
    if (!player) return;

    player.hp += change;

    // 第一关特殊保护
    if (this.state.currentLevel === 1 && player.hp <= 0) {
      player.hp = 1;
    }

    // 触发生命值变化事件
    this.emit('hp_changed', { playerId, newHp: player.hp, change });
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
   * 添加字母
   */
  addLetter(letter: string): void {
    this.state.letters.add(letter);
    this.emit('letter_collected', { letter, total: this.state.letters.size });
  }

  /**
   * 改变玩家状态
   */
  changePlayerStatus(playerId: number, status: PlayerStatus): void {
    const player = this.state.players.find(p => p.id === playerId);
    if (player) {
      player.status = status;
      player.canAct = (status === PlayerStatus.FREE);
      this.emit('player_status_changed', { playerId, status });
    }
  }

  /**
   * 解锁区域
   */
  unlockArea(areaName: string): void {
    this.state.unlockedAreas.add(areaName);
    this.emit('area_unlocked', { areaName });
  }

  /**
   * 标记事件已触发
   */
  markEventTriggered(eventId: string): void {
    this.state.triggeredEvents.add(eventId);
  }

  /**
   * 事件监听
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
    // 将state序列化为JSON并保存到saves/目录
  }

  /**
   * 加载游戏
   */
  async load(filename: string): Promise<void> {
    // 从saves/目录读取JSON并恢复state
  }
}
```

#### EventSystem.ts
```typescript
export class EventSystem {
  constructor(
    private stateManager: StateManager,
    private dialogSystem: DialogSystem
  ) {}

  /**
   * 检查前置条件
   */
  checkConditions(conditions: Condition[]): boolean {
    const state = this.stateManager.getState();

    return conditions.every(condition => {
      switch (condition.type) {
        case 'playerStatus':
          const player = state.players.find(p => p.id === parseInt(condition.target));
          return player?.status === condition.value;

        case 'hasItem':
          return state.inventory.has(condition.target);

        case 'eventTriggered':
          const triggered = state.triggeredEvents.has(condition.target);
          return condition.operator === '!=' ? !triggered : triggered;

        case 'areaUnlocked':
          return state.unlockedAreas.has(condition.target);

        default:
          return true;
      }
    });
  }

  /**
   * 触发事件
   */
  async triggerEvent(combination: ItemCombination): Promise<void> {
    // 1. 检查前置条件
    if (!this.checkConditions(combination.conditions)) {
      this.dialogSystem.displayText("当前无法执行此操作");
      return;
    }

    // 2. 检查是否已触发（一次性事件）
    if (combination.isOneTime &&
        this.stateManager.getState().triggeredEvents.has(combination.id)) {
      this.dialogSystem.displayText("这个操作已经执行过了");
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
   */
  private async applyEffect(effect: Effect): Promise<void> {
    switch (effect.type) {
      case 'hp_change':
        const playerId = parseInt(effect.target!);
        this.stateManager.updateHP(playerId, effect.value);
        break;

      case 'get_item':
        this.stateManager.addItem(effect.target!);
        break;

      case 'lose_item':
        this.stateManager.removeItem(effect.target!);
        break;

      case 'get_letter':
        this.stateManager.addLetter(effect.target!);
        break;

      case 'unlock_area':
        this.stateManager.unlockArea(effect.target!);
        break;

      case 'change_status':
        const pid = parseInt(effect.target!);
        this.stateManager.changePlayerStatus(pid, effect.value);
        break;

      case 'display_text':
        this.dialogSystem.displayText(effect.text!);
        break;

      case 'trigger_ui':
        // 触发特殊UI（如密码输入）
        await this.handleSpecialUI(effect.target!);
        break;
    }
  }

  /**
   * 处理特殊UI交互
   */
  private async handleSpecialUI(uiType: string): Promise<void> {
    // 根据uiType调用不同的UI组件
  }
}
```

#### LevelManager.ts
```typescript
export class LevelManager {
  private levelData: any;
  private combinations: ItemCombination[];

  /**
   * 加载关卡
   */
  async loadLevel(levelNumber: number): Promise<void> {
    const filePath = `data/levels/level-${String(levelNumber).padStart(2, '0')}.yml`;
    this.levelData = await FileLoader.loadYAML(filePath);
    this.combinations = this.levelData.combinations;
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

    // 第一关通关条件：收集齐CECHO四个字母
    if (state.currentLevel === 1) {
      return state.letters.has('C') &&
             state.letters.has('E') &&
             state.letters.has('H') &&
             state.letters.has('O');
    }

    return false;
  }

  /**
   * 初始化关卡
   */
  initLevel(): void {
    // 根据levelData设置初始状态
    const scene = this.levelData.scene;

    // 设置玩家初始状态
    scene.players.forEach((playerData: any) => {
      this.stateManager.changePlayerStatus(playerData.id, playerData.status);
    });

    // 设置初始道具
    scene.initialItems?.forEach((item: string) => {
      this.stateManager.addItem(item);
    });
  }
}
```

#### GameEngine.ts
```typescript
export class GameEngine {
  private stateManager: StateManager;
  private keywordParser: KeywordParser;
  private eventSystem: EventSystem;
  private levelManager: LevelManager;
  private dialogSystem: DialogSystem;

  constructor() {
    // 初始化所有子系统
  }

  /**
   * 启动游戏
   */
  async start(): Promise<void> {
    // 1. 显示欢迎信息
    // 2. 询问玩家名称
    // 3. 加载第一关
    // 4. 进入游戏循环
    await this.gameLoop();
  }

  /**
   * 游戏主循环
   */
  private async gameLoop(): Promise<void> {
    while (true) {
      // 1. 显示当前状态（HP、道具、字母收集进度）
      this.dialogSystem.displayStatus();

      // 2. 获取玩家输入
      const input = await this.dialogSystem.getInput();

      // 3. 解析输入
      const items = this.keywordParser.parseInput(input);

      // 4. 匹配组合
      const combination = this.keywordParser.matchCombination(
        items,
        this.levelManager.getCombinations()
      );

      if (!combination) {
        this.dialogSystem.displayText("这个组合没有任何效果...");
        continue;
      }

      // 5. 触发事件
      await this.eventSystem.triggerEvent(combination);

      // 6. 检查通关条件
      if (this.levelManager.checkCompletion()) {
        await this.handleLevelComplete();
      }

      // 7. 检查游戏结束条件（所有玩家死亡）
      if (this.checkGameOver()) {
        break;
      }
    }
  }

  /**
   * 处理通关
   */
  private async handleLevelComplete(): Promise<void> {
    this.dialogSystem.displayText("恭喜通关！");
    // 加载下一关或结束游戏
  }

  /**
   * 检查游戏结束
   */
  private checkGameOver(): boolean {
    const state = this.stateManager.getState();
    return state.players.every(p => p.status === PlayerStatus.DEAD);
  }
}
```

### 3.3 UI系统（ui/）

#### DialogSystem.ts
```typescript
import chalk from 'chalk';
import inquirer from 'inquirer';

export class DialogSystem {
  constructor(private stateManager: StateManager) {}

  /**
   * 显示文本（支持颜色）
   */
  displayText(text: string, color?: 'green' | 'red' | 'yellow'): void {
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
      const hpBar = '❤️'.repeat(player.hp);
      console.log(`${statusIcon} ${player.name}(${player.role}): ${hpBar} ${player.hp}/${player.maxHp}`);
    });

    // 显示道具
    if (state.inventory.size > 0) {
      console.log(`\n📦 道具: ${Array.from(state.inventory).join(', ')}`);
    }

    // 显示字母收集进度
    if (state.letters.size > 0) {
      console.log(`\n📝 字母: ${Array.from(state.letters).join('')} (${state.letters.size}/4)`);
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
          if (!input.includes('+')) {
            return '请使用"+"连接两个道具或角色';
          }
          return true;
        }
      }
    ]);

    return answer.command;
  }

  /**
   * 显示选项
   */
  async showChoices(choices: Choice[]): Promise<Effect[]> {
    const answer = await inquirer.prompt([
      {
        type: 'list',
        name: 'choice',
        message: '请选择:',
        choices: choices.map((c, idx) => ({ name: c.text, value: idx }))
      }
    ]);

    return choices[answer.choice].effects;
  }
}
```

#### PasswordPrompt.ts
```typescript
export class PasswordPrompt {
  /**
   * 显示密码输入界面
   */
  async show(type: 'luggage' | 'door'): Promise<string> {
    const config = type === 'luggage'
      ? { length: 3, message: '请输入3位数字密码:' }
      : { length: 4, message: '请输入4位字母密码:' };

    const answer = await inquirer.prompt([
      {
        type: 'input',
        name: 'password',
        message: config.message,
        validate: (input: string) => {
          if (input.length !== config.length) {
            return `密码必须是${config.length}位`;
          }
          return true;
        }
      }
    ]);

    return answer.password.toUpperCase();
  }
}
```

---

## 4. 开发步骤（优先级排序）

### Phase 1: 基础架构搭建（第1周）

#### Step 1.1: 项目初始化
```bash
# 优先级: ⭐⭐⭐⭐⭐ 必须
# 预计时间: 2小时
```
- [ ] 创建项目目录结构
- [ ] 初始化npm项目 (`npm init`)
- [ ] 安装核心依赖
- [ ] 配置TypeScript (`tsconfig.json`)
- [ ] 配置Jest (`jest.config.js`)
- [ ] 创建`.gitignore`

**验收标准**：
- 能够运行 `npm run build` 成功编译
- 能够运行 `npm test` 执行测试（即使没有测试用例）

#### Step 1.2: 数据模型定义
```bash
# 优先级: ⭐⭐⭐⭐⭐ 必须
# 预计时间: 4小时
```
- [ ] 创建所有interface和enum (`models/`)
- [ ] 编写类型测试（确保类型定义正确）
- [ ] 生成API文档

**验收标准**：
- 所有类型定义完整且有注释
- TypeScript编译无错误

#### Step 1.3: 配置文件设计
```bash
# 优先级: ⭐⭐⭐⭐⭐ 必须
# 预计时间: 3小时
```
- [ ] 设计YAML配置文件结构
- [ ] 创建同义词映射表 (`data/synonyms.yml`)
- [ ] 创建玩家初始数据 (`data/players.yml`)
- [ ] 实现FileLoader工具类

**验收标准**：
- 能够成功加载YAML文件
- 配置文件符合JSON Schema验证

### Phase 2: 核心系统实现（第2周）

#### Step 2.1: KeywordParser实现
```bash
# 优先级: ⭐⭐⭐⭐⭐ 必须
# 预计时间: 6小时
```
- [ ] 实现`parseInput()`方法
- [ ] 实现`matchCombination()`方法
- [ ] 实现同义词映射
- [ ] 编写单元测试（覆盖率>90%）

**测试用例**：
```typescript
// 应正确处理各种输入格式
expect(parser.parseInput("猫+行李箱")).toEqual(["cat", "luggage"]);
expect(parser.parseInput("行李箱 + 猫")).toEqual(["cat", "luggage"]); // 顺序无关
expect(parser.parseInput("玩家1+行李箱")).toEqual(["cat", "luggage"]); // 同义词

// 应返回null当无匹配时
expect(parser.matchCombination(["invalid", "combo"], [])).toBeNull();
```

#### Step 2.2: StateManager实现
```bash
# 优先级: ⭐⭐⭐⭐⭐ 必须
# 预计时间: 8小时
```
- [ ] 实现所有状态管理方法
- [ ] 实现事件监听机制
- [ ] 实现存档/读档功能
- [ ] 编写单元测试

**测试用例**：
```typescript
// 应正确更新HP并触发事件
const manager = new StateManager(initialState);
let eventData: any;
manager.on('hp_changed', (data) => { eventData = data; });

manager.updateHP(1, -3);
expect(manager.getState().players[0].hp).toBe(5);
expect(eventData.change).toBe(-3);

// 第一关应锁定HP最低为1
manager.updateHP(1, -10);
expect(manager.getState().players[0].hp).toBe(1);
```

#### Step 2.3: EventSystem实现
```bash
# 优先级: ⭐⭐⭐⭐⭐ 必须
# 预计时间: 8小时
```
- [ ] 实现`checkConditions()`方法
- [ ] 实现`triggerEvent()`方法
- [ ] 实现`applyEffect()`方法
- [ ] 编写单元测试

**测试用例**：
```typescript
// 应检查复杂前置条件
const conditions: Condition[] = [
  { type: 'playerStatus', target: '1', value: 'free' },
  { type: 'hasItem', target: 'key' }
];
expect(eventSystem.checkConditions(conditions)).toBe(true);

// 应阻止重复触发一次性事件
const combo = { id: 'test', isOneTime: true, /* ... */ };
await eventSystem.triggerEvent(combo);
await eventSystem.triggerEvent(combo); // 应显示"已执行过"
```

#### Step 2.4: DialogSystem实现
```bash
# 优先级: ⭐⭐⭐⭐ 高
# 预计时间: 5小时
```
- [ ] 实现文本显示功能
- [ ] 实现状态栏显示
- [ ] 实现输入获取
- [ ] 实现选项展示
- [ ] 集成inquirer和chalk

**验收标准**：
- 终端界面美观易读
- 输入验证正确

### Phase 3: 第一关数据配置（第3周）

#### Step 3.1: 转换策划文档为配置文件
```bash
# 优先级: ⭐⭐⭐⭐⭐ 必须
# 预计时间: 12小时（工作量大）
```
- [ ] 创建`data/levels/level-01.yml`
- [ ] 配置60+道具组合
- [ ] 配置所有剧情文本
- [ ] 配置场景初始化数据

**配置示例**：
```yaml
# level-01.yml
scene:
  name: "密室"
  players:
    - id: 1
      role: cat
      status: trapped
      trapLocation: luggage
    - id: 2
      role: dog
      status: trapped
      trapLocation: cage
    - id: 3
      role: turtle
      status: free

combinations:
  - id: turtle_luggage
    items: [turtle, luggage]
    conditions:
      - type: playerStatus
        target: "1"
        value: trapped
    effects:
      - type: display_text
        text: "龟走到行李箱前，发现上面有一个密码锁..."
      - type: trigger_ui
        target: password_input_luggage
    isOneTime: true
    isKey: true
    priority: 10

  # ... 其余59个组合
```

#### Step 3.2: LevelManager实现
```bash
# 优先级: ⭐⭐⭐⭐ 高
# 预计时间: 6小时
```
- [ ] 实现关卡加载逻辑
- [ ] 实现通关检查
- [ ] 实现初始化逻辑
- [ ] 编写集成测试

### Phase 4: 游戏引擎整合（第4周）

#### Step 4.1: GameEngine实现
```bash
# 优先级: ⭐⭐⭐⭐⭐ 必须
# 预计时间: 8小时
```
- [ ] 实现游戏主循环
- [ ] 整合所有子系统
- [ ] 实现通关/游戏结束逻辑
- [ ] 创建程序入口 (`index.ts`)

#### Step 4.2: 端到端测试
```bash
# 优先级: ⭐⭐⭐⭐⭐ 必须
# 预计时间: 6小时
```
- [ ] 测试最短通关路径（12步）
- [ ] 测试错误路径（无效组合）
- [ ] 测试所有60+组合
- [ ] 修复发现的bug

**测试清单**：
- [ ] 能够按最短路径通关
- [ ] 密码输入正确（000、ECHO）
- [ ] 字母收集正确（C/E/H/O）
- [ ] 生命值锁定生效（最低1HP）
- [ ] 道具消失提示显示
- [ ] 一次性事件不重复触发

#### Step 4.3: 用户体验优化
```bash
# 优先级: ⭐⭐⭐ 中
# 预计时间: 4小时
```
- [ ] 添加新手引导提示
- [ ] 添加卡关提示系统
- [ ] 优化文本显示速度
- [ ] 添加存档/读档功能

### Phase 5: 文档与发布（第5周）

#### Step 5.1: 文档完善
```bash
# 优先级: ⭐⭐⭐ 中
# 预计时间: 3小时
```
- [ ] 编写README.md
- [ ] 生成API文档
- [ ] 编写开发者指南
- [ ] 编写玩家攻略

#### Step 5.2: 项目发布
```bash
# 优先级: ⭐⭐ 低
# 预计时间: 2小时
```
- [ ] 配置npm scripts
- [ ] 编译生产版本
- [ ] 创建可执行文件
- [ ] 发布到npm（可选）

---

## 5. 测试策略

### 5.1 单元测试（覆盖率目标：>85%）

#### 测试框架：Jest

#### 测试重点模块：

**KeywordParser测试**
```typescript
// tests/unit/KeywordParser.test.ts
describe('KeywordParser', () => {
  let parser: KeywordParser;

  beforeEach(() => {
    parser = new KeywordParser(mockSynonyms);
  });

  describe('parseInput', () => {
    it('应去除空格并统一小写', () => {
      expect(parser.parseInput("猫 + 行李箱")).toEqual(["cat", "luggage"]);
    });

    it('应处理同义词', () => {
      expect(parser.parseInput("玩家1+行李箱")).toEqual(["cat", "luggage"]);
    });

    it('应解决顺序问题', () => {
      const result1 = parser.parseInput("猫+行李箱");
      const result2 = parser.parseInput("行李箱+猫");
      expect(result1).toEqual(result2);
    });
  });

  describe('matchCombination', () => {
    it('应返回匹配的组合', () => {
      const combo = parser.matchCombination(["cat", "luggage"], mockCombinations);
      expect(combo?.id).toBe("cat_luggage");
    });

    it('应在无匹配时返回null', () => {
      const combo = parser.matchCombination(["invalid", "combo"], mockCombinations);
      expect(combo).toBeNull();
    });

    it('应按优先级返回组合', () => {
      // 测试多个匹配时选择优先级最高的
    });
  });
});
```

**StateManager测试**
```typescript
// tests/unit/StateManager.test.ts
describe('StateManager', () => {
  let manager: StateManager;

  beforeEach(() => {
    manager = new StateManager(mockInitialState);
  });

  describe('updateHP', () => {
    it('应正确更新生命值', () => {
      manager.updateHP(1, -3);
      expect(manager.getState().players[0].hp).toBe(5);
    });

    it('第一关应锁定HP最低为1', () => {
      manager.updateHP(1, -10);
      expect(manager.getState().players[0].hp).toBe(1);
    });

    it('应触发hp_changed事件', (done) => {
      manager.on('hp_changed', (data) => {
        expect(data.change).toBe(-3);
        done();
      });
      manager.updateHP(1, -3);
    });
  });

  describe('addItem', () => {
    it('应添加道具到背包', () => {
      manager.addItem('key');
      expect(manager.getState().inventory.has('key')).toBe(true);
    });
  });

  describe('save & load', () => {
    it('应正确保存和加载游戏', async () => {
      manager.addItem('key');
      manager.updateHP(1, -2);

      await manager.save('test-save.json');

      const newManager = new StateManager(mockInitialState);
      await newManager.load('test-save.json');

      expect(newManager.getState().inventory.has('key')).toBe(true);
      expect(newManager.getState().players[0].hp).toBe(6);
    });
  });
});
```

**EventSystem测试**
```typescript
// tests/unit/EventSystem.test.ts
describe('EventSystem', () => {
  let eventSystem: EventSystem;
  let stateManager: StateManager;

  beforeEach(() => {
    stateManager = new StateManager(mockInitialState);
    eventSystem = new EventSystem(stateManager, mockDialogSystem);
  });

  describe('checkConditions', () => {
    it('应正确检查playerStatus条件', () => {
      const conditions = [
        { type: 'playerStatus', target: '1', value: 'free' }
      ];

      stateManager.changePlayerStatus(1, PlayerStatus.FREE);
      expect(eventSystem.checkConditions(conditions)).toBe(true);
    });

    it('应正确检查hasItem条件', () => {
      const conditions = [
        { type: 'hasItem', target: 'key' }
      ];

      stateManager.addItem('key');
      expect(eventSystem.checkConditions(conditions)).toBe(true);
    });

    it('应支持多重条件（AND关系）', () => {
      const conditions = [
        { type: 'playerStatus', target: '1', value: 'free' },
        { type: 'hasItem', target: 'key' }
      ];

      stateManager.changePlayerStatus(1, PlayerStatus.FREE);
      expect(eventSystem.checkConditions(conditions)).toBe(false); // 缺少key

      stateManager.addItem('key');
      expect(eventSystem.checkConditions(conditions)).toBe(true);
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
          { type: 'hp_change', target: '1', value: -1 }
        ],
        isOneTime: false,
        isKey: false,
        priority: 1
      };

      await eventSystem.triggerEvent(combo);

      const state = stateManager.getState();
      expect(state.inventory.has('key')).toBe(true);
      expect(state.players[0].hp).toBe(7);
    });

    it('应阻止重复触发一次性事件', async () => {
      const combo: ItemCombination = {
        id: 'test_combo',
        items: ['cat', 'luggage'],
        conditions: [],
        effects: [{ type: 'get_item', target: 'key' }],
        isOneTime: true,
        isKey: false,
        priority: 1
      };

      await eventSystem.triggerEvent(combo);
      await eventSystem.triggerEvent(combo);

      // 应只触发一次（验证通过mock dialogSystem的调用）
    });
  });
});
```

### 5.2 集成测试

#### 第一关完整通关测试
```typescript
// tests/integration/Level01.test.ts
describe('Level 01 - 密室', () => {
  let gameEngine: GameEngine;

  beforeEach(async () => {
    gameEngine = new GameEngine();
    await gameEngine.loadLevel(1);
  });

  it('应能按最短路径通关', async () => {
    const commands = [
      "龟+行李箱",      // 触发密码输入
      // 输入密码: 000
      "猫+行李箱",      // 获得钥匙
      "龟+衣柜",        // 打开小房间
      "钥匙+囚笼",      // 救出狗
      "龟+水潭",        // 获得木盒
      "狗+木盒",        // 获得字母E
      "猫+衣柜",        // 获得字母C
      "狗+水潭",        // 获得显示器
      "显示器+电脑",    // 获得字母H
      "猫+花瓶",        // 获得字母O
      "大门+ECHO"       // 通关
    ];

    for (const cmd of commands) {
      await gameEngine.executeCommand(cmd);
    }

    expect(gameEngine.isLevelComplete()).toBe(true);
  });

  it('应正确处理错误密码', async () => {
    // 测试输入错误密码的后果
  });

  it('应在缺少字母时阻止通关', async () => {
    // 只收集3个字母就尝试输入密码
    await gameEngine.executeCommand("猫+衣柜");  // C
    await gameEngine.executeCommand("狗+木盒");  // E
    await gameEngine.executeCommand("显示器+电脑");  // H
    await gameEngine.executeCommand("大门+ECH");

    expect(gameEngine.isLevelComplete()).toBe(false);
  });
});
```

### 5.3 手动测试清单

#### 功能测试
- [ ] **最短通关路径**：按12步流程通关，验证剧情文本正确
- [ ] **替代路径**：测试字母O的3种获取方式
- [ ] **错误处理**：测试无效组合、错误密码
- [ ] **生命值系统**：
  - [ ] 扣血效果正确
  - [ ] 第一关HP锁定为1生效
  - [ ] 加血效果正确（红水晶心）
- [ ] **道具系统**：
  - [ ] 道具获取提示正确
  - [ ] 道具消失警告显示
  - [ ] 背包显示正确
- [ ] **事件系统**：
  - [ ] 一次性事件不重复触发
  - [ ] 可复用事件正确执行
  - [ ] 前置条件检查正确

#### 用户体验测试
- [ ] **界面美观**：颜色、排版、图标使用合理
- [ ] **文本速度**：阅读体验流畅
- [ ] **输入提示**：格式错误时有明确提示
- [ ] **状态展示**：HP、道具、字母进度清晰可见
- [ ] **卡关提示**：长时间无进展时给出提示

#### 性能测试
- [ ] **启动速度**：<3秒
- [ ] **命令响应**：<0.5秒
- [ ] **内存占用**：<100MB

#### 兼容性测试
- [ ] Windows 10/11
- [ ] macOS
- [ ] Linux (Ubuntu)

### 5.4 回归测试策略

每次重大修改后，运行完整测试套件：
```bash
npm run test:unit       # 单元测试
npm run test:integration # 集成测试
npm run test:e2e        # 端到端测试
npm run test:coverage   # 生成覆盖率报告
```

### 5.5 测试数据准备

创建测试fixtures：
```typescript
// tests/fixtures/mock-data.ts
export const mockInitialState: GameState = {
  players: [
    { id: 1, name: "测试猫", role: Role.CAT, hp: 8, maxHp: 8, status: PlayerStatus.TRAPPED, canAct: false },
    { id: 2, name: "测试狗", role: Role.DOG, hp: 8, maxHp: 8, status: PlayerStatus.TRAPPED, canAct: false },
    { id: 3, name: "测试龟", role: Role.TURTLE, hp: 8, maxHp: 8, status: PlayerStatus.FREE, canAct: true }
  ],
  inventory: new Set(),
  letters: new Set(),
  triggeredEvents: new Set(),
  unlockedAreas: new Set(),
  currentLevel: 1,
  levelData: {}
};

export const mockSynonyms = {
  "cat": ["猫", "玩家1", "角色1", "猫咪"],
  "dog": ["狗", "玩家2", "角色2", "狗狗"],
  "turtle": ["龟", "玩家3", "角色3", "乌龟"]
};

export const mockCombinations: ItemCombination[] = [
  {
    id: "turtle_luggage",
    items: ["turtle", "luggage"],
    conditions: [{ type: "playerStatus", target: "1", value: "trapped" }],
    effects: [
      { type: "display_text", text: "发现密码锁..." },
      { type: "trigger_ui", target: "password_input_luggage" }
    ],
    isOneTime: true,
    isKey: true,
    priority: 10
  }
  // ... 更多测试数据
];
```

---

## 6. 风险与应对

### 高风险项

**风险1：配置文件复杂度过高**
- **影响**：60+组合的配置可能出现大量人为错误
- **应对**：
  - 使用JSON Schema验证配置文件
  - 编写配置文件生成脚本（从策划文档自动转换）
  - 创建配置文件可视化工具

**风险2：状态管理bug导致卡关**
- **影响**：玩家无法完成关卡，影响体验
- **应对**：
  - 完善的单元测试和集成测试
  - 添加debug模式（显示所有可用组合）
  - 实现状态回退功能

**风险3：性能问题（大量组合匹配）**
- **影响**：命令响应延迟
- **应对**：
  - 使用索引加速匹配（Map数据结构）
  - 实现组合缓存
  - 性能测试和优化

### 中风险项

**风险4：用户输入容错性不足**
- **影响**：玩家需要反复尝试输入格式
- **应对**：
  - 支持多种输入格式
  - 智能提示（如"是否想要尝试：猫+行李箱？"）
  - 实现模糊匹配

---

## 7. 后续扩展规划

### 第二关及后续关卡
- 复用核心架构
- 只需创建新的配置文件 (`level-02.yml`)
- 可能需要新增特殊UI组件

### Web版本
- 使用React或Vue重构UI层
- 核心逻辑（core/、models/）无需改动
- 可视化界面（卡牌式道具、动画效果）

### 多人协作模式
- 网络同步（WebSocket）
- 每个玩家控制一个角色
- 需要修改StateManager支持多客户端

### 成就系统
- 记录玩家操作历史
- 解锁隐藏剧情
- 挑战模式（最少步数通关）

---

## 8. 开发规范补充

### Git工作流

**分支策略**：
```
main              # 稳定版本
├── develop       # 开发主分支
    ├── feature/keyword-parser
    ├── feature/event-system
    └── feature/level-01-config
```

**提交信息格式**：
```
[模块] 功能描述

详细说明（可选）

关联issue: #123
```

示例：
```
[KeywordParser] 实现同义词映射功能

- 添加registerPlayerName方法
- 支持动态注册自定义角色名
- 添加单元测试

关联issue: #5
```

### 代码审查清单

- [ ] 是否有单元测试？
- [ ] 测试覆盖率是否>85%？
- [ ] 是否有类型注解？
- [ ] 是否有代码注释？
- [ ] 是否符合命名规范？
- [ ] 是否有性能问题？
- [ ] 是否有安全隐患？

---

## 9. 总结

本实现计划涵盖了从技术选型到开发步骤的完整流程，核心要点：

1. **技术栈**：TypeScript + Node.js + CLI框架
2. **架构设计**：模块化、可扩展、易测试
3. **开发步骤**：5周迭代，优先实现核心功能
4. **测试策略**：单元测试 + 集成测试 + 手动测试，覆盖率>85%

**预计总工作量**：约120小时（~3周全职开发）

**关键里程碑**：
- Week 1: 基础架构完成
- Week 2: 核心系统完成
- Week 3: 第一关可玩
- Week 4: 优化与测试
- Week 5: 文档与发布

**成功标准**：
✅ 能够完整通关第一关
✅ 所有60+组合正确触发
✅ 测试覆盖率>85%
✅ 无已知严重bug
✅ 文档完善

---

**文档版本**：v1.0
**创建日期**：2025-10-27
**最后更新**：2025-10-27
