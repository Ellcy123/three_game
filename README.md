# 《三兄弟的冒险2》

一款文字冒险游戏（TRPG风格），玩家通过输入"道具+道具"或"角色+道具"的组合来探索剧情、解谜和战斗。

## 项目状态

🚧 **开发中** - 基础架构已搭建完成

## 功能特性

- 🎮 3名玩家角色（猫、狗、龟）
- 🗺️ 多关卡线性剧情
- 🔧 道具组合系统
- ❤️ 生命值管理
- 🔀 分支剧情选择
- 👾 BOSS战斗系统

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式运行

```bash
npm run dev
```

### 构建项目

```bash
npm run build
```

### 运行游戏

```bash
npm start
```

### 运行测试

```bash
# 运行所有测试
npm test

# 监听模式
npm run test:watch

# 生成覆盖率报告
npm run test:coverage
```

## 项目结构

```
three_game/
├── src/                    # 源代码
│   ├── core/              # 核心系统
│   ├── models/            # 数据模型
│   ├── ui/                # 用户界面
│   ├── utils/             # 工具函数
│   └── index.ts           # 程序入口
├── data/                  # 配置数据
│   ├── levels/            # 关卡配置
│   ├── synonyms.yml       # 同义词映射
│   └── players.yml        # 玩家数据
├── tests/                 # 测试文件
│   ├── unit/              # 单元测试
│   ├── integration/       # 集成测试
│   └── fixtures/          # 测试数据
├── docs/                  # 文档
└── saves/                 # 存档目录
```

## 开发指南

详细的开发指南请参考：
- [实现计划](docs/plan.md)
- [GitHub Issues模板](docs/github-issues.md)
- [项目指南](CLAUDE.md)

## 技术栈

- **语言**: TypeScript
- **运行环境**: Node.js 18+
- **CLI框架**: inquirer, chalk
- **测试框架**: Jest
- **配置格式**: YAML

## 开发进度

- [x] 项目初始化
- [x] 数据模型定义
- [x] 核心系统骨架
- [ ] KeywordParser实现
- [ ] StateManager实现
- [ ] EventSystem实现
- [ ] DialogSystem实现
- [ ] 第一关配置
- [ ] 游戏引擎整合
- [ ] 测试完善

## 贡献指南

欢迎贡献！请查看 [GitHub Issues](docs/github-issues.md) 了解当前的开发任务。

## 许可证

MIT

## 作者

开发中...
