import { createPinia, getActivePinia, type Pinia } from 'pinia';
import type { App } from 'vue';
import UDIVis from './UDIVis.vue';
import TableComponent from './TableComponent.vue';
import VegaLite from './VegaLite.vue';
import UDICellRenderer from './UDICellRenderer.vue';
import UDIToolkitProvider from './UDIToolkitProvider.vue';

const UDIToolkit = {
  install(app: App) {
    // Ensure Pinia is initialized before adding components
    if (!getActivePinia()) {
      const pinia: Pinia = createPinia();
      app.use(pinia);
    }

    app.component('UDIVis', UDIVis);
    app.component('VegaLite', VegaLite);
    app.component('TableComponent', TableComponent);
    app.component('UDICellRenderer', UDICellRenderer);
    app.component('UDIToolkitProvider', UDIToolkitProvider);
  },
};
export { UDIToolkit, UDIVis, TableComponent, VegaLite, UDIToolkitProvider };

// Vue provide/inject key for advanced consumers who want to build their own
// composable wrappers around the provided palette without re-deriving the key.
export { UDI_PALETTE_KEY } from './paletteInjectKey';

// Data-package loader types so callers passing `dataPackage` to the provider
// can name the shape.
export type { SourceSpec, LoadDataPackageOptions } from './loadDataPackage';

// Color palette API
export { DEFAULT_PALETTE } from './Palette';
export type { UDIPalette, ContinuousColor, DiscreteColor } from './Palette';

// Record links: row → the URL of that record's page (UDIVis `recordUrl`)
export type { RecordUrlFn } from './recordUrl';

// Expression AST compiler (Expr -> Arquero expression string)
export { exprToArquero, isExpr } from './exprToArquero';

// Plain-language summary of a spec's transformation pipeline (for info tooltips)
export { describeTransformations } from './describeTransformations';

// Label collision avoidance (what a text layer's `avoidOverlap` runs)
export { spreadLabels, DEFAULT_LABEL_GAP_FRACTION } from './labelLayout';
export type { LabelRow } from './labelLayout';

// Time columns (`udi:time_format`): register a data package's dates, years and
// ages so this build's UDIVis renders them. Each build entry (vue / ce / react)
// holds its own copy of this state, so a Vue consumer must set it here.
export { setTimeFormats, formatTime } from './temporal';
export type { TimeFormats } from './temporal';

// Query backend seam (local Arquero vs remote /v1/yac/query)
export {
  setQueryBackend,
  getQueryBackend,
  createRemoteBackend,
  LOCAL_BACKEND,
} from './queryBackend';
export type {
  QueryBackend,
  LocalQueryBackend,
  RemoteQueryBackend,
  RemoteQueryRequest,
  RemoteVizResult,
  RemoteBackendConfig,
  QueryDataResult,
} from './queryBackend';

// Grammar spec types
export type {
  UDIGrammar,
  Representation,
  Representations,
  DataSource,
  DataTransformation,
  DataSelection,
  Expr,
  VisualizationLayer,
  RowLayer,
  RowMapping,
} from './GrammarTypes';

export type {
  ActiveDataSelection,
  DataSelections,
  RangeSelection,
  PointSelection,
  CubeMetadata,
} from './DataSourcesStore';

// The shared store factory. Exposed for headless/tooling use — e.g. the
// parity-golden generator (scripts/gen-parity-goldens.mjs) runs the Arquero
// executor in node as the reference for the server-side SQL compiler.
export { useDataSourcesStore } from './DataSourcesStore';
export { useSelectionStore, disposeSelectionScope } from './SelectionStore';
export type { SelectionStore } from './SelectionStore';
