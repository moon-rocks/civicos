import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { NoticeCard } from '../../components/common/NoticeCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState, LoadingState } from '../../components/ui/LoadingState';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { CivicNotice } from '../../types';
import { Megaphone, Search, X, Calendar, MapPin, ShieldCheck } from 'lucide-react';
import { noticeService } from '../../services/noticeService';
import { useRealtimeSubscription } from '../../hooks/useRealtime';
import { filterNoticesByQuery, getNoticeCategoryMeta } from '../../utils/searchUtils';

type NoticeFilterTab = 'all' | 'URGENT' | 'MAINTENANCE' | 'ANNOUNCEMENT' | 'SERVICE UPDATE';

export const CitizenNoticesPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const qParam = searchParams.get('q') || '';
  const [searchQuery, setSearchQuery] = useState(qParam);
  const [activeCategory, setActiveCategory] = useState<NoticeFilterTab>('all');
  const [noticesList, setNoticesList] = useState<CivicNotice[]>([]);
  const [selectedNotice, setSelectedNotice] = useState<CivicNotice | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const requestSeqRef = useRef(0);

  const fetchNotices = async () => {
    const reqId = ++requestSeqRef.current;
    setIsLoading(true);
    setErrorMessage('');
    try {
      const data = await noticeService.getNotices();
      if (reqId !== requestSeqRef.current) return;
      setNoticesList(data);
    } catch (error) {
      if (reqId !== requestSeqRef.current) return;
      setErrorMessage(error instanceof Error ? error.message : 'Unable to load notices.');
    } finally {
      if (reqId === requestSeqRef.current) {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    void fetchNotices();
  }, []);

  useRealtimeSubscription('water_notices', () => {
    void fetchNotices();
  });

  useEffect(() => {
    const q = searchParams.get('q') ?? '';
    setSearchQuery(q);
  }, [searchParams]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    const trimmed = value.trim();
    if (trimmed) {
      setSearchParams({ q: trimmed }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSearchParams({}, { replace: true });
  };

  const filteredNotices = useMemo(() => {
    const byCategory =
      activeCategory === 'all'
        ? noticesList
        : noticesList.filter((n) => getNoticeCategoryMeta(n).badgeLabel === activeCategory);
    return filterNoticesByQuery(byCategory, searchQuery);
  }, [noticesList, activeCategory, searchQuery]);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Megaphone className="w-6 h-6 text-sky-600" />
            <span>Important Notices &amp; Announcements</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Official supply schedules, planned maintenance, public announcements, and service updates for Muzaffarpur.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            aria-label="Search municipal notices"
            placeholder="Search notices, ward, schedule, or category..."
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && searchQuery) {
                e.preventDefault();
                handleClearSearch();
              }
            }}
            className="w-full bg-white select-text text-slate-800 placeholder:text-slate-400 text-xs rounded-xl pl-8.5 pr-8 py-2.5 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all shadow-2xs"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear notice search"
              onClick={handleClearSearch}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-2.5 rounded-2xl border border-slate-200/90 shadow-2xs">
        {(
          [
            { id: 'all', label: `All Notices (${noticesList.length})` },
            { id: 'URGENT', label: 'Urgent Alerts' },
            { id: 'MAINTENANCE', label: 'Maintenance' },
            { id: 'ANNOUNCEMENT', label: 'Public Announcements' },
            { id: 'SERVICE UPDATE', label: 'Service Updates' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveCategory(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeCategory === tab.id
                ? 'bg-[#1D63ED] text-white shadow-2xs'
                : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200/80'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {searchQuery.trim() && (
        <div className="flex items-center justify-between px-4 py-2 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900">
          <span>
            Filtering notices for: <strong>&ldquo;{searchQuery.trim()}&rdquo;</strong> ({filteredNotices.length}{' '}
            found)
          </span>
          <button
            type="button"
            onClick={handleClearSearch}
            className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
          >
            Clear Filter
          </button>
        </div>
      )}

      {isLoading ? (
        <LoadingState message="Loading municipal notices..." />
      ) : errorMessage ? (
        <ErrorState message={errorMessage} onRetry={() => void fetchNotices()} />
      ) : noticesList.length === 0 ? (
        <EmptyState
          icon={<Megaphone className="w-8 h-8 text-sky-600" />}
          title="No active notices"
          description="Municipal notices will appear here when published."
        />
      ) : filteredNotices.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-2">
          <p className="text-sm font-bold text-slate-800">
            {searchQuery.trim()
              ? `No notices found matching "${searchQuery.trim()}"`
              : 'No notices found in this category'}
          </p>
          <p className="text-xs text-slate-400">
            Try searching with a different ward name, keyword, or resetting the category filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
              handleClearSearch();
            }}
            className="mt-2 px-3.5 py-1.5 rounded-xl bg-sky-50 text-sky-700 text-xs font-semibold hover:bg-sky-100 transition-colors cursor-pointer"
          >
            Show All Notices
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 items-stretch">
          {filteredNotices.map((notice) => (
            <NoticeCard
              key={notice.id}
              notice={notice}
              onViewDetails={(item) => setSelectedNotice(item)}
            />
          ))}
        </div>
      )}

      {/* Notice Details Modal */}
      <Modal
        isOpen={Boolean(selectedNotice)}
        onClose={() => setSelectedNotice(null)}
        title={selectedNotice?.title || 'Municipal Notice'}
        description="Official Muzaffarpur Municipal Corporation Broadcast"
        maxWidth="lg"
      >
        {selectedNotice && (
          <div className="space-y-4 text-xs sm:text-sm text-slate-700">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-sky-50 text-sky-800 font-extrabold text-xs border border-sky-200">
                <ShieldCheck className="w-3.5 h-3.5 text-sky-600" />
                <span>{getNoticeCategoryMeta(selectedNotice).badgeLabel}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs">
                <MapPin className="w-3.5 h-3.5 text-slate-500" />
                <span>{selectedNotice.ward || 'All Wards'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>{selectedNotice.timeWindow}</span>
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <p className="font-bold text-slate-900">Announcement Details</p>
              <p className="leading-relaxed text-slate-600 whitespace-pre-wrap">
                {selectedNotice.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setSelectedNotice(null)}>
                Close
              </Button>
              <Button
                variant="civic"
                size="sm"
                onClick={() => {
                  const ward = selectedNotice.ward;
                  setSelectedNotice(null);
                  navigate(ward ? `/report?ward=${encodeURIComponent(ward)}` : '/report');
                }}
              >
                Report Related Issue in Ward
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
