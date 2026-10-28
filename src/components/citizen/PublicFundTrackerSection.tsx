import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  ChevronDown,
  ArrowRight,
  Droplet,
  Car,
  Zap,
  Trash2,
  Heart,
  Building2,
  Trees,
  MoreHorizontal,
} from 'lucide-react';
import {
  publicFundService,
  PublicFundOverviewData,
} from '../../services/publicFundService';
import { CivicCategoryId } from '../../types';

interface CategoryStripMeta {
  id: CivicCategoryId;
  displayLabel: string;
  icon: React.ElementType;
  iconContainerClass: string;
}

const TRACKER_CATEGORIES: CategoryStripMeta[] = [
  {
    id: 'water',
    displayLabel: 'Water Supply',
    icon: Droplet,
    iconContainerClass: 'bg-[#e0f2fe] text-[#0284c7] border-[#bae6fd]',
  },
  {
    id: 'roads_transport',
    displayLabel: 'Roads & Transport',
    icon: Car,
    iconContainerClass: 'bg-[#ffe4e6] text-[#e11d48] border-[#fecdd3]',
  },
  {
    id: 'electricity',
    displayLabel: 'Electricity',
    icon: Zap,
    iconContainerClass: 'bg-[#fef3c7] text-[#eab308] border-[#fde68a]',
  },
  {
    id: 'sanitation',
    displayLabel: 'Sanitation',
    icon: Trash2,
    iconContainerClass: 'bg-[#dcfce7] text-[#16a34a] border-[#bbf7d0]',
  },
  {
    id: 'public_health',
    displayLabel: 'Public Health',
    icon: Heart,
    iconContainerClass: 'bg-[#ffe4e6] text-[#ef4444] border-[#fecdd3]',
  },
  {
    id: 'infrastructure',
    displayLabel: 'Infrastructure',
    icon: Building2,
    iconContainerClass: 'bg-[#e0f2fe] text-[#0284c7] border-[#bae6fd]',
  },
  {
    id: 'parks_environment',
    displayLabel: 'Parks & Environment',
    icon: Trees,
    iconContainerClass: 'bg-[#dcfce7] text-[#16a34a] border-[#bbf7d0]',
  },
  {
    id: 'other_civic',
    displayLabel: 'Other Services',
    icon: MoreHorizontal,
    iconContainerClass: 'bg-[#f1f5f9] text-[#334155] border-[#e2e8f0]',
  },
];

const FISCAL_YEAR_OPTIONS = ['FY 2025–26', 'FY 2024–25', 'FY 2023–24'];

const CurrencyDisplay: React.FC<{
  amount: number | null | undefined;
  size?: 'lg' | 'sm';
}> = ({ amount, size = 'lg' }) => {
  const hasRealAmount = typeof amount === 'number' && Number.isFinite(amount) && amount > 0;

  if (size === 'sm') {
    return (
      <div className="flex items-center gap-1 text-xs font-bold text-slate-600 mt-0.5 tabular-nums">
        <span className="text-slate-700 font-extrabold">₹</span>
        {hasRealAmount ? (
          <span className="text-slate-900 font-extrabold">{amount.toLocaleString('en-IN')}</span>
        ) : (
          <span className="tracking-[0.14em] text-slate-400 font-semibold select-none" aria-label="Not yet published">
            ––––
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 text-lg sm:text-xl font-extrabold text-[#102a43] mt-1 tabular-nums">
      <span>₹</span>
      {hasRealAmount ? (
        <span>{amount.toLocaleString('en-IN')}</span>
      ) : (
        <span className="tracking-[0.16em] text-[#102a43] select-none" aria-label="Official record pending">
          ––––
        </span>
      )}
    </div>
  );
};

export const PublicFundTrackerSection: React.FC = () => {
  const navigate = useNavigate();
  const [selectedFy, setSelectedFy] = useState<string>('FY 2025–26');
  const [overviewData, setOverviewData] = useState<PublicFundOverviewData | null>(null);

  useEffect(() => {
    let isMounted = true;
    publicFundService
      .getPublicFundAndDocumentsData(selectedFy)
      .then((res) => {
        if (isMounted) {
          setOverviewData(res);
        }
      })
      .catch(() => {
        // Keep null financial summary so ₹ –––– renders cleanly without errors
      });
    return () => {
      isMounted = false;
    };
  }, [selectedFy]);

  const handleOpenDetailedReport = () => {
    navigate(`/public-funds?tab=overview&fy=${encodeURIComponent(selectedFy)}`);
  };

  const handleOpenDocuments = () => {
    navigate(`/public-funds?tab=documents&fy=${encodeURIComponent(selectedFy)}`);
  };

  const handleCategoryClick = (categoryId: CivicCategoryId) => {
    navigate(
      `/public-funds?tab=overview&category=${encodeURIComponent(categoryId)}&fy=${encodeURIComponent(selectedFy)}`
    );
  };

  const summary = overviewData?.financialSummary;

  return (
    <section
      aria-labelledby="public-fund-banner-heading"
      data-testid="public-fund-banner"
      className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#eaf5ff] via-[#f1f8ff] to-[#e3f1fe] text-slate-900 p-4 sm:p-6 lg:p-7 shadow-xs border border-[#cbe4fb]"
    >
      {/* Subtle decorative light sky backdrop */}
      <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-sky-200/35 blur-3xl pointer-events-none" />
      <div className="absolute -left-12 -bottom-12 w-56 h-56 rounded-full bg-blue-200/25 blur-3xl pointer-events-none" />

      <div className="relative z-10 space-y-5">
        {/* 1. Top Header Row: Icon + Heading + Beta Pill + Description | FY Selector + View Detailed Report Button */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0">
            {/* Municipal Institution Icon Container */}
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-[#d2e9ff] border border-[#b9dcff] flex items-center justify-center shrink-0 shadow-2xs">
              <svg
                viewBox="0 0 36 36"
                fill="none"
                aria-hidden="true"
                className="w-7 h-7 sm:w-8 sm:h-8 text-[#00549e]"
              >
                {/* Pediment Roof */}
                <path
                  d="M18 4L4 12.5H32L18 4Z"
                  fill="currentColor"
                />
                {/* Star / Emblem inside Pediment */}
                <circle cx="18" cy="9.5" r="1.6" fill="#e0f2fe" />
                {/* Upper Architrave */}
                <rect x="6" y="13.5" width="24" height="2" rx="0.8" fill="currentColor" />
                {/* 3 Classical Pillars */}
                <rect x="8.5" y="16.5" width="3.5" height="9.5" rx="0.8" fill="currentColor" />
                <rect x="16.25" y="16.5" width="3.5" height="9.5" rx="0.8" fill="currentColor" />
                <rect x="24" y="16.5" width="3.5" height="9.5" rx="0.8" fill="currentColor" />
                {/* Stepped Base */}
                <rect x="5.5" y="26.5" width="25" height="2.2" rx="1" fill="currentColor" />
                <rect x="3.5" y="29.5" width="29" height="2.5" rx="1.2" fill="currentColor" />
              </svg>
            </div>

            <div className="min-w-0 text-left">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2
                  id="public-fund-banner-heading"
                  className="text-xl sm:text-2xl lg:text-[26px] font-extrabold text-[#0b2239] tracking-tight leading-tight"
                >
                  Public Fund Tracker
                </h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#bbf7d0] text-[#15803d] text-xs font-bold tracking-wide">
                  Beta
                </span>
              </div>
              <p className="text-xs sm:text-[13.5px] text-[#475569] mt-1 leading-relaxed max-w-xl">
                Know how municipal funds are allocated, where they are spent, and which projects are improving your city.
              </p>
            </div>
          </div>

          {/* Right Controls: Financial Year Dropdown + View Detailed Report Button */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3 shrink-0">
            <div className="relative inline-flex items-center bg-white border border-slate-200/90 hover:border-sky-300 rounded-xl px-3.5 py-2.5 shadow-2xs transition-colors">
              <Calendar className="w-4 h-4 text-[#0284c7] shrink-0 mr-2 pointer-events-none" />
              <select
                aria-label="Select Financial Year"
                value={selectedFy}
                onChange={(e) => setSelectedFy(e.target.value)}
                className="appearance-none bg-transparent pr-7 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none cursor-pointer"
              >
                {FISCAL_YEAR_OPTIONS.map((fy) => (
                  <option key={fy} value={fy}>
                    {fy}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 pointer-events-none" />
            </div>

            <button
              type="button"
              onClick={handleOpenDetailedReport}
              className="inline-flex items-center justify-center gap-2 bg-[#004e92] hover:bg-[#003c72] text-white font-bold text-xs sm:text-sm px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl shadow-xs hover:shadow-md transition-all cursor-pointer whitespace-nowrap shrink-0 group"
            >
              <span>View Detailed Report</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" />
            </button>
          </div>
        </div>

        {/* 2. Middle Row: Four Financial Summary Cards + Right Municipal Illustration */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* 4 Financial Summary Cards (9 cols on lg) */}
          <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-3.5">
            {/* Card 1: Total Allocated Budget */}
            <div
              onClick={handleOpenDetailedReport}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpenDetailedReport();
                }
              }}
              className="bg-white/95 border border-sky-100/90 hover:border-sky-300 rounded-2xl p-3.5 sm:p-4 shadow-2xs hover:shadow-sm transition-all cursor-pointer flex items-start gap-3 text-left"
            >
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#e0f2fe] text-[#0284c7] flex items-center justify-center shrink-0 mt-0.5">
                {/* Stacked Coins SVG */}
                <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 sm:w-5.5 sm:h-5.5" aria-hidden="true">
                  <ellipse cx="9.5" cy="7" rx="5.5" ry="2.5" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M4 7V11C4 12.38 6.46 13.5 9.5 13.5C12.54 13.5 15 12.38 15 11V7" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M4 11V15C4 16.38 6.46 17.5 9.5 17.5C12.54 17.5 15 16.38 15 15V11" stroke="currentColor" strokeWidth="1.8" />
                  <circle cx="16.5" cy="14.5" r="4" fill="#e0f2fe" stroke="currentColor" strokeWidth="1.8" />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] sm:text-xs font-semibold text-slate-600 truncate">
                  Total Allocated Budget
                </p>
                <CurrencyDisplay amount={summary?.allocatedBudget} />
                <p className="text-[11px] text-slate-400 mt-1 truncate">
                  For {selectedFy}
                </p>
              </div>
            </div>

            {/* Card 2: Funds Released */}
            <div
              onClick={handleOpenDetailedReport}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpenDetailedReport();
                }
              }}
              className="bg-[#f3fbf6]/95 border border-emerald-100/90 hover:border-emerald-300 rounded-2xl p-3.5 sm:p-4 shadow-2xs hover:shadow-sm transition-all cursor-pointer flex items-start gap-3 text-left"
            >
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#dcfce7] text-[#16a34a] flex items-center justify-center shrink-0 mt-0.5">
                {/* Handshake / Fund Release SVG */}
                <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 sm:w-5.5 sm:h-5.5" aria-hidden="true">
                  <path
                    d="M11 17L8.5 14.5M14 14L11.5 11.5M3 11L7.5 6.5C8.6 5.4 10.4 5.4 11.5 6.5L13 8L15.5 5.5C16.6 4.4 18.4 4.4 19.5 5.5L21 7L14.5 13.5C13.4 14.6 11.6 14.6 10.5 13.5L9 12L5.5 15.5L3 11Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M7 16L10 19C11.1 20.1 12.9 20.1 14 19L19 14"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] sm:text-xs font-semibold text-slate-600 truncate">
                  Funds Released
                </p>
                <CurrencyDisplay amount={summary?.fundsReleased} />
                <p className="text-[11px] text-slate-400 mt-1 truncate">
                  From State / Government
                </p>
              </div>
            </div>

            {/* Card 3: Reported Expenditure */}
            <div
              onClick={handleOpenDocuments}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpenDocuments();
                }
              }}
              className="bg-[#fff9f1]/95 border border-orange-100/90 hover:border-orange-300 rounded-2xl p-3.5 sm:p-4 shadow-2xs hover:shadow-sm transition-all cursor-pointer flex items-start gap-3 text-left"
            >
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#ffedd5] text-[#ea580c] flex items-center justify-center shrink-0 mt-0.5">
                {/* Rising Bar Chart + Arrow SVG */}
                <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 sm:w-5.5 sm:h-5.5" aria-hidden="true">
                  <rect x="4" y="14" width="3.2" height="6" rx="1" fill="currentColor" />
                  <rect x="9.5" y="11" width="3.2" height="9" rx="1" fill="currentColor" />
                  <rect x="15" y="8" width="3.2" height="12" rx="1" fill="currentColor" />
                  <path
                    d="M4 10L9.5 6L13 8L19 3.5M19 3.5H15.5M19 3.5V7"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] sm:text-xs font-semibold text-slate-600 truncate">
                  Reported Expenditure
                </p>
                <CurrencyDisplay amount={summary?.reportedExpenditure} />
                <p className="text-[11px] text-slate-400 mt-1 truncate">
                  As per official records
                </p>
              </div>
            </div>

            {/* Card 4: Remaining Balance */}
            <div
              onClick={handleOpenDetailedReport}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpenDetailedReport();
                }
              }}
              className="bg-[#faf6ff]/95 border border-purple-100/90 hover:border-purple-300 rounded-2xl p-3.5 sm:p-4 shadow-2xs hover:shadow-sm transition-all cursor-pointer flex items-start gap-3 text-left"
            >
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#f3e8ff] text-[#8b5cf6] flex items-center justify-center shrink-0 mt-0.5">
                {/* Pie Chart SVG */}
                <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 sm:w-5.5 sm:h-5.5" aria-hidden="true">
                  <path
                    d="M11 3.05C6.5 3.55 3 7.36 3 12C3 16.97 7.03 21 12 21C16.64 21 20.45 17.5 20.95 13H11V3.05Z"
                    fill="currentColor"
                    fillOpacity="0.25"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M13.5 2.55C17.2 3.12 20.13 6.05 20.7 9.75H13.5V2.55Z"
                    fill="currentColor"
                  />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] sm:text-xs font-semibold text-slate-600 truncate">
                  Remaining Balance
                </p>
                <CurrencyDisplay amount={summary?.remainingBalance} />
                <p className="text-[11px] text-slate-400 mt-1 truncate">
                  Unspent funds
                </p>
              </div>
            </div>
          </div>

          {/* Right Municipal Illustration (3 cols on lg) */}
          <div className="lg:col-span-3 flex items-center justify-center lg:justify-end">
            <div className="w-full max-w-[270px] sm:max-w-[290px] lg:max-w-none">
              <svg
                viewBox="0 0 290 155"
                fill="none"
                aria-hidden="true"
                className="w-full h-auto select-none drop-shadow-2xs"
              >
                {/* Soft sky cloud backdrop */}
                <path
                  d="M25 92C25 76 38 64 54 64C61 50 76 42 93 44C108 32 132 34 145 48C158 43 174 48 181 60C196 60 208 72 208 87V135H25V92Z"
                  fill="#dbeafe"
                  fillOpacity="0.65"
                />
                <ellipse cx="148" cy="140" rx="132" ry="9" fill="#bfdbfe" fillOpacity="0.65" />

                {/* Floating Blue Official Record Card (Top Center-Left) */}
                <g>
                  <rect x="82" y="14" width="38" height="44" rx="5" fill="#3b82f6" fillOpacity="0.85" />
                  <path d="M110 14L120 24H110V14Z" fill="#93c5fd" />
                  <rect x="88" y="25" width="16" height="3" rx="1.5" fill="#e0f2fe" />
                  <rect x="88" y="32" width="24" height="2.5" rx="1.2" fill="#bfdbfe" />
                  <rect x="88" y="38" width="20" height="2.5" rx="1.2" fill="#bfdbfe" />
                  <rect x="88" y="44" width="22" height="2.5" rx="1.2" fill="#bfdbfe" />
                </g>

                {/* Left Green Foliage Trees */}
                <g>
                  <circle cx="32" cy="108" r="14" fill="#4ade80" />
                  <circle cx="22" cy="116" r="10" fill="#22c55e" />
                  <rect x="30" y="118" width="3.5" height="18" rx="1.5" fill="#15803d" />
                </g>

                {/* Warm Amber Folder Backing */}
                <rect x="42" y="54" width="60" height="72" rx="6" fill="#fbbf24" fillOpacity="0.85" />

                {/* White Official Rupee Document Sheet with Folded Corner */}
                <g>
                  <path
                    d="M52 46H98L110 58V130C110 133.3 107.3 136 104 136H52C48.7 136 46 133.3 46 130V52C46 48.7 48.7 46 52 46Z"
                    fill="#ffffff"
                    stroke="#bae6fd"
                    strokeWidth="1.5"
                  />
                  <path d="M98 46L110 58H100C98.9 58 98 57.1 98 56V46Z" fill="#bae6fd" />
                  {/* Rupee Circle Emblem */}
                  <circle cx="67" cy="70" r="11" fill="#dbeafe" />
                  <text
                    x="67"
                    y="75"
                    textAnchor="middle"
                    fill="#0f3b6e"
                    fontSize="14"
                    fontWeight="800"
                    fontFamily="sans-serif"
                  >
                    ₹
                  </text>
                  {/* Document Lines */}
                  <rect x="83" y="64" width="18" height="3.5" rx="1.7" fill="#93c5fd" />
                  <rect x="83" y="71" width="14" height="3" rx="1.5" fill="#cbd5e1" />
                  <rect x="56" y="88" width="44" height="3.5" rx="1.7" fill="#cbd5e1" />
                  <rect x="56" y="96" width="38" height="3.5" rx="1.7" fill="#e2e8f0" />
                  <rect x="56" y="104" width="42" height="3.5" rx="1.7" fill="#e2e8f0" />
                  <rect x="56" y="112" width="28" height="3.5" rx="1.7" fill="#93c5fd" />
                </g>

                {/* Domed Municipal Corporation Building (Right) */}
                <g>
                  {/* Flagpole & Flag on Top of Dome */}
                  <line x1="194" y1="12" x2="194" y2="30" stroke="#0f294a" strokeWidth="2" strokeLinecap="round" />
                  <path d="M194 13L208 17.5L194 22V13Z" fill="#0369a1" />

                  {/* Central Dome */}
                  <path
                    d="M168 52C168 36 179 27 194 27C209 27 220 36 220 52H168Z"
                    fill="#1e4e8c"
                  />
                  <ellipse cx="194" cy="27" rx="4" ry="2.5" fill="#0f294a" />

                  {/* Upper Building Tier */}
                  <rect x="160" y="51" width="68" height="18" rx="2" fill="#dbeafe" stroke="#93c5fd" strokeWidth="1" />
                  <rect x="156" y="49" width="76" height="4" rx="1.5" fill="#1e3a8a" />
                  {/* Upper Tier Windows */}
                  <rect x="168" y="56" width="6" height="8" rx="1" fill="#1e4e8c" />
                  <rect x="182" y="56" width="6" height="8" rx="1" fill="#1e4e8c" />
                  <rect x="200" y="56" width="6" height="8" rx="1" fill="#1e4e8c" />
                  <rect x="214" y="56" width="6" height="8" rx="1" fill="#1e4e8c" />

                  {/* Main Building Facade */}
                  <rect x="136" y="69" width="116" height="62" rx="2" fill="#eff6ff" stroke="#93c5fd" strokeWidth="1.2" />
                  <rect x="132" y="66" width="124" height="5" rx="2" fill="#1e4e8c" />

                  {/* Central Pediment Triangle */}
                  <path d="M168 69L194 55L220 69H168Z" fill="#bfdbfe" stroke="#1e4e8c" strokeWidth="1.5" />
                  <circle cx="194" cy="63.5" r="2.5" fill="#1e4e8c" />

                  {/* Left Wing Windows */}
                  <rect x="145" y="78" width="9" height="12" rx="1.5" fill="#2563eb" fillOpacity="0.75" />
                  <rect x="159" y="78" width="9" height="12" rx="1.5" fill="#2563eb" fillOpacity="0.75" />
                  <rect x="145" y="98" width="9" height="14" rx="1.5" fill="#1e4e8c" fillOpacity="0.85" />
                  <rect x="159" y="98" width="9" height="14" rx="1.5" fill="#1e4e8c" fillOpacity="0.85" />

                  {/* Right Wing Windows */}
                  <rect x="220" y="78" width="9" height="12" rx="1.5" fill="#2563eb" fillOpacity="0.75" />
                  <rect x="234" y="78" width="9" height="12" rx="1.5" fill="#2563eb" fillOpacity="0.75" />
                  <rect x="220" y="98" width="9" height="14" rx="1.5" fill="#1e4e8c" fillOpacity="0.85" />
                  <rect x="234" y="98" width="9" height="14" rx="1.5" fill="#1e4e8c" fillOpacity="0.85" />

                  {/* Central Columns & Arched Entrance */}
                  <rect x="174" y="72" width="4" height="55" fill="#93c5fd" />
                  <rect x="210" y="72" width="4" height="55" fill="#93c5fd" />
                  <path
                    d="M183 131V102C183 96 187.8 91 194 91C200.2 91 205 96 205 102V131H183Z"
                    fill="#0f294a"
                  />

                  {/* Stepped Plinth */}
                  <rect x="128" y="130" width="132" height="5" rx="2" fill="#60a5fa" />
                  <rect x="122" y="135" width="144" height="4" rx="2" fill="#2563eb" />
                </g>

                {/* Right Green Trees & Bushes */}
                <g>
                  <circle cx="266" cy="96" r="16" fill="#4ade80" />
                  <circle cx="256" cy="108" r="13" fill="#22c55e" />
                  <circle cx="274" cy="112" r="11" fill="#16a34a" />
                  <rect x="263" y="114" width="4" height="21" rx="1.5" fill="#14532d" />
                  {/* Foreground bushes */}
                  <circle cx="122" cy="126" r="9" fill="#22c55e" />
                  <circle cx="132" cy="129" r="7" fill="#16a34a" />
                </g>
              </svg>
            </div>
          </div>
        </div>

        {/* 3. Bottom Strip: All Eight Civic Service Category Cards */}
        <div className="bg-white/95 rounded-2xl border border-sky-100/90 shadow-2xs overflow-hidden">
          <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 divide-y divide-x divide-slate-100">
            {TRACKER_CATEGORIES.map((cat) => {
              const IconComponent = cat.icon;
              const deptBreakdown = overviewData?.departmentBreakdown.find(
                (d) => d.categoryId === cat.id
              );

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryClick(cat.id)}
                  title={
                    deptBreakdown && deptBreakdown.totalProjects > 0
                      ? `${cat.displayLabel}: ${deptBreakdown.totalProjects} tracked civic work(s)`
                      : `Inspect ${cat.displayLabel} fund & work records`
                  }
                  className="group p-3 sm:p-3.5 hover:bg-sky-50/50 transition-colors flex items-center gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500"
                >
                  <div
                    className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${cat.iconContainerClass}`}
                  >
                    <IconComponent className="w-4 h-4" strokeWidth={2.2} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] sm:text-xs font-extrabold text-slate-800 group-hover:text-[#004e92] truncate leading-tight">
                      {cat.displayLabel}
                    </p>
                    <CurrencyDisplay amount={deptBreakdown?.allocatedAmount} size="sm" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
