import { describe, it, expect } from 'vitest';
import * as cdk from 'aws-cdk-lib';
import { InfraStack } from '../lib/infra-stack';

describe('InfraStack', () => {
  it('should create the stack', () => {
    const app = new cdk.App();
    const stack = new InfraStack(app, 'TestStack');
    expect(stack).toBeDefined();
  });
});