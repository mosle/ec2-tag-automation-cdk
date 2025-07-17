import * as fs from 'fs';
import * as path from 'path';

const scriptsDir = path.join(__dirname, '../scripts');
const scripts = new Map<string, string>();

// 自動的に全てのシェルスクリプトを読み込む
try {
  const files = fs.readdirSync(scriptsDir);
  files
    .filter(file => file.endsWith('.sh'))
    .forEach(file => {
      const scriptName = file.replace('.sh', '');
      const scriptPath = path.join(scriptsDir, file);
      const content = fs.readFileSync(scriptPath, 'utf-8');
      scripts.set(scriptName, content);
    });
} catch (error) {
  console.error('Failed to load scripts:', error);
}

export const getScript = (scriptName: string): string | null => {
  return scripts.get(scriptName) || null;
};

export const getAllScriptNames = (): string[] => {
  return Array.from(scripts.keys());
};