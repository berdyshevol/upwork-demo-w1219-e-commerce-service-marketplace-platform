import servicesJson from '@/data/services.json';
import zonesJson from '@/data/zones.json';
import providersJson from '@/data/providers.json';
import type { Provider, Service, Zone } from './types';

/**
 * Read-only seed config. Everything the catalogue, the question sets and the
 * pricing engine need comes from these three JSON files — there is no
 * service-specific code anywhere in the app.
 */
export const SERVICES = servicesJson as unknown as Service[];
export const ZONES = zonesJson as unknown as Zone[];
export const PROVIDERS = providersJson as unknown as Provider[];

export function getService(slug: string): Service | undefined {
  return SERVICES.find((s) => s.slug === slug);
}

export function getZone(id: string): Zone | undefined {
  return ZONES.find((z) => z.id === id);
}

export function getProvider(id: string): Provider | undefined {
  return PROVIDERS.find((p) => p.id === id);
}

export function sortedQuestions(service: Service) {
  return [...service.questions].sort((a, b) => a.order - b.order);
}
