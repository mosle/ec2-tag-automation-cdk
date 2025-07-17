import { describe, it, expect, vi, beforeEach } from 'vitest';
import { handler } from '../index';
import { EC2Client, DescribeTagsCommand } from '@aws-sdk/client-ec2';
import { SSMClient, SendCommandCommand } from '@aws-sdk/client-ssm';
import { mockClient } from 'aws-sdk-client-mock';

const ec2Mock = mockClient(EC2Client);
const ssmMock = mockClient(SSMClient);

describe('EC2 Tag Automation Lambda', () => {
  beforeEach(() => {
    ec2Mock.reset();
    ssmMock.reset();
  });

  it('should process EC2 instance with Environment=Development tag', async () => {
    const event = {
      source: 'aws.ec2',
      'detail-type': 'EC2 Instance State-change Notification',
      detail: {
        state: 'running',
        'instance-id': 'i-1234567890abcdef0'
      }
    };

    ec2Mock.on(DescribeTagsCommand).resolves({
      Tags: [
        { Key: 'AutoRunScript:Environment', Value: 'Development', ResourceId: 'i-1234567890abcdef0' }
      ]
    });

    ssmMock.on(SendCommandCommand).resolves({
      Command: { CommandId: 'cmd-123' }
    });

    const result = await handler(event);
    expect(result.statusCode).toBe(200);
    expect(result.body).toContain('Script executed on instance i-1234567890abcdef0');

    const ssmCalls = ssmMock.commandCalls(SendCommandCommand);
    expect(ssmCalls).toHaveLength(1);
    expect(ssmCalls[0].args[0].input.Parameters?.commands[0]).toContain('Environment-Development.sh');
  });

  it('should process EC2 instance with Role=WebServer tag', async () => {
    const event = {
      source: 'aws.ec2',
      'detail-type': 'EC2 Instance State-change Notification',
      detail: {
        state: 'running',
        'instance-id': 'i-1234567890abcdef0'
      }
    };

    ec2Mock.on(DescribeTagsCommand).resolves({
      Tags: [
        { Key: 'AutoRunScript:Role', Value: 'WebServer', ResourceId: 'i-1234567890abcdef0' }
      ]
    });

    ssmMock.on(SendCommandCommand).resolves({
      Command: { CommandId: 'cmd-456' }
    });

    const result = await handler(event);
    expect(result.statusCode).toBe(200);

    const ssmCalls = ssmMock.commandCalls(SendCommandCommand);
    expect(ssmCalls).toHaveLength(1);
    expect(ssmCalls[0].args[0].input.Parameters?.commands[0]).toContain('Role-WebServer.sh');
  });

  it('should skip instance without matching tags', async () => {
    const event = {
      source: 'aws.ec2',
      'detail-type': 'EC2 Instance State-change Notification',
      detail: {
        state: 'running',
        'instance-id': 'i-1234567890abcdef0'
      }
    };

    ec2Mock.on(DescribeTagsCommand).resolves({
      Tags: [
        { Key: 'Name', Value: 'TestInstance', ResourceId: 'i-1234567890abcdef0' }
      ]
    });

    const result = await handler(event);
    expect(result.statusCode).toBe(200);
    expect(result.body).toContain('Skipped: No matching tag configuration found');

    const ssmCalls = ssmMock.commandCalls(SendCommandCommand);
    expect(ssmCalls).toHaveLength(0);
  });

  it('should skip instance not in running state', async () => {
    const event = {
      source: 'aws.ec2',
      'detail-type': 'EC2 Instance State-change Notification',
      detail: {
        state: 'stopping',
        'instance-id': 'i-1234567890abcdef0'
      }
    };

    const result = await handler(event);
    expect(result.statusCode).toBe(200);
    expect(result.body).toContain('Skipped: Instance is not in running state');

    const ec2Calls = ec2Mock.commandCalls(DescribeTagsCommand);
    expect(ec2Calls).toHaveLength(0);
  });
});