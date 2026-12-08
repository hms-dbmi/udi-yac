export { UDIVis } from './UDIVis';
export type { UDIVisProps } from './UDIVis';
export {
  UDIToolkitProvider,
  UDIToolkitContext,
  UDISelectionScope,
} from './UDIToolkitProvider';
export type {
  UDIToolkitProviderProps,
  UDIToolkitContextValue,
  DataPackageConfig,
  DataPackageLoadPhase,
  DataPackageStatus,
} from './UDIToolkitProvider';
export {
  usePalette,
  useDataPackageStatus,
  useSelections,
  useQueryData,
  useClearAllSelections,
} from './hooks';
export type {
  UseQueryDataResult,
  UseQueryDataBaseOptions,
  UseQueryDataSingleOptions,
  UseQueryDataMapOptions,
} from './hooks';
export type { UDIGrammar } from '../GrammarTypes';
// Pure spec helper (no Vue/React/d3 deps) — safe to expose from the react entry.
export { describeTransformations } from '../describeTransformations';
// Pure formatter (no deps), the one charts and tables use for time columns.
export { formatTime } from '../temporal';
// Types only — re-exporting the DEFAULT_PALETTE *value* here would statically
// pull Palette.ts (and its non-externalized d3-scale import) into the react
// entry, which makes Rollup split it into a chunk named `index.js` that
// clobbers the Vue build's `dist/index.js`. The value is still exported from
// the main (`udi-toolkit`) and `udi-toolkit/ce` entries.
export type { UDIPalette, ContinuousColor, DiscreteColor } from '../Palette';
export type { RecordUrlFn } from '../recordUrl';
export type {
  DataSelections,
  ActiveDataSelection as DataSelection,
  RangeSelection,
  PointSelection,
} from '../DataSourcesStore';
export { queryData } from './queryData';
export type {
  QueryDataSpec,
  QueryDataResult,
  QueryDataOptions,
} from '../ce-entry';
export { setQueryBackend, createRemoteBackend } from './queryBackend';
export type {
  QueryBackend,
  LocalQueryBackend,
  RemoteQueryBackend,
  RemoteQueryRequest,
  RemoteVizResult,
  RemoteBackendConfig,
} from '../queryBackend';
export { setTimeFormats } from './temporal';
export type { TimeFormats } from '../temporal';
export { loadDataPackage, getCubeMetadata } from './loadDataPackage';
export type { SourceSpec, LoadDataPackageOptions } from '../loadDataPackage';
export type { CubeMetadata } from '../DataSourcesStore';
export {
  subscribeToSelections,
  clearAllSelections,
  getDataSelections,
  disposeSelectionScope,
} from './selections';
export type {
  DataFieldDomain,
  IntervalDomain,
  CategoricalDomain,
} from '../domainTypes';
