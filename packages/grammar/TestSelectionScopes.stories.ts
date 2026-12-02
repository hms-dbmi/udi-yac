import TestSelectionScopes from './TestSelectionScopes.vue';

const source = { name: 'donors', source: './data/hubmap/donors.tsv' };

export default {
  component: TestSelectionScopes,
  title: 'Interactions/Selection scopes',
};

/**
 * Two scopes over one table: brushing the scatterplot in one scope filters
 * only the bar chart beside it, never the other scope's.
 */
export const TwoScopes = {
  args: {
    scopes: ['tab-a', 'tab-b'],
    specs: [
      {
        source,
        representation: {
          mark: 'point',
          mapping: [
            { encoding: 'y', field: 'height_value', type: 'quantitative' },
            { encoding: 'x', field: 'weight_value', type: 'quantitative' },
          ],
          select: {
            name: 'scatter-select',
            how: { type: 'interval', on: 'xy' },
          },
        },
      },
      {
        source,
        transformation: [
          { filter: { name: 'scatter-select' } },
          { groupby: 'sex' },
          { rollup: { sex_count: { op: 'count' } } },
        ],
        representation: {
          mark: 'bar',
          mapping: [
            { encoding: 'x', field: 'sex', type: 'nominal' },
            { encoding: 'y', field: 'sex_count', type: 'quantitative' },
          ],
        },
      },
    ],
  },
};
