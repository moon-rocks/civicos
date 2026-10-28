import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  ArrowRight,
  ChevronRight,
  Calendar,
  MapPin,
  Megaphone,
  ExternalLink,
} from 'lucide-react';
import { CivicNotice } from '../../types';
import { NoticeCard } from '../common/NoticeCard';
import { EmptyState } from '../ui/EmptyState';
import { ErrorState, LoadingState } from '../ui/LoadingState';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { getNoticeCategoryMeta } from '../../utils/searchUtils';

export interface ImportantNoticesSectionProps {
  notices: CivicNotice[];
  isLoading: boolean;
  error: string;
  onRetry: () => void;
}

const PAGE_SIZE = 4;

export const ImportantNoticesSection: React.FC<ImportantNoticesSectionProps> = ({
  notices,
  isLoading,
  error,
  onRetry,
}) => {
  const navigate = useNavigate();
  const [pageIndex, setPageIndex] = useState(0);
  const [selectedNotice, setSelectedNotice] = useState<CivicNotice | null>(null);

  const totalPages = Math.max(1, Math.ceil(notices.length / PAGE_SIZE));
  const safePageIndex = Math.min(pageIndex, totalPages - 1);
  const visibleNotices = notices.slice(
    safePageIndex * PAGE_SIZE,
    safePageIndex * PAGE_SIZE + PAGE_SIZE
  );

  const handleNextPage = () => {
    if (totalPages > 1) {
      setPageIndex((prev) => (prev + 1) % totalPages);
    } else {
      navigate('/notices');
    }
  };

  return (
    <section
      aria-labelledby="important-notices-heading"
      data-testid="important-notices-section"
      className="relative rounded-3xl bg-white border border-slate-200/90 shadow-sm p-5 sm:p-7 lg:p-8 space-y-6"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3.5 sm:gap-4 min-w-0">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#eaf3ff] border border-[#d0e4ff] text-[#0066ea] flex items-center justify-center shrink-0 shadow-2xs">
            <Bell className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2.1} />
          </div>

          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.12em] text-slate-600">
              IMPORTANT UPDATES
            </p>
            <h2
              id="important-notices-heading"
              className="text-xl sm:text-2xl lg:text-[28px] font-extrabold text-[#091e3a] tracking-tight leading-tight mt-0.5"
            >
              Important Notices &amp; Announcements
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-2xl leading-relaxed">
              Stay informed about municipal updates, service changes, upcoming works, and important information for your ward.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/notices')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#eaf3ff] hover:bg-[#dcebff] text-[#0057d9] border border-[#c9e0ff] text-xs sm:text-sm font-extrabold transition-all cursor-pointer self-start sm:self-center shrink-0 shadow-2xs"
        >
          <span>View All Notices</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>
      </div>

      {/* Notices Content Area */}
      {isLoading ? (
        <LoadingState message="Loading municipal notices & announcements..." />
      ) : error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : notices.length === 0 ? (
        <EmptyState
          icon={<Megaphone className="w-8 h-8 text-sky-600" />}
          title="No active notices"
          description="Official municipal updates, scheduled maintenance, and ward announcements will appear here when published."
        />
      ) : (
        <div className="relative">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {visibleNotices.map((notice) => (
              <NoticeCard
                key={notice.id}
                notice={notice}
                onViewDetails={(item) => setSelectedNotice(item)}
              />
            ))}
          </div>

          {/* Floating Next Button on Desktop */}
          {notices.length > 0 && (
            <button
              type="button"
              onClick={handleNextPage}
              aria-label={totalPages > 1 ? 'Show next notices' : 'View all notices'}
              title={totalPages > 1 ? 'Next notices' : 'View all notices'}
              className="hidden lg:flex items-center justify-center w-11 h-11 rounded-full bg-white hover:bg-sky-50 border border-slate-200/90 hover:border-sky-300 text-slate-700 hover:text-[#0057d9] shadow-lg transition-all cursor-pointer absolute -right-4 top-1/2 -translate-y-1/2 z-10"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>
      )}

      {/* Pagination Dots */}
      {!isLoading && !error && notices.length > 0 && (
        <div className="flex items-center justify-center gap-2 pt-1">
          {Array.from({ length: Math.max(totalPages, Math.min(4, notices.length)) }).map((_, idx) => {
            const isActive = totalPages > 1 ? idx === safePageIndex : idx === 0;
            return (
              <button
                key={idx}
                type="button"
                aria-label={`Notices page ${idx + 1}`}
                onClick={() => {
                  if (idx < totalPages) {
                    setPageIndex(idx);
                  } else {
                    navigate('/notices');
                  }
                }}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  isActive
                    ? 'w-2.5 bg-[#0057d9]'
                    : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            );
          })}
        </div>
      )}

      {/* Notice Details Modal */}
      <Modal
        isOpen={Boolean(selectedNotice)}
        onClose={() => setSelectedNotice(null)}
        title={selectedNotice?.title || 'Municipal Notice Details'}
        description="Official Municipal Broadcast · Muzaffarpur Municipal Corporation"
        maxWidth="lg"
      >
        {selectedNotice && (
          <div className="space-y-4 text-xs sm:text-sm text-slate-700">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-sky-50 text-sky-800 border border-sky-200">
                {getNoticeCategoryMeta(selectedNotice.severity).badgeLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                <MapPin className="w-3.5 h-3.5 text-sky-600" />
                <span>{selectedNotice.ward || 'All Wards'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>{selectedNotice.timeWindow || 'Active Schedule'}</span>
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <p className="font-bold text-slate-900">Announcement Details</p>
              <p className="leading-relaxed text-slate-600 whitespace-pre-wrap">
                {selectedNotice.description}
              </p>
            </div>

            {selectedNotice.createdAt && (
              <p className="text-xs text-slate-400">
                Published on:{' '}
                {new Date(selectedNotice.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
            )}

            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-slate-100">
              <Button variant="outline" size="sm" onClick={() => setSelectedNotice(null)}>
                Close
              </Button>
              <Button
                variant="civic"
                size="sm"
                onClick={() => {
                  const title = selectedNotice.title;
                  setSelectedNotice(null);
                  navigate(`/notices?q=${encodeURIComponent(title)}`);
                }}
                rightIcon={<ExternalLink className="w-3.5 h-3.5" />}
              >
                Open in Notices Board
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
};
