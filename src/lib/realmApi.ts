/**
 * Typed contracts, coordinate math, and safe telemetry clients for the
 * Contested Realms web companion (Live Status Strip, Hall of Realms, Realm Atlas).
 *
 * Strictly public-safe: never models or renders live player positions, military units,
 * parties, caravans, stockpiles, or Watchtower/Raven intel.
 */

// ── RealmMapTiles & RealmMapBounds geometry (1:1 parity with game engine) ──

export const REALM_MAP_GRID = {
  minTileX: -12,
  maxTileX: 11,
  minTileZ: -9,
  maxTileZ: 8,
  tilesX: 24,
  tilesZ: 18,
  tileChunks: 8,
  chunkBlocks: 32,
  tileBlocks: 256,
  pixelsPerChunk: 32,
  tilePixelSize: 256,
  minBlockX: -3072,
  maxBlockX: 3071,
  minBlockZ: -2304,
  maxBlockZ: 2303,
  blocksX: 6144,
  blocksZ: 4608,
  landHalfX: 2880,
  landHalfZ: 2160,
  spawnX: 0.5,
  spawnZ: 0.5,
  spawnClearRadius: 85,
  harvestRadius: 400,
  overviewWidth: 1536,
  overviewHeight: 1152,
  overviewBlocksPerPx: 4,
} as const;

export const PREVIEW_OVERVIEW_IMAGE = '/img/atlas-preview-overview.webp';

export function blockToOverviewPx(x: number, z: number): { px: number; pz: number } {
  return {
    px: (x - REALM_MAP_GRID.minBlockX) / REALM_MAP_GRID.overviewBlocksPerPx,
    pz: (z - REALM_MAP_GRID.minBlockZ) / REALM_MAP_GRID.overviewBlocksPerPx,
  };
}

export function overviewPxToBlock(px: number, pz: number): { x: number; z: number } {
  return {
    x: REALM_MAP_GRID.minBlockX + px * REALM_MAP_GRID.overviewBlocksPerPx,
    z: REALM_MAP_GRID.minBlockZ + pz * REALM_MAP_GRID.overviewBlocksPerPx,
  };
}

export function tileOfBlock(block: number): number {
  return Math.floor(block / REALM_MAP_GRID.tileBlocks);
}

export function tileMinBlock(tile: number): number {
  return tile * REALM_MAP_GRID.tileBlocks;
}

// ── Clan symbols & heraldic colours (mirrors ClanSymbols.java & generate-clan-symbols.py) ──

export const CLAN_SYMBOL_COUNT = 16;

export interface ClanHeraldicPalette {
  /** Primary heraldic field hex. */
  field: string;
  /** High-visibility map stroke hex (readable over forest, snow, desert, and autumn terrain). */
  stroke: string;
  /** Translucent RGBA fill for 400-block harvest radii. */
  fill: string;
  /** Highlighted translucent RGBA fill when clan is selected. */
  fillActive: string;
}

const HERALDIC_PALETTES: readonly ClanHeraldicPalette[] = [
  // 0, 8: Crimson
  { field: '#a6262c', stroke: '#f06760', fill: 'rgba(214, 72, 66, 0.16)', fillActive: 'rgba(232, 82, 74, 0.28)' },
  // 1, 9: Royal Blue
  { field: '#244c96', stroke: '#6fa4ff', fill: 'rgba(72, 132, 232, 0.16)', fillActive: 'rgba(92, 152, 250, 0.28)' },
  // 2, 10: Forest Green
  { field: '#2a743e', stroke: '#7cd98e', fill: 'rgba(84, 184, 104, 0.16)', fillActive: 'rgba(104, 208, 124, 0.28)' },
  // 3, 11: Plum Purple
  { field: '#683080', stroke: '#cc8cf0', fill: 'rgba(164, 96, 204, 0.17)', fillActive: 'rgba(190, 122, 232, 0.30)' },
  // 4, 12: Amber Ochre
  { field: '#c47820', stroke: '#f2b857', fill: 'rgba(224, 154, 52, 0.17)', fillActive: 'rgba(242, 180, 74, 0.30)' },
  // 5, 13: Verdigris Teal
  { field: '#1c7078', stroke: '#6fd6d6', fill: 'rgba(72, 190, 194, 0.17)', fillActive: 'rgba(92, 212, 214, 0.30)' },
  // 6, 14: Deep Oxblood
  { field: '#781e1e', stroke: '#e8786d', fill: 'rgba(182, 64, 58, 0.17)', fillActive: 'rgba(214, 86, 78, 0.30)' },
  // 7, 15: Slate Iron
  { field: '#343440', stroke: '#c7c2d6', fill: 'rgba(168, 164, 186, 0.16)', fillActive: 'rgba(198, 194, 216, 0.28)' },
];

export function parseClanSymbolIndex(symbolId?: string | null): number {
  if (!symbolId) return 0;
  const match = /^ClanSymbol_(\d+)$/.exec(symbolId.trim());
  if (!match) return 0;
  const idx = Number.parseInt(match[1], 10);
  if (!Number.isInteger(idx) || idx < 0 || idx >= CLAN_SYMBOL_COUNT) return 0;
  return idx;
}

export function clanSymbolPath(symbolId?: string | null): string {
  const idx = parseClanSymbolIndex(symbolId);
  return `/img/clan-symbols/ClanSymbol_${idx}.png`;
}

export function clanPalette(symbolId?: string | null): ClanHeraldicPalette {
  const idx = parseClanSymbolIndex(symbolId);
  return HERALDIC_PALETTES[idx % HERALDIC_PALETTES.length];
}

// ── Domain Labels ──

export function settlementTierLabel(tier: number): string {
  switch (tier) {
    case 4:
      return 'City';
    case 3:
      return 'Town';
    case 2:
      return 'Village';
    default:
      return 'Encampment';
  }
}

export function defenceLevelLabel(level: number): string {
  switch (level) {
    case 4:
      return 'Grand Wall';
    case 3:
      return 'Curtain Wall';
    case 2:
      return 'Rampart';
    case 1:
      return 'Palisade';
    default:
      return 'Unwalled';
  }
}

export function roadLevelLabel(level: number): string {
  switch (level) {
    case 3:
      return 'Stone Highway';
    case 2:
      return 'Cobbled Road';
    default:
      return 'Dirt Track';
  }
}

export type TitleQuality = 'COMMON' | 'UNCOMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';

export function titleQualityClass(quality?: string | null): string {
  const q = (quality ?? 'COMMON').toUpperCase();
  if (q === 'LEGENDARY' || q === 'EPIC' || q === 'RARE' || q === 'UNCOMMON') {
    return `cr-quality--${q.toLowerCase()}`;
  }
  return 'cr-quality--common';
}

// ── Public Telemetry & Companion Schemas ──

export interface ServerQueryRealm {
  realmId?: string;
  displayName: string;
  phase: 'SCHEDULED' | 'ACTIVE' | 'ENDED' | string;
  players: number;
  clans: number;
  playerClans: number;
  npcClans: number;
  ready: boolean;
  startAtMs?: number;
  endAtMs?: number;
  speed?: number;
  resourceMultiplier?: number;
  breakable?: boolean;
  activeSieges?: number;
  overviewRevision?: number;
}

export interface ServerQueryResponse {
  serverName: string;
  pluginVersion: string;
  hytaleVersion: string;
  hytalePatchline: string;
  playersOnline: number;
  playersMax: number;
  uptimeSeconds: number;
  realms: ServerQueryRealm[];
}

export interface AtlasGridMeta {
  minTileX: number;
  minTileZ: number;
  tilesX: number;
  tilesZ: number;
  tileBlocks: number;
  pixelsPerChunk: number;
  landHalfX: number;
  landHalfZ: number;
  spawnClearRadius: number;
  harvestRadius: number;
}

export interface AtlasClanEntry {
  rank: number;
  clanId: string;
  clanName: string;
  symbolId?: string;
  tier: number;
  score: number;
  rollingPower: number;
  strongholds: number;
  outposts: number;
  memberCount: number;
  maxMembers: number;
  npcControlled: boolean;
  openToJoin?: boolean;
  underSiege?: boolean;
}

export interface AtlasDiplomacyEdge {
  fromClanId: string;
  toClanId: string;
  relation: 'ALLY' | 'ENEMY' | string;
}

export interface AtlasSettlement {
  nodeId: string;
  type: 'STRONGHOLD' | 'OUTPOST' | string;
  name: string;
  ownerClanId: string;
  x: number;
  z: number;
  tier: number;
  defenceLevel: number;
  underSiege: boolean;
  siegeGraceUntilMs?: number;
}

export interface AtlasWaypoint {
  x: number;
  z: number;
}

export interface AtlasRoad {
  roadId: string;
  ownerClanId: string;
  level: number;
  waypoints: AtlasWaypoint[];
}

export interface AtlasActiveSiege {
  siegeId: string;
  nodeId: string;
  defenderClanId: string;
  attackingClanIds: string[];
  startedAtMs: number;
  contestedByRivals: boolean;
  objectiveStatus: string;
}

export interface AtlasFieldBattlePair {
  clanAId: string;
  clanBId: string;
  clanAName?: string;
  clanBName?: string;
}

/**
 * Intentionally contains NO coordinates, unit counts, or tactical positions.
 */
export interface AtlasFieldBattlesSummary {
  count: number;
  clanPairs: Array<AtlasFieldBattlePair | [string, string]>;
}

export interface RealmAtlasResponse {
  realmId: string;
  realmName: string;
  phase?: string;
  overviewRevision?: number;
  speed?: number;
  resourceMultiplier?: number;
  breakable?: boolean;
  updatedAtMs?: number;
  isPreview?: boolean;
  grid: AtlasGridMeta;
  leaderboard: AtlasClanEntry[];
  diplomacy: AtlasDiplomacyEdge[];
  settlements: AtlasSettlement[];
  roads: AtlasRoad[];
  activeSieges: AtlasActiveSiege[];
  activeFieldBattles: AtlasFieldBattlesSummary;
}

export interface TileIndexEntry {
  x: number;
  z: number;
  revision: number;
  painted?: string;
  dirty?: string;
}

export interface TileIndexResponse {
  version: number;
  pixelsPerChunk: number;
  baseRevision?: number;
  overviewRevision?: number;
  tiles: TileIndexEntry[];
}

export interface CampaignStanding {
  rank: number;
  clanId: string;
  clanName: string;
  symbolId?: string;
  score: number;
  npcControlled: boolean;
  memberIds: string[];
  memberNames: string[];
  highlights: string[];
}

export interface CampaignPublicLocation {
  type: 'STRONGHOLD' | 'OUTPOST' | string;
  name: string;
  ownerClanName: string;
  x: number;
  z: number;
  tier: number;
}

export interface CampaignArchiveRecord {
  version: number;
  realmId: string;
  realmName: string;
  startedAtMs: number;
  closedAtMs: number;
  rulesVersion: number;
  speed?: number;
  resourceMultiplier?: number;
  breakable?: boolean;
  hasOverview?: boolean;
  standings: CampaignStanding[];
  publicLocations: CampaignPublicLocation[];
  /** True only for bundled pre-launch preview chronicles; omitted/false for real archived seasons. */
  isPreview?: boolean;
}

export interface HallOfFameMedals {
  winner: number;
  top3: number;
  top5: number;
  top10: number;
}

export interface HallOfFameEntry {
  rank?: number;
  playerId: string;
  playerName: string;
  equippedTitle?: string;
  titleQuality?: TitleQuality | string;
  campaignsPlayed: number;
  medals: HallOfFameMedals;
}

export interface HallOfFameResponse {
  updatedAtMs?: number;
  isPreview?: boolean;
  entries: HallOfFameEntry[];
}

// ── URL Builders & Safe Fetch Helpers ──

export function normalizeApiBaseUrl(raw?: string | null): string {
  if (!raw) return '';
  return raw.trim().replace(/\/+$/, '');
}

export function isLiveTelemetryEnabled(raw?: string | null): boolean {
  return normalizeApiBaseUrl(raw).length > 0;
}

export function queryUrl(apiBaseUrl: string): string {
  return `${normalizeApiBaseUrl(apiBaseUrl)}/query`;
}

export function realmAtlasUrl(apiBaseUrl: string, realmId: string): string {
  return `${normalizeApiBaseUrl(apiBaseUrl)}/api/v1/realms/${encodeURIComponent(realmId)}/atlas`;
}

export function realmOverviewUrl(apiBaseUrl: string, realmId: string, overviewRevision?: number): string {
  const base = `${normalizeApiBaseUrl(apiBaseUrl)}/api/v1/realms/${encodeURIComponent(realmId)}/map/overview.png`;
  return overviewRevision ? `${base}?rev=${encodeURIComponent(String(overviewRevision))}` : base;
}

export function realmTileIndexUrl(apiBaseUrl: string, realmId: string): string {
  return `${normalizeApiBaseUrl(apiBaseUrl)}/api/v1/realms/${encodeURIComponent(realmId)}/map/index.json`;
}

export function realmTileUrl(
  apiBaseUrl: string,
  realmId: string,
  tileX: number,
  tileZ: number,
  revision?: number,
): string {
  const base = `${normalizeApiBaseUrl(apiBaseUrl)}/api/v1/realms/${encodeURIComponent(realmId)}/map/tiles/${tileX}/${tileZ}.png`;
  return revision ? `${base}?rev=${encodeURIComponent(String(revision))}` : base;
}

export function campaignsListUrl(apiBaseUrl: string): string {
  return `${normalizeApiBaseUrl(apiBaseUrl)}/api/v1/campaigns`;
}

export function campaignDetailUrl(apiBaseUrl: string, realmId: string): string {
  return `${normalizeApiBaseUrl(apiBaseUrl)}/api/v1/campaigns/${encodeURIComponent(realmId)}`;
}

export function campaignOverviewUrl(apiBaseUrl: string, realmId: string): string {
  return `${normalizeApiBaseUrl(apiBaseUrl)}/api/v1/campaigns/${encodeURIComponent(realmId)}/overview.png`;
}

export function hallOfFameUrl(apiBaseUrl: string): string {
  return `${normalizeApiBaseUrl(apiBaseUrl)}/api/v1/hall-of-fame`;
}

export async function fetchJsonSafe<T>(url: string, timeoutMs = 6000): Promise<T | null> {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  } finally {
    globalThis.clearTimeout(timer);
  }
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-GB').format(Math.round(n));
}

export function formatDurationCompact(ms: number): string {
  const clamped = Math.max(0, ms);
  const totalMinutes = Math.floor(clamped / 60_000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const mins = totalMinutes % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${Math.max(1, mins)}m`;
}

export function formatEpochDate(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return '—';
  return new Date(ms).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

// ── Clearly-Labelled Interactive Preview Fixtures (used ONLY when apiBaseUrl === '') ──

export const PREVIEW_QUERY_REALM: ServerQueryRealm = {
  realmId: 'preview-realm-01',
  displayName: 'Sample Realm (Interactive Preview)',
  phase: 'ACTIVE',
  players: 0,
  clans: 6,
  playerClans: 4,
  npcClans: 2,
  ready: true,
  speed: 1,
  resourceMultiplier: 1,
  breakable: true,
  activeSieges: 1,
};

export const PREVIEW_REALM_ATLAS: RealmAtlasResponse = {
  realmId: 'preview-realm-01',
  realmName: 'Sample Realm (Interactive Preview)',
  phase: 'ACTIVE',
  speed: 1,
  resourceMultiplier: 1,
  breakable: true,
  isPreview: true,
  grid: {
    minTileX: REALM_MAP_GRID.minTileX,
    minTileZ: REALM_MAP_GRID.minTileZ,
    tilesX: REALM_MAP_GRID.tilesX,
    tilesZ: REALM_MAP_GRID.tilesZ,
    tileBlocks: REALM_MAP_GRID.tileBlocks,
    pixelsPerChunk: REALM_MAP_GRID.pixelsPerChunk,
    landHalfX: REALM_MAP_GRID.landHalfX,
    landHalfZ: REALM_MAP_GRID.landHalfZ,
    spawnClearRadius: REALM_MAP_GRID.spawnClearRadius,
    harvestRadius: REALM_MAP_GRID.harvestRadius,
  },
  leaderboard: [
    {
      rank: 1,
      clanId: 'preview-ironhearth',
      clanName: 'Ironhearth Watch',
      symbolId: 'ClanSymbol_0',
      tier: 4,
      score: 14820,
      rollingPower: 1940,
      strongholds: 1,
      outposts: 2,
      memberCount: 5,
      maxMembers: 5,
      npcControlled: false,
      openToJoin: false,
      underSiege: true,
    },
    {
      rank: 2,
      clanId: 'preview-sunspire',
      clanName: 'Sunspire Compact',
      symbolId: 'ClanSymbol_4',
      tier: 3,
      score: 11450,
      rollingPower: 1620,
      strongholds: 1,
      outposts: 2,
      memberCount: 4,
      maxMembers: 5,
      npcControlled: false,
      openToJoin: true,
      underSiege: false,
    },
    {
      rank: 3,
      clanId: 'preview-frostmarch',
      clanName: 'Frostmarch Guild',
      symbolId: 'ClanSymbol_1',
      tier: 3,
      score: 10290,
      rollingPower: 1410,
      strongholds: 1,
      outposts: 2,
      memberCount: 4,
      maxMembers: 5,
      npcControlled: false,
      openToJoin: true,
      underSiege: false,
    },
    {
      rank: 4,
      clanId: 'preview-cinderfall',
      clanName: 'Cinderfall Host',
      symbolId: 'ClanSymbol_6',
      tier: 3,
      score: 9640,
      rollingPower: 1510,
      strongholds: 1,
      outposts: 2,
      memberCount: 5,
      maxMembers: 5,
      npcControlled: true,
      openToJoin: false,
      underSiege: false,
    },
    {
      rank: 5,
      clanId: 'preview-thornwood',
      clanName: 'Thornwood League',
      symbolId: 'ClanSymbol_2',
      tier: 2,
      score: 6810,
      rollingPower: 980,
      strongholds: 1,
      outposts: 2,
      memberCount: 3,
      maxMembers: 5,
      npcControlled: false,
      openToJoin: true,
      underSiege: false,
    },
    {
      rank: 6,
      clanId: 'preview-ashen',
      clanName: 'Ashen Freeholders',
      symbolId: 'ClanSymbol_5',
      tier: 1,
      score: 3420,
      rollingPower: 590,
      strongholds: 1,
      outposts: 0,
      memberCount: 3,
      maxMembers: 5,
      npcControlled: true,
      openToJoin: false,
      underSiege: false,
    },
  ],
  diplomacy: [
    { fromClanId: 'preview-ironhearth', toClanId: 'preview-frostmarch', relation: 'ALLY' },
    { fromClanId: 'preview-ironhearth', toClanId: 'preview-cinderfall', relation: 'ENEMY' },
    { fromClanId: 'preview-sunspire', toClanId: 'preview-thornwood', relation: 'ALLY' },
    { fromClanId: 'preview-sunspire', toClanId: 'preview-ironhearth', relation: 'ENEMY' },
    { fromClanId: 'preview-frostmarch', toClanId: 'preview-cinderfall', relation: 'ENEMY' },
  ],
  settlements: [
    // Ironhearth Watch — Heartlands
    {
      nodeId: 'preview-node-ironhearth-sh',
      type: 'STRONGHOLD',
      name: 'Ironhearth Keep',
      ownerClanId: 'preview-ironhearth',
      x: -120,
      z: -760,
      tier: 4,
      defenceLevel: 4,
      underSiege: false,
    },
    {
      nodeId: 'preview-node-riverford',
      type: 'OUTPOST',
      name: 'Riverford Bastion',
      ownerClanId: 'preview-ironhearth',
      x: 120,
      z: 380,
      tier: 3,
      defenceLevel: 3,
      underSiege: true,
    },
    {
      nodeId: 'preview-node-southmere',
      type: 'OUTPOST',
      name: 'Southmere Post',
      ownerClanId: 'preview-ironhearth',
      x: -240,
      z: 840,
      tier: 2,
      defenceLevel: 2,
      underSiege: false,
    },
    // Sunspire Compact — Desert (NW)
    {
      nodeId: 'preview-node-sunspire-sh',
      type: 'STRONGHOLD',
      name: 'Sunspire Citadel',
      ownerClanId: 'preview-sunspire',
      x: -1180,
      z: -680,
      tier: 3,
      defenceLevel: 3,
      underSiege: false,
    },
    {
      nodeId: 'preview-node-dunegate',
      type: 'OUTPOST',
      name: 'Dune Gate',
      ownerClanId: 'preview-sunspire',
      x: -640,
      z: -1040,
      tier: 2,
      defenceLevel: 2,
      underSiege: false,
    },
    {
      nodeId: 'preview-node-sandswept',
      type: 'OUTPOST',
      name: 'Sandswept Ford',
      ownerClanId: 'preview-sunspire',
      x: -1760,
      z: -320,
      tier: 2,
      defenceLevel: 1,
      underSiege: false,
    },
    // Frostmarch Guild — Tundra (NE)
    {
      nodeId: 'preview-node-frostmarch-sh',
      type: 'STRONGHOLD',
      name: 'Frostmarch Hold',
      ownerClanId: 'preview-frostmarch',
      x: 1040,
      z: -960,
      tier: 3,
      defenceLevel: 3,
      underSiege: false,
    },
    {
      nodeId: 'preview-node-rimewatch',
      type: 'OUTPOST',
      name: 'Rimewatch',
      ownerClanId: 'preview-frostmarch',
      x: 620,
      z: -1420,
      tier: 2,
      defenceLevel: 2,
      underSiege: false,
    },
    {
      nodeId: 'preview-node-pinecrest',
      type: 'OUTPOST',
      name: 'Pinecrest Crossing',
      ownerClanId: 'preview-frostmarch',
      x: 1460,
      z: -480,
      tier: 2,
      defenceLevel: 2,
      underSiege: false,
    },
    // Cinderfall Host (NPC) — Autumn Plains (SE)
    {
      nodeId: 'preview-node-cinderfall-sh',
      type: 'STRONGHOLD',
      name: 'Cinderfall Keep',
      ownerClanId: 'preview-cinderfall',
      x: 1120,
      z: 620,
      tier: 3,
      defenceLevel: 3,
      underSiege: false,
    },
    {
      nodeId: 'preview-node-embercross',
      type: 'OUTPOST',
      name: 'Ember Crossing',
      ownerClanId: 'preview-cinderfall',
      x: 520,
      z: 1080,
      tier: 2,
      defenceLevel: 2,
      underSiege: false,
    },
    {
      nodeId: 'preview-node-redwood',
      type: 'OUTPOST',
      name: 'Redwood Watch',
      ownerClanId: 'preview-cinderfall',
      x: 1540,
      z: 180,
      tier: 2,
      defenceLevel: 1,
      underSiege: false,
    },
    // Thornwood League — Jungle (SW)
    {
      nodeId: 'preview-node-thornwood-sh',
      type: 'STRONGHOLD',
      name: 'Thornwood Hall',
      ownerClanId: 'preview-thornwood',
      x: -1420,
      z: 560,
      tier: 2,
      defenceLevel: 2,
      underSiege: false,
    },
    {
      nodeId: 'preview-node-canopy',
      type: 'OUTPOST',
      name: 'Canopy Rest',
      ownerClanId: 'preview-thornwood',
      x: -1820,
      z: 260,
      tier: 1,
      defenceLevel: 1,
      underSiege: false,
    },
    {
      nodeId: 'preview-node-baywatch',
      type: 'OUTPOST',
      name: 'Baywatch Post',
      ownerClanId: 'preview-thornwood',
      x: -1220,
      z: 1180,
      tier: 1,
      defenceLevel: 1,
      underSiege: false,
    },
    // Ashen Freeholders (NPC) — Eastern Heartlands
    {
      nodeId: 'preview-node-ashen-sh',
      type: 'STRONGHOLD',
      name: 'Ashen Camp',
      ownerClanId: 'preview-ashen',
      x: 440,
      z: -180,
      tier: 1,
      defenceLevel: 1,
      underSiege: false,
    },
  ],
  roads: [
    {
      roadId: 'preview-road-ironhearth',
      ownerClanId: 'preview-ironhearth',
      level: 3,
      waypoints: [
        { x: -120, z: -760 },
        { x: 180, z: -320 },
        { x: 220, z: 40 },
        { x: 120, z: 380 },
        { x: -40, z: 620 },
        { x: -240, z: 840 },
      ],
    },
    {
      roadId: 'preview-road-sunspire',
      ownerClanId: 'preview-sunspire',
      level: 2,
      waypoints: [
        { x: -1760, z: -320 },
        { x: -1460, z: -520 },
        { x: -1180, z: -680 },
        { x: -900, z: -880 },
        { x: -640, z: -1040 },
      ],
    },
    {
      roadId: 'preview-road-frostmarch',
      ownerClanId: 'preview-frostmarch',
      level: 2,
      waypoints: [
        { x: 620, z: -1420 },
        { x: 840, z: -1180 },
        { x: 1040, z: -960 },
        { x: 1280, z: -700 },
        { x: 1460, z: -480 },
      ],
    },
    {
      roadId: 'preview-road-cinderfall',
      ownerClanId: 'preview-cinderfall',
      level: 2,
      waypoints: [
        { x: 520, z: 1080 },
        { x: 840, z: 860 },
        { x: 1120, z: 620 },
        { x: 1360, z: 380 },
        { x: 1540, z: 180 },
      ],
    },
    {
      roadId: 'preview-road-thornwood',
      ownerClanId: 'preview-thornwood',
      level: 1,
      waypoints: [
        { x: -1820, z: 260 },
        { x: -1620, z: 420 },
        { x: -1420, z: 560 },
        { x: -1310, z: 880 },
        { x: -1220, z: 1180 },
      ],
    },
  ],
  activeSieges: [
    {
      siegeId: 'preview-siege-riverford',
      nodeId: 'preview-node-riverford',
      defenderClanId: 'preview-ironhearth',
      attackingClanIds: ['preview-cinderfall'],
      startedAtMs: 0,
      contestedByRivals: false,
      objectiveStatus: 'Outer gatehouse breached — garrison holding courtyard',
    },
  ],
  activeFieldBattles: {
    count: 2,
    clanPairs: [
      {
        clanAId: 'preview-ironhearth',
        clanBId: 'preview-sunspire',
        clanAName: 'Ironhearth Watch',
        clanBName: 'Sunspire Compact',
      },
      {
        clanAId: 'preview-frostmarch',
        clanBId: 'preview-cinderfall',
        clanAName: 'Frostmarch Guild',
        clanBName: 'Cinderfall Host',
      },
    ],
  },
};

export const PREVIEW_HALL_OF_FAME: HallOfFameResponse = {
  isPreview: true,
  entries: [
    {
      rank: 1,
      playerId: 'preview-player-1',
      playerName: 'Example Commander A',
      equippedTitle: 'Ashen Crown',
      titleQuality: 'EPIC',
      campaignsPlayed: 5,
      medals: { winner: 2, top3: 4, top5: 5, top10: 5 },
    },
    {
      rank: 2,
      playerId: 'preview-player-2',
      playerName: 'Example Commander B',
      equippedTitle: 'Arbiter',
      titleQuality: 'EPIC',
      campaignsPlayed: 4,
      medals: { winner: 1, top3: 3, top5: 4, top10: 4 },
    },
    {
      rank: 3,
      playerId: 'preview-player-3',
      playerName: 'Example Architect C',
      equippedTitle: 'Architect',
      titleQuality: 'RARE',
      campaignsPlayed: 4,
      medals: { winner: 1, top3: 2, top5: 3, top10: 4 },
    },
    {
      rank: 4,
      playerId: 'preview-player-4',
      playerName: 'Example Warden D',
      equippedTitle: 'Besieger',
      titleQuality: 'UNCOMMON',
      campaignsPlayed: 3,
      medals: { winner: 0, top3: 2, top5: 3, top10: 3 },
    },
    {
      rank: 5,
      playerId: 'preview-player-5',
      playerName: 'Example Mason E',
      equippedTitle: 'Bridgewright',
      titleQuality: 'UNCOMMON',
      campaignsPlayed: 3,
      medals: { winner: 0, top3: 1, top5: 2, top10: 3 },
    },
    {
      rank: 6,
      playerId: 'preview-player-6',
      playerName: 'Example Scout F',
      equippedTitle: 'Bannerlord',
      titleQuality: 'COMMON',
      campaignsPlayed: 2,
      medals: { winner: 0, top3: 0, top5: 1, top10: 2 },
    },
  ],
};
