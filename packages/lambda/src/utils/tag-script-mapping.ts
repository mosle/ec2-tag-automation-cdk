const SCRIPT_TAG_PREFIX = 'AutoRunScript:';

export interface ScriptConfig {
  scriptName: string;
  args: string;
}

export const findScriptConfigForTag = (tags: Array<{ Key?: string; Value?: string }>): ScriptConfig | null => {
  for (const tag of tags) {
    if (!tag.Key) continue;
    if (!tag.Key.startsWith(SCRIPT_TAG_PREFIX)) continue;
    
    const scriptName = tag.Key.substring(SCRIPT_TAG_PREFIX.length);
    const args = tag.Value === 'none' || tag.Value === '-' ? '' : (tag.Value || '');
    
    return {
      scriptName,
      args
    };
  }
  return null;
};