import * as fs from 'fs/promises';
import * as yaml from 'yaml';

/**
 * 文件加载工具
 */
export class FileLoader {
  /**
   * 加载YAML文件
   * @param filePath 文件路径
   * @returns 解析后的对象
   */
  static async loadYAML(filePath: string): Promise<any> {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return yaml.parse(content);
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to load YAML file: ${filePath}\n${error.message}`);
      }
      throw error;
    }
  }

  /**
   * 保存为YAML文件
   * @param filePath 文件路径
   * @param data 要保存的数据
   */
  static async saveYAML(filePath: string, data: any): Promise<void> {
    try {
      const content = yaml.stringify(data);
      await fs.writeFile(filePath, content, 'utf-8');
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to save YAML file: ${filePath}\n${error.message}`);
      }
      throw error;
    }
  }

  /**
   * 加载JSON文件
   * @param filePath 文件路径
   * @returns 解析后的对象
   */
  static async loadJSON(filePath: string): Promise<any> {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(content);
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to load JSON file: ${filePath}\n${error.message}`);
      }
      throw error;
    }
  }

  /**
   * 保存为JSON文件
   * @param filePath 文件路径
   * @param data 要保存的数据
   */
  static async saveJSON(filePath: string, data: any): Promise<void> {
    try {
      const content = JSON.stringify(data, null, 2);
      await fs.writeFile(filePath, content, 'utf-8');
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to save JSON file: ${filePath}\n${error.message}`);
      }
      throw error;
    }
  }

  /**
   * 检查文件是否存在
   * @param filePath 文件路径
   * @returns 文件是否存在
   */
  static async exists(filePath: string): Promise<boolean> {
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  }
}
