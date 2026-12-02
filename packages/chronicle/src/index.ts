/**
 * udi-chronicle: the normalized clinical-event layer, the storyline views built
 * on it, and a udi-yac plugin that opens them.
 */
import '@fontsource/architects-daughter/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import './sketch.css';

export * from './core';
export { Chronicle, type ChronicleProps, type ChronicleView } from './Chronicle';
export type { ChronicleCohort } from './story/arms';
export type { AnchorId } from './story/multi';
export type { Endpoint } from './story/km';
export { chroniclePlugin, CHRONICLE_TOOL } from './plugin';
