import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeSearchQuery,
  tokenizeSearchQuery,
  matchAndRankSearchItems,
  getContextualSearchRoute,
  filterReportsByQuery,
  filterNoticesByQuery,
  filterDocumentsByQuery,
  SearchableRecord,
} from './searchUtils';
import { CivicNotice, ReportItem } from '../types';
import { OfficialDocumentItem } from '../services/publicFundService';

test('normalizeSearchQuery and tokenizeSearchQuery handle whitespace, case, and trailing chars', () => {
  assert.equal(normalizeSearchQuery('  Ward   12  Leakage '), 'ward 12 leakage');
  assert.deepEqual(tokenizeSearchQuery('  Road   Repair  '), ['road', 'repair']);
  assert.deepEqual(tokenizeSearchQuery(''), []);
});

test('matchAndRankSearchItems ranks exact ID and contextual items highest', () => {
  const items: SearchableRecord[] = [
    {
      id: 'JS-10481',
      title: 'Report JS-10481: Main Pipeline Leakage',
      category: 'report',
      description: 'Ward 12 · under review',
      path: '/reports/JS-10481',
      badge: 'JS-10481',
      ward: 'Ward 12',
    },
    {
      id: 'notice-1',
      title: 'Scheduled Water Supply Interruption',
      category: 'notice',
      description: 'Pipeline maintenance in Ward 12',
      path: '/notices?q=Scheduled',
      ward: 'Ward 12',
    },
    {
      id: 'doc-1',
      title: 'Field Work Order: Main Pipeline Leakage',
      category: 'document',
      description: 'Official municipal work order in Ward 12',
      path: '/official-documents?tab=documents&q=JS-10481',
      referenceNumber: 'MMC/JS-10481',
      ward: 'Ward 12',
    },
  ];

  // Exact report ID query
  const byId = matchAndRankSearchItems(items, 'JS-10481', '/home');
  assert.equal(byId[0].id, 'JS-10481');

  // Contextual boost on /notices for "Ward 12"
  const onNoticesPage = matchAndRankSearchItems(items, 'Ward 12', '/notices');
  assert.equal(onNoticesPage[0].id, 'notice-1');

  // Contextual boost on /official-documents for "Ward 12"
  const onDocsPage = matchAndRankSearchItems(items, 'Ward 12', '/official-documents');
  assert.equal(onDocsPage[0].id, 'doc-1');

  // Non-matching query returns empty array
  const noMatch = matchAndRankSearchItems(items, 'nonexistentxyz999', '/home');
  assert.equal(noMatch.length, 0);
});

test('filterReportsByQuery matches full, partial, and multi-token queries without dropping final character', () => {
  const sampleReports: ReportItem[] = [
    {
      id: 'JS-20499',
      category: 'roads_transport',
      categoryName: 'Roads & Transport',
      department: 'Roads & Traffic Engineering Division',
      issueType: 'potholes',
      issueTitle: 'Deep Potholes Near Madhubani Chowk',
      description: 'Multiple craters causing traffic hazard',
      status: 'repair_in_progress',
      priority: 'high',
      submittedAt: '27 Oct, 09:00 AM',
      location: {
        ward: 'Ward 10',
        city: 'Muzaffarpur',
        address: 'Madhubani Chowk, Ward 10',
      },
    },
    {
      id: 'JS-20500',
      category: 'electricity',
      categoryName: 'Electricity',
      department: 'Municipal Electrical & Streetlight Wing',
      issueType: 'broken_streetlights',
      issueTitle: 'Streetlight Outage on Station Road',
      description: 'Five consecutive poles dark at night',
      status: 'submitted',
      priority: 'medium',
      submittedAt: '27 Oct, 10:15 AM',
      location: {
        ward: 'Ward 12',
        city: 'Muzaffarpur',
        address: 'Station Road, Ward 12',
      },
    },
  ];

  assert.equal(filterReportsByQuery(sampleReports, 'potholes').length, 1);
  assert.equal(filterReportsByQuery(sampleReports, 'ward 10 road').length, 1);
  assert.equal(filterReportsByQuery(sampleReports, 'JS-20500').length, 1);
  assert.equal(filterReportsByQuery(sampleReports, 'streetlight station').length, 1);
  assert.equal(filterReportsByQuery(sampleReports, 'xyz_no_match').length, 0);
  assert.equal(filterReportsByQuery(sampleReports, '').length, 2);
});

test('filterNoticesByQuery matches severity badge labels and partial terms', () => {
  const notices: CivicNotice[] = [
    {
      id: 'n1',
      title: 'Scheduled Water Supply Interruption',
      description: 'Water supply will be interrupted in Ward 12 due to pipeline maintenance.',
      timeWindow: '28 Oct 2026',
      severity: 'critical',
      ward: 'Ward 12',
    },
    {
      id: 'n2',
      title: 'Road Repair Work in Progress',
      description: 'Road repair work is underway near Madhubani Chowk.',
      timeWindow: '25 Oct - 30 Oct 2026',
      severity: 'warning',
      ward: 'Ward 10',
    },
  ];

  assert.equal(filterNoticesByQuery(notices, 'urgent').length, 1);
  assert.equal(filterNoticesByQuery(notices, 'maintenance ward 10').length, 1);
  assert.equal(filterNoticesByQuery(notices, 'interruption').length, 1);
  assert.equal(filterNoticesByQuery(notices, 'nothingmatches').length, 0);
});

test('filterDocumentsByQuery matches reference numbers, departments, and titles', () => {
  const docs: OfficialDocumentItem[] = [
    {
      id: 'wo-JS-20499',
      title: 'Field Work Order: Deep Potholes Near Madhubani Chowk',
      description: 'Sanctioned road repair work order',
      category: 'project_approvals',
      categoryLabel: 'Project Approvals & Work Orders',
      referenceNumber: 'MMC/JS-20499',
      department: 'Roads & Traffic Engineering Division',
      sourceAuthority: 'Muzaffarpur Municipal Corporation',
      ward: 'Ward 10',
      publishedAt: '27 Oct 2026',
      verificationStatus: 'verified',
    },
  ];

  assert.equal(filterDocumentsByQuery(docs, 'MMC/JS-20499').length, 1);
  assert.equal(filterDocumentsByQuery(docs, 'traffic engineering').length, 1);
  assert.equal(filterDocumentsByQuery(docs, 'unmatched').length, 0);
});

test('getContextualSearchRoute routes to current section appropriately', () => {
  assert.equal(getContextualSearchRoute('water leak', '/notices'), '/notices?q=water%20leak');
  assert.equal(
    getContextualSearchRoute('budget', '/official-documents'),
    '/official-documents?tab=documents&q=budget'
  );
  assert.equal(getContextualSearchRoute('road', '/public-funds'), '/public-funds?q=road');
  assert.equal(getContextualSearchRoute('JS-101', '/home'), '/my-reports?q=JS-101');
  assert.equal(getContextualSearchRoute('JS-101', '/admin/teams'), '/admin/reports?q=JS-101');
});
