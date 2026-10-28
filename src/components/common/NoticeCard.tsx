import React from 'react';
import { CivicNotice } from '../../types';
import {
  AlertCircle,
  Wrench,
  Megaphone,
  Info,
  Calendar,
  MapPin,
  ArrowRight,
} from 'lucide-react';

export interface NoticeCardProps {
  notice: CivicNotice;
  onClick?: () => void;
  onViewDetails?: (notice: CivicNotice) => void;
}

function formatRelativePublishedTime(createdAt?: string): string {
  if (!createdAt) return 'Recent update';
  const parsed = new Date(createdAt).getTime();
  if (Number.isNaN(parsed)) return 'Recent update';
  const diffMs = Date.now() - parsed;
  if (diffMs < 0) return 'Just now';
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes} min ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
  return new Date(createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

const WaterTapIllustration: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-14 h-14 sm:w-16 sm:h-16 shrink-0" fill="none" aria-hidden="true">
    <circle cx="32" cy="32" r="28" fill="#FEE2E2" />
    {/* Tap handle */}
    <rect x="26" y="13" width="14" height="4" rx="2" fill="#1E293B" />
    <rect x="31" y="17" width="4" height="6" fill="#334155" />
    {/* Tap pipe body */}
    <path
      d="M20 25H38C41.3137 25 44 27.6863 44 31V35H37V32C37 31.4477 36.5523 31 36 31H20V25Z"
      fill="#475569"
    />
    <rect x="44" y="23" width="6" height="10" rx="1.5" fill="#334155" />
    <rect x="36" y="34" width="6" height="3" rx="1" fill="#1E293B" />
    {/* Water droplet */}
    <path
      d="M27 38C27 38 21 45.2 21 49C21 52.3137 23.6863 55 27 55C30.3137 55 33 52.3137 33 49C33 45.2 27 38 27 38Z"
      fill="#2563EB"
    />
    <path
      d="M25 47C24.2 48.5 24.5 50.5 26 51.5"
      stroke="#93C5FD"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

const RoadConeIllustration: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-14 h-14 sm:w-16 sm:h-16 shrink-0" fill="none" aria-hidden="true">
    <circle cx="32" cy="32" r="28" fill="#FEF3C7" />
    {/* Road segment */}
    <path d="M28 48L34 35H52L56 48H28Z" fill="#64748B" />
    <path d="M42 37V46" stroke="#F8FAFC" strokeWidth="1.8" strokeDasharray="3 2" strokeLinecap="round" />
    {/* Traffic cone */}
    <path d="M22 20L31 46H13L22 20Z" fill="#F97316" />
    <path d="M18.2 31H25.8L27 34.5H17L18.2 31Z" fill="#FFFFFF" />
    <path d="M15.8 38H28.2L29.4 41.5H14.6L15.8 38Z" fill="#FFFFFF" />
    <rect x="10" y="45" width="24" height="4" rx="2" fill="#EA580C" />
  </svg>
);

const GreenSproutIllustration: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-14 h-14 sm:w-16 sm:h-16 shrink-0" fill="none" aria-hidden="true">
    <circle cx="32" cy="32" r="28" fill="#DCFCE7" />
    {/* Soil mound */}
    <path d="M20 49C22 45 26.5 43 32 43C37.5 43 42 45 44 49H20Z" fill="#64748B" />
    {/* Stem */}
    <path d="M32 44V26" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" />
    {/* Left leaf */}
    <path
      d="M32 34C24 34 20 28 20 22C26 22 32 26 32 34Z"
      fill="#22C55E"
    />
    {/* Right leaf */}
    <path
      d="M32 29C40 29 44 23 44 17C38 17 32 21 32 29Z"
      fill="#16A34A"
    />
  </svg>
);

const PortalLaptopIllustration: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-14 h-14 sm:w-16 sm:h-16 shrink-0" fill="none" aria-hidden="true">
    <circle cx="32" cy="32" r="28" fill="#DBEAFE" />
    {/* Laptop screen */}
    <rect x="16" y="21" width="32" height="21" rx="2.5" fill="#93C5FD" stroke="#3B82F6" strokeWidth="2" />
    <rect x="19" y="24" width="26" height="15" rx="1" fill="#EFF6FF" />
    {/* Gear inside laptop */}
    <circle cx="32" cy="31.5" r="4.5" stroke="#1D4ED8" strokeWidth="2.2" />
    <path
      d="M32 24.5V26.2M32 36.8V38.5M25 31.5H26.7M37.3 31.5H39M27.2 26.7L28.4 27.9M35.6 35.1L36.8 36.3M36.8 26.7L35.6 27.9M28.4 35.1L27.2 36.3"
      stroke="#1D4ED8"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Laptop base */}
    <path d="M12 43H52L49 47H15L12 43Z" fill="#64748B" />
  </svg>
);

export const NoticeCard: React.FC<NoticeCardProps> = ({
  notice,
  onClick,
  onViewDetails,
}) => {
  const titleLower = (notice.title || '').toLowerCase();

  const severities = {
    critical: {
      cardBg: 'bg-gradient-to-b from-[#fff5f5] via-[#fffafa] to-[#ffffff] border-[#fbd5d5] hover:border-rose-300',
      badgeBg: 'bg-[#fde2e2] text-[#b91c1c] border-[#fca5a5]',
      badgeIcon: <AlertCircle className="w-3.5 h-3.5 text-[#dc2626] shrink-0" />,
      badgeLabel: 'URGENT',
      illustration: <WaterTapIllustration />,
    },
    warning: {
      cardBg: 'bg-gradient-to-b from-[#fffbeb] via-[#fffdf7] to-[#ffffff] border-[#fde68a] hover:border-amber-300',
      badgeBg: 'bg-[#fef3c7] text-[#b45309] border-[#fcd34d]',
      badgeIcon: <Wrench className="w-3.5 h-3.5 text-[#d97706] shrink-0" />,
      badgeLabel: 'MAINTENANCE',
      illustration: <RoadConeIllustration />,
    },
    success: {
      cardBg: 'bg-gradient-to-b from-[#f0fdf4] via-[#f9fefb] to-[#ffffff] border-[#bbf7d0] hover:border-emerald-300',
      badgeBg: 'bg-[#dcfce7] text-[#15803d] border-[#86efac]',
      badgeIcon: <Megaphone className="w-3.5 h-3.5 text-[#16a34a] shrink-0" />,
      badgeLabel: 'ANNOUNCEMENT',
      illustration: <GreenSproutIllustration />,
    },
    info: {
      cardBg: 'bg-gradient-to-b from-[#f0f7ff] via-[#f8fbff] to-[#ffffff] border-[#bfdbfe] hover:border-sky-300',
      badgeBg: 'bg-[#dbeafe] text-[#1d4ed8] border-[#93c5fd]',
      badgeIcon: <Info className="w-3.5 h-3.5 text-[#2563eb] shrink-0" />,
      badgeLabel: 'SERVICE UPDATE',
      illustration: <PortalLaptopIllustration />,
    },
  };

  const current = severities[notice.severity] || severities.info;

  // Smartly choose illustration if title strongly matches water/road/cleanliness/portal
  let illustration = current.illustration;
  if (titleLower.includes('water') || titleLower.includes('pipeline') || titleLower.includes('supply')) {
    illustration = <WaterTapIllustration />;
  } else if (titleLower.includes('road') || titleLower.includes('traffic') || titleLower.includes('repair')) {
    illustration = <RoadConeIllustration />;
  } else if (titleLower.includes('swachh') || titleLower.includes('clean') || titleLower.includes('park')) {
    illustration = <GreenSproutIllustration />;
  } else if (titleLower.includes('portal') || titleLower.includes('e-governance') || titleLower.includes('system')) {
    illustration = <PortalLaptopIllustration />;
  }

  const handleAction = () => {
    if (onViewDetails) {
      onViewDetails(notice);
    } else if (onClick) {
      onClick();
    }
  };

  const isInteractive = Boolean(onClick || onViewDetails);

  return (
    <article
      onClick={isInteractive ? handleAction : undefined}
      role={isInteractive ? 'button' : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      onKeyDown={
        isInteractive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleAction();
              }
            }
          : undefined
      }
      className={`group relative overflow-hidden rounded-2xl border p-4 sm:p-5 flex flex-col justify-between transition-all duration-200 shadow-2xs ${current.cardBg} ${
        isInteractive
          ? 'cursor-pointer hover:shadow-md hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500'
          : ''
      }`}
    >
      <div>
        {/* Top Row: Severity Badge + Relative Published Time */}
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider border ${current.badgeBg}`}
          >
            {current.badgeIcon}
            <span>{current.badgeLabel}</span>
          </span>
          <span className="text-[11px] font-semibold text-slate-500 tabular-nums shrink-0">
            {formatRelativePublishedTime(notice.createdAt)}
          </span>
        </div>

        {/* Title + Right Pastel Illustration */}
        <div className="flex items-start justify-between gap-3">
          <h4 className="text-[15px] sm:text-base font-extrabold text-[#091e3a] tracking-tight leading-snug line-clamp-2">
            {notice.title}
          </h4>
          {illustration}
        </div>

        {/* Short Description */}
        <p className="text-xs sm:text-[13px] text-slate-600 mt-2.5 line-clamp-3 leading-relaxed">
          {notice.description}
        </p>
      </div>

      {/* Footer: Publication Date / Schedule + Ward + View Details CTA */}
      <div className="pt-3.5 mt-4 border-t border-slate-200/75 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{notice.timeWindow || 'Active Schedule'}</span>
          </span>
          <span className="text-slate-300" aria-hidden="true">|</span>
          <span className="inline-flex items-center gap-1 shrink-0">
            <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span>{notice.ward || 'All Wards'}</span>
          </span>
        </div>

        <div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleAction();
            }}
            className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-extrabold text-[#0057d9] hover:text-[#003fa3] transition-colors cursor-pointer"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </article>
  );
};
