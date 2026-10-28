import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState, LoadingState } from '../../components/ui/LoadingState';
import { Button } from '../../components/ui/Button';
import { ReportCard } from '../../components/common/ReportCard';
import { CivicCategoryId, ReportItem } from '../../types';
import { CIVIC_CATEGORIES, getCategoryById } from '../../constants/civicCategories';
import { FileText, Plus, Search, X, Layers } from 'lucide-react';
import { reportService } from '../../services/reportService';
import { useRealtimeSubscription } from '../../hooks/useRealtime';
import { filterReportsByQuery } from '../../utils/searchUtils';

export const CitizenMyReportsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || 'all';

  const [activeCategory, setActiveCategory] = useState<string>(initialCategory);
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'in_progress' | 'resolved'>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState(initialQ);
  const [reportsList, setReportsList] = useState<ReportItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const requestSeqRef = useRef(0);

  const fetchReports = async () => {
    const reqId = ++requestSeqRef.current;
    setIsLoading(true);
    setErrorMessage('');
    try {
      const data = await reportService.getReports();
      if (reqId !== requestSeqRef.current) return;
      setReportsList(data);
    } catch (error) {
      if (reqId !== requestSeqRef.current) return;
      setErrorMessage(error instanceof Error ? error.message : 'Unable to load civic reports.');
    } finally {
      if (reqId === requestSeqRef.current) {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    void fetchReports();
  }, []);

  // Realtime subscription for report updates
  useRealtimeSubscription('reports', () => {
    void fetchReports();
  });

  // Sync with URL query parameter changes (including when ?q= is cleared in header search)
  useEffect(() => {
    const q = searchParams.get('q') ?? '';
    const cat = searchParams.get('category');
    setSearchQuery(q);
    if (cat && CIVIC_CATEGORIES.some((c) => c.id === cat)) {
      setActiveCategory(cat);
    } else if (!cat) {
      setActiveCategory('all');
    }
  }, [searchParams]);

  const syncUrlParams = (nextCategory: string, nextQuery: string) => {
    const nextParams: Record<string, string> = {};
    if (nextCategory !== 'all') nextParams.category = nextCategory;
    if (nextQuery.trim()) nextParams.q = nextQuery.trim();
    setSearchParams(nextParams, { replace: true });
  };

  const handleSelectCategory = (categoryId: string) => {
    setActiveCategory(categoryId);
    syncUrlParams(categoryId, searchQuery);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    syncUrlParams(activeCategory, value);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    syncUrlParams(activeCategory, '');
  };

  const selectedCategoryMeta =
    activeCategory !== 'all' ? getCategoryById(activeCategory as CivicCategoryId) : null;

  const filteredReports = useMemo(() => {
    const baseFiltered = reportsList.filter((report) => {
      // Category filter
      if (activeCategory !== 'all' && report.category !== activeCategory) {
        return false;
      }

      // Status tab filter
      if (
        activeTab === 'pending' &&
        report.status !== 'under_review' &&
        report.status !== 'submitted' &&
        report.status !== 'location_verified'
      ) {
        return false;
      }
      if (
        activeTab === 'in_progress' &&
        report.status !== 'repair_in_progress' &&
        report.status !== 'team_assigned'
      ) {
        return false;
      }
      if (activeTab === 'resolved' && report.status !== 'resolved') {
        return false;
      }

      // Priority filter
      if (priorityFilter !== 'all' && report.priority !== priorityFilter) {
        return false;
      }

      return true;
    });

    return filterReportsByQuery(baseFiltered, searchQuery);
  }, [reportsList, activeCategory, activeTab, priorityFilter, searchQuery]);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape' && searchQuery) {
      e.preventDefault();
      handleClearSearch();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const q = searchQuery.trim().toLowerCase();
      if (!q) return;
      const exactMatch = filteredReports.find((r) => r.id.toLowerCase() === q);
      if (exactMatch) {
        navigate(`/reports/${exactMatch.id}`);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {selectedCategoryMeta ? `${selectedCategoryMeta.name} — Civic Issues` : 'Civic Issue Reports'}
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-sky-100 text-sky-800">
              {filteredReports.length}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {selectedCategoryMeta
              ? `${selectedCategoryMeta.shortDescription} Routed to ${selectedCategoryMeta.department}.`
              : 'Browse and track real-time municipal resolution across all 8 civic reporting categories.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="civic"
            size="sm"
            onClick={() =>
              navigate(activeCategory !== 'all' ? `/report?category=${activeCategory}` : '/report')
            }
            leftIcon={<Plus className="w-4 h-4" />}
          >
            {selectedCategoryMeta ? `Report ${selectedCategoryMeta.name} Issue` : 'Report Issue'}
          </Button>
        </div>
      </div>

      {/* 8-Category Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-3 shadow-2xs space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <Layers className="w-3.5 h-3.5 text-sky-600" />
            Filter by Civic Category
          </span>
          {activeCategory !== 'all' && (
            <button
              type="button"
              onClick={() => handleSelectCategory('all')}
              className="text-[11px] font-semibold text-sky-700 hover:underline cursor-pointer"
            >
              Show All 8 Categories
            </button>
          )}
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => handleSelectCategory('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap border ${
              activeCategory === 'all'
                ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200'
            }`}
          >
            All Categories ({reportsList.length})
          </button>
          {CIVIC_CATEGORIES.map((cat) => {
            const CatIcon = cat.icon;
            const count = reportsList.filter((r) => r.category === cat.id).length;
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap border ${
                  isSelected
                    ? 'bg-sky-600 text-white border-sky-600 shadow-2xs'
                    : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200'
                }`}
              >
                <CatIcon className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-sky-600'}`} />
                <span>{cat.name}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Status Filter Tabs, Severity Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-2.5 bg-white rounded-2xl border border-slate-200/90 shadow-2xs">
        <div className="flex flex-wrap items-center gap-1">
          {(
            [
              { id: 'all', label: 'All Statuses' },
              { id: 'pending', label: 'Under Review' },
              { id: 'in_progress', label: 'In Progress' },
              { id: 'resolved', label: 'Resolved' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter by severity"
            className="bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl px-3 py-2 border border-slate-200 focus:outline-none focus:border-sky-500 cursor-pointer"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          {/* Search */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              aria-label="Search civic issue reports"
              placeholder="Search ID, issue, ward, category..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              className="w-full bg-slate-50 text-slate-800 placeholder:text-slate-400 text-xs rounded-xl pl-8.5 pr-8 py-2 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all select-text"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear report search"
                onClick={handleClearSearch}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Active Search Feedback Pill */}
      {searchQuery.trim() && (
        <div className="flex items-center justify-between px-4 py-2 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900">
          <span>
            Showing reports matching <strong>&ldquo;{searchQuery.trim()}&rdquo;</strong> ({filteredReports.length}{' '}
            {filteredReports.length === 1 ? 'result' : 'results'})
          </span>
          <button
            type="button"
            onClick={handleClearSearch}
            className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
          >
            Clear Search
          </button>
        </div>
      )}

      {/* Content Region */}
      {isLoading ? (
        <LoadingState message="Loading civic issue reports..." />
      ) : errorMessage ? (
        <ErrorState message={errorMessage} onRetry={() => void fetchReports()} />
      ) : reportsList.length === 0 ? (
        <EmptyState
          icon={<FileText className="w-8 h-8 text-sky-600" />}
          title="No reports yet"
          description="Submitted civic issues will appear here."
          actionLabel="Report a Civic Issue"
          onAction={() => navigate('/report')}
          className="my-8"
        />
      ) : filteredReports.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-3">
          <p className="text-sm font-bold text-slate-800">
            {searchQuery.trim()
              ? `No reports found matching "${searchQuery.trim()}"`
              : 'No reports found matching your selected filters'}
          </p>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try switching the civic category, resetting the status tab, or clearing your search query.
          </p>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveTab('all');
                setPriorityFilter('all');
                setActiveCategory('all');
                setSearchParams({}, { replace: true });
              }}
              className="px-3.5 py-1.5 rounded-xl bg-sky-50 text-sky-700 text-xs font-semibold hover:bg-sky-100 transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
            {selectedCategoryMeta && (
              <button
                type="button"
                onClick={() => navigate(`/report?category=${selectedCategoryMeta.id}`)}
                className="px-3.5 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700 transition-colors cursor-pointer"
              >
                Report {selectedCategoryMeta.name} Issue
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredReports.map((report) => (
            <ReportCard
              key={report.id}
              report={report}
              onClick={() => navigate(`/reports/${report.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
