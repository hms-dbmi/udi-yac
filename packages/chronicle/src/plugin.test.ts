import { describe, expect, it } from 'vitest';
import { ANCHORS } from './story/multi';
import { CHRONICLE_TOOL, chroniclePlugin } from './plugin';

describe('chroniclePlugin', () => {
  it('is a tab-placed view of patients', () => {
    expect(chroniclePlugin).toMatchObject({
      id: 'chronicle',
      placement: 'tab',
      subject: 'Patient',
    });
    expect(chroniclePlugin.tools).toEqual([CHRONICLE_TOOL]);
  });

  it('declares a tool the agent accepts', () => {
    expect(CHRONICLE_TOOL.name).toMatch(/^[A-Za-z][A-Za-z0-9_-]{0,63}$/);
    expect(CHRONICLE_TOOL.description.length).toBeLessThanOrEqual(1000);
    expect(CHRONICLE_TOOL.parameters.type).toBe('object');
    expect(CHRONICLE_TOOL.split).toBe(true);
    // split_by is the host's to add; regular expressions are refused.
    const schema = JSON.stringify(CHRONICLE_TOOL.parameters);
    expect(schema).not.toContain('split_by');
    expect(schema).not.toMatch(/"pattern"|"\$id"|"\$ref"/);
    expect(CHRONICLE_TOOL.parameters.properties.anchor.enum).toEqual(ANCHORS.map((a) => a.id));
  });
});
