import type { UDIPlugin } from '@/types/plugins';

/** The plugin that declares the tool `name`, if any. */
export function findPlugin(plugins: readonly UDIPlugin[], name: string): UDIPlugin | undefined {
  return plugins.find((p) => p.tools.some((t) => t.name === name));
}
