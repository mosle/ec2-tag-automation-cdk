import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EC2TagAutomationService } from '../services/ec2-tag-automation-service';
import { EC2TagFetcher } from '../services/ec2-tag-fetcher';
import { SSMCommandExecutor } from '../services/ssm-command-executor';

vi.mock('../utils/script-auto-loader', () => ({
  getScript: vi.fn((scriptName: string) => {
    const scripts: Record<string, string> = {
      'Environment-Development': '#!/bin/bash\necho "Setting up development environment"',
      'Environment-Production': '#!/bin/bash\necho "Setting up production environment"',
      'Role-WebServer': '#!/bin/bash\necho "Configuring web server"',
      'Role-Database': '#!/bin/bash\necho "Configuring database server"',
    };
    return scripts[scriptName] || null;
  })
}));

describe('EC2TagAutomationService', () => {
  let service: EC2TagAutomationService;
  let mockTagFetcher: EC2TagFetcher;
  let mockCommandExecutor: SSMCommandExecutor;

  beforeEach(() => {
    mockTagFetcher = {
      getInstanceTags: vi.fn()
    } as any;
    mockCommandExecutor = {
      executeScript: vi.fn()
    } as any;
    service = new EC2TagAutomationService(mockTagFetcher, mockCommandExecutor);
  });

  it('should skip instance not in running state', async () => {
    const result = await service.processInstance('i-123', 'stopping');

    expect(result).toEqual({
      statusCode: 200,
      body: 'Skipped: Instance is not in running state'
    });
    expect(mockTagFetcher.getInstanceTags).not.toHaveBeenCalled();
  });

  it('should skip instance without matching tags', async () => {
    vi.mocked(mockTagFetcher.getInstanceTags).mockResolvedValue([
      { Key: 'Name', Value: 'TestInstance' }
    ]);

    const result = await service.processInstance('i-123', 'running');

    expect(result).toEqual({
      statusCode: 200,
      body: 'Skipped: No matching tag configuration found'
    });
    expect(mockCommandExecutor.executeScript).not.toHaveBeenCalled();
  });

  it('should execute script for instance with matching tags', async () => {
    const instanceId = 'i-123';
    vi.mocked(mockTagFetcher.getInstanceTags).mockResolvedValue([
      { Key: 'AutoRunScript:Environment', Value: 'Development' }
    ]);

    const result = await service.processInstance(instanceId, 'running');

    expect(result).toEqual({
      statusCode: 200,
      body: `Script Environment-Development executed on instance ${instanceId}`
    });
    expect(mockCommandExecutor.executeScript).toHaveBeenCalledWith(
      instanceId,
      expect.stringContaining('Setting up development environment')
    );
  });

  it('should use first matching tag when multiple matches exist', async () => {
    const instanceId = 'i-123';
    vi.mocked(mockTagFetcher.getInstanceTags).mockResolvedValue([
      { Key: 'AutoRunScript:Environment', Value: 'Development' },
      { Key: 'AutoRunScript:Role', Value: 'WebServer' }
    ]);

    const result = await service.processInstance(instanceId, 'running');

    expect(result.statusCode).toBe(200);
    expect(result.body).toContain('Environment-Development');
    expect(mockCommandExecutor.executeScript).toHaveBeenCalledWith(
      instanceId,
      expect.stringContaining('Setting up development environment')
    );
  });
});