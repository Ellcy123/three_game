import inquirer from 'inquirer';

/**
 * 密码输入界面
 */
export class PasswordPrompt {
  /**
   * 显示密码输入界面
   * @param type 密码类型
   * @returns 用户输入的密码
   */
  async show(type: 'luggage' | 'door'): Promise<string> {
    const config =
      type === 'luggage'
        ? {
            length: 3,
            message: '请输入3位数字密码:',
            pattern: /^\d{3}$/,
            errorMessage: '密码必须是3位数字',
          }
        : {
            length: 4,
            message: '请输入4位字母密码:',
            pattern: /^[A-Za-z]{4}$/,
            errorMessage: '密码必须是4位字母',
          };

    const answer = await inquirer.prompt([
      {
        type: 'input',
        name: 'password',
        message: config.message,
        validate: (input: string) => {
          if (!config.pattern.test(input)) {
            return config.errorMessage;
          }
          return true;
        },
      },
    ]);

    return answer.password.toUpperCase();
  }
}
