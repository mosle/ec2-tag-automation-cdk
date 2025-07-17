import { EC2TagFetcher } from './ec2-tag-fetcher';
import { SSMCommandExecutor } from './ssm-command-executor';
import { findScriptConfigForTag } from '../utils/tag-script-mapping';
import { getScript } from '../utils/script-auto-loader';

export interface ProcessResult {
  statusCode: number;
  body: string;
}

export class EC2TagAutomationService {
  constructor(
    private readonly tagFetcher: EC2TagFetcher,
    private readonly commandExecutor: SSMCommandExecutor
  ) {}

  async processInstance(instanceId: string, state: string): Promise<ProcessResult> {
    if (state !== 'running') {
      return { statusCode: 200, body: 'Skipped: Instance is not in running state' };
    }

    const tags = await this.tagFetcher.getInstanceTags(instanceId);
    const scriptConfig = findScriptConfigForTag(tags);

    if (!scriptConfig) {
      return { statusCode: 200, body: 'Skipped: No matching tag configuration found' };
    }

    const baseScript = getScript(scriptConfig.scriptName);
    if (!baseScript) {
      return { statusCode: 500, body: `Error: Script ${scriptConfig.scriptName} not found` };
    }

    const scriptWithArgs = scriptConfig.args 
      ? `${baseScript}\n\n# Arguments from tag\nARGS="${scriptConfig.args}"\n`
      : baseScript;
    
    await this.commandExecutor.executeScript(instanceId, scriptWithArgs);
    
    const message = scriptConfig.args 
      ? `Script ${scriptConfig.scriptName} executed on instance ${instanceId} with args: ${scriptConfig.args}`
      : `Script ${scriptConfig.scriptName} executed on instance ${instanceId} without args`;
    
    return { statusCode: 200, body: message };
  }
}