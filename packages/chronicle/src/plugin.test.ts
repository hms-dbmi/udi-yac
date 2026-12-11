import { describe, expect, it } from 'vitest';
import { ANCHORS } from './story/multi';
import { CHRONICLE_TOOL, EVENT_TOOL, chroniclePlugin, readTables } from './plugin';

describe('chroniclePlugin', () => {
  it('is a view of patients', () => {
    expect(chroniclePlugin).toMatchObject({ id: 'chronicle', subject: 'Patient' });
    expect(chroniclePlugin.tools).toEqual([CHRONICLE_TOOL, EVENT_TOOL]);
  });

  it('keeps the event card from the agent, which cannot know an event key', () => {
    expect(EVENT_TOOL.agent).toBe(false);
    expect(EVENT_TOOL.name).toMatch(/^[A-Za-z][A-Za-z0-9_-]{0,63}$/);
    expect(EVENT_TOOL.parameters.type).toBe('object');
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

describe('readTables', () => {
  const missing = () => {
    const error = new Error('No table');
    error.name = 'MissingTableError';
    return Promise.reject(error);
  };

  it('reports a table the package lacks as missing', async () => {
    const bundle = await readTables(({ source }) =>
      source === 'Radiation' ? missing() : Promise.resolve([]),
    );
    expect(bundle.health.missingTables).toEqual(['pcx_30_radiation_level_deid.csv']);
  });

  it('fails on anything else, rather than draw timelines without those rows', async () => {
    await expect(
      readTables(({ source }) =>
        source === 'Event' ? Promise.reject(new Error('too many rows')) : Promise.resolve([]),
      ),
    ).rejects.toThrow('too many rows');
  });
});
