import { describe, it, expect } from 'vitest';
import { findScriptNameForTag } from '../utils/tag-script-mapping';

describe('tag-script-mapping', () => {
  describe('findScriptNameForTag', () => {
    it('should return Environment-Development for AutoRunScript:Environment=Development tag', () => {
      const tags = [{ Key: 'AutoRunScript:Environment', Value: 'Development' }];
      const scriptName = findScriptNameForTag(tags);
      expect(scriptName).toBe('Environment-Development');
    });

    it('should return Environment-Production for AutoRunScript:Environment=Production tag', () => {
      const tags = [{ Key: 'AutoRunScript:Environment', Value: 'Production' }];
      const scriptName = findScriptNameForTag(tags);
      expect(scriptName).toBe('Environment-Production');
    });

    it('should return Role-WebServer for AutoRunScript:Role=WebServer tag', () => {
      const tags = [{ Key: 'AutoRunScript:Role', Value: 'WebServer' }];
      const scriptName = findScriptNameForTag(tags);
      expect(scriptName).toBe('Role-WebServer');
    });

    it('should return Role-Database for AutoRunScript:Role=Database tag', () => {
      const tags = [{ Key: 'AutoRunScript:Role', Value: 'Database' }];
      const scriptName = findScriptNameForTag(tags);
      expect(scriptName).toBe('Role-Database');
    });

    it('should ignore tags without AutoRunScript: prefix', () => {
      const tags = [{ Key: 'Environment', Value: 'Development' }];
      const scriptName = findScriptNameForTag(tags);
      expect(scriptName).toBeNull();
    });

    it('should ignore tags without Key or Value', () => {
      const tags = [{ Key: undefined, Value: 'TestInstance' }];
      const scriptName = findScriptNameForTag(tags);
      expect(scriptName).toBeNull();
    });

    it('should return first AutoRunScript: tag when multiple tags present', () => {
      const tags = [
        { Key: 'Name', Value: 'TestInstance' },
        { Key: 'Environment', Value: 'Development' },
        { Key: 'AutoRunScript:Role', Value: 'WebServer' },
        { Key: 'AutoRunScript:Environment', Value: 'Production' },
      ];
      const scriptName = findScriptNameForTag(tags);
      expect(scriptName).toBe('Role-WebServer');
    });

    it('should handle custom AutoRunScript: tag combinations', () => {
      const tags = [{ Key: 'AutoRunScript:MyCustom', Value: 'Setup' }];
      const scriptName = findScriptNameForTag(tags);
      expect(scriptName).toBe('MyCustom-Setup');
    });
  });
});