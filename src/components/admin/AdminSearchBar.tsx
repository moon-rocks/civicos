import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { reportService } from '../../services/reportService';
import { teamService } from '../../services/teamService';
import { noticeService } from '../../services/noticeService';
import { teamMemberService } from '../../services/teamMemberService';
import {
  Search,
  X,
  FileCheck2,
  MapPin,
  Users2,
  BellRing,
  BarChart3,
  Settings,
  ArrowRight,
  Megaphone,
  HardHat,
  Loader2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import {
  SearchableItem,
  matchAndRankSearchItems,
  normalizeSearchQuery,
  getContextualSearchRoute,
} from '../../utils/searchUtils';

interface AdminSearchItem extends SearchableItem {
  icon: React.ElementType;
}

const ADMIN_SEARCH_DATABASE: AdminSearchItem[] = [
  {
    id: 'adm-dashboard',
    title: 'Command Center Dashboard',
    category: 'page',
    description: 'Real-time telemetry, KPI metrics, and AI verification queue',
    path: '/admin',
    keywords: ['dashboard', 'overview', 'kpi', 'command center'],
    icon: BarChart3,
  },
  {
    id: 'adm-reports',
    title: 'Grievance Ledger & Reports',
    category: 'page',
    description: 'Audit incoming citizen complaints and verify GPS locations',
    path: '/admin/reports',
    badge: 'Reports',
    keywords: ['reports', 'grievance', 'complaints', 'issues'],
    icon: FileCheck2,
  },
  {
    id: 'adm-map',
    title: 'Municipal GIS Incident Map',
    category: 'page',
    description: 'Muzaffarpur hydrology layer and spatial leak distribution',
    path: '/admin/map',
    badge: 'GIS',
    keywords: ['map', 'gis', 'location', 'ward map'],
    icon: MapPin,
  },
  {
    id: 'adm-teams',
    title: 'Field Response Teams & Units',
    category: 'page',
    description: 'Manage rapid-response repair crews, rosters, and vehicle status',
    path: '/admin/teams',
    badge: 'Teams',
    keywords: ['teams', 'field crew', 'units', 'dispatch'],
    icon: Users2,
  },
  {
    id: 'adm-team-members',
    title: 'Field Team Members & Personnel',
    category: 'page',
    description: 'Provision field technician credentials and inspect workloads',
    path: '/admin/team-members',
    badge: 'Personnel',
    keywords: ['team members', 'technician', 'personnel', 'workers'],
    icon: HardHat,
  },
  {
    id: 'adm-notices',
    title: 'Municipal Notices & Broadcasts',
    category: 'page',
    description: 'Publish and manage water notices and ward advisories',
    path: '/admin/notices',
    badge: 'Notices',
    keywords: ['notices', 'announcements', 'broadcast', 'advisory'],
    icon: Megaphone,
  },
  {
    id: 'adm-alerts',
    title: 'Operational Alerts & SCADA Feeds',
    category: 'page',
    description: 'Sensor anomalies, chlorine variance, and burst triggers',
    path: '/admin/alerts',
    badge: 'SCADA',
    keywords: ['alerts', 'scada', 'sensors', 'chlorine'],
    icon: BellRing,
  },
  {
    id: 'adm-analytics',
    title: 'Water Infrastructure Analytics',
    category: 'page',
    description: 'Resolution SLA compliance and mean time to repair',
    path: '/admin/analytics',
    keywords: ['analytics', 'sla', 'metrics', 'charts'],
    icon: BarChart3,
  },
  {
    id: 'adm-settings',
    title: 'Municipal System Settings',
    category: 'page',
    description: 'Administrative profiles, RBAC roles, and AI thresholds',
    path: '/admin/settings',
    keywords: ['settings', 'profile', 'rbac', 'preferences'],
    icon: Settings,
  },
];

export const AdminSearchBar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [records, setRecords] = useState<AdminSearchItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const requestSeqRef = useRef(0);

  // Sync with URL ?q= parameter
  useEffect(() => {
    const urlQ = searchParams.get('q') ?? '';
    setQuery(urlQ);
  }, [location.pathname, searchParams]);

  const loadAdminSearchIndex = useCallback(async () => {
    const reqId = ++requestSeqRef.current;
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const [reportsRes, teamsRes, noticesRes, membersRes] = await Promise.allSettled([
        reportService.getReports(),
        teamService.getTeams(),
        noticeService.getAdminNotices(),
        teamMemberService.getTeamMembers(),
      ]);

      if (reqId !== requestSeqRef.current) return;

      const reports = reportsRes.status === 'fulfilled' ? reportsRes.value : [];
      const teams = teamsRes.status === 'fulfilled' ? teamsRes.value : [];
      const notices = noticesRes.status === 'fulfilled' ? noticesRes.value : [];
      const members = membersRes.status === 'fulfilled' ? membersRes.value : [];

      if (
        reportsRes.status === 'rejected' &&
        teamsRes.status === 'rejected' &&
        noticesRes.status === 'rejected'
      ) {
        setErrorMessage('Unable to load admin records for search.');
      }

      const nextRecords: AdminSearchItem[] = [
        ...reports.map((report) => ({
          id: report.id,
          title: `${report.id}: ${report.issueTitle}`,
          category: 'report' as const,
          description: `${report.location.ward} · ${report.categoryName || 'Civic Issue'} · ${report.status.replaceAll('_', ' ')}`,
          path: `/admin/reports/${report.id}`,
          badge: report.priority,
          keywords: [
            report.id,
            report.issueTitle,
            report.description,
            report.location.ward,
            report.categoryName || '',
            report.department || '',
            report.status.replace(/_/g, ' '),
          ],
          icon: FileCheck2,
        })),
        ...teams.map((team) => ({
          id: `team-${team.id}`,
          title: team.name,
          category: 'team' as const,
          description: `${team.assignedWards.join(', ') || 'All Wards'} · ${team.status}`,
          path: `/admin/teams?q=${encodeURIComponent(team.name)}`,
          badge: team.status,
          keywords: [team.name, ...team.assignedWards, team.status, team.vehicleNumber || ''],
          icon: Users2,
        })),
        ...members.map((member) => ({
          id: `member-${member.id}`,
          title: member.name,
          category: 'team' as const,
          description: `${member.designation} · ${member.department} · ${member.assignedArea}`,
          path: `/admin/team-members/${member.id}`,
          badge: member.teamName || member.status,
          keywords: [
            member.name,
            member.email,
            member.designation,
            member.department,
            member.assignedArea,
            member.teamName,
          ],
          icon: HardHat,
        })),
        ...notices.map((notice) => ({
          id: `notice-${notice.id}`,
          title: notice.title,
          category: 'notice' as const,
          description: `${notice.ward || 'All Wards'} · ${notice.timeWindow}`,
          path: `/admin/notices?q=${encodeURIComponent(notice.title)}`,
          badge: notice.isActive ? 'Published' : 'Draft',
          keywords: [notice.title, notice.description, notice.ward || 'All Wards', notice.severity],
          icon: Megaphone,
        })),
      ];

      setRecords(nextRecords);
    } catch {
      if (reqId !== requestSeqRef.current) return;
      setErrorMessage('Failed to load admin search index.');
    } finally {
      if (reqId === requestSeqRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadAdminSearchIndex();
  }, [loadAdminSearchIndex]);

  const trimmed = normalizeSearchQuery(query);
  const allItems = useMemo(() => [...ADMIN_SEARCH_DATABASE, ...records], [records]);

  const filtered = useMemo(() => {
    if (!trimmed) {
      return ADMIN_SEARCH_DATABASE.slice(0, 6);
    }
    return matchAndRankSearchItems(allItems, trimmed, location.pathname, 12);
  }, [allItems, trimmed, location.pathname]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [trimmed]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isAdminFilterPage =
    location.pathname === '/admin/reports' ||
    location.pathname === '/admin/notices' ||
    location.pathname === '/admin/teams' ||
    location.pathname === '/admin/team-members';

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = e.target.value;
    setQuery(nextValue);
    if (!isOpen) setIsOpen(true);

    if (isAdminFilterPage) {
      const nextParams = new URLSearchParams(searchParams);
      const clean = nextValue.trim();
      if (clean) {
        nextParams.set('q', clean);
      } else {
        nextParams.delete('q');
      }
      setSearchParams(nextParams, { replace: true });
    }
  };

  const handleClear = () => {
    setQuery('');
    setSelectedIndex(0);
    if (isAdminFilterPage) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('q');
      setSearchParams(nextParams, { replace: true });
    }
    inputRef.current?.focus();
  };

  const handleSelect = (item: AdminSearchItem) => {
    setIsOpen(false);
    navigate(item.path);
  };

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = query.trim();
    if (!clean) {
      inputRef.current?.focus();
      return;
    }

    if (filtered.length > 0 && selectedIndex >= 0 && selectedIndex < filtered.length) {
      handleSelect(filtered[selectedIndex]);
      return;
    }

    setIsOpen(false);
    navigate(getContextualSearchRoute(location.pathname, clean));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsOpen(true);
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filtered.length > 0) {
        setSelectedIndex((prev) => (prev + 1) % filtered.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filtered.length > 0) {
        setSelectedIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleSearchSubmit();
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  return (
    <div className="relative w-full">
      <form onSubmit={handleSearchSubmit} className="relative w-full flex items-center" role="search">
        <button
          type="submit"
          title="Search"
          aria-label="Submit admin search"
          className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-sky-600 focus:outline-none transition-colors cursor-pointer"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 text-sky-600 animate-spin" />
          ) : (
            <Search className="w-4 h-4" />
          )}
        </button>

        <input
          ref={inputRef}
          type="text"
          value={query}
          aria-label="Search admin portal"
          onFocus={() => setIsOpen(true)}
          onClick={() => setIsOpen(true)}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder="Search reports, wards, teams, notices, or issue ID..."
          className="w-full bg-slate-50 select-text border border-slate-200/90 rounded-xl pl-9.5 pr-8 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all shadow-2xs"
        />

        {query && (
          <button
            type="button"
            aria-label="Clear admin search"
            onClick={handleClear}
            className="absolute right-2.5 p-1 rounded-md text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </form>

      {/* Dropdown */}
      {isOpen && (
        <div
          ref={dropdownRef}
          className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl border border-slate-200 shadow-xl py-2 z-50 max-h-[380px] overflow-y-auto text-left"
        >
          {errorMessage && (
            <div className="mx-3 mb-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-2 text-xs text-amber-800">
              <div className="flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>{errorMessage}</span>
              </div>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  void loadAdminSearchIndex();
                }}
                className="inline-flex items-center gap-1 font-bold text-amber-900 hover:underline cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                Retry
              </button>
            </div>
          )}

          {filtered.length === 0 ? (
            <div className="p-4 text-center text-slate-500 text-xs">
              <p className="font-semibold text-slate-700">No results found for &ldquo;{query.trim()}&rdquo;</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Try searching by report ID (e.g. JS-20481), team name, or ward.
              </p>
              <div className="mt-2">
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setIsOpen(false);
                    navigate(`/admin/reports?q=${encodeURIComponent(query.trim())}`);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-sky-50 text-sky-700 text-xs font-semibold hover:bg-sky-100 transition-colors cursor-pointer"
                >
                  Search in Grievance Ledger →
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="px-3.5 py-1 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <span>
                  {trimmed ? `Matching Admin Records (${filtered.length})` : 'Quick Admin Shortcuts'}
                </span>
                {isLoading && (
                  <span className="inline-flex items-center gap-1 text-sky-600">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Syncing...
                  </span>
                )}
              </div>

              <div className="divide-y divide-slate-100/70">
                {filtered.map((item, idx) => {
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
                        isSelected ? 'bg-sky-50/80 text-sky-950' : 'hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 pr-2">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 text-slate-600">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-xs font-bold truncate">{item.title}</p>
                            {item.badge && (
                              <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 border border-slate-200">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 truncate">{item.description}</p>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
