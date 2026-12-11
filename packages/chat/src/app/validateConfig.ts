import type { UDIChatConfig } from '@/app/UDIChatConfig';
import { parseSessionExport } from '@/features/dashboard/utils/dashboardSerialization';

/**
 * Lightweight runtime validation for the UDIChatConfig shape.
 *
 * Catches the most common consumer mistakes (missing apiBaseUrl, malformed
 * URL, no data source provided, malformed DataPackage) before they fail deep
 * inside Arquero or fetch with opaque stack traces. Errors are thrown so the
 * surrounding ErrorBoundary renders a useful message.
 *
 * This is intentionally NOT a full schema validator — it covers the failure
 * modes we've actually seen in practice. If a field has a bad type that React
 * itself will surface clearly, we don't duplicate that check here.
 */
/**
 * Accepts an absolute URL ("https://agent.example.org") or a same-origin path
 * ("/api/yac"). The path form is what an embed behind the host app's own
 * reverse proxy needs: the host injects auth server-side, so the browser never
 * talks to the agent cross-origin and there is no origin to name here.
 */
function isValidApiBaseUrl(value: string): boolean {
  if (value.startsWith('/')) return true;
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

export function validateConfig(config: UDIChatConfig): void {
  const errors: string[] = [];

  // apiBaseUrl is required and must look like a URL or a same-origin path.
  if (!config.apiBaseUrl || typeof config.apiBaseUrl !== 'string') {
    errors.push('`apiBaseUrl` is required and must be a string (e.g. "http://localhost:8007").');
  } else if (!isValidApiBaseUrl(config.apiBaseUrl)) {
    errors.push(
      `\`apiBaseUrl\` is not a valid URL: ${JSON.stringify(config.apiBaseUrl)}. ` +
        'Use an absolute URL including the protocol (http:// or https://), ' +
        'or a same-origin path starting with "/" (e.g. "/api/yac").',
    );
  }

  // At least one data source mechanism must be provided. `remotePackage` counts:
  // in server-side data mode the schema and domains come from
  // GET /v1/yac/metadata, so there is no local package to point at (and
  // remotePackage takes precedence over both in UDIChat).
  const hasRemote = config.remotePackage != null && config.remotePackage !== '';
  const hasInline = config.dataPackage != null;
  const hasPath = config.dataPackagePath != null && config.dataPackagePath !== '';
  if (!hasRemote && !hasInline && !hasPath) {
    errors.push(
      'No data source provided. Pass `remotePackage` (a server-side data package name), ' +
        '`dataPackage` (an inline DataPackage object), ' +
        'or `dataPackagePath` (a URL/path to a datapackage_udi.json).',
    );
  }

  // If an inline DataPackage was provided, sanity-check its shape.
  if (hasInline) {
    const dp = config.dataPackage!;
    if (typeof dp !== 'object') {
      errors.push('`dataPackage` must be an object.');
    } else {
      if (!Array.isArray(dp.resources) || dp.resources.length === 0) {
        errors.push('`dataPackage.resources` must be a non-empty array.');
      } else {
        dp.resources.forEach((r, i) => {
          if (!r?.name) errors.push(`dataPackage.resources[${i}] is missing a \`name\`.`);
          if (!r?.path) errors.push(`dataPackage.resources[${i}] is missing a \`path\`.`);
        });
      }
      if (!('udi:path' in dp) || typeof (dp as { 'udi:path'?: unknown })['udi:path'] !== 'string') {
        errors.push('`dataPackage["udi:path"]` must be a string base path/URL.');
      }
    }
  }

  // dataFieldDomains, when provided, must be an array.
  if (config.dataFieldDomains != null && !Array.isArray(config.dataFieldDomains)) {
    errors.push('`dataFieldDomains` must be an array of DataFieldDomain objects when provided.');
  }

  // A malformed `initialSession` would otherwise fail silently inside the
  // effect that applies it, leaving an empty dashboard with no explanation —
  // especially bad in a read-only embed, where there is no chat to build one
  // with instead.
  if (config.initialSession != null) {
    const parsed = parseSessionExport(config.initialSession);
    if (!parsed.ok) {
      errors.push(`\`initialSession\` is not a valid session export: ${parsed.error}`);
    }
  }

  if (config.filters != null) {
    if (!Array.isArray(config.filters)) {
      errors.push('`filters` must be an array of UDIFilter objects when provided.');
    } else {
      config.filters.forEach((f, i) => {
        if (typeof f?.id !== 'string' || typeof f?.dataSourceKey !== 'string') {
          errors.push(`filters[${i}] needs a string \`id\` and \`dataSourceKey\`.`);
        }
        if (f?.type !== 'point' && f?.type !== 'interval') {
          errors.push(`filters[${i}].type must be "point" or "interval".`);
        }
      });
    }
  }

  if (config.cohort != null) {
    const { entity, fields } = config.cohort as { entity?: unknown; fields?: unknown };
    if (typeof entity !== 'string' || !entity) {
      errors.push('`cohort.entity` must be the name of a table in the data package.');
    }
    if (fields != null && !(Array.isArray(fields) && fields.every((f) => typeof f === 'string'))) {
      errors.push('`cohort.fields` must be an array of field names when provided.');
    }
  }

  if (
    config.filterMode != null &&
    config.filterMode !== 'separate' &&
    config.filterMode !== 'shared'
  ) {
    errors.push('`filterMode` must be "separate" or "shared" when provided.');
  }

  if (config.tracing != null && !['full', 'redacted', 'ask'].includes(config.tracing)) {
    errors.push('`tracing` must be "full", "redacted" or "ask" when provided.');
  }

  if (errors.length > 0) {
    throw new Error(
      `UDIChat config is invalid:\n  - ${errors.join('\n  - ')}\n\n` +
        'See the README for the full UDIChatConfig reference.',
    );
  }
}
