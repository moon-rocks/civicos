import React, { useState, useEffect } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { CIVIC_CATEGORIES } from '../../constants/civicCategories';
import { MapContainer } from '../../components/common/MapContainer';
import { NoticeCard } from '../../components/common/NoticeCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState, LoadingState } from '../../components/ui/LoadingState';
import { CivicCategoryId, IssueType, CivicNotice } from '../../types';
import civicWaterBannerImg from '../../assets/images/civic_water_banner_1790354885908.jpg';
import biharWaterHeritageImg from '../../assets/images/bihar_water_heritage_1790354708323.jpg';
import riverCleanGhatImg from '../../assets/images/river_clean_ghat_1790429347104.jpg';
import rainwaterHarvestingImg from '../../assets/images/rainwater_harvesting_1790429372305.jpg';
import cleanDrinkingTapImg from '../../assets/images/clean_drinking_tap_1790429332378.jpg';
import { useLanguage } from '../../context/LanguageContext';
import { useLocationContext } from '../../context/LocationContext';
import { formatVerifiedLocationLabel } from '../../services/locationService';
import { noticeService } from '../../services/noticeService';
import { useRealtimeSubscription } from '../../hooks/useRealtime';
import { JalSetuProcessSection } from '../../components/common/JalSetuProcessSection';

// Swiper.js for smooth background carousel
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-fade';
import {
  Camera,
  MapPin,
  ChevronRight,
  ChevronDown,
  Droplet,
  Droplets,
  Megaphone,
  Compass,
  ArrowRight,
  Bell,
  History,
  Sparkles,
  HelpCircle,
  Landmark,
  ShieldCheck,
} from 'lucide-react';
import { CategoryCardIllustration } from '../../components/citizen/CategoryCardIllustration';
import { PublicFundTrackerSection } from '../../components/citizen/PublicFundTrackerSection';
import { CitizenParticipationHub } from '../../components/citizen/CitizenParticipationHub';

export const CitizenHomePage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const {
    location,
    isLocating,
    requestLocation,
    getFreshLocation,
    selectManualWard,
    updateVerifiedLocation,
    error,
    permissionStatus,
    openDeniedModal,
  } = useLocationContext();

  const [noticesList, setNoticesList] = useState<CivicNotice[]>([]);
  const [noticesLoading, setNoticesLoading] = useState(true);
  const [noticesError, setNoticesError] = useState('');

  const fetchNotices = async () => {
    setNoticesLoading(true);
    setNoticesError('');
    try {
      setNoticesList(await noticeService.getNotices());
    } catch (error) {
      setNoticesError(error instanceof Error ? error.message : 'Unable to load notices.');
    } finally {
      setNoticesLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  useRealtimeSubscription('water_notices', () => {
    fetchNotices();
  });

  const [isAllNoticesExpanded, setIsAllNoticesExpanded] = useState(false);

  const latestNotices = noticesList.slice(0, 2);
  const olderNotices = noticesList.slice(2);

  const handleReportCategory = (categoryId: CivicCategoryId, defaultIssueId?: IssueType) => {
    const firstIssue = defaultIssueId || CIVIC_CATEGORIES.find((c) => c.id === categoryId)?.issues[0]?.id;
    navigate(`/report?category=${categoryId}`, {
      state: { selectedCategory: categoryId, selectedIssue: firstIssue },
    });
  };

  const handleViewCategoryIssues = (categoryId: CivicCategoryId) => {
    navigate(`/my-reports?category=${categoryId}`, {
      state: { selectedCategory: categoryId },
    });
  };

  // Background slides: Keep existing first background image and add remaining heritage images
  const heroBackgroundSlides = [
    {
      src: civicWaterBannerImg,
      alt: 'Civic water infrastructure map and reservoir in Bihar',
    },
    {
      src: biharWaterHeritageImg,
      alt: 'Darbhanga Raj Palace and Bihar Water Heritage',
    },
    {
      src: riverCleanGhatImg,
      alt: 'River Ghats and Sacred Water Conservation in Bihar',
    },
    {
      src: rainwaterHarvestingImg,
      alt: 'Rainwater Harvesting Lotus Reservoir and Wetland',
    },
    {
      src: cleanDrinkingTapImg,
      alt: '24x7 Clean Potable Water Distribution Across Municipal Wards',
    },
  ];

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      {/* Top Welcome Bar & Civic Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6 bg-slate-900 rounded-3xl p-5 sm:p-6 lg:p-11 xl:p-14 text-white shadow-xl shadow-sky-950/25 relative overflow-hidden border border-sky-500/25 lg:min-h-[230px] xl:min-h-[260px]">
        {/* Background Swiper.js Slider: Autoplay, smooth fade transition, loop mode (4.5s delay) */}
        <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden z-0">
          <Swiper
            modules={[Autoplay, EffectFade]}
            effect="fade"
            fadeEffect={{ crossFade: true }}
            loop={true}
            autoplay={{
              delay: 4500,
              disableOnInteraction: false,
              pauseOnMouseEnter: false,
            }}
            speed={1200}
            allowTouchMove={false}
            className="w-full h-full [&_.swiper-slide]:!h-full [&_.swiper-wrapper]:!h-full [&_.swiper-slide]:!w-full"
          >
            {heroBackgroundSlides.map((slide, index) => (
              <SwiperSlide key={index} className="w-full h-full overflow-hidden">
                <img
                  src={slide.src}
                  alt={slide.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center scale-105 transition-transform duration-1000"
                />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        {/* Transparent atmospheric overlay so background images remain clearly visible */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-900/50 to-sky-950/60 pointer-events-none z-[1]" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-black/30 pointer-events-none z-[1]" />

        {/* Civic Water GIS Map Grid & Pipeline Topology Pattern */}
        <div
          className="absolute inset-0 pointer-events-none opacity-20 mix-blend-screen z-[1]"
          style={{
            backgroundImage: `radial-gradient(circle at 18% 35%, rgba(56, 189, 248, 0.35) 0%, transparent 45%), radial-gradient(circle at 82% 55%, rgba(14, 165, 233, 0.3) 0%, transparent 45%), linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)`,
            backgroundSize: '100% 100%, 100% 100%, 32px 32px, 32px 32px',
          }}
        />

        {/* Subtle decorative atmospheric glow */}
        <div className="absolute -top-10 -right-10 w-80 h-80 bg-sky-400/25 rounded-full blur-3xl pointer-events-none z-[1]" />
        <div className="absolute -bottom-10 left-1/3 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl pointer-events-none z-[1]" />

        <div className="relative z-10 space-y-2 sm:space-y-3 lg:space-y-4">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
              {t('home.greeting')}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm lg:text-base text-sky-50 drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
            <span className="inline-flex items-center gap-1.5 font-semibold bg-slate-950/60 px-3 py-1.5 lg:px-4 lg:py-2 rounded-xl backdrop-blur-md border border-white/25 shadow-sm text-xs sm:text-sm lg:text-base">
              <MapPin className="w-4 h-4 lg:w-5 lg:h-5 text-sky-400 shrink-0" />
              {location ? formatVerifiedLocationLabel(location) : 'Location not available'}
            </span>
            <span className="hidden sm:inline font-bold text-sky-300 text-sm lg:text-base" aria-hidden="true">·</span>
            <span className="font-semibold tracking-wide drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
              {t('home.everyDrop')}
            </span>
          </div>
        </div>

        {/* Civic Quote Pill with enhanced backdrop protection */}
        <div className="relative z-10 max-w-sm sm:max-w-md lg:max-w-lg bg-slate-950/60 backdrop-blur-md border border-white/25 p-4 sm:p-5 lg:p-6 rounded-2xl lg:rounded-3xl text-left shadow-xl shrink-0">
          <p className="text-xs sm:text-sm lg:text-base italic text-white font-medium leading-relaxed drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]">
            {t('home.civicQuote')}
          </p>
          <p className="text-xs lg:text-sm text-sky-300 font-bold mt-1.5 lg:mt-2 tracking-wide">{t('home.civicInitiative')}</p>
        </div>
      </div>

      {/* Main Grid: My Location Card + Report Action Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Personal Location Map Card (7 cols) */}
        <div className="lg:col-span-7 flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 min-w-0">
              <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-sky-600 shrink-0" />
                {t('home.myLocation')}
              </h3>
              <span className="text-[11px] text-slate-500 font-mono truncate">
                {location ? `GPS ±${location.accuracy}m` : t('home.gpsLive')}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={openDeniedModal}
                title="How to Enable Location"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-sky-700 bg-slate-100 hover:bg-sky-50 px-2 sm:px-2.5 py-1 rounded-lg border border-slate-200/90 transition-colors cursor-pointer shadow-2xs"
              >
                <HelpCircle className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                <span className="hidden sm:inline">How to Enable Location</span>
                <span className="sm:hidden">Location Guide</span>
              </button>
              <button
                type="button"
                onClick={() => getFreshLocation()}
                disabled={isLocating}
                title="Recalibrate Real Device GPS"
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:text-sky-700 p-1.5 rounded-lg hover:bg-sky-50 transition-colors cursor-pointer"
              >
                <Compass className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
                <span>{isLocating ? 'Acquiring GPS...' : t('home.recenter')}</span>
              </button>
            </div>
          </div>

          <MapContainer
            mode="citizen"
            detectedLocation={
              location
                ? {
                    ward: location.ward,
                    city: location.city,
                    latitude: location.latitude,
                    longitude: location.longitude,
                    accuracy: location.accuracy,
                    address: location.address,
                  }
                : undefined
            }
            onDetectLocation={() => requestLocation(true, true)}
            onLocationChange={updateVerifiedLocation}
            isDetectingLocation={isLocating}
            locationError={error}
            permissionStatus={permissionStatus}
            onOpenTroubleshooting={openDeniedModal}
            onSelectManualWard={selectManualWard}
            heightClass="h-[320px] sm:h-[350px] lg:h-[360px]"
          />
        </div>

        {/* Right: Report a Civic Problem Big CTA & Awareness Card (5 cols) */}
        <div className="lg:col-span-5 flex min-w-0 flex-col gap-4 justify-between">
          {/* Big Action Card */}
          <div
            onClick={() => navigate('/report')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter') navigate('/report'); }}
            className="group relative p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-sky-600 via-sky-700 to-blue-700 text-white shadow-md shadow-sky-600/20 cursor-pointer overflow-hidden transition-all duration-200 hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] flex flex-col justify-between"
          >
            <div className="absolute -top-12 -right-12 w-40 h-40 bg-white/10 rounded-full blur-xl pointer-events-none" />

            <div className="relative z-10 flex items-start justify-between gap-4">
              <div className="w-13 h-13 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30 shadow-inner">
                <Camera className="w-7 h-7" />
              </div>
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white group-hover:translate-x-1 group-hover:bg-white group-hover:text-sky-700 transition-all">
                <ArrowRight className="w-5 h-5" />
              </div>
            </div>

            <div className="relative z-10 mt-6">
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-200">
                {t('home.civicAction')}
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-0.5">
                {t('home.reportWaterProblem')}
              </h3>
              <p className="text-xs sm:text-sm text-sky-100 mt-1 max-w-sm leading-relaxed">
                {t('home.reportProblemDesc')}
              </p>
            </div>
          </div>

          {/* Every Drop Matters Awareness Card */}
          <Card variant="subtle" padding="md" className="border-sky-100/80 bg-gradient-to-r from-sky-50/60 to-emerald-50/40">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Droplet className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 tracking-tight">
                  {t('home.everyDropMatters')}
                </h4>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                  {t('home.everyDropMattersDesc')}
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Multi-Category Civic Reporting System: 8 Main Categories Grid (3 cols desktop, 2 tablet, 1 mobile) */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3.5 pb-1">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 border border-sky-200/80 text-sky-600 text-xs font-bold tracking-wide shadow-2xs">
              <Landmark className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              <span>Civic Services</span>
            </span>
            <h3 className="text-xl sm:text-2xl lg:text-[28px] font-extrabold text-slate-900 tracking-tight leading-tight">
              Report a Civic Issue by Category
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              Select any of the 8 municipal service categories to report a problem or inspect active ward issues.
            </p>
          </div>
          <NavLink
            to="/my-reports"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900 hover:text-sky-800 bg-sky-50/75 hover:bg-sky-100/90 px-4 py-2.5 rounded-full border border-sky-200/90 transition-all self-start sm:self-auto shadow-2xs shrink-0"
          >
            <ShieldCheck className="w-4 h-4 text-sky-600 shrink-0" />
            <span>View All Reports</span>
            <ArrowRight className="w-4 h-4 text-sky-600 shrink-0" />
          </NavLink>
        </div>

        {/* Responsive Grid: 1 col on mobile, 2 cols on tablet (md), 3 cols on desktop (lg via 6-col grid so bottom 2 cards fill row 3 cleanly) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 sm:gap-5">
          {CIVIC_CATEGORIES.map((category, index) => {
            const IconComponent = category.icon;
            const isBottomWideCard = index >= 6;
            return (
              <div
                key={category.id}
                onClick={() => handleReportCategory(category.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleReportCategory(category.id);
                  }
                }}
                className={`group relative overflow-hidden rounded-3xl border ${
                  isBottomWideCard ? 'lg:col-span-3' : 'lg:col-span-2'
                } ${category.cardBorderClass} ${category.cardBorderHoverClass} ${category.cardBgClass} p-5 sm:p-6 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between min-h-[206px] sm:min-h-[220px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500`}
              >
                {/* Decorative Right-Side Pastel Illustration */}
                <CategoryCardIllustration categoryId={category.id} />

                <div
                  className={`relative z-10 max-w-[78%] sm:max-w-[74%] ${
                    isBottomWideCard
                      ? 'space-y-3.5 lg:space-y-0 lg:flex lg:items-start lg:gap-4'
                      : 'space-y-3.5'
                  }`}
                >
                  <div
                    className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 shadow-2xs ${category.iconContainerClass}`}
                  >
                    <IconComponent className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2.2} />
                  </div>

                  <div className="text-left min-w-0">
                    <h4 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight leading-snug">
                      {category.name}
                    </h4>
                    <p className="text-xs sm:text-[13.5px] text-slate-600 mt-1 leading-relaxed">
                      {category.shortDescription}
                    </p>
                  </div>
                </div>

                <div className="relative z-10 pt-4">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleReportCategory(category.id);
                    }}
                    aria-label={`Report ${category.name} issue`}
                    className={`inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer active:scale-[0.98] ${category.reportBtnClass}`}
                  >
                    <span>Report Issue</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Important Notices & Announcements Section */}
      <ImportantNoticesSection
        notices={noticesList}
        isLoading={noticesLoading}
        error={noticesError}
        onRetry={() => void fetchNotices()}
      />

      {/* Public Fund Tracker Dashboard Section */}
      <PublicFundTrackerSection />

      {/* Citizen Participation Hub — Replaces the Water-Conservation Newsletter Section */}
      <CitizenParticipationHub />

      {/* How JalSetu Works — Completely hidden on Mobile (< 768px) with zero empty space; displayed immediately below Citizen Participation Hub on Tablet & Laptop/Desktop */}
      <div className="hidden md:block" data-testid="how-it-works-wrapper">
        <JalSetuProcessSection />
      </div>
    </div>
  );
};
