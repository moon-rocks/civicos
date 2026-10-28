import { CivicNotice, ReportItem } from '../types';
import { DepartmentProjectBreakdown, OfficialDocumentItem } from '../services/publicFundService';

export interface SearchableRecord {
  id: string;
  title: string;
  category: 'issue' | 'service' | 'page' | 'notice' | 'report' | 'document' | 'project' | 'contact' | 'team' | 'member';
  description: string;
  path: string;
  badge?: string;
  ward?: string;
  department?: string;
  referenceNumber?: string;
  keywords?: string[];
}

/**
 * Normalizes a raw user search query while preserving meaningful characters.
 */
export function normalizeSearchQuery(rawQuery: string): string {
  if (!rawQuery) return '';
  return rawQuery
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

/**
 * Splits a normalized query into non-empty search tokens.
 */
export function tokenizeSearchQuery(rawQuery: string): string[] {
  const normalized = normalizeSearchQuery(rawQuery);
  if (!normalized) return [];
  return normalized.split(' ').filter(Boolean);
}

/**
 * Computes a relevance score for a searchable record against a query and optional page path.
 * Returns 0 if the item does not match.
 */
export function scoreSearchItem(
  item: SearchableRecord,
  rawQuery: string,
  currentPath = '/home'
): number {
  const normalizedQuery = normalizeSearchQuery(rawQuery);
  if (!normalizedQuery) return 0;

  const tokens = tokenizeSearchQuery(rawQuery);
  if (tokens.length === 0) return 0;

  const title = (item.title || '').toLowerCase();
  const description = (item.description || '').toLowerCase();
  const badge = (item.badge || '').toLowerCase();
  const ward = (item.ward || '').toLowerCase();
  const department = (item.department || '').toLowerCase();
  const referenceNumber = (item.referenceNumber || '').toLowerCase();
  const category = (item.category || '').toLowerCase();
  const id = (item.id || '').toLowerCase();
  const keywords = (item.keywords || []).map((k) => k.toLowerCase());

  const combinedHaystack = [
    id,
    title,
    description,
    badge,
    ward,
    department,
    referenceNumber,
    category,
    ...keywords,
  ].join(' ');

  // Every token must match at least one field in the haystack
  const allTokensMatch = tokens.every((token) => combinedHaystack.includes(token));
  if (!allTokensMatch) return 0;

  let score = 10;

  // Exact or prefix ID / reference number match
  if (id === normalizedQuery || referenceNumber === normalizedQuery || badge === normalizedQuery) {
    score += 120;
  } else if (
    id.includes(normalizedQuery) ||
    referenceNumber.includes(normalizedQuery) ||
    badge.includes(normalizedQuery)
  ) {
    score += 70;
  }

  // Full phrase match in title
  if (title === normalizedQuery) {
    score += 100;
  } else if (title.startsWith(normalizedQuery)) {
    score += 65;
  } else if (title.includes(normalizedQuery)) {
    score += 45;
  }

  // Keyword match
  if (keywords.some((k) => k === normalizedQuery)) {
    score += 50;
  } else if (keywords.some((k) => k.includes(normalizedQuery))) {
    score += 30;
  }

  // Ward or department match
  if (ward.includes(normalizedQuery)) {
    score += 35;
  }
  if (department.includes(normalizedQuery)) {
    score += 25;
  }

  // Description match
  if (description.includes(normalizedQuery)) {
    score += 20;
  }

  // Token-level title boosts
  for (const token of tokens) {
    if (title.includes(token)) score += 12;
    if (badge.includes(token) || ward.includes(token)) score += 8;
  }

  // Contextual page boost so results relevant to the current page appear first
  const cleanPath = currentPath.toLowerCase();
  if (cleanPath.includes('/notices') && item.category === 'notice') {
    score += 40;
  } else if (
    (cleanPath.includes('/official-documents') ||
      cleanPath.includes('/public-funds') ||
      cleanPath.includes('/awareness')) &&
    (item.category === 'document' || item.category === 'project')
  ) {
    score += 40;
  } else if (cleanPath.includes('/my-reports') && item.category === 'report') {
    score += 40;
  } else if (cleanPath.includes('/services') && item.category === 'service') {
    score += 40;
  } else if (cleanPath.includes('/report') && item.category === 'issue') {
    score += 40;
  }

  return score;
}

/**
 * Filters and ranks searchable records by relevance score.
 */
export function matchAndRankSearchItems<T extends SearchableRecord>(
  items: T[],
  rawQuery: string,
  currentPath = '/home',
  limit = 12
): T[] {
  const normalizedQuery = normalizeSearchQuery(rawQuery);
  if (!normalizedQuery) {
    return items.slice(0, limit);
  }

  const scored = items
    .map((item) => ({
      item,
      score: scoreSearchItem(item, rawQuery, currentPath),
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((entry) => entry.item);
}

/**
 * Determines the best destination route when a user submits a raw search query on Enter
 * based on the current page context.
 */
export function getContextualSearchRoute(rawQuery: string, currentPath: string): string {
  const cleanQuery = rawQuery.trim();
  const encoded = encodeURIComponent(cleanQuery);
  const path = currentPath.toLowerCase();

  if (path.startsWith('/admin')) {
    return `/admin/reports?q=${encoded}`;
  }
  if (path.startsWith('/team')) {
    return `/team/reports?q=${encoded}`;
  }
  if (path.startsWith('/notices')) {
    return `/notices?q=${encoded}`;
  }
  if (path.startsWith('/official-documents')) {
    return `/official-documents?tab=documents&q=${encoded}`;
  }
  if (path.startsWith('/public-funds') || path.startsWith('/awareness')) {
    return `${path.startsWith('/public-funds') ? '/public-funds' : '/awareness'}?q=${encoded}`;
  }
  return `/my-reports?q=${encoded}`;
}

/**
 * Filters civic reports by a multi-token search query across all relevant fields.
 */
export function filterReportsByQuery(reports: ReportItem[], rawQuery: string): ReportItem[] {
  const tokens = tokenizeSearchQuery(rawQuery);
  if (tokens.length === 0) return reports;

  return reports.filter((report) => {
    const statusText = (report.status || '').replace(/_/g, ' ');
    const issueTypeText = (report.issueType || '').replace(/_/g, ' ');
    const haystack = [
      report.id,
      report.issueTitle,
      report.description,
      report.category,
      report.categoryName,
      report.department,
      issueTypeText,
      statusText,
      report.priority,
      report.location?.ward,
      report.location?.city,
      report.location?.address,
      report.assignedTeamName,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return tokens.every((token) => haystack.includes(token));
  });
}

/**
 * Maps notice severity to human-searchable category labels.
 */
export function getNoticeCategoryMeta(severity: CivicNotice['severity']): {
  badgeLabel: string;
  keywords: string[];
} {
  switch (severity) {
    case 'critical':
      return {
        badgeLabel: 'URGENT',
        keywords: ['urgent', 'critical', 'emergency', 'alert', 'interruption', 'outage'],
      };
    case 'warning':
      return {
        badgeLabel: 'MAINTENANCE',
        keywords: ['maintenance', 'warning', 'repair', 'scheduled', 'work in progress', 'disruption'],
      };
    case 'success':
      return {
        badgeLabel: 'ANNOUNCEMENT',
        keywords: ['announcement', 'drive', 'swachhata', 'public', 'completed', 'restored', 'success'],
      };
    case 'info':
    default:
      return {
        badgeLabel: 'SERVICE UPDATE',
        keywords: ['service update', 'advisory', 'info', 'information', 'portal', 'e-governance', 'update'],
      };
  }
}

/**
 * Filters municipal notices by a multi-token search query across title, description, ward, schedule, and severity badge.
 */
export function filterNoticesByQuery(notices: CivicNotice[], rawQuery: string): CivicNotice[] {
  const tokens = tokenizeSearchQuery(rawQuery);
  if (tokens.length === 0) return notices;

  return notices.filter((notice) => {
    const meta = getNoticeCategoryMeta(notice.severity);
    const haystack = [
      notice.id,
      notice.title,
      notice.description,
      notice.ward || 'All Wards Citywide',
      notice.timeWindow,
      notice.severity,
      meta.badgeLabel,
      ...meta.keywords,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return tokens.every((token) => haystack.includes(token));
  });
}

/**
 * Filters official documents by a multi-token search query.
 */
export function filterDocumentsByQuery(
  documents: OfficialDocumentItem[],
  rawQuery: string
): OfficialDocumentItem[] {
  const tokens = tokenizeSearchQuery(rawQuery);
  if (tokens.length === 0) return documents;

  return documents.filter((doc) => {
    const haystack = [
      doc.id,
      doc.title,
      doc.description,
      doc.referenceNumber,
      doc.category,
      doc.categoryLabel,
      doc.department,
      doc.sourceAuthority,
      doc.ward || 'Municipal Jurisdiction',
      doc.publishedAt,
      doc.verificationStatus === 'verified' ? 'verified record' : 'pending review',
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return tokens.every((token) => haystack.includes(token));
  });
}

/**
 * Filters department project breakdowns by a multi-token search query.
 */
export function filterDepartmentProjectsByQuery(
  departments: DepartmentProjectBreakdown[],
  rawQuery: string
): DepartmentProjectBreakdown[] {
  const tokens = tokenizeSearchQuery(rawQuery);
  if (tokens.length === 0) return departments;

  return departments.filter((dept) => {
    const haystack = [dept.categoryId, dept.categoryName, dept.department]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return tokens.every((token) => haystack.includes(token));
  });
}
