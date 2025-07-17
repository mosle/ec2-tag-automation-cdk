import { describe, it, expect, beforeEach } from 'vitest';
import { EC2Client, DescribeTagsCommand } from '@aws-sdk/client-ec2';
import { mockClient } from 'aws-sdk-client-mock';
import { EC2TagFetcher } from '../services/ec2-tag-fetcher';

const ec2Mock = mockClient(EC2Client);

describe('EC2TagFetcher', () => {
  let tagFetcher: EC2TagFetcher;

  beforeEach(() => {
    ec2Mock.reset();
    tagFetcher = new EC2TagFetcher(new EC2Client({}));
  });

  it('should fetch tags for an instance', async () => {
    const instanceId = 'i-1234567890abcdef0';
    const mockTags = [
      { Key: 'Environment', Value: 'Development', ResourceId: instanceId },
      { Key: 'Role', Value: 'WebServer', ResourceId: instanceId }
    ];

    ec2Mock.on(DescribeTagsCommand).resolves({ Tags: mockTags });

    const tags = await tagFetcher.getInstanceTags(instanceId);

    expect(tags).toEqual(mockTags);
    const calls = ec2Mock.commandCalls(DescribeTagsCommand);
    expect(calls).toHaveLength(1);
    expect(calls[0].args[0].input).toEqual({
      Filters: [
        { Name: 'resource-id', Values: [instanceId] },
        { Name: 'resource-type', Values: ['instance'] }
      ]
    });
  });

  it('should return empty array when no tags found', async () => {
    const instanceId = 'i-1234567890abcdef0';

    ec2Mock.on(DescribeTagsCommand).resolves({ Tags: undefined });

    const tags = await tagFetcher.getInstanceTags(instanceId);

    expect(tags).toEqual([]);
  });
});