'use client';
import { useSyncExternalStore } from 'react';

/* The visitor's chosen focus. The pre-paint script in app/layout.tsx puts it on <html data-lane>. */
export type Lane = 'iot' | 'ai';
const EVENT = 'portfolio-lane';

const read = (): Lane => (document.documentElement.dataset.lane === 'ai' ? 'ai' : 'iot');
const subscribe = (change: () => void) => { window.addEventListener(EVENT, change); return () => window.removeEventListener(EVENT, change); };

export function setLane(value: Lane) {
  document.documentElement.dataset.lane = value;
  try { localStorage.setItem('portfolio-lane', value); } catch { /* storage blocked: the choice lasts for this visit */ }
  window.dispatchEvent(new Event(EVENT));
}

export const useLane = () => useSyncExternalStore<Lane>(subscribe, read, () => 'iot');
