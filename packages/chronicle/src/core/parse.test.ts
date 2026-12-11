import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import Papa from 'papaparse';
import { TABLES, TABLE_FILES, eventKey, parseRows, parseTables } from '.';

// The committed, de-identified PCX package the YAC site serves.
const dir = new URL('../../../../sample-data/pcx/', import.meta.url);
const texts = Object.fromEntries(
  TABLE_FILES.map((f) => [f, readFileSync(new URL(f, dir), 'utf8')]),
);

describe('parseTables on sample-data/pcx', () => {
  const bundle = parseTables(texts);

  it('reads every table with every required column', () => {
    expect(bundle.health.missingTables).toEqual([]);
    expect(bundle.health.unresolved).toEqual([]);
    expect(bundle.health.rowCounts).toMatchObject({
      demographics: 970,
      event: 1869,
      surgery: 1289,
      medicalTherapy: 1283,
      radiation: 786,
      patientLevel: 970,
    });
    expect(bundle.patients.size).toBe(970);
  });

  it('dates vital status from age_at_vital_status_days', () => {
    expect(bundle.health.columnMap.patientLevel.vitalStatusDay).toBe('age_at_vital_status_days');
    const dated = [...bundle.patients.values()].filter((p) => p.vitalStatusDay != null);
    expect(dated.length).toBeGreaterThan(900);
  });
});

describe('parseRows', () => {
  it('builds the same bundle from typed rows, keyed by table id', () => {
    const rows = Object.fromEntries(
      TABLES.map((t) => [
        t.id,
        Papa.parse<Record<string, unknown>>(texts[t.file], {
          header: true,
          skipEmptyLines: true,
          dynamicTyping: true,
        }).data,
      ]),
    );
    const fromRows = parseRows(rows);
    const fromText = parseTables(texts);
    expect(fromRows.patients.size).toBe(fromText.patients.size);
    expect(fromRows.health.rowCounts).toEqual(fromText.health.rowCounts);
    const events = (b: typeof fromRows) =>
      [...b.eventsByPatient.values()].reduce((n, list) => n + list.length, 0);
    expect(events(fromRows)).toBe(events(fromText));
  });

  it('reports a table the host has not got as missing', () => {
    const bundle = parseRows({ demographics: [{ research_id: 'C1' }] });
    expect(bundle.health.missingTables).toHaveLength(TABLES.length - 1);
    expect(bundle.patients.has('C1')).toBe(true);
  });
});

describe('eventKey on sample-data/pcx', () => {
  const rows = (reverse: boolean) =>
    Object.fromEntries(
      TABLES.map((t) => {
        const data = Papa.parse<Record<string, unknown>>(texts[t.file], {
          header: true,
          skipEmptyLines: true,
        }).data;
        return [t.id, reverse ? data.reverse() : data];
      }),
    );
  const keysOf = (b: ReturnType<typeof parseRows>) =>
    [...b.eventsByPatient].map(([id, list]) => `${id} ${list.map(eventKey).sort().join()}`).sort();

  it('names the same events when the rows come in another order', () => {
    const forward = parseRows(rows(false));
    const backward = parseRows(rows(true));
    expect(keysOf(backward)).toEqual(keysOf(forward));
    // whereas ids are positions, and move
    const ids = (b: typeof forward) =>
      b.eventsByPatient
        .get('C1155462')
        ?.map((e) => e.id)
        .sort();
    expect(ids(backward)).not.toEqual(ids(forward));
  });

  it('tells apart every two different rows of one patient', () => {
    for (const list of parseRows(rows(false)).eventsByPatient.values()) {
      const rowsSeen = new Set(list.map((e) => e.source.table + JSON.stringify(e.raw)));
      expect(new Set(list.map(eventKey)).size).toBe(rowsSeen.size);
    }
  });
});
