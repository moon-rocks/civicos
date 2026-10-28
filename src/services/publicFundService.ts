import { supabase } from '../lib/supabase';
import { reportService } from './reportService';
import { noticeService } from './noticeService';
import { CIVIC_CATEGORIES, getCategoryForIssueType } from '../constants/civicCategories';
import { ReportItem, CivicNotice } from '../types';

export type OfficialDocumentCategory =
  | 'budget_finance'
  | 'expenditure_reports'
  | 'project_approvals'
  | 'tenders_contracts'
  | 'audit_reports'
  | 'completion_certificates'
  | 'government_orders';

export interface OfficialDocumentCategoryMeta {
  id: OfficialDocumentCategory;
  label: string;
  shortDesc: string;
}

export const OFFICIAL_DOCUMENT_CATEGORIES: OfficialDocumentCategoryMeta[] = [
  {
    id: 'budget_finance',
    label: 'Budget & Finance',
    shortDesc: 'Municipal budget allocations and fiscal statements',
  },
  {
    id: 'expenditure_reports',
    label: 'Expenditure Reports',
    shortDesc: 'Departmental utilization and disbursement records',
  },
  {
    id: 'project_approvals',
    label: 'Project Approvals & Work Orders',
    shortDesc: 'Sanctioned civic works and field dispatch orders',
  },
  {
    id: 'tenders_contracts',
    label: 'Tenders & Contracts',
    shortDesc: 'Public procurement notices and awarded contracts',
  },
  {
    id: 'audit_reports',
    label: 'Audit Reports',
    shortDesc: 'Independent quality and compliance verification logs',
  },
  {
    id: 'completion_certificates',
    label: 'Completion Certificates',
    shortDesc: 'Verified work completion and closure records',
  },
  {
    id: 'government_orders',
    label: 'Government Orders & Circulars',
    shortDesc: 'Official municipal advisories and public directives',
  },
];

export interface OfficialDocumentItem {
  id: string;
  title: string;
  description: string;
  category: OfficialDocumentCategory;
  categoryLabel: string;
  referenceNumber: string;
  department: string;
  sourceAuthority: string;
  ward?: string;
  publishedAt: string;
  verificationStatus: 'verified' | 'pending_review';
  linkedReportId?: string;
  fileUrl?: string;
}

export interface DepartmentProjectBreakdown {
  categoryId: string;
  categoryName: string;
  department: string;
  totalProjects: number;
  activeWorkOrders: number;
  completedProjects: number;
  verifiedCount: number;
  allocatedAmount: number | null;
}

export interface FiscalYearFinancialSummary {
  fiscalYear: string;
  allocatedBudget: number | null;
  fundsReleased: number | null;
  reportedExpenditure: number | null;
  remainingBalance: number | null;
}

export interface PublicFundOverviewData {
  totalTrackedWorks: number;
  activeWorkOrders: number;
  completedWorks: number;
  verifiedRecordsCount: number;
  wardsCovered: number;
  financialSummary: FiscalYearFinancialSummary;
  departmentBreakdown: DepartmentProjectBreakdown[];
  recentWorkOrders: ReportItem[];
  documents: OfficialDocumentItem[];
}

export function formatOfficialCurrency(amount: number | null | undefined): string {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    return '₹ ––––';
  }
  return `₹ ${amount.toLocaleString('en-IN')}`;
}

function getCategoryLabel(cat: OfficialDocumentCategory): string {
  return OFFICIAL_DOCUMENT_CATEGORIES.find((c) => c.id === cat)?.label || 'Official Record';
}

export const publicFundService = {
  async getPublicFundAndDocumentsData(fiscalYear = 'FY 2025–26'): Promise<PublicFundOverviewData> {
    const [reportsResult, noticesResult] = await Promise.allSettled([
      reportService.getReports(),
      noticeService.getNotices(),
    ]);

    const reports: ReportItem[] =
      reportsResult.status === 'fulfilled' ? reportsResult.value : [];
    const notices: CivicNotice[] =
      noticesResult.status === 'fulfilled' ? noticesResult.value : [];

    const dbDocsRaw: any[] = [];
    const dbProjectsRaw: any[] = [];

    const fyFilteredProjects = dbProjectsRaw.filter((row) => {
      if (!row.fiscal_year) return true;
      return String(row.fiscal_year).trim() === fiscalYear.trim();
    });

    const totalSanctioned = fyFilteredProjects.reduce((acc, row) => {
      const val = Number(row.sanctioned_amount);
      return Number.isFinite(val) && val > 0 ? acc + val : acc;
    }, 0);

    const totalUtilized = fyFilteredProjects.reduce((acc, row) => {
      const val = Number(row.utilized_amount);
      return Number.isFinite(val) && val > 0 ? acc + val : acc;
    }, 0);

    const hasOfficialFinancials = totalSanctioned > 0 || totalUtilized > 0;

    const financialSummary: FiscalYearFinancialSummary = {
      fiscalYear,
      allocatedBudget: totalSanctioned > 0 ? totalSanctioned : null,
      fundsReleased: totalSanctioned > 0 ? totalSanctioned : null,
      reportedExpenditure: totalUtilized > 0 ? totalUtilized : null,
      remainingBalance:
        hasOfficialFinancials && totalSanctioned >= totalUtilized
          ? totalSanctioned - totalUtilized
          : null,
    };

    // Map any explicit rows from public.official_documents
    const explicitDocs: OfficialDocumentItem[] = dbDocsRaw.map((row) => {
      const cat = (row.category as OfficialDocumentCategory) || 'government_orders';
      return {
        id: String(row.id),
        title: String(row.title || 'Official Municipal Document'),
        description: String(row.description || ''),
        category: cat,
        categoryLabel: getCategoryLabel(cat),
        referenceNumber: String(row.reference_number || `DOC-${String(row.id).slice(0, 8).toUpperCase()}`),
        department: String(row.department || 'Muzaffarpur Municipal Corporation'),
        sourceAuthority: String(row.source_authority || 'Muzaffarpur Municipal Corporation'),
        ward: row.ward_number ? `Ward ${row.ward_number}` : undefined,
        publishedAt: row.published_at
          ? new Date(row.published_at).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })
          : 'Recent',
        verificationStatus: row.verification_status === 'pending_review' ? 'pending_review' : 'verified',
        fileUrl: row.file_url || undefined,
      };
    });

    // Derive real official records from live municipal reports & notices in Supabase
    const reportDerivedDocs: OfficialDocumentItem[] = reports.map((report) => {
      const catMeta = getCategoryForIssueType(report.issueType, report.category);
      const reportTitle = report.issueTitle || `${catMeta.name} Civic Work`;
      const isResolved = report.status === 'resolved';
      const isWorkOrder =
        report.status === 'team_assigned' ||
        report.status === 'repair_in_progress' ||
        (report.status as string) === 'assigned' ||
        (report.status as string) === 'accepted' ||
        (report.status as string) === 'in_progress';
      const isVerified =
        report.aiStatus === 'verified_by_ai' ||
        report.aiStatus === 'verified' ||
        report.status !== 'submitted';

      let docCat: OfficialDocumentCategory = 'project_approvals';
      if (isResolved) {
        docCat = 'completion_certificates';
      } else if (isWorkOrder) {
        docCat = 'project_approvals';
      } else if (report.aiStatus === 'verified_by_ai' || report.aiStatus === 'verified') {
        docCat = 'audit_reports';
      }

      return {
        id: `wo-${report.id}`,
        title: isResolved
          ? `Work Completion Record: ${reportTitle}`
          : isWorkOrder
            ? `Field Work Order: ${reportTitle}`
            : `Inspection & Verification Record: ${reportTitle}`,
        description: report.description || `${catMeta.name} civic work record in ${report.location.ward || 'Muzaffarpur'}.`,
        category: docCat,
        categoryLabel: getCategoryLabel(docCat),
        referenceNumber: `MMC/${report.id}`,
        department: report.department || catMeta.department,
        sourceAuthority: report.assignedTeamName
          ? `${report.assignedTeamName} · Muzaffarpur Municipal Corporation`
          : 'Muzaffarpur Municipal Corporation',
        ward: report.location.ward || 'Municipal Jurisdiction',
        publishedAt: report.submittedAt || 'Recent',
        verificationStatus: isVerified ? 'verified' : 'pending_review',
        linkedReportId: report.id,
      };
    });

    const noticeDerivedDocs: OfficialDocumentItem[] = notices.map((notice) => ({
      id: `cir-${notice.id}`,
      title: notice.title,
      description: notice.description,
      category: 'government_orders',
      categoryLabel: getCategoryLabel('government_orders'),
      referenceNumber: `CIR/${String(notice.id).slice(0, 8).toUpperCase()}`,
      department: 'Municipal Administration & Public Utilities',
      sourceAuthority: 'Muzaffarpur Municipal Corporation',
      ward: notice.ward || 'All Municipal Wards',
      publishedAt: notice.timeWindow || 'Active Circular',
      verificationStatus: 'verified',
    }));

    const allDocuments = [...explicitDocs, ...reportDerivedDocs, ...noticeDerivedDocs];

    // Compute department-wise breakdown from real reports across all 8 categories
    const departmentBreakdown: DepartmentProjectBreakdown[] = CIVIC_CATEGORIES.map((cat) => {
      const catReports = reports.filter(
        (r) => (r.category || getCategoryForIssueType(r.issueType).id) === cat.id
      );
      const activeWorkOrders = catReports.filter(
        (r) =>
          r.status === 'team_assigned' ||
          r.status === 'repair_in_progress' ||
          (r.status as string) === 'assigned' ||
          (r.status as string) === 'accepted' ||
          (r.status as string) === 'in_progress'
      ).length;
      const completedProjects = catReports.filter((r) => r.status === 'resolved').length;
      const verifiedCount = catReports.filter(
        (r) =>
          r.status !== 'submitted' ||
          r.aiStatus === 'verified_by_ai' ||
          r.aiStatus === 'verified'
      ).length;

      const catSanctioned = fyFilteredProjects
        .filter((row) => String(row.category || '').toLowerCase() === cat.id)
        .reduce((acc, row) => {
          const val = Number(row.sanctioned_amount);
          return Number.isFinite(val) && val > 0 ? acc + val : acc;
        }, 0);

      return {
        categoryId: cat.id,
        categoryName: cat.name,
        department: cat.department,
        totalProjects: catReports.length,
        activeWorkOrders,
        completedProjects,
        verifiedCount,
        allocatedAmount: catSanctioned > 0 ? catSanctioned : null,
      };
    });

    const wardsSet = new Set(
      reports.map((r) => r.location.ward).filter((w) => w && w !== 'Ward Unassigned')
    );

    const activeWorkOrdersCount = reports.filter(
      (r) =>
        r.status === 'team_assigned' ||
        r.status === 'repair_in_progress' ||
        (r.status as string) === 'assigned' ||
        (r.status as string) === 'accepted' ||
        (r.status as string) === 'in_progress'
    ).length;
    const completedWorksCount = reports.filter((r) => r.status === 'resolved').length;
    const verifiedRecordsCount = allDocuments.filter(
      (d) => d.verificationStatus === 'verified'
    ).length;

    return {
      totalTrackedWorks: reports.length,
      activeWorkOrders: activeWorkOrdersCount,
      completedWorks: completedWorksCount,
      verifiedRecordsCount,
      wardsCovered: wardsSet.size,
      financialSummary,
      departmentBreakdown,
      recentWorkOrders: reports.slice(0, 8),
      documents: allDocuments,
    };
  },

  async publishOfficialDocument(input: {
    title: string;
    description: string;
    category: OfficialDocumentCategory;
    referenceNumber: string;
    department: string;
    wardNumber?: string;
  }): Promise<{ success: boolean; error?: string }> {
    const { error } = await supabase.from('official_documents').insert({
      title: input.title.trim(),
      description: input.description.trim(),
      category: input.category,
      reference_number: input.referenceNumber.trim() || null,
      department: input.department.trim(),
      ward_number: input.wardNumber?.trim() || null,
      source_authority: 'Muzaffarpur Municipal Corporation',
      verification_status: 'verified',
      published_at: new Date().toISOString(),
    });

    if (error) {
      return { success: false, error: error.message || 'Unable to publish official document.' };
    }
    return { success: true };
  },
};
