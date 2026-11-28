import { lazy } from 'react';
import { getPack } from './packRegistry';
import type { LazyPackComponent } from '../types/invitation';

const componentCache = new Map<string, LazyPackComponent>();

export function loadPackTemplate(slug: string): LazyPackComponent {
  const cached = componentCache.get(slug);
  if (cached) return cached;

  const pack = getPack(slug);
  if (!pack) {
    throw new Error(`Template pack "${slug}" not found in registry.`);
  }

  const LazyComp = lazy(pack.loadTemplate);
  componentCache.set(slug, LazyComp);
  return LazyComp;
}

export async function loadPackDefaultData(slug: string) {
  const pack = getPack(slug);
  if (!pack) return null;
  const mod = await pack.loadSchema();
  return mod.getDefaultData();
}
