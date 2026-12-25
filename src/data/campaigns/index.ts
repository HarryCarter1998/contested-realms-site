/**
 * Build-time loader for permanent campaign archive records stored in src/data/campaigns/*.json.
 *
 * Drop sealed CampaignArchiveRecord v2 exports from the server (e.g. campaign-<realmId>.json)
 * into this directory to publish permanent archived seasons statically on /realms/.
 * Files ending in `.preview.json` are treated strictly as pre-launch sample previews and are
 * automatically hidden once real static or live campaigns exist.
 */
import type { CampaignArchiveRecord } from '../../lib/realmApi';

const rawModules = import.meta.glob<CampaignArchiveRecord>('./*.json', {
  eager: true,
  import: 'default',
});

export function normalizeCampaignRecord(
  record: Partial<CampaignArchiveRecord>,
  isPreviewFallback = false,
): CampaignArchiveRecord {
  const isPreview = Boolean(record.isPreview ?? isPreviewFallback);
  return {
    version: typeof record.version === 'number' && record.version > 0 ? record.version : 2,
    realmId: String(record.realmId ?? 'unknown-realm'),
    realmName: String(record.realmName ?? 'Realm'),
    startedAtMs: typeof record.startedAtMs === 'number' ? record.startedAtMs : 0,
    closedAtMs: typeof record.closedAtMs === 'number' ? record.closedAtMs : 0,
    rulesVersion: typeof record.rulesVersion === 'number' && record.rulesVersion > 0 ? record.rulesVersion : 2,
    speed: typeof record.speed === 'number' ? record.speed : undefined,
    resourceMultiplier: typeof record.resourceMultiplier === 'number' ? record.resourceMultiplier : undefined,
    breakable: typeof record.breakable === 'boolean' ? record.breakable : undefined,
    hasOverview: typeof record.hasOverview === 'boolean' ? record.hasOverview : false,
    standings: Array.isArray(record.standings) ? record.standings : [],
    publicLocations: Array.isArray(record.publicLocations) ? record.publicLocations : [],
    isPreview,
  };
}

const archived: CampaignArchiveRecord[] = [];
const previews: CampaignArchiveRecord[] = [];

for (const [path, raw] of Object.entries(rawModules)) {
  if (!raw || typeof raw !== 'object') continue;
  const filenameIsPreview = path.endsWith('.preview.json');
  const normalized = normalizeCampaignRecord(raw, filenameIsPreview);
  if (filenameIsPreview || normalized.isPreview) {
    previews.push({ ...normalized, isPreview: true });
  } else {
    archived.push({ ...normalized, isPreview: false });
  }
}

archived.sort((a, b) => b.closedAtMs - a.closedAtMs);

/** Real permanently archived campaigns committed under src/data/campaigns/*.json. */
export const STATIC_ARCHIVED_CAMPAIGNS: readonly CampaignArchiveRecord[] = archived;

/** Clearly-labelled pre-launch sample chronicle(s) used only when no real campaigns exist yet. */
export const PREVIEW_CAMPAIGNS: readonly CampaignArchiveRecord[] = previews;
