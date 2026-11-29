import { clampGraphTime, graphTimeLimit } from './physics';

export type GraphMarker = { readonly time: number; readonly halfLife: number };

/** Play moves the marker this many half-lives each second. */
export const PLAY_HALF_LIVES_PER_SECOND = 0.6;

/** A shorter half-life shortens the plot, so the marker is pulled back onto it. */
export const withHalfLife = (marker: GraphMarker, halfLife: number): GraphMarker => ({ time: clampGraphTime(marker.time, halfLife), halfLife });

export const withTime = (marker: GraphMarker, time: number): GraphMarker => ({ ...marker, time: clampGraphTime(Math.max(0, time), marker.halfLife) });

/** The marker after playing for a while, stopping at the end of the graph. */
export const played = (marker: GraphMarker, seconds: number) => withTime(marker, marker.time + seconds * marker.halfLife * PLAY_HALF_LIVES_PER_SECOND);

export const isAtEnd = ({ time, halfLife }: GraphMarker) => time >= graphTimeLimit(halfLife);
