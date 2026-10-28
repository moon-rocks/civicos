import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { IssueCard } from '../../components/common/IssueCard';
import { PhotoPreview } from '../../components/common/PhotoPreview';
import { ReportTimeline } from '../../components/common/ReportTimeline';
import { CivicCategoryId, IssueType, PriorityLevel, ReportItem } from '../../types';
import {
  CIVIC_CATEGORIES,
  getCategoryById,
  getCategoryForIssueType,
  getIssueTypeMeta,
} from '../../constants/civicCategories';
import {
  CheckCircle2,
  MapPin,
  Clock,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Compass,
  AlertTriangle,
  RotateCcw,
  RotateCw,
  X,
  Building2,
  SlidersHorizontal,
  Landmark,
  ChevronDown,
} from 'lucide-react';
import { reportService } from '../../services/reportService';
import { useLocationContext } from '../../context/LocationContext';
import { RealLocationData } from '../../services/locationService';

export const CitizenReportPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const locationState = useLocation().state as {
    selectedCategory?: CivicCategoryId;
    selectedIssue?: IssueType;
  } | null;

  const {
    location: globalLocation,
    getFreshLocation,
    openDeniedModal,
  } = useLocationContext();

  const categoryFromQuery = searchParams.get('category') as CivicCategoryId | null;
  const initialCategory = (
    categoryFromQuery && CIVIC_CATEGORIES.some((c) => c.id === categoryFromQuery)
      ? categoryFromQuery
      : locationState?.selectedCategory
        ? locationState.selectedCategory
        : locationState?.selectedIssue
          ? getCategoryForIssueType(locationState.selectedIssue).id
          : 'water'
  ) as CivicCategoryId;

  const initialCategoryMeta = getCategoryById(initialCategory);
  const initialIssue = (
    locationState?.selectedIssue && initialCategoryMeta.issues.some((i) => i.id === locationState.selectedIssue)
      ? locationState.selectedIssue
      : initialCategoryMeta.issues[0].id
  ) as IssueType;

  // Step state: 1 (Category & Issue + Details), 2 (Photo), 3 (Review & Submit), 4 (Submitted Confirmation)
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedCategory, setSelectedCategory] = useState<CivicCategoryId>(initialCategory);
  const [selectedIssue, setSelectedIssue] = useState<IssueType>(initialIssue);
  const [severity, setSeverity] = useState<PriorityLevel>(getIssueTypeMeta(initialIssue).defaultPriority);
  const [customIssueTitle, setCustomIssueTitle] = useState('');
  const [dynamicDetails, setDynamicDetails] = useState<Record<string, string>>({});
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedReport, setSubmittedReport] = useState<ReportItem | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submissionWarning, setSubmissionWarning] = useState<string | null>(null);
  const [evidencePhotos, setEvidencePhotos] = useState<{ file: File; previewUrl: string; capturedAt: string }[]>([]);
  const [selectedEvidenceIndex, setSelectedEvidenceIndex] = useState(0);
  const previewUrls = useRef(new Set<string>());

  // Fresh GPS state for the report
  const [reportLocation, setReportLocation] = useState<RealLocationData | null>(globalLocation || null);
  const [isRefreshingGps, setIsRefreshingGps] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const activeCategoryMeta = getCategoryById(selectedCategory);
  const selectedIssueMeta =
    activeCategoryMeta.issues.find((i) => i.id === selectedIssue) || activeCategoryMeta.issues[0];

  const handleCategoryChange = (catId: CivicCategoryId) => {
    const nextCat = getCategoryById(catId);
    const firstIssue = nextCat.issues[0];
    setSelectedCategory(catId);
    setSelectedIssue(firstIssue.id);
    setSeverity(firstIssue.defaultPriority);
    setDynamicDetails({});
    setCustomIssueTitle('');
    setSearchParams({ category: catId }, { replace: true });
  };

  const handleIssueChange = (issueId: IssueType) => {
    const issueMeta = getIssueTypeMeta(issueId);
    setSelectedIssue(issueId);
    setSeverity(issueMeta.defaultPriority);
  };

  const handleAcquireFreshGps = useCallback(async () => {
    setIsRefreshingGps(true);
    setGpsError(null);
    try {
      const freshLoc = await getFreshLocation();
      if (freshLoc) {
        setReportLocation(freshLoc);
        if (!freshLoc.wardId || !freshLoc.wardNumber || !freshLoc.ward) {
          setGpsError(
            freshLoc.wardLookupStatus === 'lookup-unavailable'
              ? 'GPS was acquired, but the verified ward lookup is currently unavailable. Please try again later.'
              : 'GPS was acquired, but no verified municipal ward boundary contains this location.'
          );
        }
      } else {
        setGpsError('Please grant location permission to acquire fresh GPS coordinates.');
      }
    } catch (err: any) {
      setGpsError(err?.message || 'Failed to acquire device GPS.');
    } finally {
      setIsRefreshingGps(false);
    }
  }, [getFreshLocation]);

  useEffect(() => () => {
    previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  useEffect(() => {
    if (globalLocation) {
      setReportLocation(globalLocation);
    }
    handleAcquireFreshGps();
  }, []);

  // Sync if URL query parameter changes externally
  useEffect(() => {
    const qCat = searchParams.get('category') as CivicCategoryId | null;
    if (qCat && CIVIC_CATEGORIES.some((c) => c.id === qCat) && qCat !== selectedCategory) {
      const nextCat = getCategoryById(qCat);
      setSelectedCategory(qCat);
      setSelectedIssue(nextCat.issues[0].id);
      setSeverity(nextCat.issues[0].defaultPriority);
      setDynamicDetails({});
    }
  }, [searchParams]);

  // Ensure viewport is scrolled to the top when opening the report page or changing steps
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    document.querySelector('main')?.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [currentStep, selectedCategory]);

  const autoLocationText = reportLocation
    ? `${reportLocation.wardNumber ? `Ward ${reportLocation.wardNumber}${reportLocation.ward ? ` · ${reportLocation.ward}` : ''}` : 'Ward boundary unavailable'}${reportLocation.city ? ` · ${reportLocation.city}` : ''} · ${reportLocation.latitude.toFixed(6)}, ${reportLocation.longitude.toFixed(6)}`
    : 'GPS Location Pending';

  const selectedEvidence = evidencePhotos[selectedEvidenceIndex];
  const autoTimestampText = new Date(selectedEvidence?.capturedAt || Date.now()).toLocaleString();
  const hasValidGps = Boolean(
    reportLocation?.gpsVerified
    && Number.isFinite(reportLocation.latitude)
    && reportLocation.latitude >= -90
    && reportLocation.latitude <= 90
    && Number.isFinite(reportLocation.longitude)
    && reportLocation.longitude >= -180
    && reportLocation.longitude <= 180
  );
  const hasDetectedWard = Boolean(reportLocation?.wardId && reportLocation.wardNumber && reportLocation.ward);

  const handleCapturePhoto = (files?: File[]) => {
    if (!files?.length) return;
    setSubmitError(null);
    const availableSlots = 5 - evidencePhotos.length;
    const acceptedFiles = files.filter((file) => file.type.startsWith('image/')).slice(0, availableSlots);
    const additions = acceptedFiles.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      previewUrls.current.add(previewUrl);
      return { file, previewUrl, capturedAt: new Date().toISOString() };
    });
    if (files.some((file) => !file.type.startsWith('image/'))) {
      setSubmitError('Only image files can be added as evidence.');
    } else if (files.length > availableSlots) {
      setSubmitError('You can attach up to 5 photos per report.');
    }
    if (additions.length) {
      setEvidencePhotos((current) => [...current, ...additions]);
      setSelectedEvidenceIndex(evidencePhotos.length + additions.length - 1);
    }
  };

  const handleRemovePhoto = (index: number) => {
    const photo = evidencePhotos[index];
    if (photo) {
      URL.revokeObjectURL(photo.previewUrl);
      previewUrls.current.delete(photo.previewUrl);
    }
    setEvidencePhotos((current) => current.filter((_, photoIndex) => photoIndex !== index));
    setSelectedEvidenceIndex((current) => Math.max(0, current > index ? current - 1 : Math.min(current, evidencePhotos.length - 2)));
  };

  const resolvedReportTitle =
    selectedIssueMeta.isOther && customIssueTitle.trim()
      ? `${activeCategoryMeta.name}: ${customIssueTitle.trim()}`
      : `${activeCategoryMeta.name} — ${selectedIssueMeta.title}`;

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!reportLocation || !hasValidGps) {
      setGpsError('A fresh, valid GPS fix is required before submitting.');
      return;
    }
    if (evidencePhotos.length < 3 || evidencePhotos.length > 5) {
      setSubmitError('Please add between 3 and 5 evidence photos before submitting.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setSubmissionWarning(null);

    const result = await reportService.createReport({
      category: selectedCategory,
      issueType: selectedIssue,
      title: resolvedReportTitle,
      description,
      priority: severity,
      dynamicDetails,
      latitude: reportLocation.latitude,
      longitude: reportLocation.longitude,
      accuracy: reportLocation.accuracy,
      wardName: reportLocation.ward,
      city: reportLocation.city,
      address: reportLocation.address,
      wardId: reportLocation.wardId,
      wardNumber: reportLocation.wardNumber,
      gpsVerified: reportLocation.gpsVerified,
      evidencePhotos: evidencePhotos.map(({ file, capturedAt }) => ({ file, capturedAt })),
    });

    setIsSubmitting(false);

    if (result.success && result.report) {
      setSubmittedReport(result.report);
      setCurrentStep(4);
    } else if (result.report) {
      setSubmittedReport(result.report);
      setSubmissionWarning(result.error || 'The report was created, but some evidence could not be saved.');
      setCurrentStep(4);
    } else {
      setSubmitError(result.error || 'Unable to submit the report. Please try again.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 select-none">
      {/* Step Progress Header matching Reference Image 2 */}
      {currentStep <= 3 && (
        <div className="bg-white rounded-2xl p-4 sm:px-6 sm:py-5 border border-slate-200/90 shadow-2xs">
          {/* Mobile Header: Back Arrow + Report a Civic Issue + Step Pill */}
          <div className="flex sm:hidden items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => (currentStep > 1 ? setCurrentStep((currentStep - 1) as 1 | 2) : navigate('/home'))}
                aria-label="Go back"
                className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight truncate">
                Report a Civic Issue
              </h2>
            </div>
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200/80 text-xs font-bold text-slate-600 shrink-0">
              <span className="w-5 h-5 rounded-full bg-[#0070d2] text-white flex items-center justify-center text-[11px] font-extrabold">
                {currentStep}
              </span>
              <span>/3</span>
            </div>
          </div>

          {/* Mobile 3-Segment Progress Bar */}
          <div className="grid sm:hidden grid-cols-3 gap-2">
            {[1, 2, 3].map((stepNum) => (
              <div
                key={stepNum}
                className={`h-1.5 rounded-full transition-colors ${
                  currentStep >= stepNum ? 'bg-[#0070d2]' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>

          {/* Desktop / Tablet 3-Step Numbered Progress Indicator */}
          <div className="hidden sm:grid sm:grid-cols-3 gap-6">
            {[
              { step: 1, label: 'Category, Issue & Details' },
              { step: 2, label: 'Capture Photo Evidence' },
              { step: 3, label: 'Review & Submit' },
            ].map((item) => {
              const isActive = currentStep === item.step;
              const isCompleted = currentStep > item.step;
              return (
                <div key={item.step} className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 transition-colors ${
                        isActive || isCompleted
                          ? 'bg-[#0070d2] text-white shadow-2xs'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {item.step}
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isCompleted
                            ? 'w-full bg-[#0070d2]'
                            : isActive
                              ? 'w-4/5 bg-[#0070d2]'
                              : 'w-0 bg-slate-200'
                        }`}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-7 h-1 rounded-full shrink-0 ${
                        isActive || isCompleted ? 'bg-[#0070d2]' : 'bg-slate-200'
                      }`}
                    />
                    <span
                      className={`text-xs font-bold tracking-tight truncate ${
                        isActive ? 'text-slate-900 font-extrabold' : 'text-slate-500'
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 1: Select Category, Issue Type & Dynamic Details */}
      {currentStep === 1 && (
        <div className="bg-white rounded-3xl p-4 sm:p-7 border border-slate-200/90 shadow-xs space-y-6">
          {/* 1. Civic Category Selector (Compact dropdown on mobile, 4x2 pill grid on tablet/desktop) */}
          <div className="space-y-3 pb-5 border-b border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                1. Civic Category
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <Landmark className="w-3.5 h-3.5 text-[#0070d2] shrink-0" />
                <span>
                  Assigned Dept: <strong className="font-extrabold text-slate-900">{activeCategoryMeta.department}</strong>
                </span>
              </span>
            </div>

            {/* Mobile Compact Category Select Dropdown */}
            <div className="sm:hidden space-y-2">
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                  {React.createElement(activeCategoryMeta.icon, {
                    className: 'w-4.5 h-4.5 text-[#0070d2]',
                  })}
                </div>
                <select
                  aria-label="Civic Category"
                  value={selectedCategory}
                  onChange={(e) => handleCategoryChange(e.target.value as CivicCategoryId)}
                  className="w-full appearance-none rounded-xl border border-slate-200/90 bg-slate-50/70 pl-10 pr-10 py-3 text-sm font-bold text-slate-900 shadow-2xs focus:border-[#0070d2] focus:bg-white focus:outline-none"
                >
                  {CIVIC_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-500">
                  <ChevronDown className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600 px-0.5">
                <Landmark className="w-3.5 h-3.5 text-[#0070d2] shrink-0" />
                <span className="truncate">
                  Assigned Dept: <strong className="font-bold text-slate-900">{activeCategoryMeta.department}</strong>
                </span>
              </div>
            </div>

            {/* Tablet & Desktop 4x2 Category Grid */}
            <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {CIVIC_CATEGORIES.map((cat) => {
                const CatIcon = cat.icon;
                const isActive = cat.id === selectedCategory;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryChange(cat.id)}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-left text-xs sm:text-[13px] font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070d2] ${
                      isActive
                        ? 'bg-[#0070d2] text-white border-[#0070d2] shadow-xs'
                        : 'bg-slate-50/60 hover:bg-slate-100/80 text-slate-800 border-slate-200/90'
                    }`}
                  >
                    <CatIcon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-white' : cat.categoryTabIconClass
                      }`}
                    />
                    <span className="truncate">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Issue Type Selection for Active Category */}
          <div className="space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <h3 className="text-lg sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                  Select {activeCategoryMeta.name} Issue Type
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Choose the specific issue you want to report (includes &ldquo;Other&rdquo; if not listed).
                </p>
              </div>

              {/* GPS & Ward Verification Pill */}
              <div className="shrink-0">
                {reportLocation?.wardId && reportLocation.wardNumber ? (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate max-w-[180px]">Ward {reportLocation.wardNumber} · {reportLocation.ward}</span>
                    <span className="font-mono text-[10px] text-emerald-600">±{reportLocation.accuracy}m</span>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAcquireFreshGps}
                    isLoading={isRefreshingGps}
                    leftIcon={<Compass className="w-3.5 h-3.5 text-sky-600" />}
                  >
                    {reportLocation ? 'Retry Ward Verification' : 'Enable GPS Location'}
                  </Button>
                )}
              </div>
            </div>

            {gpsError && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{gpsError}</span>
              </div>
            )}

            {/* Compact Responsive Issue Grid: 1 col on mobile, 2 cols on tablet/desktop */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-3.5">
              {activeCategoryMeta.issues.map((issue) => (
                <IssueCard
                  key={issue.id}
                  id={issue.id}
                  title={issue.title}
                  description={issue.description}
                  isSelected={selectedIssue === issue.id}
                  onClick={() => handleIssueChange(issue.id)}
                />
              ))}
            </div>
          </div>

          {/* Dynamic Category Form Fields + Severity + Ward & Description */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 border border-slate-200/80 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200/70 pb-2.5">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-sky-600" />
                <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 uppercase tracking-wider">
                  {activeCategoryMeta.name} — Issue Details & Severity
                </h4>
              </div>
              <span className="text-[11px] font-mono font-semibold text-slate-500">
                Ward: {reportLocation?.wardNumber ? `Ward ${reportLocation.wardNumber}` : 'Auto-detecting'}
              </span>
            </div>

            {selectedIssueMeta.isOther && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Specify Other {activeCategoryMeta.name} Problem *
                </label>
                <input
                  type="text"
                  value={customIssueTitle}
                  onChange={(e) => setCustomIssueTitle(e.target.value)}
                  placeholder={`Describe the specific ${activeCategoryMeta.name.toLowerCase()} issue...`}
                  className="w-full bg-white text-slate-900 placeholder:text-slate-400 text-xs sm:text-sm rounded-xl border border-slate-200 px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 select-text"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {activeCategoryMeta.dynamicFields.map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {field.label}
                  </label>
                  {field.type === 'select' ? (
                    <select
                      value={dynamicDetails[field.key] || ''}
                      onChange={(e) =>
                        setDynamicDetails((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      className="w-full bg-white text-slate-900 text-xs sm:text-sm rounded-xl border border-slate-200 px-3 py-2.5 focus:outline-none focus:border-sky-500 cursor-pointer"
                    >
                      <option value="">Select {field.label}...</option>
                      {field.options?.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={dynamicDetails[field.key] || ''}
                      onChange={(e) =>
                        setDynamicDetails((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      placeholder={field.placeholder || ''}
                      className="w-full bg-white text-slate-900 placeholder:text-slate-400 text-xs sm:text-sm rounded-xl border border-slate-200 px-3 py-2.5 focus:outline-none focus:border-sky-500 select-text"
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Severity Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Issue Severity / Priority Level
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { id: 'low', label: 'Low', desc: 'Minor inconvenience' },
                    { id: 'medium', label: 'Medium', desc: 'Standard ward repair' },
                    { id: 'high', label: 'High', desc: 'Urgent disruption' },
                    { id: 'critical', label: 'Critical', desc: 'Emergency hazard' },
                  ] as const
                ).map((level) => (
                  <button
                    key={level.id}
                    type="button"
                    onClick={() => setSeverity(level.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      severity === level.id
                        ? level.id === 'critical'
                          ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                          : level.id === 'high'
                            ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-xs'
                            : 'bg-sky-600 text-white border-sky-600 shadow-xs'
                        : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <div className="text-xs font-extrabold uppercase tracking-wider">{level.label}</div>
                    <div className={`text-[10px] mt-0.5 ${severity === level.id ? ' opacity-90' : 'text-slate-500'}`}>
                      {level.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Description Input on Step 1 so users can fill it immediately or edit in Step 3 */}
            <div>
              <label htmlFor="step1-issue-description" className="block text-xs font-bold text-slate-700 mb-1">
                Landmark & Detailed Description
              </label>
              <textarea
                id="step1-issue-description"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={`Describe the ${selectedIssueMeta.title.toLowerCase()} and nearest landmark...`}
                className="w-full bg-white text-slate-900 placeholder:text-slate-400 text-xs sm:text-sm rounded-xl border border-slate-200 p-3 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all resize-none select-text"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <Button
              variant="ghost"
              size="md"
              onClick={() => navigate('/home')}
              leftIcon={<ArrowLeft className="w-4 h-4" />}
            >
              Cancel
            </Button>
            <Button
              variant="civic"
              size="md"
              onClick={() => setCurrentStep(2)}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Next: Photo Evidence
            </Button>
          </div>
        </div>
      )}

      {/* STEP 2: Capture Photo with Automatic Stamp Layout */}
      {currentStep === 2 && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-sky-600 block mb-0.5">
                {activeCategoryMeta.name} · {selectedIssueMeta.title} ({severity.toUpperCase()})
              </span>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                Capture Photo Evidence
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Visual proof is verified by municipal engineers before dispatching {activeCategoryMeta.department}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="text-xs font-semibold text-sky-600 hover:text-sky-700 underline shrink-0 cursor-pointer"
            >
              Change Category / Issue
            </button>
          </div>

          {/* Photo Preview & Camera Viewfinder Component */}
          <PhotoPreview
            photoCaptured={evidencePhotos.length > 0}
            photoUrl={selectedEvidence?.previewUrl}
            onCapture={handleCapturePhoto}
            onRetake={() => handleRemovePhoto(selectedEvidenceIndex)}
            onContinue={() => setCurrentStep(3)}
            canContinue={evidencePhotos.length >= 3}
            locationStampText={`📍 ${autoLocationText}`}
            timestampStampText={`🕐 ${autoTimestampText}`}
          />
          {gpsError && <p role="alert" className="text-xs font-semibold text-rose-700">{gpsError}</p>}

          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700">Evidence photos</span>
              <span className={`font-mono font-bold ${evidencePhotos.length >= 3 ? 'text-emerald-700' : 'text-sky-700'}`}>
                {evidencePhotos.length}/5 photos · 3 required
              </span>
            </div>
            {evidencePhotos.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {evidencePhotos.map((photo, index) => (
                  <div
                    key={`${photo.file.name}-${photo.capturedAt}`}
                    className={`relative aspect-square rounded-xl overflow-hidden border-2 ${index === selectedEvidenceIndex ? 'border-sky-500' : 'border-slate-200'}`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedEvidenceIndex(index)}
                      className="w-full h-full cursor-pointer"
                      aria-label={`Preview evidence photo ${index + 1}`}
                    >
                      <img src={photo.previewUrl} alt={`Evidence photo ${index + 1}`} className="w-full h-full object-cover" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(index)}
                      className="absolute top-1 right-1 rounded-full bg-slate-950/80 text-white p-1 hover:bg-rose-600 cursor-pointer"
                      aria-label={`Remove evidence photo ${index + 1}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            {evidencePhotos.length < 3 && (
              <p className="text-[11px] text-amber-700">Add {3 - evidencePhotos.length} more photo{3 - evidencePhotos.length === 1 ? '' : 's'} to continue.</p>
            )}
            {submitError && <p role="alert" className="text-xs font-semibold text-rose-700">{submitError}</p>}
          </div>

          <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-100 text-xs text-slate-600 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-sky-900">
              <ShieldCheck className="w-4 h-4 text-sky-600 shrink-0" />
              <span>Automatic Civic Metadata Stamp</span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-600">
              Each uploaded photo is permanently stamped with Civic Sync / JalSetu, the PostGIS-detected ward, GPS coordinates, capture time, and report ID.
            </p>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <Button
              variant="outline"
              size="md"
              onClick={() => setCurrentStep(1)}
              leftIcon={<ArrowLeft className="w-4 h-4" />}
            >
              Back to Issue
            </Button>
            {evidencePhotos.length >= 3 && (
              <Button
                variant="civic"
                size="md"
                onClick={() => setCurrentStep(3)}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Review & Submit
              </Button>
            )}
          </div>
        </div>
      )}

      {/* STEP 3: Review & Submit */}
      {currentStep === 3 && (
        <form onSubmit={handleSubmitReport} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
          <div>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
              Review & Submit {activeCategoryMeta.name} Report
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Verify the category, issue details, severity, and GPS ward location prior to municipal submission.
            </p>
          </div>

          {/* Review Summary Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left: Photo with Stamp */}
            <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-900 aspect-4/3 flex flex-col justify-end p-4 text-white relative">
              {selectedEvidence && (
                <img
                  src={selectedEvidence.previewUrl}
                  alt="Captured Evidence Preview"
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )}
              <div className="absolute top-12 right-3 z-20 flex flex-col gap-1.5">
                {evidencePhotos.map((photo, index) => (
                  <button
                    key={`${photo.file.name}-${photo.capturedAt}-review`}
                    type="button"
                    onClick={() => setSelectedEvidenceIndex(index)}
                    aria-label={`Preview evidence photo ${index + 1}`}
                    aria-pressed={index === selectedEvidenceIndex}
                    className={`w-10 h-10 rounded-lg overflow-hidden border-2 bg-slate-900/80 cursor-pointer ${
                      index === selectedEvidenceIndex ? 'border-white' : 'border-white/50'
                    }`}
                  >
                    <img
                      src={photo.previewUrl}
                      alt={`Evidence photo ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent z-10 pointer-events-none" />
              <div className="absolute top-3 left-3 z-20">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-600 text-white">
                  Stamp applied on submission
                </span>
              </div>
              <div className="relative z-20 text-xs space-y-1">
                <p className="font-bold text-sky-300 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{autoLocationText}</span>
                </p>
                <p className="text-slate-300 font-mono text-[11px] flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{autoTimestampText}</span>
                </p>
              </div>
            </div>

            {/* Right: Issue & GIS Location Attributes */}
            <div className="space-y-3.5 text-xs text-slate-700">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-sky-600">
                    {activeCategoryMeta.name} · {activeCategoryMeta.department}
                  </span>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-slate-200 text-slate-800">
                    Severity: {severity}
                  </span>
                </div>
                <p className="text-sm font-bold text-slate-900">{resolvedReportTitle}</p>
                <p className="text-slate-500 text-[11px]">{selectedIssueMeta.description}</p>
                {Object.entries(dynamicDetails).filter(([, v]) => Boolean(v)).length > 0 && (
                  <div className="pt-1.5 mt-1.5 border-t border-slate-200/70 flex flex-wrap gap-1.5">
                    {Object.entries(dynamicDetails)
                      .filter(([, v]) => Boolean(v))
                      .map(([k, v]) => (
                        <span key={k} className="inline-flex items-center px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-semibold text-slate-700">
                          {v}
                        </span>
                      ))}
                  </div>
                )}
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Location Verification
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleAcquireFreshGps}
                      disabled={isRefreshingGps}
                      className="inline-flex items-center gap-1 text-[10px] text-sky-700 hover:text-sky-800 font-semibold px-2 py-0.5 rounded-md hover:bg-sky-100 transition-colors cursor-pointer"
                      title="Acquire fresh satellite GPS fix"
                    >
                      <RotateCw className={`w-3 h-3 ${isRefreshingGps ? 'animate-spin' : ''}`} />
                      <span>{isRefreshingGps ? 'Acquiring...' : 'Recalibrate GPS'}</span>
                    </button>
                    {hasValidGps && (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                        {hasDetectedWard ? 'GIS Verified' : 'GPS Verified'}
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span>
                    {reportLocation
                      ? [
                          reportLocation.wardNumber ? `Ward ${reportLocation.wardNumber}` : '',
                          reportLocation.ward,
                          reportLocation.city,
                        ]
                          .filter(Boolean)
                          .join(' · ') || 'GPS Coordinates Verified'
                      : 'GPS Location Required'}
                  </span>
                </p>

                {reportLocation?.address && (
                  <p className="text-[11px] text-slate-600 mt-1 pl-5">
                    {reportLocation.address}
                  </p>
                )}

                {reportLocation ? (
                  <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-200/60 text-[11px] text-slate-500">
                    <div>
                      <span className="block text-[10px] uppercase text-slate-400 font-bold">Fix Status</span>
                      <span className="text-emerald-700 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        {hasDetectedWard ? 'Verified on GIS Map' : 'GPS verified · ward unavailable'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase text-slate-400 font-bold">GPS Accuracy</span>
                      <span className="text-emerald-600 font-semibold font-mono">±{reportLocation.accuracy} meters</span>
                    </div>
                  </div>
                ) : (
                  <div className="mt-2.5 pt-2 border-t border-slate-200/60 space-y-2">
                    {gpsError && (
                      <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 space-y-1">
                        <p className="font-semibold flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                          <span>Location Access Required</span>
                        </p>
                        <p className="text-[11px] text-rose-700 leading-relaxed">{gpsError}</p>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="civic"
                        size="sm"
                        onClick={handleAcquireFreshGps}
                        isLoading={isRefreshingGps}
                        leftIcon={<Compass className="w-3.5 h-3.5" />}
                        className="flex-1"
                      >
                        Acquire Device GPS
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={openDeniedModal}
                        className="text-xs"
                      >
                        How to Enable Location
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                  Verified Timestamp
                </span>
                <p className="font-mono text-slate-800">{autoTimestampText}</p>
              </div>
            </div>
          </div>

          {/* Description Textarea */}
          <div className="space-y-1.5 text-left">
            <label htmlFor="issue-description" className="text-xs font-semibold text-slate-700 select-none">
              Additional Description or Landmark (Optional)
            </label>
            <textarea
              id="issue-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={`Provide additional landmark or field details for this ${activeCategoryMeta.name.toLowerCase()} issue...`}
              className="w-full bg-white text-slate-900 placeholder:text-slate-400 text-sm rounded-xl border border-slate-200 p-3 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all resize-none select-text"
            />
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => setCurrentStep(2)}
              leftIcon={<ArrowLeft className="w-4 h-4" />}
            >
              Back to Photo
            </Button>
            <Button
              type="submit"
              variant="civic"
              size="lg"
              isLoading={isSubmitting}
              disabled={!hasValidGps || evidencePhotos.length < 3 || evidencePhotos.length > 5 || isSubmitting}
              rightIcon={<CheckCircle2 className="w-5 h-5" />}
            >
              {!hasValidGps
                ? 'Verified GPS Required'
                : evidencePhotos.length < 3
                  ? 'Add at Least 3 Photos'
                  : `Submit ${activeCategoryMeta.name} Report`}
            </Button>
          </div>
          {submitError && <p role="alert" className="text-xs font-semibold text-rose-700 text-right">{submitError}</p>}
        </form>
      )}

      {/* STEP 4: Report Submitted Success Confirmation Screen */}
      {currentStep === 4 && (
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-sm space-y-6 text-center">
          <div className={`w-16 h-16 rounded-3xl flex items-center justify-center mx-auto shadow-sm ${submissionWarning ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}>
            {submissionWarning ? <AlertTriangle className="w-10 h-10" /> : <CheckCircle2 className="w-10 h-10" />}
          </div>

          <div className="space-y-1.5 max-w-md mx-auto">
            <span className={`text-xs font-bold uppercase tracking-wider ${submissionWarning ? 'text-amber-700' : 'text-emerald-600'}`}>
              {submissionWarning ? 'Report Created · Evidence Issue' : `${activeCategoryMeta.name} Report Submitted`}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {submissionWarning ? 'Report Registered with an Evidence Warning' : 'Report Registered with Municipal Control'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              {submissionWarning
                ? submissionWarning
                : `Your ${activeCategoryMeta.name.toLowerCase()} report has been routed to ${activeCategoryMeta.department} for verification and field team dispatch.`}
            </p>
          </div>

          {/* Ticket ID Box */}
          <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-xs font-semibold text-slate-500">Report Reference:</span>
            <span className="text-sm font-bold font-mono text-sky-700">{submittedReport?.id || 'Unavailable'}</span>
          </div>

          {/* Visual Status Timeline */}
          <div className="max-w-md mx-auto text-left pt-2 pb-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Resolution Pipeline
            </h4>
            <ReportTimeline currentStatus="submitted" />
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 border-t border-slate-100">
            <Button
              variant="primary"
              size="md"
              onClick={() => navigate(`/my-reports?category=${selectedCategory}`)}
            >
              View {activeCategoryMeta.name} Issues
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={() => {
                setCurrentStep(1);
                setDescription('');
                setDynamicDetails({});
                setCustomIssueTitle('');
                evidencePhotos.forEach((photo) => {
                  URL.revokeObjectURL(photo.previewUrl);
                  previewUrls.current.delete(photo.previewUrl);
                });
                setEvidencePhotos([]);
                setSelectedEvidenceIndex(0);
                setSubmitError(null);
              }}
              leftIcon={<RotateCcw className="w-4 h-4" />}
            >
              Report Another Issue
            </Button>
            <Button
              variant="ghost"
              size="md"
              onClick={() => navigate('/home')}
            >
              Back to Home
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
