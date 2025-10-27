import chalk from 'chalk';

/**
 * 日志级别
 */
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

/**
 * 日志工具
 */
export class Logger {
  private static level: LogLevel = LogLevel.INFO;

  /**
   * 设置日志级别
   */
  static setLevel(level: LogLevel): void {
    Logger.level = level;
  }

  /**
   * Debug日志
   */
  static debug(message: string, ...args: any[]): void {
    if (Logger.level <= LogLevel.DEBUG) {
      console.log(chalk.gray(`[DEBUG] ${message}`), ...args);
    }
  }

  /**
   * Info日志
   */
  static info(message: string, ...args: any[]): void {
    if (Logger.level <= LogLevel.INFO) {
      console.log(chalk.blue(`[INFO] ${message}`), ...args);
    }
  }

  /**
   * Warn日志
   */
  static warn(message: string, ...args: any[]): void {
    if (Logger.level <= LogLevel.WARN) {
      console.log(chalk.yellow(`[WARN] ${message}`), ...args);
    }
  }

  /**
   * Error日志
   */
  static error(message: string, ...args: any[]): void {
    if (Logger.level <= LogLevel.ERROR) {
      console.log(chalk.red(`[ERROR] ${message}`), ...args);
    }
  }
}
