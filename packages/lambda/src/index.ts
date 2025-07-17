import { EC2Client } from '@aws-sdk/client-ec2';
import { SSMClient } from '@aws-sdk/client-ssm';
import { EventBridgeEvent } from 'aws-lambda';
import { EC2TagFetcher } from './services/ec2-tag-fetcher';
import { SSMCommandExecutor } from './services/ssm-command-executor';
import { EC2TagAutomationService } from './services/ec2-tag-automation-service';

const ec2Client = new EC2Client({});
const ssmClient = new SSMClient({});
const tagFetcher = new EC2TagFetcher(ec2Client);
const commandExecutor = new SSMCommandExecutor(ssmClient);
const automationService = new EC2TagAutomationService(tagFetcher, commandExecutor);

interface EC2StateChangeDetail {
  state: string;
  'instance-id': string;
}

export const handler = async (event: EventBridgeEvent<'EC2 Instance State-change Notification', EC2StateChangeDetail>) => {
  const instanceId = event.detail['instance-id'];
  const state = event.detail.state;
  
  return automationService.processInstance(instanceId, state);
};