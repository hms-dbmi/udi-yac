import type { ChronicleCohort } from './story/arms';

/**
 * Treatment-arm groups for the survival comparison, hard-coded for the prototype.
 *
 * Source: the full dataset filtered to CNS integrated diagnosis =
 * "Medulloblastoma, Group 3", then split on protocol_and_arm:
 *   · methotrexate     — ACNS0334: Regimen B
 *   · non-methotrexate — ACNS0334: Regimen A, PBTC026, CCG-99703
 *
 * C8776050 (methotrexate) is in the source list but absent from the local
 * pcx_30 drop; it is kept here so the count against the source stays honest.
 */

/** The prototype's comparison, for the dev harness only: never shipped. */
export const DEV_ARMS: ChronicleCohort[] = [
  {
    key: 'mtx',
    label: 'Methotrexate · ACNS0334 Regimen B',
    color: '#3d5f94',
    keys: [
      'C105042',
      'C2488167',
      'C3943503',
      'C4034523',
      'C4093563',
      'C4234644',
      'C5623560',
      'C602700',
      'C6512727',
      'C7093902',
      'C7457490',
      'C7596111',
      'C8432019',
      'C8776050',
      'C923607',
    ],
  },
  {
    key: 'no-mtx',
    label: 'No methotrexate · ACNS0334 Regimen A, PBTC026, CCG-99703',
    color: '#a3456f',
    keys: [
      'C1010076',
      'C146247',
      'C18081',
      'C2786688',
      'C30135',
      'C303810',
      'C3406239',
      'C3418416',
      'C3445845',
      'C3519645',
      'C647349',
      'C698517',
      'C701469',
      'C81918',
      'C8432142',
      'C973545',
    ],
  },
];

/** What the dev arms split, for the survival caption. */
export const DEV_ARMS_LABEL = 'Medulloblastoma, Group 3';
