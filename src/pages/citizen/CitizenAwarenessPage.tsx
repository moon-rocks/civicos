import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, useLocation, useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingState, ErrorState } from '../../components/ui/LoadingState';
import { Modal } from '../../components/ui/Modal';
import {
  Landmark,
  FileText,
  ShieldCheck,
  Search,
  Download,
  Eye,
  Building2,
  CheckCircle2,
  Clock,
  Filter,
  ArrowUpRight,
  Plus,
  FolderKanban,
  Scale,
  X,
} from 'lucide-react';
import {
  publicFundService,
  OFFICIAL_DOCUMENT_CATEGORIES,
  OfficialDocumentCategory,
  OfficialDocumentItem,
  PublicFundOverviewData,
} from '../../services/publicFundService';
import { useAuth } from '../../context/AuthContext';
import { useRealtimeSubscription } from '../../hooks/useRealtime';
import {
  filterDocumentsByQuery,
  filterDepartmentProjectsByQuery,
  filterReportsByQuery,
} from '../../utils/searchUtils';

export const CitizenAwarenessPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Determine active tab from URL path or ?tab= query param
  const tabParam = searchParams.get('tab');
  const defaultTab: 'overview' | 'documents' =
    tabParam === 'documents' || location.pathname === '/official-documents'
      ? 'documents'
      : 'overview';

  const [activeTab, setActiveTab] = useState<'overview' | 'documents'>(defaultTab);
  const [data, setData] = useState<PublicFundOverviewData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const requestSeqRef = useRef(0);

  // Document Library & Overview Filters
  const categoryParam = searchParams.get('category') as OfficialDocumentCategory | 'all' | null;
  const [selectedDocCategory, setSelectedDocCategory] = useState<OfficialDocumentCategory | 'all'>(
    categoryParam && OFFICIAL_DOCUMENT_CATEGORIES.some((c) => c.id === categoryParam)
      ? categoryParam
      : 'all'
  );
  const [verificationFilter, setVerificationFilter] = useState<'all' | 'verified' | 'pending_review'>('all');
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');
  const [selectedDocument, setSelectedDocument] = useState<OfficialDocumentItem | null>(null);

  // Admin Document Publishing Modal State
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [publishTitle, setPublishTitle] = useState('');
  const [publishDesc, setPublishDesc] = useState('');
  const [publishCategory, setPublishCategory] = useState<OfficialDocumentCategory>('budget_finance');
  const [publishRefNo, setPublishRefNo] = useState('');
  const [publishDept, setPublishDept] = useState('Water Supply & Drainage Division');
  const [publishWard, setPublishWard] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishError, setPublishError] = useState('');

  useEffect(() => {
    const nextTab =
      searchParams.get('tab') === 'documents' || location.pathname === '/official-documents'
        ? 'documents'
        : 'overview';
    setActiveTab(nextTab);
    const q = searchParams.get('q') ?? '';
    setSearchQuery(q);
    const cat = searchParams.get('category') as OfficialDocumentCategory | null;
    if (cat && OFFICIAL_DOCUMENT_CATEGORIES.some((c) => c.id === cat)) {
      setSelectedDocCategory(cat);
    } else if (!cat) {
      setSelectedDocCategory('all');
    }
  }, [searchParams, location.pathname]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeTab]);

  const selectedFy = searchParams.get('fy') || 'FY 2025–26';

  const loadData = async () => {
    const reqId = ++requestSeqRef.current;
    setIsLoading(true);
    setErrorMessage('');
    try {
      const result = await publicFundService.getPublicFundAndDocumentsData(selectedFy);
      if (reqId !== requestSeqRef.current) return;
      setData(result);
    } catch (err: any) {
      if (reqId !== requestSeqRef.current) return;
      setErrorMessage(err?.message || 'Unable to load public fund and official document records.');
    } finally {
      if (reqId === requestSeqRef.current) {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    void loadData();
  }, [selectedFy]);

  useRealtimeSubscription('reports', () => {
    void loadData();
  });

  useRealtimeSubscription('water_notices', () => {
    void loadData();
  });

  const handleTabSwitch = (nextTab: 'overview' | 'documents') => {
    setActiveTab(nextTab);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('tab', nextTab);
    setSearchParams(nextParams, { replace: true });
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    const nextParams = new URLSearchParams(searchParams);
    const trimmed = value.trim();
    if (trimmed) {
      nextParams.set('q', trimmed);
    } else {
      nextParams.delete('q');
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('q');
    setSearchParams(nextParams, { replace: true });
  };

  const handleCategorySelect = (cat: OfficialDocumentCategory | 'all') => {
    setSelectedDocCategory(cat);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('tab', 'documents');
    if (cat === 'all') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', cat);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const filteredDocuments = useMemo(() => {
    if (!data) return [];
    const baseDocs = data.documents.filter((doc) => {
      if (selectedDocCategory !== 'all' && doc.category !== selectedDocCategory) {
        return false;
      }
      if (verificationFilter !== 'all' && doc.verificationStatus !== verificationFilter) {
        return false;
      }
      return true;
    });
    return filterDocumentsByQuery(baseDocs, searchQuery);
  }, [data, selectedDocCategory, verificationFilter, searchQuery]);

  const filteredDepartments = useMemo(() => {
    if (!data) return [];
    return filterDepartmentProjectsByQuery(data.departmentBreakdown, searchQuery);
  }, [data, searchQuery]);

  const filteredWorkOrders = useMemo(() => {
    if (!data) return [];
    return filterReportsByQuery(data.recentWorkOrders, searchQuery);
  }, [data, searchQuery]);

  const handleDownloadRecord = (doc: OfficialDocumentItem) => {
    if (doc.fileUrl) {
      window.open(doc.fileUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    const recordContent = [
      '====================================================================',
      'MUZAFFARPUR MUNICIPAL CORPORATION — OFFICIAL PUBLIC RECORD EXTRACT',
      '====================================================================',
      `Reference No     : ${doc.referenceNumber}`,
      `Title            : ${doc.title}`,
      `Category         : ${doc.categoryLabel}`,
      `Department       : ${doc.department}`,
      `Source Authority : ${doc.sourceAuthority}`,
      `Ward / Scope     : ${doc.ward || 'Municipal Jurisdiction'}`,
      `Published Date   : ${doc.publishedAt}`,
      `Verification     : ${doc.verificationStatus === 'verified' ? 'Verified Municipal Record' : 'Pending Review'}`,
      '--------------------------------------------------------------------',
      'Summary / Details:',
      doc.description,
      '====================================================================',
    ].join('\n');

    const blob = new Blob([recordContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${doc.referenceNumber.replace(/[^a-zA-Z0-9_-]/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePublishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!publishTitle.trim() || !publishDesc.trim()) return;
    setIsPublishing(true);
    setPublishError('');
    const res = await publicFundService.publishOfficialDocument({
      title: publishTitle,
      description: publishDesc,
      category: publishCategory,
      referenceNumber: publishRefNo,
      department: publishDept,
      wardNumber: publishWard,
    });
    setIsPublishing(false);
    if (!res.success) {
      setPublishError(res.error || 'Failed to publish document.');
      return;
    }
    setIsPublishModalOpen(false);
    setPublishTitle('');
    setPublishDesc('');
    setPublishRefNo('');
    setPublishWard('');
    await loadData();
  };

  return (
    <div className="space-y-6 select-none max-w-6xl mx-auto">
      {/* Top Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-[#0b2447] to-[#0f3b6e] p-6 sm:p-8 lg:p-9 text-white shadow-xl border border-sky-500/25">
        <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-cyan-400/15 blur-3xl pointer-events-none" />
        <div className="absolute -left-12 -bottom-12 w-56 h-56 rounded-full bg-sky-500/15 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-400/15 border border-cyan-300/30 text-cyan-200 text-[11px] font-extrabold uppercase tracking-wider">
              <Landmark className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
              <span>PUBLIC TRANSPARENCY &amp; ACCOUNTABILITY</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
              Public Fund Tracker &amp; Official Documents
            </h1>

            <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed">
              Inspect verified municipal work orders, departmental project allocations, government circulars, and completion records across Muzaffarpur Municipal Corporation.
            </p>
          </div>

          {/* Primary Tab Switcher */}
          <div className="flex flex-wrap items-center gap-2.5 bg-slate-900/80 p-1.5 rounded-2xl border border-white/15 self-start lg:self-auto shrink-0">
            <button
              type="button"
              onClick={() => handleTabSwitch('overview')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'text-sky-100/80 hover:text-white hover:bg-white/10'
              }`}
            >
              <Scale className="w-4 h-4 shrink-0" />
              <span>Public Fund Tracker</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabSwitch('documents')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'documents'
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'text-sky-100/80 hover:text-white hover:bg-white/10'
              }`}
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>Official Documents</span>
              {data && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold bg-white/20 text-white">
                  {data.documents.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <LoadingState message="Loading verified municipal records and work orders..." />
      ) : errorMessage ? (
        <ErrorState message={errorMessage} onRetry={() => void loadData()} />
      ) : !data ? null : activeTab === 'overview' ? (
        /* ================================================================== */
        /* TAB 1: PUBLIC FUND TRACKER OVERVIEW                                */
        /* ================================================================== */
        <div className="space-y-6">
          {/* Summary KPI Row backed by real Supabase report/work-order records */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card variant="default" padding="md" className="border-slate-200/90">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Tracked Civic Works
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                    {data.totalTrackedWorks}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Across {data.wardsCovered || 1} municipal wards
                  </p>
                </div>
                <div className="w-11 h-11 rounded-2xl bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center shrink-0">
                  <FolderKanban className="w-5 h-5" />
                </div>
              </div>
            </Card>

            <Card variant="default" padding="md" className="border-slate-200/90">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Active Work Orders
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-1">
                    {data.activeWorkOrders}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Assigned to municipal field teams
                  </p>
                </div>
                <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
              </div>
            </Card>

            <Card variant="default" padding="md" className="border-slate-200/90">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Completed Works
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-1">
                    {data.completedWorks}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Field-verified resolutions
                  </p>
                </div>
                <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              </div>
            </Card>

            <Card variant="default" padding="md" className="border-slate-200/90">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Verified Public Records
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-indigo-600 mt-1">
                    {data.verifiedRecordsCount}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Work orders, audits &amp; circulars
                  </p>
                </div>
                <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
              </div>
            </Card>
          </div>

          {/* Search bar for Public Fund Tracker Overview */}
          <Card variant="default" padding="sm" className="border-slate-200/90">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  aria-label="Search departments, work orders, or wards"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape' && searchQuery) {
                      e.preventDefault();
                      handleClearSearch();
                    }
                  }}
                  placeholder="Search municipal department, project category, work order ID, or ward..."
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200/90 bg-slate-50/60 focus:bg-white text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 select-text"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear public fund search"
                    onClick={handleClearSearch}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
                    title="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              {searchQuery.trim() && (
                <div className="flex items-center gap-2 text-xs text-sky-800 bg-sky-50 px-3 py-2 rounded-xl border border-sky-200 shrink-0">
                  <span>
                    Found <strong>{filteredDepartments.length}</strong> depts,{' '}
                    <strong>{filteredWorkOrders.length}</strong> work orders,{' '}
                    <strong>{filteredDocuments.length}</strong> docs
                  </span>
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="font-bold text-sky-700 hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>
          </Card>

          {/* Department-Wise Allocation & Project Activity Table */}
          <Card variant="default" padding="md" className="space-y-4 border-slate-200/90">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                  Department-Wise Civic Works &amp; Project Accountability
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Live breakdown of reported civic works, active field work orders, and verified completions by municipal division.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleTabSwitch('documents')}
                rightIcon={<ArrowUpRight className="w-3.5 h-3.5" />}
              >
                Open Official Document Library
              </Button>
            </div>

            {filteredDepartments.length === 0 ? (
              <div className="p-6 text-center space-y-2">
                <p className="text-sm font-bold text-slate-800">
                  No municipal departments matching &ldquo;{searchQuery.trim()}&rdquo;
                </p>
                <p className="text-xs text-slate-500">
                  Try searching for another department or inspect matching Official Documents.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3 pr-4">Municipal Department</th>
                      <th className="py-3 px-3">Category</th>
                      <th className="py-3 px-3 text-center">Tracked Works</th>
                      <th className="py-3 px-3 text-center">Active Work Orders</th>
                      <th className="py-3 px-3 text-center">Completed</th>
                      <th className="py-3 pl-3 text-right">Records</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                    {filteredDepartments.map((dept) => (
                      <tr key={dept.categoryId} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 pr-4 font-bold text-slate-900">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-sky-600 shrink-0" />
                            <span>{dept.department}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-slate-600 font-medium">{dept.categoryName}</td>
                        <td className="py-3.5 px-3 text-center font-bold text-slate-900">{dept.totalProjects}</td>
                        <td className="py-3.5 px-3 text-center">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200/70">
                            {dept.activeWorkOrders}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/70">
                            {dept.completedProjects}
                          </span>
                        </td>
                        <td className="py-3.5 pl-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery(dept.categoryName);
                              const nextParams = new URLSearchParams(searchParams);
                              nextParams.set('tab', 'documents');
                              nextParams.set('q', dept.categoryName);
                              setSearchParams(nextParams, { replace: true });
                            }}
                            className="text-xs font-bold text-sky-600 hover:text-sky-800 cursor-pointer"
                          >
                            View ({dept.verifiedCount}) →
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {/* Active & Verified Municipal Work Orders */}
          <Card variant="default" padding="md" className="space-y-4 border-slate-200/90">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                  Recent Municipal Work Orders &amp; Project Records
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Click any work order to inspect its live verification timeline, GPS ward location, and field evidence.
                </p>
              </div>
            </div>

            {data.recentWorkOrders.length === 0 ? (
              <EmptyState
                icon={<FolderKanban className="w-8 h-8 text-sky-600" />}
                title="No municipal work orders found"
                description="Submitted and verified civic reports will appear here as public work orders."
              />
            ) : filteredWorkOrders.length === 0 ? (
              <div className="p-6 text-center space-y-2">
                <p className="text-sm font-bold text-slate-800">
                  No work orders matching &ldquo;{searchQuery.trim()}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="px-3.5 py-1.5 rounded-xl bg-sky-50 text-sky-700 text-xs font-semibold hover:bg-sky-100 transition-colors cursor-pointer"
                >
                  Clear Search Filter
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filteredWorkOrders.map((report) => (
                  <div
                    key={report.id}
                    onClick={() => navigate(`/reports/${report.id}`)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        navigate(`/reports/${report.id}`);
                      }
                    }}
                    className="p-4 rounded-2xl border border-slate-200/90 hover:border-sky-300 bg-slate-50/50 hover:bg-white transition-all cursor-pointer flex flex-col justify-between gap-3 shadow-2xs"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono font-bold text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-md border border-sky-200/60">
                          Work Order #{report.id}
                        </span>
                        <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-200/80 text-slate-700">
                          {report.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <h3 className="text-sm font-extrabold text-slate-900 leading-snug">
                        {report.issueTitle}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2">
                        {report.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
                      <span className="truncate max-w-[70%]">
                        {report.department || report.categoryName || 'Municipal Division'} · {report.location.ward}
                      </span>
                      <span className="font-bold text-sky-600 inline-flex items-center gap-1">
                        Inspect <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      ) : (
        /* ================================================================== */
        /* TAB 2: OFFICIAL DOCUMENTS LIBRARY                                  */
        /* ================================================================== */
        <div className="space-y-5">
          {/* Search, Category Filter & Verification Filter Bar */}
          <Card variant="default" padding="md" className="space-y-4 border-slate-200/90">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              {/* Search input */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  aria-label="Search official documents"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape' && searchQuery) {
                      e.preventDefault();
                      handleClearSearch();
                    }
                  }}
                  placeholder="Search by document title, reference ID (e.g. MMC/JS), ward, or department..."
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200/90 bg-slate-50/60 focus:bg-white text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 select-text"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear document search"
                    onClick={handleClearSearch}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
                    title="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 border border-slate-200/90 rounded-xl px-3 py-2">
                  <Filter className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <select
                    aria-label="Filter by verification status"
                    value={verificationFilter}
                    onChange={(e) => setVerificationFilter(e.target.value as any)}
                    className="bg-transparent font-bold text-slate-800 focus:outline-none cursor-pointer"
                  >
                    <option value="all">All Verification Statuses</option>
                    <option value="verified">Verified Records Only</option>
                    <option value="pending_review">Pending Review</option>
                  </select>
                </div>

                {user?.role === 'admin' && (
                  <Button
                    variant="civic"
                    size="sm"
                    onClick={() => setIsPublishModalOpen(true)}
                    leftIcon={<Plus className="w-4 h-4" />}
                  >
                    Publish Official Document
                  </Button>
                )}
              </div>
            </div>

            {/* 7 Required Document Category Pills */}
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleCategorySelect('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  selectedDocCategory === 'all'
                    ? 'bg-sky-600 text-white border-sky-600 shadow-2xs'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200/90'
                }`}
              >
                All Categories ({data.documents.length})
              </button>

              {OFFICIAL_DOCUMENT_CATEGORIES.map((cat) => {
                const count = data.documents.filter((d) => d.category === cat.id).length;
                const isSelected = selectedDocCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategorySelect(cat.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-sky-600 text-white border-sky-600 shadow-2xs'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200/90'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span className={`ml-1.5 text-[10px] ${isSelected ? 'text-sky-100' : 'text-slate-400'}`}>
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Document Cards List */}
          {filteredDocuments.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-3">
              <FileText className="w-8 h-8 text-sky-600 mx-auto" />
              <p className="text-sm font-bold text-slate-800">
                {searchQuery.trim()
                  ? `No official documents found matching "${searchQuery.trim()}"`
                  : 'No matching official documents in this category'}
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Try selecting &ldquo;All Categories&rdquo; or clearing the search filter to view published municipal work orders, circulars, and audit records.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedDocCategory('all');
                  setVerificationFilter('all');
                  handleClearSearch();
                }}
                className="px-3.5 py-1.5 rounded-xl bg-sky-50 text-sky-700 text-xs font-semibold hover:bg-sky-100 transition-colors cursor-pointer"
              >
                Reset Document Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredDocuments.map((doc) => (
                <Card
                  key={doc.id}
                  variant="default"
                  padding="md"
                  className="flex flex-col justify-between gap-4 border-slate-200/90 hover:border-sky-300 transition-all"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-50 text-sky-800 border border-sky-200/70 text-[11px] font-bold">
                        <FileText className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                        <span>{doc.categoryLabel}</span>
                      </span>

                      {doc.verificationStatus === 'verified' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[11px] font-bold">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>Verified Record</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/70 text-[11px] font-bold">
                          <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span>Pending Verification</span>
                        </span>
                      )}
                    </div>

                    <div>
                      <span className="text-[11px] font-mono font-semibold text-slate-400">
                        Ref: {doc.referenceNumber}
                      </span>
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug mt-0.5">
                        {doc.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed line-clamp-2">
                        {doc.description}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-slate-100">
                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-500">
                      <div className="truncate">
                        <strong className="text-slate-700">Authority:</strong> {doc.sourceAuthority}
                      </div>
                      <div className="text-right truncate">
                        <strong className="text-slate-700">Published:</strong> {doc.publishedAt}
                      </div>
                      <div className="truncate">
                        <strong className="text-slate-700">Department:</strong> {doc.department}
                      </div>
                      <div className="text-right truncate">
                        <strong className="text-slate-700">Scope:</strong> {doc.ward || 'Municipal'}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setSelectedDocument(doc)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-sky-600" />
                        <span>View Record</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDownloadRecord(doc)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200/80 text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-sky-600" />
                        <span>Download Extract</span>
                      </button>

                      {doc.linkedReportId && (
                        <button
                          type="button"
                          onClick={() => navigate(`/reports/${doc.linkedReportId}`)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          <span>Track Work</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Document Inspection Modal */}
      <Modal
        isOpen={Boolean(selectedDocument)}
        onClose={() => setSelectedDocument(null)}
        title={selectedDocument?.title || 'Official Municipal Record'}
        description={`Reference No: ${selectedDocument?.referenceNumber || ''}`}
        maxWidth="lg"
      >
        {selectedDocument && (
          <div className="space-y-4 text-xs sm:text-sm text-slate-700">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-800 font-bold text-xs border border-sky-200">
                {selectedDocument.categoryLabel}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-bold text-xs border border-emerald-200">
                {selectedDocument.verificationStatus === 'verified'
                  ? 'Verified by Municipal Authority'
                  : 'Pending Administrative Verification'}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <p className="font-bold text-slate-900">Record Summary</p>
              <p className="leading-relaxed text-slate-600">{selectedDocument.description}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl border border-slate-200/80">
              <div>
                <span className="text-[11px] font-bold uppercase text-slate-400 block">Department</span>
                <span className="font-bold text-slate-900">{selectedDocument.department}</span>
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase text-slate-400 block">Source Authority</span>
                <span className="font-bold text-slate-900">{selectedDocument.sourceAuthority}</span>
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase text-slate-400 block">Ward / Jurisdiction</span>
                <span className="font-bold text-slate-900">{selectedDocument.ward || 'Muzaffarpur Municipal Area'}</span>
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase text-slate-400 block">Publication Timestamp</span>
                <span className="font-bold text-slate-900">{selectedDocument.publishedAt}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setSelectedDocument(null)}>
                Close
              </Button>
              <Button
                variant="civic"
                size="sm"
                onClick={() => handleDownloadRecord(selectedDocument)}
                leftIcon={<Download className="w-4 h-4" />}
              >
                Download Official Extract
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Admin-Only Publish Official Document Modal */}
      <Modal
        isOpen={isPublishModalOpen}
        onClose={() => setIsPublishModalOpen(false)}
        title="Publish Official Municipal Document"
        description="Authorized administrators can publish verified municipal records to the Public Fund Tracker."
        maxWidth="lg"
      >
        <form onSubmit={(e) => void handlePublishSubmit(e)} className="space-y-4">
          {publishError && (
            <p className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {publishError}
            </p>
          )}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Document Title *</label>
            <input
              required
              value={publishTitle}
              onChange={(e) => setPublishTitle(e.target.value)}
              placeholder="e.g. Q3 Municipal Water & Sanitation Expenditure Statement"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Document Category *</label>
              <select
                value={publishCategory}
                onChange={(e) => setPublishCategory(e.target.value as OfficialDocumentCategory)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs sm:text-sm"
              >
                {OFFICIAL_DOCUMENT_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Reference Number</label>
              <input
                value={publishRefNo}
                onChange={(e) => setPublishRefNo(e.target.value)}
                placeholder="e.g. MMC/FIN/2026/104"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Department</label>
              <input
                required
                value={publishDept}
                onChange={(e) => setPublishDept(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Ward Number (Optional)</label>
              <input
                value={publishWard}
                onChange={(e) => setPublishWard(e.target.value)}
                placeholder="e.g. 12"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Summary / Scope *</label>
            <textarea
              required
              rows={3}
              value={publishDesc}
              onChange={(e) => setPublishDesc(e.target.value)}
              placeholder="Provide official scope and verification details..."
              className="w-full rounded-xl border border-slate-200 p-3 text-xs sm:text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsPublishModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="civic" size="sm" isLoading={isPublishing}>
              Publish Verified Document
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
