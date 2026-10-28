import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import {
  Search,
  X,
  Droplet,
  FileText,
  MapPin,
  Megaphone,
  Truck,
  Shield,
  ArrowRight,
  BookOpen,
  PhoneCall,
  Sparkles,
  Landmark,
  FolderKanban,
  Loader2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { reportService } from '../../services/reportService';
import { noticeService } from '../../services/noticeService';
import { publicFundService } from '../../services/publicFundService';
import { CIVIC_CATEGORIES, ALL_CIVIC_ISSUES, getCategoryById } from '../../constants/civicCategories';
import { useRealtimeSubscription } from '../../hooks/useRealtime';
import {
  SearchableRecord,
  matchAndRankSearchItems,
  getContextualSearchRoute,
  getNoticeCategoryMeta,
} from '../../utils/searchUtils';

export interface SearchResultItem extends SearchableRecord {
  state?: Record<string, unknown>;
  icon: React.ElementType;
}

const STATIC_SEARCH_ITEMS: SearchResultItem[] = [
  // All 8 Civic Categories
  ...CIVIC_CATEGORIES.map((cat) => ({
    id: `cat-${cat.id}`,
    title: `${cat.name} — Report or Browse Issues`,
    category: 'issue' as const,
    description: `${cat.shortDescription} (${cat.department})`,
    path: `/report?category=${cat.id}`,
    state: { selectedCategory: cat.id, selectedIssue: cat.issues[0]?.id },
    badge: cat.name,
    department: cat.department,
    keywords: [cat.id, cat.name, cat.shortDescription, cat.department, 'report', 'category'],
    icon: cat.icon,
  })),

  // All Specific Civic Issue Types across 8 Categories
  ...ALL_CIVIC_ISSUES.map((issue) => {
    const parentCat = getCategoryById(issue.categoryId);
    return {
      id: `issue-${issue.id}`,
      title: `Report ${issue.title}`,
      category: 'issue' as const,
      description: `${issue.description} · ${parentCat.name}`,
      path: `/report?category=${issue.categoryId}`,
      state: { selectedCategory: issue.categoryId, selectedIssue: issue.id },
      badge: issue.badge,
      department: parentCat.department,
      keywords: [
        issue.id.replace(/_/g, ' '),
        issue.title,
        issue.description,
        parentCat.name,
        issue.badge,
      ],
      icon: issue.icon,
    };
  }),

  // Main Pages & Portals
  {
    id: 'page-home',
    title: 'Citizen Dashboard Overview',
    category: 'page',
    description: 'Return to JalSetu / Civic Sync home overview & live ward map',
    path: '/home',
    keywords: ['home', 'dashboard', 'main', 'start', 'overview', 'jalsetu', 'civic sync'],
    icon: Sparkles,
  },
  {
    id: 'page-my-reports',
    title: 'Civic Issue Reports & Grievance Tracker',
    category: 'page',
    description: 'Browse and track real-time municipal resolution across all 8 civic categories',
    path: '/my-reports',
    badge: 'Tracker',
    keywords: ['my reports', 'reports', 'grievances', 'complaints', 'track', 'status', 'history', 'submissions', 'tickets'],
    icon: FileText,
  },
  {
    id: 'page-public-funds',
    title: 'Public Fund Tracker & Development Projects',
    category: 'project',
    description: 'Explore municipal budget allocations, departmental works, and active work orders',
    path: '/public-funds',
    badge: 'Finance',
    keywords: ['public funds', 'fund tracker', 'budget', 'expenditure', 'projects', 'work orders', 'finance', 'allocation'],
    icon: Landmark,
  },
  {
    id: 'page-official-documents',
    title: 'Official Municipal Documents Library',
    category: 'document',
    description: 'Verified municipal work orders, tenders, audit reports, and government circulars',
    path: '/official-documents?tab=documents',
    badge: 'Records',
    keywords: ['official documents', 'documents', 'tenders', 'audit', 'circulars', 'work orders', 'certificates', 'records'],
    icon: BookOpen,
  },
  {
    id: 'page-notices',
    title: 'Important Notices & Announcements',
    category: 'notice',
    description: 'Scheduled maintenance, urgent alerts, public announcements, and service updates',
    path: '/notices',
    badge: 'Live',
    keywords: ['notices', 'notice', 'announcement', 'maintenance', 'outage', 'schedule', 'advisory', 'urgent', 'alerts'],
    icon: Megaphone,
  },
  {
    id: 'page-map',
    title: 'My Location & Ward GIS Map',
    category: 'page',
    description: 'View verified geographic coordinates, GIS pipeline grid, and ward boundaries',
    path: '/map',
    badge: 'GIS',
    keywords: ['map', 'location', 'gps', 'gis', 'ward', 'coordinates', 'muzaffarpur', 'where am i'],
    icon: MapPin,
  },
  {
    id: 'page-services',
    title: 'Municipal Water & Civic Services',
    category: 'service',
    description: 'Emergency tankers, water quality lab test, and new pipeline connection',
    path: '/services',
    badge: 'Services',
    keywords: ['services', 'service', 'tanker', 'lab test', 'testing', 'new connection', 'water tanker', 'facilities'],
    icon: Truck,
  },
  {
    id: 'page-help',
    title: 'Help & 24x7 Emergency Helpline',
    category: 'contact',
    description: 'Toll-free emergency contacts (1800-345-6789), office addresses, and FAQs',
    path: '/help',
    badge: '1800-345-6789',
    keywords: ['help', 'helpline', 'contact', 'call', 'toll free', 'phone', 'support', 'number', 'emergency', 'faq'],
    icon: PhoneCall,
  },
  {
    id: 'page-profile',
    title: 'Citizen Profile & Ward Settings',
    category: 'page',
    description: 'Update your registered name, phone, email, and municipal ward',
    path: '/profile',
    keywords: ['profile', 'settings', 'account', 'ward', 'phone', 'name', 'user'],
    icon: Shield,
  },
  {
    id: 'srv-tanker',
    title: 'Emergency Water Tanker Dispatch',
    category: 'service',
    description: 'Request a municipal tanker for drinking water supply outage',
    path: '/services',
    badge: 'Service',
    keywords: ['tanker', 'water tanker', 'emergency tanker', 'drinking water truck'],
    icon: Truck,
  },
  {
    id: 'srv-testing',
    title: 'Water Quality & Potability Lab Test',
    category: 'service',
    description: 'Request chlorine, chemical, and turbidity lab check',
    path: '/services',
    badge: 'Service',
    keywords: ['testing', 'lab test', 'water quality test', 'chlorine check', 'potable', 'lab', 'sample'],
    icon: Droplet,
  },
];

export interface CitizenSearchBarProps {
  onItemSelect?: () => void;
  className?: string;
  isMobileModal?: boolean;
}

export const CitizenSearchBar: React.FC<CitizenSearchBarProps> = ({
  onItemSelect,
  className = '',
  isMobileModal = false,
}) => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQ = searchParams.get('q') || '';
  const [query, setQuery] = useState(urlQ);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [records, setRecords] = useState<SearchResultItem[]>([]);
  const [isLoadingRecords, setIsLoadingRecords] = useState(true);
  const [recordsError, setRecordsError] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const requestSeqRef = useRef(0);

  // Sync input query when URL ?q= parameter changes via page navigation or clear filter buttons
  useEffect(() => {
    const currentQ = searchParams.get('q') || '';
    setQuery(currentQ);
  }, [searchParams, location.pathname]);

  const loadLiveSearchRecords = useCallback(async () => {
    const seq = ++requestSeqRef.current;
    setIsLoadingRecords(true);
    setRecordsError('');

    try {
      const [reportsRes, noticesRes, publicFundsRes] = await Promise.allSettled([
        reportService.getReports(),
        noticeService.getNotices(),
        publicFundService.getPublicFundAndDocumentsData(),
      ]);

      // Prevent stale responses from overwriting newer requests
      if (seq !== requestSeqRef.current) return;

      const reports = reportsRes.status === 'fulfilled' ? reportsRes.value : [];
      const notices = noticesRes.status === 'fulfilled' ? noticesRes.value : [];
      const fundData = publicFundsRes.status === 'fulfilled' ? publicFundsRes.value : null;

      if (
        reportsRes.status === 'rejected' &&
        noticesRes.status === 'rejected' &&
        publicFundsRes.status === 'rejected'
      ) {
        setRecordsError('Unable to reach municipal search records. Showing quick actions.');
      }

      const reportItems: SearchResultItem[] = reports.map((report) => ({
        id: report.id,
        title: `Report ${report.id}: ${report.issueTitle || 'Civic Issue'}`,
        category: 'report' as const,
        description: `${report.categoryName || 'Civic Issue'} · ${report.location.ward || 'Muzaffarpur'} · ${report.status.replace(/_/g, ' ')}`,
        path: `/reports/${report.id}`,
        badge: report.id,
        ward: report.location.ward,
        department: report.department,
        keywords: [
          report.id,
          report.issueTitle,
          report.description || '',
          report.location.ward,
          report.location.address || '',
          report.categoryName || '',
          report.department || '',
          report.issueType.replace(/_/g, ' '),
          report.status.replace(/_/g, ' '),
        ],
        icon: FileText,
      }));

      const noticeItems: SearchResultItem[] = notices.map((notice) => {
        const noticeMeta = getNoticeCategoryMeta(notice.severity);
        return {
          id: `notice-${notice.id}`,
          title: notice.title,
          category: 'notice' as const,
          description: `${notice.ward || 'All Wards'} · ${notice.timeWindow || 'Active Notice'} — ${notice.description}`,
          path: `/notices?q=${encodeURIComponent(notice.title)}`,
          badge: noticeMeta.badgeLabel,
          ward: notice.ward || 'All Wards',
          keywords: [
            notice.title,
            notice.description,
            notice.ward || 'All Wards',
            notice.timeWindow,
            noticeMeta.badgeLabel,
            ...noticeMeta.keywords,
          ],
          icon: Megaphone,
        };
      });

      const docItems: SearchResultItem[] = (fundData?.documents || []).map((doc) => ({
        id: `doc-${doc.id}`,
        title: doc.title,
        category: 'document' as const,
        description: `${doc.categoryLabel} · Ref: ${doc.referenceNumber} · ${doc.ward || 'Municipal'}`,
        path: `/official-documents?tab=documents&q=${encodeURIComponent(doc.referenceNumber)}`,
        badge: doc.referenceNumber,
        referenceNumber: doc.referenceNumber,
        ward: doc.ward,
        department: doc.department,
        keywords: [
          doc.title,
          doc.description,
          doc.referenceNumber,
          doc.categoryLabel,
          doc.department,
          doc.ward || '',
          'official document',
        ],
        icon: BookOpen,
      }));

      const projectItems: SearchResultItem[] = (fundData?.departmentBreakdown || [])
        .filter((dept) => dept.totalProjects > 0)
        .map((dept) => ({
          id: `proj-${dept.categoryId}`,
          title: `${dept.department} — ${dept.totalProjects} Tracked Civic Works`,
          category: 'project' as const,
          description: `${dept.categoryName} · ${dept.activeWorkOrders} active work orders · ${dept.completedProjects} completed`,
          path: `/public-funds?tab=overview&q=${encodeURIComponent(dept.categoryName)}`,
          badge: `${dept.totalProjects} Works`,
          department: dept.department,
          keywords: [
            dept.department,
            dept.categoryName,
            dept.categoryId,
            'project',
            'development',
            'public fund',
            'work order',
          ],
          icon: FolderKanban,
        }));

      setRecords([...reportItems, ...noticeItems, ...docItems, ...projectItems]);
    } catch (err) {
      if (seq !== requestSeqRef.current) return;
      setRecordsError(err instanceof Error ? err.message : 'Unable to load search records.');
    } finally {
      if (seq === requestSeqRef.current) {
        setIsLoadingRecords(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadLiveSearchRecords();
  }, [loadLiveSearchRecords]);

  useRealtimeSubscription('reports', () => {
    void loadLiveSearchRecords();
  });

  useRealtimeSubscription('water_notices', () => {
    void loadLiveSearchRecords();
  });

  // Keyboard shortcut Ctrl+K / Cmd+K to focus search
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  const trimmedQuery = query.trim();

  // Combine live records first so real Supabase data ranks prominently alongside static actions
  const allSearchItems = useMemo(
    () => [...records, ...STATIC_SEARCH_ITEMS],
    [records]
  );

  // Default suggestions when input is empty, context-aware of current page
  const defaultSuggestions = useMemo(() => {
    const path = location.pathname.toLowerCase();
    if (path.includes('/notices')) {
      const liveNotices = records.filter((r) => r.category === 'notice').slice(0, 4);
      return [...liveNotices, ...STATIC_SEARCH_ITEMS.slice(0, 4)].slice(0, 6);
    }
    if (path.includes('/official-documents') || path.includes('/public-funds') || path.includes('/awareness')) {
      const liveDocs = records.filter((r) => r.category === 'document' || r.category === 'project').slice(0, 4);
      return [...liveDocs, ...STATIC_SEARCH_ITEMS.slice(0, 4)].slice(0, 6);
    }
    if (path.includes('/my-reports')) {
      const liveReports = records.filter((r) => r.category === 'report').slice(0, 4);
      return [...liveReports, ...STATIC_SEARCH_ITEMS.slice(0, 4)].slice(0, 6);
    }
    const topLive = records.slice(0, 3);
    return [...topLive, ...STATIC_SEARCH_ITEMS.slice(0, 5)].slice(0, 7);
  }, [records, location.pathname]);

  const filteredResults = useMemo(() => {
    if (!trimmedQuery) return defaultSuggestions;
    return matchAndRankSearchItems(allSearchItems, trimmedQuery, location.pathname, 10);
  }, [allSearchItems, trimmedQuery, location.pathname, defaultSuggestions]);

  // Reset selectedIndex to -1 when query changes so pressing Enter searches the full query unless user arrow-navigated
  useEffect(() => {
    setSelectedIndex(-1);
  }, [query]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  const isOnSearchableListingPage = useMemo(() => {
    const p = location.pathname.toLowerCase();
    return (
      p === '/my-reports' ||
      p === '/notices' ||
      p === '/official-documents' ||
      p === '/public-funds' ||
      p === '/awareness'
    );
  }, [location.pathname]);

  const syncListingPageQueryParam = (nextQuery: string) => {
    if (!isOnSearchableListingPage) return;
    const nextParams = new URLSearchParams(searchParams);
    if (nextQuery.trim()) {
      nextParams.set('q', nextQuery.trim());
    } else {
      nextParams.delete('q');
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVal = e.target.value;
    setQuery(nextVal);
    if (!isOpen) setIsOpen(true);
    syncListingPageQueryParam(nextVal);
  };

  const handleClearSearch = () => {
    setQuery('');
    setSelectedIndex(-1);
    syncListingPageQueryParam('');
    inputRef.current?.focus();
  };

  const handleSelect = (item: SearchResultItem) => {
    setIsOpen(false);
    if (onItemSelect) onItemSelect();
    navigate(item.path, { state: item.state });
  };

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanQuery = query.trim();

    if (!cleanQuery) {
      inputRef.current?.focus();
      setIsOpen(true);
      return;
    }

    // 1. If the user explicitly highlighted a dropdown item with ArrowDown/ArrowUp, select it
    if (filteredResults.length > 0 && selectedIndex >= 0 && selectedIndex < filteredResults.length) {
      handleSelect(filteredResults[selectedIndex]);
      return;
    }

    // 2. Exact report ID match (e.g. JS-10481)
    const exactReport = records.find(
      (item) =>
        item.category === 'report' &&
        item.id.toLowerCase() === cleanQuery.toLowerCase()
    );
    if (exactReport) {
      handleSelect(exactReport);
      return;
    }

    // 3. If currently on a searchable listing page, keep filtering the current page and close dropdown
    if (isOnSearchableListingPage) {
      syncListingPageQueryParam(cleanQuery);
      setIsOpen(false);
      if (onItemSelect) onItemSelect();
      return;
    }

    // 4. If top result is a specific notice, document, project, or report, route to the most relevant section
    if (filteredResults.length > 0) {
      const top = filteredResults[0];
      if (top.category === 'notice') {
        setIsOpen(false);
        if (onItemSelect) onItemSelect();
        navigate(`/notices?q=${encodeURIComponent(cleanQuery)}`);
        return;
      }
      if (top.category === 'document') {
        setIsOpen(false);
        if (onItemSelect) onItemSelect();
        navigate(`/official-documents?tab=documents&q=${encodeURIComponent(cleanQuery)}`);
        return;
      }
      if (top.category === 'project') {
        setIsOpen(false);
        if (onItemSelect) onItemSelect();
        navigate(`/public-funds?tab=overview&q=${encodeURIComponent(cleanQuery)}`);
        return;
      }
      if (top.category === 'service' || top.category === 'contact' || top.category === 'page') {
        handleSelect(top);
        return;
      }
    }

    // 5. Default contextual search destination
    setIsOpen(false);
    if (onItemSelect) onItemSelect();
    navigate(getContextualSearchRoute(cleanQuery, location.pathname));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) setIsOpen(true);
      if (filteredResults.length > 0) {
        setSelectedIndex((prev) => (prev + 1) % filteredResults.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) setIsOpen(true);
      if (filteredResults.length > 0) {
        setSelectedIndex((prev) => (prev <= 0 ? filteredResults.length - 1 : prev - 1));
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleSearchSubmit();
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const getCategoryIconStyle = (cat: SearchResultItem['category']) => {
    switch (cat) {
      case 'issue':
        return 'bg-rose-50 text-rose-600';
      case 'report':
        return 'bg-sky-50 text-sky-700';
      case 'notice':
        return 'bg-amber-50 text-amber-700';
      case 'document':
        return 'bg-indigo-50 text-indigo-700';
      case 'project':
        return 'bg-emerald-50 text-emerald-700';
      case 'service':
        return 'bg-cyan-50 text-cyan-700';
      case 'contact':
        return 'bg-teal-50 text-teal-700';
      default:
        return 'bg-slate-100 text-slate-600';
    }
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <form onSubmit={handleSearchSubmit} role="search" className="relative w-full flex items-center">
        {/* Search button / icon */}
        <button
          type="submit"
          title="Search"
          aria-label="Submit search"
          className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-sky-600 focus:outline-none transition-colors cursor-pointer"
        >
          {isLoadingRecords && isOpen ? (
            <Loader2 className="w-4 h-4 animate-spin text-sky-600" />
          ) : (
            <Search className="w-4 h-4" />
          )}
        </button>

        <input
          ref={inputRef}
          type="text"
          value={query}
          aria-label="Search reports, official documents, projects, or notices"
          onFocus={() => setIsOpen(true)}
          onClick={() => setIsOpen(true)}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={
            t('header.searchPlaceholder') ||
            'Search reports, documents, projects, or notices... (Ctrl+K)'
          }
          className="w-full bg-slate-50 select-text border border-slate-200/90 hover:border-slate-300 focus:bg-white rounded-xl pl-9.5 pr-22 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all shadow-2xs"
        />

        <div className="absolute right-2 flex items-center gap-1">
          {query ? (
            <button
              type="button"
              onClick={handleClearSearch}
              aria-label="Clear search"
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : !isMobileModal ? (
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-medium text-slate-400 bg-white border border-slate-200 rounded shadow-2xs">
              ⌘K
            </kbd>
          ) : null}

          {query && (
            <button
              type="submit"
              className="px-2 py-0.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-semibold transition-colors cursor-pointer shadow-2xs"
            >
              Search
            </button>
          )}
        </div>
      </form>

      {/* Instant Dropdown Results */}
      {isOpen && (
        <div
          ref={dropdownRef}
          data-testid="citizen-search-dropdown"
          className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl border border-slate-200/95 shadow-2xl py-2 z-50 max-h-[460px] overflow-y-auto text-left"
        >
          {/* Loading state indicator while fetching live records */}
          {isLoadingRecords && (
            <div className="px-3.5 py-2 bg-sky-50/70 border-b border-sky-100 flex items-center gap-2 text-[11px] font-medium text-sky-700">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-600 shrink-0" />
              <span>Syncing live reports, official documents, and notices...</span>
            </div>
          )}

          {/* Error banner if live fetch failed */}
          {recordsError && (
            <div className="px-3.5 py-2 bg-rose-50 border-b border-rose-100 flex items-center justify-between gap-2 text-[11px] text-rose-700">
              <span className="inline-flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                <span>{recordsError}</span>
              </span>
              <button
                type="button"
                onClick={() => void loadLiveSearchRecords()}
                className="inline-flex items-center gap-1 font-bold text-rose-800 hover:underline cursor-pointer shrink-0"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Retry</span>
              </button>
            </div>
          )}

          {filteredResults.length === 0 ? (
            <div className="p-6 text-center text-slate-500" data-testid="search-no-results">
              <Search className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-800">
                No direct matches found for &ldquo;{query}&rdquo;
              </p>
              <p className="text-[11px] text-slate-400 mt-1 max-w-xs mx-auto">
                Try searching by report ID, ward (e.g. &quot;Ward 12&quot;), issue category (&quot;road&quot;, &quot;water&quot;, &quot;streetlight&quot;), document ref, or notice keyword.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 justify-center">
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setIsOpen(false);
                    if (onItemSelect) onItemSelect();
                    navigate(`/my-reports?q=${encodeURIComponent(trimmedQuery)}`);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700 transition-colors cursor-pointer shadow-xs"
                >
                  Search in Civic Reports →
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setIsOpen(false);
                    if (onItemSelect) onItemSelect();
                    navigate(`/notices?q=${encodeURIComponent(trimmedQuery)}`);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold hover:bg-amber-100 transition-colors cursor-pointer"
                >
                  Search Notices →
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setIsOpen(false);
                    if (onItemSelect) onItemSelect();
                    navigate(`/official-documents?tab=documents&q=${encodeURIComponent(trimmedQuery)}`);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  Search Official Documents →
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>
                  {trimmedQuery
                    ? 'Matching Reports, Documents, Notices & Services'
                    : 'Suggested Actions & Recent Municipal Records'}
                </span>
                <span className="font-normal font-mono tabular-nums">
                  {filteredResults.length} {filteredResults.length === 1 ? 'match' : 'matches'}
                </span>
              </div>

              <div className="divide-y divide-slate-100/70">
                {filteredResults.map((item, idx) => {
                  const Icon = item.icon;
                  const isSelected = idx === selectedIndex;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelect(item);
                      }}
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={`w-full flex items-center justify-between p-3 text-left transition-colors cursor-pointer ${
                        isSelected ? 'bg-sky-50/90 text-sky-950' : 'hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 pr-2">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${getCategoryIconStyle(
                            item.category
                          )}`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-xs font-bold truncate">{item.title}</p>
                            {item.badge && (
                              <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 truncate leading-snug">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </button>
                  );
                })}
              </div>

              {/* Action Footer for deeper queries across sections */}
              {trimmedQuery && (
                <div className="p-2.5 border-t border-slate-100 bg-slate-50/80 rounded-b-2xl space-y-1.5">
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSearchSubmit();
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>View full search results for &ldquo;{trimmedQuery}&rdquo;</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setIsOpen(false);
                        if (onItemSelect) onItemSelect();
                        navigate(`/my-reports?q=${encodeURIComponent(trimmedQuery)}`);
                      }}
                      className="py-1.5 px-2 rounded-lg bg-white hover:bg-sky-50 border border-slate-200/90 text-[11px] font-semibold text-slate-700 hover:text-sky-700 transition-colors cursor-pointer text-center truncate"
                    >
                      In Civic Reports
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setIsOpen(false);
                        if (onItemSelect) onItemSelect();
                        navigate(`/official-documents?tab=documents&q=${encodeURIComponent(trimmedQuery)}`);
                      }}
                      className="py-1.5 px-2 rounded-lg bg-white hover:bg-sky-50 border border-slate-200/90 text-[11px] font-semibold text-slate-700 hover:text-sky-700 transition-colors cursor-pointer text-center truncate"
                    >
                      In Documents
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setIsOpen(false);
                        if (onItemSelect) onItemSelect();
                        navigate(`/notices?q=${encodeURIComponent(trimmedQuery)}`);
                      }}
                      className="py-1.5 px-2 rounded-lg bg-white hover:bg-sky-50 border border-slate-200/90 text-[11px] font-semibold text-slate-700 hover:text-sky-700 transition-colors cursor-pointer text-center truncate"
                    >
                      In Notices
                    </button>
                  </div>
                </div>
              )}

              {!trimmedQuery && (
                <div className="px-3.5 py-2 border-t border-slate-100 bg-slate-50/60 rounded-b-2xl flex items-center justify-between text-[11px] text-slate-400">
                  <span>Use ↑ and ↓ to navigate, Enter to search</span>
                  <span>ESC to close</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
