#!/usr/bin/env node

import { GameEngine } from './core/GameEngine';
import { Logger, LogLevel } from './utils/Logger';

/**
 * 程序入口
 */
async function main() {
  try {
    // 设置日志级别
    if (process.env.DEBUG) {
      Logger.setLevel(LogLevel.DEBUG);
    }

    // 创建游戏引擎
    const engine = new GameEngine();

    // 启动游戏
    await engine.start();
  } catch (error) {
    if (error instanceof Error) {
      Logger.error('游戏发生错误:', error.message);
      console.error(error.stack);
    } else {
      Logger.error('游戏发生未知错误');
    }
    process.exit(1);
  }
}

// 处理未捕获的异常
process.on('uncaughtException', (error) => {
  Logger.error('未捕获的异常:', error.message);
  console.error(error.stack);
  process.exit(1);
});

// 处理未处理的Promise拒绝
process.on('unhandledRejection', (reason, promise) => {
  Logger.error('未处理的Promise拒绝:', reason);
  process.exit(1);
});

// 启动程序
main().catch((error) => {
  Logger.error('启动失败:', error.message);
  process.exit(1);
});
