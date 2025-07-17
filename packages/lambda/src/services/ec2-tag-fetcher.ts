import { EC2Client, DescribeTagsCommand, Tag } from '@aws-sdk/client-ec2';

export class EC2TagFetcher {
  constructor(private readonly ec2Client: EC2Client) {}

  async getInstanceTags(instanceId: string): Promise<Tag[]> {
    const response = await this.ec2Client.send(new DescribeTagsCommand({
      Filters: [
        { Name: 'resource-id', Values: [instanceId] },
        { Name: 'resource-type', Values: ['instance'] }
      ]
    }));
    return response.Tags || [];
  }
}