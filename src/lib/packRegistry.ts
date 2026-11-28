import type { PackEntry, PackManifest, TemplateProps, EventDetails } from '../types/invitation';
import type { ComponentType } from 'react';

const manifests = import.meta.glob<{ default?: PackManifest; manifest?: PackManifest }>(
  '../packs/*/manifest.ts',
  { eager: true }
);

const templates = import.meta.glob<{ default: ComponentType<TemplateProps> }>(
  '../packs/*/Template.tsx'
);

const schemas = import.meta.glob<{
  schema: Record<string, unknown>;
  getDefaultData: () => EventDetails;
}>('../packs/*/schema.ts');

function buildRegistry(): Record<string, PackEntry> {
  const registry: Record<string, PackEntry> = {};
  for (const [path, mod] of Object.entries(manifests)) {
    const parts = path.split('/');
    const folder = parts[parts.length - 2];
    const manifest = mod.default || mod.manifest;
    if (!manifest?.slug) continue;

    const templatePath = `../packs/${folder}/Template.tsx`;
    const schemaPath = `../packs/${folder}/schema.ts`;
    if (!templates[templatePath] || !schemas[schemaPath]) continue;

    registry[manifest.slug] = {
      manifest,
      loadTemplate: templates[templatePath],
      loadSchema: schemas[schemaPath],
    };
  }
  return registry;
}

const registry = buildRegistry();

export function getPack(slug: string): PackEntry | undefined {
  return registry[slug];
}

export function listPacks(): PackManifest[] {
  return Object.values(registry).map((entry) => entry.manifest);
}
