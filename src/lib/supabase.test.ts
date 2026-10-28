import test from 'node:test';
import assert from 'node:assert/strict';
import { CIVIC_CATEGORIES, getCategoryForIssueType, getIssueTypeMeta } from '../constants/civicCategories';

test('CIVIC_CATEGORIES defines all 8 required civic categories and includes an Other Issue option in each', () => {
  assert.equal(CIVIC_CATEGORIES.length, 8);
  const expectedIds = [
    'water',
    'roads_transport',
    'electricity',
    'sanitation',
    'public_health',
    'infrastructure',
    'parks_environment',
    'other_civic',
  ];
  assert.deepEqual(CIVIC_CATEGORIES.map((c) => c.id), expectedIds);

  for (const cat of CIVIC_CATEGORIES) {
    assert.ok(cat.issues.length >= 2, `Category ${cat.id} should have multiple issue types`);
    const hasOtherIssue = cat.issues.some((issue) => issue.isOther || issue.title.includes('Other'));
    assert.equal(hasOtherIssue, true, `Category ${cat.name} must contain an "Other" issue option`);
    assert.ok(cat.department.length > 0, `Category ${cat.name} must have a municipal department`);
    assert.ok(cat.dynamicFields.length >= 2, `Category ${cat.name} must define dynamic form fields`);
    assert.ok(cat.cardBgClass.length > 0, `Category ${cat.name} must define a pastel card background`);
    assert.ok(cat.reportBtnClass.length > 0, `Category ${cat.name} must define a Report Issue button style`);
  }
});

test('Water category preserves all 6 required issue types including Other Water Issue', () => {
  const waterCat = CIVIC_CATEGORIES.find((c) => c.id === 'water')!;
  assert.deepEqual(
    waterCat.issues.map((i) => i.title),
    [
      'Pipeline Leakage',
      'Low Pressure',
      'Dirty Water',
      'No Water Supply',
      'Broken Tap',
      'Other Water Issue',
    ]
  );
});

test('getCategoryForIssueType and getIssueTypeMeta resolve water and multi-category issues accurately', () => {
  assert.equal(getCategoryForIssueType('pipeline_leakage').id, 'water');
  assert.equal(getCategoryForIssueType('potholes').id, 'roads_transport');
  assert.equal(getCategoryForIssueType('power_outage').id, 'electricity');
  assert.equal(getCategoryForIssueType('overflowing_dustbins').id, 'sanitation');
  assert.equal(getCategoryForIssueType('mosquito_breeding').id, 'public_health');
  assert.equal(getCategoryForIssueType('broken_footpaths').id, 'infrastructure');
  assert.equal(getCategoryForIssueType('fallen_trees').id, 'parks_environment');
  assert.equal(getCategoryForIssueType('encroachment').id, 'other_civic');

  const meta = getIssueTypeMeta('broken_streetlights');
  assert.equal(meta.categoryId, 'electricity');
  assert.equal(meta.title, 'Broken Streetlights');
});

test('OFFICIAL_DOCUMENT_CATEGORIES defines all 7 required public transparency document categories', async () => {
  const { OFFICIAL_DOCUMENT_CATEGORIES } = await import('../services/publicFundService');
  assert.deepEqual(
    OFFICIAL_DOCUMENT_CATEGORIES.map((c) => c.label),
    [
      'Budget & Finance',
      'Expenditure Reports',
      'Project Approvals & Work Orders',
      'Tenders & Contracts',
      'Audit Reports',
      'Completion Certificates',
      'Government Orders & Circulars',
    ]
  );
});

