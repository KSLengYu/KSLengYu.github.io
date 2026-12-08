import generated from './generated-repos.json';

export type ProjectCategory = 'kernel' | 'tools';

export interface ReleaseAsset {
  name: string;
  size: number;
  downloadCount: number;
  downloadUrl: string;
}

export interface RepoRelease {
  tag: string;
  name: string;
  publishedAt: string;
  htmlUrl: string;
  prerelease: boolean;
  bodyHtml: string;
  assets: ReleaseAsset[];
}

export interface SyncedRepo {
  name: string;
  displayName: string;
  order: number;
  featured: boolean;
  fork: boolean;
  category: ProjectCategory;
  language: string;
  stars: number;
  forks: number;
  license: string | null;
  pushedAt: string;
  defaultBranch: string;
  repoUrl: string;
  prUrl: string | null;
  iconUrl: string | null;
  previewUrl: string | null;
  upstream: { name: string; url: string } | null;
  badge: { zh: string; en: string };
  summary: { zh: string; en: string };
  latestRelease: string | null;
  releases: RepoRelease[];
  readmeHtml: string;
}

export const SYNCED_AT: string = generated.syncedAt;
export const TOTAL_PUBLIC_REPOS: number = generated.totalPublicRepos;
export const REPOS: SyncedRepo[] = generated.repos as SyncedRepo[];
export const FEATURED_REPOS: SyncedRepo[] = REPOS.filter((r) => r.featured);

export function formatShortDate(iso: string): string {
  return iso ? iso.slice(0, 10) : '';
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / 1024 ** i;
  return `${value >= 10 || i === 0 ? Math.round(value) : value.toFixed(1)} ${units[i]}`;
}
