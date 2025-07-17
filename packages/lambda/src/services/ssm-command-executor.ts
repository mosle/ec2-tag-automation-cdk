import { SSMClient, SendCommandCommand } from '@aws-sdk/client-ssm';

export class SSMCommandExecutor {
  constructor(private readonly ssmClient: SSMClient) {}

  async executeScript(instanceId: string, script: string): Promise<void> {
    await this.ssmClient.send(new SendCommandCommand({
      InstanceIds: [instanceId],
      DocumentName: 'AWS-RunShellScript',
      Parameters: {
        commands: [script]
      }
    }));
  }
}