import { describe, it, expect, beforeEach } from 'vitest';
import { SSMClient, SendCommandCommand } from '@aws-sdk/client-ssm';
import { mockClient } from 'aws-sdk-client-mock';
import { SSMCommandExecutor } from '../services/ssm-command-executor';

const ssmMock = mockClient(SSMClient);

describe('SSMCommandExecutor', () => {
  let commandExecutor: SSMCommandExecutor;

  beforeEach(() => {
    ssmMock.reset();
    commandExecutor = new SSMCommandExecutor(new SSMClient({}));
  });

  it('should execute script on instance', async () => {
    const instanceId = 'i-1234567890abcdef0';
    const script = '#!/bin/bash\necho "Hello World"';

    ssmMock.on(SendCommandCommand).resolves({
      Command: { CommandId: 'cmd-123' }
    });

    await commandExecutor.executeScript(instanceId, script);

    const calls = ssmMock.commandCalls(SendCommandCommand);
    expect(calls).toHaveLength(1);
    expect(calls[0].args[0].input).toEqual({
      InstanceIds: [instanceId],
      DocumentName: 'AWS-RunShellScript',
      Parameters: {
        commands: [script]
      }
    });
  });
});