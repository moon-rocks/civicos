import { createClient } from '@supabase/supabase-js';

const isPlaceholder = (val?: string) =>
  !val || /example\.supabase\.co|your-project-id|your-supabase|not-configured|placeholder|replace[-_ ]?me/i.test(val);

const rawUrl = (typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env.VITE_SUPABASE_URL : process.env.VITE_SUPABASE_URL)
  ?.trim()
  .replace(/\/rest\/v1\/?$/i, '')
  .replace(/\/+$/, '');

const rawAnonKey = typeof import.meta !== 'undefined' && import.meta.env
  ? import.meta.env.VITE_SUPABASE_ANON_KEY
  : process.env.VITE_SUPABASE_ANON_KEY;

export const hasLiveSupabaseCredentials = Boolean(rawUrl && !isPlaceholder(rawUrl) && rawAnonKey && !isPlaceholder(rawAnonKey));
export const isSupabaseConfigured = true;

// ============================================================================
// DETERMINISTIC IN-MEMORY + LOCALSTORAGE MOCK SUPABASE CLIENT
// Used automatically when live Supabase credentials are not configured so all
// Citizen, Field Team, and Admin journeys work end-to-end out of the box.
// ============================================================================

export interface MockStore {
  wards: any[];
  profiles: any[];
  field_teams: any[];
  team_members: any[];
  reports: any[];
  report_status_history: any[];
  report_photos: any[];
  report_work_updates: any[];
  team_assignments: any[];
  water_notices: any[];
  notifications: any[];
  audit_logs: any[];
  ai_analyses: any[];
  system_settings: any[];
}

const LEGACY_STORAGE_KEY = 'jalsetu_mock_db_v1';
const STORAGE_KEY = 'jalsetu_mock_db_v2';
const SESSION_KEY = 'jalsetu_mock_session_v1';

const createInitialMockStore = (): MockStore => {
  const now = new Date().toISOString();
  const oneHourAgo = new Date(Date.now() - 3600_000).toISOString();
  const threeHoursAgo = new Date(Date.now() - 3 * 3600_000).toISOString();
  const sixHoursAgo = new Date(Date.now() - 6 * 3600_000).toISOString();
  const oneDayAgo = new Date(Date.now() - 24 * 3600_000).toISOString();
  const twoDaysAgo = new Date(Date.now() - 48 * 3600_000).toISOString();

  const wards = [
    {
      id: '11111111-1111-4111-8111-111111111104',
      ward_number: '4',
      ward_name: 'Ward 4 - Brahampura Market',
      city: 'Muzaffarpur',
      boundary: { type: 'Polygon', coordinates: [] },
      latitude: 26.1315,
      longitude: 85.3765,
      population: 14200,
      supervisor_name: 'Rakesh Ranjan',
      contact_phone: '+91 94310 11004',
      created_at: twoDaysAgo,
      updated_at: twoDaysAgo,
    },
    {
      id: '11111111-1111-4111-8111-111111111108',
      ward_number: '8',
      ward_name: 'Ward 8 - Saraiyaganj North',
      city: 'Muzaffarpur',
      boundary: { type: 'Polygon', coordinates: [] },
      latitude: 26.1248,
      longitude: 85.3889,
      population: 16800,
      supervisor_name: 'Manoj Kumar Verma',
      contact_phone: '+91 94310 11008',
      created_at: twoDaysAgo,
      updated_at: twoDaysAgo,
    },
    {
      id: '11111111-1111-4111-8111-111111111109',
      ward_number: '9',
      ward_name: 'Ward 9 - Sutapatti Commerce',
      city: 'Muzaffarpur',
      boundary: { type: 'Polygon', coordinates: [] },
      latitude: 26.1225,
      longitude: 85.3912,
      population: 15400,
      supervisor_name: 'Sanjay Thakur',
      contact_phone: '+91 94310 11009',
      created_at: twoDaysAgo,
      updated_at: twoDaysAgo,
    },
    {
      id: '11111111-1111-4111-8111-111111111111',
      ward_number: '11',
      ward_name: 'Ward 11 - Mithanpura Sector',
      city: 'Muzaffarpur',
      boundary: { type: 'Polygon', coordinates: [] },
      latitude: 26.1128,
      longitude: 85.3975,
      population: 18900,
      supervisor_name: 'Anil Sharma',
      contact_phone: '+91 94310 11011',
      created_at: twoDaysAgo,
      updated_at: twoDaysAgo,
    },
    {
      id: '11111111-1111-4111-8111-111111111112',
      ward_number: '12',
      ward_name: 'Ward 12 - Pokhraira Central',
      city: 'Muzaffarpur',
      boundary: { type: 'Polygon', coordinates: [] },
      latitude: 26.1197,
      longitude: 85.391,
      population: 17500,
      supervisor_name: 'Pradeep Kumar',
      contact_phone: '+91 94310 11012',
      created_at: twoDaysAgo,
      updated_at: twoDaysAgo,
    },
    {
      id: '11111111-1111-4111-8111-111111111114',
      ward_number: '14',
      ward_name: 'Ward 14 - Kazi Mohammadpur',
      city: 'Muzaffarpur',
      boundary: { type: 'Polygon', coordinates: [] },
      latitude: 26.1086,
      longitude: 85.3842,
      population: 16100,
      supervisor_name: 'Deepak मिश्रा',
      contact_phone: '+91 94310 11014',
      created_at: twoDaysAgo,
      updated_at: twoDaysAgo,
    },
  ];

  const profiles = [
    {
      id: '22222222-2222-4222-8222-222222222201',
      full_name: 'Aarav Sinha',
      email: 'citizen@jalsetu.gov.in',
      phone: '+91 98350 24110',
      role: 'CITIZEN',
      ward_id: wards[4].id,
      ward_name: wards[4].ward_name,
      address: 'Station Road, Pokhraira, Muzaffarpur',
      city: 'Muzaffarpur',
      preferred_language: 'en',
      created_at: twoDaysAgo,
      updated_at: now,
    },
    {
      id: '22222222-2222-4222-8222-222222222202',
      full_name: 'Er. Rajeshwar Prasad',
      email: 'admin@jalsetu.gov.in',
      phone: '+91 94312 00101',
      role: 'MUNICIPAL_ADMIN',
      ward_id: wards[4].id,
      ward_name: wards[4].ward_name,
      address: 'MMC Command Center, Tilak Maidan Road',
      city: 'Muzaffarpur',
      preferred_language: 'en',
      created_at: twoDaysAgo,
      updated_at: now,
    },
    {
      id: '22222222-2222-4222-8222-222222222203',
      full_name: 'Vikramaditya Singh',
      email: 'team@jalsetu.gov.in',
      phone: '+91 94318 55201',
      role: 'FIELD_TEAM',
      ward_id: wards[4].id,
      ward_name: wards[4].ward_name,
      address: 'Division II Yard, Pokhraira',
      city: 'Muzaffarpur',
      preferred_language: 'en',
      created_at: twoDaysAgo,
      updated_at: now,
    },
  ];

  const field_teams = [
    {
      id: '33333333-3333-4333-8333-333333333301',
      name: 'Team Alpha (Rapid Repair)',
      category: 'water',
      department: 'Water Supply & Drainage Division',
      status: 'on_duty',
      vehicle_number: 'BR-06-G-4412',
      assigned_wards: ['12', '8', '9'],
      current_task: 'Main riser pipeline leak clamp at Pokhraira Chowk',
      active_tasks_count: 2,
      members_count: 4,
      skills: ['High-Pressure Main Repair', 'Valve Replacement', 'GIS Acoustic Detection'],
      latitude: 26.1197,
      longitude: 85.391,
      contact_phone: '+91 94318 55201',
      created_at: twoDaysAgo,
      updated_at: now,
    },
    {
      id: '33333333-3333-4333-8333-333333333302',
      name: 'Team Beta (Hydraulics & Civil Works)',
      category: 'infrastructure',
      department: 'Civil Works & Municipal Infrastructure',
      status: 'available',
      vehicle_number: 'BR-06-G-4489',
      assigned_wards: ['4', '11', '14'],
      current_task: null,
      active_tasks_count: 2,
      members_count: 4,
      skills: ['Booster Pump Calibration', 'Road & Footpath Patching', 'Drain Slab Restoration'],
      latitude: 26.1128,
      longitude: 85.3975,
      contact_phone: '+91 94318 55202',
      created_at: twoDaysAgo,
      updated_at: now,
    },
    {
      id: '33333333-3333-4333-8333-333333333303',
      name: 'Team Gamma (Sanitation, Electrical & Civic Response)',
      category: 'sanitation',
      department: 'Solid Waste & Sanitation Directorate',
      status: 'on_duty',
      vehicle_number: 'BR-06-G-4507',
      assigned_wards: ['4', '8', '9', '11', '12', '14'],
      current_task: 'Electrical feeder & sanitation hazard response',
      active_tasks_count: 2,
      members_count: 5,
      skills: ['Streetlight & Feeder Repair', 'Solid Waste Clearance', 'Vector Fogging & Forestry'],
      latitude: 26.1248,
      longitude: 85.3889,
      contact_phone: '+91 94318 55203',
      created_at: twoDaysAgo,
      updated_at: now,
    },
  ];

  const team_members = [
    {
      id: '44444444-4444-4444-8444-444444444401',
      team_id: field_teams[0].id,
      user_id: profiles[2].id,
      profile_id: profiles[2].id,
      name: 'Vikramaditya Singh',
      email: 'team@jalsetu.gov.in',
      phone: '+91 94318 55201',
      role: 'Senior Civic Field Engineer',
      designation: 'Senior Civic Field Engineer',
      department: 'Rapid Multi-Category Response Unit',
      assigned_area: 'Ward 12 - Pokhraira Central',
      ward: '12',
      team_name: field_teams[0].name,
      status: 'active',
      responsibilities: 'Lead field technician for water distribution lines, road hazards, and emergency civic response in Wards 8, 9, and 12.',
      assigned_reports_count: 4,
      completed_reports_count: 2,
      last_activity_at: oneHourAgo,
      created_at: twoDaysAgo,
      updated_at: now,
    },
    {
      id: '44444444-4444-4444-8444-444444444402',
      team_id: field_teams[1].id,
      user_id: '22222222-2222-4222-8222-222222222204',
      profile_id: '22222222-2222-4222-8222-222222222204',
      name: 'Suresh Kumar Mahto',
      email: 'suresh.mahto@jalsetu.gov.in',
      phone: '+91 94318 55202',
      role: 'Civil & Infrastructure Field Engineer',
      designation: 'Civil & Infrastructure Field Engineer',
      department: 'Civil Works & Municipal Infrastructure',
      assigned_area: 'Ward 11 - Mithanpura Sector',
      ward: '11',
      team_name: field_teams[1].name,
      status: 'active',
      responsibilities: 'Zone pressure balancing, road/footpath restoration, and public facility repairs.',
      assigned_reports_count: 2,
      completed_reports_count: 1,
      last_activity_at: threeHoursAgo,
      created_at: twoDaysAgo,
      updated_at: now,
    },
  ];

  const reports = [
    // 1. WATER (Existing reports preserved)
    {
      id: '55555555-5555-4555-8555-555555555501',
      report_number: 'JS-24819',
      citizen_id: profiles[0].id,
      category: 'water',
      department: 'Water Supply & Drainage Division',
      issue_type: 'pipeline_leakage',
      title: 'High-pressure water main rupture near Pokhraira Chowk',
      description: 'Treated drinking water is gushing onto the main road from a cracked 150mm cast-iron supply pipe near the transformer.',
      dynamic_details: {
        supplyCondition: 'Active Pressurized Leak',
        connectionType: 'Main Distribution Pipeline',
      },
      status: 'repair_in_progress',
      priority: 'critical',
      latitude: 26.1197,
      longitude: 85.391,
      accuracy: 8.5,
      ward_id: wards[4].id,
      ward_name: wards[4].ward_name,
      city: 'Muzaffarpur',
      address: 'Ward 12 · Station Road, Pokhraira Chowk, Muzaffarpur',
      photo_url: '/bihar_water_heritage.jpg',
      before_photo_url: '/bihar_water_heritage.jpg',
      during_photo_url: '/bihar_water_heritage.jpg',
      assigned_team_id: field_teams[0].id,
      assigned_team_name: field_teams[0].name,
      assigned_member_id: team_members[0].id,
      assigned_member_name: team_members[0].name,
      assignment_deadline: new Date(Date.now() + 6 * 3600_000).toISOString(),
      assignment_instructions: 'Isolate sluice valve SV-12B immediately, install stainless steel repair clamp, and verify zero seepage.',
      assigned_by_name: 'Er. Rajeshwar Prasad',
      ai_status: 'verified',
      ai_confidence: 94.2,
      ai_summary: 'Active pressurized pipeline breach detected on paved municipal road with clear surface pooling.',
      ai_recommendation: 'Dispatch Rapid Repair unit with 150mm collar clamp and dewatering pump.',
      ai_evidence: ['Active water jet visible', 'Asphalt saturation zone', 'Municipal riser valve box nearby'],
      submitted_at: oneDayAgo,
      created_at: oneDayAgo,
      updated_at: oneHourAgo,
      verified_at: oneDayAgo,
      assigned_at: threeHoursAgo,
      started_at: oneHourAgo,
    },
    {
      id: '55555555-5555-4555-8555-555555555502',
      report_number: 'JS-24825',
      citizen_id: profiles[0].id,
      category: 'water',
      department: 'Water Supply & Drainage Division',
      issue_type: 'dirty_water',
      title: 'Turbid and brownish tap water in Saraiyaganj North',
      description: 'Morning supply has high sediment and yellowish discoloration across 15 households in Lane 3.',
      dynamic_details: {
        supplyCondition: 'Muddy / Discolored Water',
        connectionType: 'Household Service Line',
      },
      status: 'team_assigned',
      priority: 'high',
      latitude: 26.1248,
      longitude: 85.3889,
      accuracy: 11.2,
      ward_id: wards[1].id,
      ward_name: wards[1].ward_name,
      city: 'Muzaffarpur',
      address: 'Ward 8 · Lane 3, Saraiyaganj North, Muzaffarpur',
      photo_url: '/bihar_water_heritage.jpg',
      assigned_team_id: field_teams[0].id,
      assigned_team_name: field_teams[0].name,
      assigned_member_id: team_members[0].id,
      assigned_member_name: team_members[0].name,
      assignment_deadline: new Date(Date.now() + 12 * 3600_000).toISOString(),
      assignment_instructions: 'Flush dead-end hydrant H-08 and test residual chlorine levels at three household taps.',
      assigned_by_name: 'Er. Rajeshwar Prasad',
      ai_status: 'verified',
      ai_confidence: 89.5,
      ai_summary: 'Discolored water sample in clear vessel indicating possible cross-contamination or main sediment disturbance.',
      ai_recommendation: 'Flush distribution branch and verify residual free chlorine >= 0.2 mg/L.',
      ai_evidence: ['High turbidity visible', 'Domestic standpost outlet'],
      submitted_at: threeHoursAgo,
      created_at: threeHoursAgo,
      updated_at: oneHourAgo,
      verified_at: threeHoursAgo,
      assigned_at: oneHourAgo,
    },
    {
      id: '55555555-5555-4555-8555-555555555503',
      report_number: 'JS-24790',
      citizen_id: profiles[0].id,
      category: 'water',
      department: 'Water Supply & Drainage Division',
      issue_type: 'broken_tap',
      title: 'Public standpost tap broken at Mithanpura Sector Chowk',
      description: 'Community standpost valve spindle sheared off, causing continuous wastage of potable water.',
      dynamic_details: {
        supplyCondition: 'Damaged Standpost / Valve',
        connectionType: 'Public Standpost / Tap',
      },
      status: 'resolved',
      priority: 'medium',
      latitude: 26.1128,
      longitude: 85.3975,
      accuracy: 6.4,
      ward_id: wards[3].id,
      ward_name: wards[3].ward_name,
      city: 'Muzaffarpur',
      address: 'Ward 11 · Mithanpura Main Road, Muzaffarpur',
      photo_url: '/bihar_water_heritage.jpg',
      before_photo_url: '/bihar_water_heritage.jpg',
      after_photo_url: '/bihar_water_heritage.jpg',
      assigned_team_id: field_teams[1].id,
      assigned_team_name: field_teams[1].name,
      assigned_member_id: team_members[1].id,
      assigned_member_name: team_members[1].name,
      completion_notes: 'Replaced damaged brass bib-cock with heavy-duty anti-vandalism municipal tap and PTFE seal.',
      repair_notes: 'Replaced damaged brass bib-cock with heavy-duty anti-vandalism municipal tap and PTFE seal.',
      admin_verified_by: profiles[1].id,
      admin_verification_notes: 'Photographic evidence verified; zero leakage confirmed.',
      ai_status: 'verified',
      ai_confidence: 96.0,
      ai_evidence: ['Sheared brass tap head', 'Resolved photo shows intact valve'],
      submitted_at: twoDaysAgo,
      created_at: twoDaysAgo,
      updated_at: oneDayAgo,
      verified_at: oneDayAgo,
      assigned_at: twoDaysAgo,
      started_at: twoDaysAgo,
      completed_at: oneDayAgo,
      resolved_at: oneDayAgo,
    },
    // 2. ROADS & TRANSPORT
    {
      id: '55555555-5555-4555-8555-555555555504',
      report_number: 'JS-24831',
      citizen_id: profiles[0].id,
      category: 'roads_transport',
      department: 'Roads & Traffic Engineering Division',
      issue_type: 'potholes',
      title: 'Deep pothole cluster causing traffic hazard at Brahampura Chowk',
      description: 'Three consecutive 8-inch deep potholes on the main carriageway near Brahampura Market are causing two-wheelers to skid during evening hours.',
      dynamic_details: {
        trafficImpact: 'Two-Wheeler / Accident Hazard',
        roadStretch: 'Brahampura Main Road near Pharmacy',
      },
      status: 'team_assigned',
      priority: 'high',
      latitude: 26.1315,
      longitude: 85.3765,
      accuracy: 7.2,
      ward_id: wards[0].id,
      ward_name: wards[0].ward_name,
      city: 'Muzaffarpur',
      address: 'Ward 4 · Brahampura Market Road, Muzaffarpur',
      photo_url: '/bihar_water_heritage.jpg',
      assigned_team_id: field_teams[1].id,
      assigned_team_name: field_teams[1].name,
      assigned_member_id: team_members[0].id,
      assigned_member_name: team_members[0].name,
      assignment_deadline: new Date(Date.now() + 18 * 3600_000).toISOString(),
      assignment_instructions: 'Clear loose aggregate, apply tack coat, and compact hot-mix bituminous patching.',
      assigned_by_name: 'Er. Rajeshwar Prasad',
      ai_status: 'verified',
      ai_confidence: 93.4,
      ai_summary: 'Severe asphalt delamination and deep cratering detected on high-traffic municipal arterial road.',
      ai_recommendation: 'Schedule immediate cold-mix/hot-mix bituminous patching and barricade lane.',
      ai_evidence: ['Exposed sub-base gravel', 'Multiple craters > 15cm depth'],
      submitted_at: sixHoursAgo,
      created_at: sixHoursAgo,
      updated_at: threeHoursAgo,
      verified_at: sixHoursAgo,
      assigned_at: threeHoursAgo,
    },
    // 3. ELECTRICITY
    {
      id: '55555555-5555-4555-8555-555555555505',
      report_number: 'JS-24834',
      citizen_id: profiles[0].id,
      category: 'electricity',
      department: 'Municipal Electrical & Streetlight Wing',
      issue_type: 'exposed_wiring',
      title: 'Open streetlight junction box with low-hanging live cable in Sutapatti',
      description: 'Distribution pillar box door is missing and insulated service cable is hanging at head height near the cloth market entrance.',
      dynamic_details: {
        electricalRisk: 'Live Wire / Sparking Hazard',
        poleNumber: 'Pole #SL-09-118',
      },
      status: 'under_review',
      priority: 'critical',
      latitude: 26.1225,
      longitude: 85.3912,
      accuracy: 5.9,
      ward_id: wards[2].id,
      ward_name: wards[2].ward_name,
      city: 'Muzaffarpur',
      address: 'Ward 9 · Sutapatti Main Bazar, Muzaffarpur',
      photo_url: '/bihar_water_heritage.jpg',
      ai_status: 'verified',
      ai_confidence: 95.8,
      ai_summary: 'Exposed electrical terminal box and uninsulated low-hanging overhead conductor verified in pedestrian zone.',
      ai_recommendation: 'Isolate feeder circuit immediately and dispatch Electrical Wing line crew.',
      ai_evidence: ['Open LT junction panel', 'Low-clearance overhead cable'],
      submitted_at: threeHoursAgo,
      created_at: threeHoursAgo,
      updated_at: oneHourAgo,
      verified_at: oneHourAgo,
    },
    // 4. SANITATION
    {
      id: '55555555-5555-4555-8555-555555555506',
      report_number: 'JS-24838',
      citizen_id: profiles[0].id,
      category: 'sanitation',
      department: 'Solid Waste & Sanitation Directorate',
      issue_type: 'overflowing_dustbins',
      title: 'Secondary municipal waste vat overflowing onto Kazi Mohammadpur road',
      description: 'Solid waste compactor pickup has not cleared the corner dustbin for 3 days, causing garbage to spill across half the street.',
      dynamic_details: {
        wasteScale: 'Single Community Bin Overflow',
        collectionDelay: '2–3 Days',
      },
      status: 'repair_in_progress',
      priority: 'high',
      latitude: 26.1086,
      longitude: 85.3842,
      accuracy: 9.1,
      ward_id: wards[5].id,
      ward_name: wards[5].ward_name,
      city: 'Muzaffarpur',
      address: 'Ward 14 · Kazi Mohammadpur Crossing, Muzaffarpur',
      photo_url: '/bihar_water_heritage.jpg',
      assigned_team_id: field_teams[2].id,
      assigned_team_name: field_teams[2].name,
      assigned_member_id: team_members[0].id,
      assigned_member_name: team_members[0].name,
      assignment_deadline: new Date(Date.now() + 4 * 3600_000).toISOString(),
      assignment_instructions: 'Deploy tipper truck and sanitation squad; apply bleaching lime powder around the vat perimeter.',
      assigned_by_name: 'Er. Rajeshwar Prasad',
      ai_status: 'verified',
      ai_confidence: 91.6,
      ai_summary: 'Municipal waste container capacity exceeded with roadside spillover verified.',
      ai_recommendation: 'Dispatch compactor vehicle and perform post-clearance lime dusting.',
      ai_evidence: ['Overflowing municipal bin', 'Roadside solid waste accumulation'],
      submitted_at: sixHoursAgo,
      created_at: sixHoursAgo,
      updated_at: oneHourAgo,
      verified_at: sixHoursAgo,
      assigned_at: threeHoursAgo,
      started_at: oneHourAgo,
    },
    // 5. PUBLIC HEALTH
    {
      id: '55555555-5555-4555-8555-555555555507',
      report_number: 'JS-24841',
      citizen_id: profiles[0].id,
      category: 'public_health',
      department: 'Municipal Public Health & Vector Control',
      issue_type: 'mosquito_breeding',
      title: 'Stagnant drain water and severe mosquito breeding near Ward 8 School',
      description: 'Blocked stormwater channel has created a 40-meter stagnant pool behind the primary school, causing a surge in dengue mosquito breeding.',
      dynamic_details: {
        healthHazardType: 'Stagnant Water / Mosquito Breeding',
        affectedHouseholds: 'High-Density Public Zone (100+)',
      },
      status: 'submitted',
      priority: 'high',
      latitude: 26.1254,
      longitude: 85.3895,
      accuracy: 8.0,
      ward_id: wards[1].id,
      ward_name: wards[1].ward_name,
      city: 'Muzaffarpur',
      address: 'Ward 8 · Behind Middle School, Saraiyaganj, Muzaffarpur',
      photo_url: '/bihar_water_heritage.jpg',
      ai_status: 'verified',
      ai_confidence: 90.4,
      ai_summary: 'Stagnant surface water accumulation adjacent to educational building verified.',
      ai_recommendation: 'Schedule thermal fogging, Temephos larvicidal spray, and drain desilting.',
      ai_evidence: ['Stagnant water pool', 'Blocked drainage channel'],
      submitted_at: oneHourAgo,
      created_at: oneHourAgo,
      updated_at: oneHourAgo,
    },
    // 6. INFRASTRUCTURE
    {
      id: '55555555-5555-4555-8555-555555555508',
      report_number: 'JS-24844',
      citizen_id: profiles[0].id,
      category: 'infrastructure',
      department: 'Civil Works & Municipal Infrastructure',
      issue_type: 'broken_footpaths',
      title: 'Collapsed concrete drain slab on pedestrian footpath at Pokhraira',
      description: 'Two precast concrete slabs covering the roadside stormwater culvert have caved in, leaving a dangerous open gap on the pedestrian walkway.',
      dynamic_details: {
        structuralCondition: 'Open Manhole / Slab Collapsed',
        facilityName: 'Station Road Pedestrian Footpath',
      },
      status: 'team_assigned',
      priority: 'high',
      latitude: 26.1202,
      longitude: 85.3918,
      accuracy: 6.8,
      ward_id: wards[4].id,
      ward_name: wards[4].ward_name,
      city: 'Muzaffarpur',
      address: 'Ward 12 · Station Road East Footpath, Muzaffarpur',
      photo_url: '/bihar_water_heritage.jpg',
      assigned_team_id: field_teams[1].id,
      assigned_team_name: field_teams[1].name,
      assigned_member_id: team_members[1].id,
      assigned_member_name: team_members[1].name,
      assignment_deadline: new Date(Date.now() + 24 * 3600_000).toISOString(),
      assignment_instructions: 'Install safetyreflective barricades immediately and replace with heavy-duty RCC culvert slab.',
      assigned_by_name: 'Er. Rajeshwar Prasad',
      ai_status: 'verified',
      ai_confidence: 93.9,
      ai_summary: 'Fractured RCC footpath slab over open municipal drain verified.',
      ai_recommendation: 'Install temporary safety barrier and replace precast RCC slab.',
      ai_evidence: ['Broken concrete culvert cover', 'Pedestrian walkway hazard'],
      submitted_at: oneDayAgo,
      created_at: oneDayAgo,
      updated_at: threeHoursAgo,
      verified_at: oneDayAgo,
      assigned_at: threeHoursAgo,
    },
    // 7. PARKS & ENVIRONMENT
    {
      id: '55555555-5555-4555-8555-555555555509',
      report_number: 'JS-24847',
      citizen_id: profiles[0].id,
      category: 'parks_environment',
      department: 'Urban Forestry, Parks & Environment Cell',
      issue_type: 'fallen_trees',
      title: 'Large gulmohar branch fallen across Jubba Sahni Park walkway',
      description: 'Last night’s windstorm snapped a heavy tree limb blocking the main jogging track and damaging the park perimeter fence.',
      dynamic_details: {
        environmentalCondition: 'Fallen Tree Blocking Road / Power Line',
        parkName: 'Jubba Sahni Park, Mithanpura',
      },
      status: 'resolved',
      priority: 'medium',
      latitude: 26.1135,
      longitude: 85.3982,
      accuracy: 7.5,
      ward_id: wards[3].id,
      ward_name: wards[3].ward_name,
      city: 'Muzaffarpur',
      address: 'Ward 11 · Jubba Sahni Park Gate 2, Mithanpura, Muzaffarpur',
      photo_url: '/bihar_water_heritage.jpg',
      assigned_team_id: field_teams[2].id,
      assigned_team_name: field_teams[2].name,
      assigned_member_id: team_members[1].id,
      assigned_member_name: team_members[1].name,
      completion_notes: 'Sectioned fallen branch with chainsaw, cleared pedestrian track, and restored ornamental iron fencing.',
      repair_notes: 'Sectioned fallen branch with chainsaw, cleared pedestrian track, and restored ornamental iron fencing.',
      ai_status: 'verified',
      ai_confidence: 94.7,
      ai_summary: 'Uprooted tree limb obstructing paved park pathway verified.',
      ai_recommendation: 'Dispatch Urban Forestry pruning crew with chainsaw and green-waste loader.',
      ai_evidence: ['Fallen tree branch on walkway', 'Park railing impact'],
      submitted_at: twoDaysAgo,
      created_at: twoDaysAgo,
      updated_at: sixHoursAgo,
      verified_at: oneDayAgo,
      assigned_at: oneDayAgo,
      started_at: oneDayAgo,
      completed_at: sixHoursAgo,
      resolved_at: sixHoursAgo,
    },
    // 8. OTHER CIVIC ISSUES
    {
      id: '55555555-5555-4555-8555-555555555510',
      report_number: 'JS-24850',
      citizen_id: profiles[0].id,
      category: 'other_civic',
      department: 'Central Municipal Grievance Cell',
      issue_type: 'noise_nuisance',
      title: 'Damaged roadside hoarding frame leaning dangerously near Tower Chowk',
      description: 'Rusted iron billboard frame is tilting over the public sidewalk and vibrating in the wind, posing a risk to pedestrians below.',
      dynamic_details: {
        customIssueTopic: 'Unstable Commercial Hoarding Structure',
        publicImpact: 'Immediate Safety Concern',
      },
      status: 'location_verified',
      priority: 'high',
      latitude: 26.1232,
      longitude: 85.3905,
      accuracy: 6.2,
      ward_id: wards[2].id,
      ward_name: wards[2].ward_name,
      city: 'Muzaffarpur',
      address: 'Ward 9 · Tower Chowk Link Road, Muzaffarpur',
      photo_url: '/bihar_water_heritage.jpg',
      ai_status: 'verified',
      ai_confidence: 88.9,
      ai_summary: 'Tilted structural steel hoarding frame overhanging public pedestrian corridor verified.',
      ai_recommendation: 'Dispatch municipal enforcement & crane unit to dismantle unsafe hoarding.',
      ai_evidence: ['Tilted steel frame', 'Public sidewalk overhang'],
      submitted_at: threeHoursAgo,
      created_at: threeHoursAgo,
      updated_at: oneHourAgo,
      verified_at: oneHourAgo,
    },
  ];

  const report_status_history = [
    {
      id: '66666666-6666-4666-8666-666666666601',
      report_id: reports[0].id,
      from_status: null,
      to_status: 'submitted',
      changed_by: profiles[0].id,
      reason: 'Citizen submitted geo-tagged report with evidence photos.',
      created_at: oneDayAgo,
    },
    {
      id: '66666666-6666-4666-8666-666666666602',
      report_id: reports[0].id,
      from_status: 'submitted',
      to_status: 'location_verified',
      changed_by: profiles[1].id,
      reason: 'GIS Ward 12 boundary and AI photo evidence verified.',
      created_at: oneDayAgo,
    },
    {
      id: '66666666-6666-4666-8666-666666666603',
      report_id: reports[0].id,
      from_status: 'location_verified',
      to_status: 'team_assigned',
      changed_by: profiles[1].id,
      reason: 'Assigned to Team Alpha (Rapid Repair) · Vikramaditya Singh.',
      created_at: threeHoursAgo,
    },
    {
      id: '66666666-6666-4666-8666-666666666604',
      report_id: reports[0].id,
      from_status: 'team_assigned',
      to_status: 'repair_in_progress',
      changed_by: profiles[2].id,
      reason: 'Field crew on site; valve SV-12B isolated and excavation started.',
      created_at: oneHourAgo,
    },
  ];

  const report_work_updates = [
    {
      id: '77777777-7777-4777-8777-777777777701',
      report_id: reports[0].id,
      team_member_id: team_members[0].id,
      team_member_name: team_members[0].name,
      update_type: 'work_started',
      message: 'Reached Pokhraira Chowk site, cordoned off road lane, and isolated feeder valve SV-12B.',
      photo_url: '/bihar_water_heritage.jpg',
      created_at: oneHourAgo,
    },
  ];

  const water_notices = [
    {
      id: '88888888-8888-4888-8888-888888888801',
      title: 'Scheduled Pipeline Maintenance in Ward 12 (Pokhraira Central)',
      description: 'Main feeder valve replacement and pressure testing near Station Road. Residents are advised to store adequate drinking water prior to the maintenance window.',
      time_window: 'Today, 2:00 PM – 5:00 PM',
      severity: 'warning',
      ward_id: wards[4].id,
      is_active: true,
      published_by: profiles[1].id,
      created_at: threeHoursAgo,
    },
    {
      id: '88888888-8888-4888-8888-888888888802',
      title: 'Water Quality & Chlorination Drive — Wards 8 & 9',
      description: 'Municipal mobile laboratory teams are conducting residual chlorine and turbidity sampling across Saraiyaganj and Sutapatti overhead reservoirs.',
      time_window: 'Tomorrow, 9:00 AM – 1:00 PM',
      severity: 'info',
      ward_id: wards[1].id,
      is_active: true,
      published_by: profiles[1].id,
      created_at: oneDayAgo,
    },
    {
      id: '88888888-8888-4888-8888-888888888803',
      title: '24x7 Pressurized Supply Restored in Ward 11 (Mithanpura)',
      description: 'Following booster pump calibration and standpost valve repairs, normal pressurized water supply has been fully restored.',
      time_window: 'Active Now',
      severity: 'success',
      ward_id: wards[3].id,
      is_active: true,
      published_by: profiles[1].id,
      created_at: twoDaysAgo,
    },
  ];

  const notifications = [
    {
      id: '99999999-9999-4999-8999-999999999901',
      user_id: profiles[0].id,
      report_id: reports[0].id,
      title: 'Field Crew Dispatched — JS-24819',
      message: 'Team Alpha (Rapid Repair) has started repair work on your pipeline leakage report in Ward 12.',
      type: 'report_status',
      is_read: false,
      created_at: oneHourAgo,
    },
    {
      id: '99999999-9999-4999-8999-999999999902',
      user_id: profiles[2].id,
      report_id: reports[1].id,
      title: 'New Assignment: JS-24825',
      message: 'Turbid and brownish tap water in Saraiyaganj North (Ward 8). Priority: High.',
      type: 'assignment',
      is_read: false,
      created_at: oneHourAgo,
    },
    {
      id: '99999999-9999-4999-8999-999999999903',
      user_id: profiles[1].id,
      report_id: reports[0].id,
      title: 'Critical Leak Alert — Ward 12',
      message: 'AI Vision verified critical pipeline rupture JS-24819 with 94.2% confidence.',
      type: 'alert',
      is_read: false,
      created_at: threeHoursAgo,
    },
  ];

  return {
    wards,
    profiles,
    field_teams,
    team_members,
    reports,
    report_status_history,
    report_photos: [],
    report_work_updates,
    team_assignments: [
      {
        id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1',
        report_id: reports[0].id,
        team_id: field_teams[0].id,
        assigned_by: profiles[1].id,
        status: 'in_progress',
        notes: reports[0].assignment_instructions,
        assigned_at: threeHoursAgo,
      },
      {
        id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2',
        report_id: reports[1].id,
        team_id: field_teams[0].id,
        assigned_by: profiles[1].id,
        status: 'assigned',
        notes: reports[1].assignment_instructions,
        assigned_at: oneHourAgo,
      },
      {
        id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3',
        report_id: reports[3].id,
        team_id: field_teams[1].id,
        assigned_by: profiles[1].id,
        status: 'assigned',
        notes: reports[3].assignment_instructions,
        assigned_at: threeHoursAgo,
      },
      {
        id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4',
        report_id: reports[5].id,
        team_id: field_teams[2].id,
        assigned_by: profiles[1].id,
        status: 'in_progress',
        notes: reports[5].assignment_instructions,
        assigned_at: threeHoursAgo,
      },
    ],
    water_notices,
    notifications,
    audit_logs: [
      {
        id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1',
        user_id: profiles[1].id,
        action: 'ASSIGN_REPORT',
        entity_type: 'REPORT',
        entity_id: reports[0].id,
        metadata: { report_number: 'JS-24819', team: 'Team Alpha (Rapid Repair)' },
        created_at: threeHoursAgo,
      },
    ],
    ai_analyses: [
      {
        id: 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1',
        report_id: reports[0].id,
        status: 'verified',
        confidence: 94.2,
        summary: reports[0].ai_summary,
        recommendation: reports[0].ai_recommendation,
        evidence: reports[0].ai_evidence,
        created_at: oneDayAgo,
      },
    ],
    system_settings: [
      {
        id: 'ai_verification',
        key: 'ai_verification',
        key_name: 'ai_verification_config',
        value: {
          confidence_threshold: 85,
          auto_escalate: true,
          model: 'gemini-2.5-flash',
        },
        description: 'AI verification threshold and escalation settings',
        updated_at: twoDaysAgo,
      },
    ],
  };
};

let memoryStore: MockStore | null = null;
const authListeners = new Set<(event: string, session: any) => void>();
const realtimeListeners = new Map<string, Set<(payload: any) => void>>();
const blobUrlStore = new Map<string, string>();

const loadStore = (): MockStore => {
  if (memoryStore) return memoryStore;
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        memoryStore = JSON.parse(raw) as MockStore;
        return memoryStore;
      }
      // Migrate any custom reports created in v1 store so no water reports are lost
      const legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw) {
        const legacyStore = JSON.parse(legacyRaw) as MockStore;
        const freshStore = createInitialMockStore();
        const freshIds = new Set(freshStore.reports.map((r) => r.id));
        const customLegacyReports = (legacyStore.reports || [])
          .filter((r) => !freshIds.has(r.id))
          .map((r) => ({
            category: 'water',
            department: 'Water Supply & Drainage Division',
            ...r,
          }));
        freshStore.reports = [...customLegacyReports, ...freshStore.reports];
        memoryStore = freshStore;
        saveStore(memoryStore);
        return memoryStore;
      }
    } catch {
      // ignore localStorage read errors
    }
  }
  memoryStore = createInitialMockStore();
  saveStore(memoryStore);
  return memoryStore;
};

const saveStore = (store: MockStore, changedTable?: string, eventType: 'INSERT' | 'UPDATE' | 'DELETE' = 'UPDATE', record?: any) => {
  memoryStore = store;
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // ignore quota errors
    }
  }
  if (changedTable && realtimeListeners.has(changedTable)) {
    const callbacks = realtimeListeners.get(changedTable)!;
    callbacks.forEach((cb) => {
      try {
        cb({ eventType, table: changedTable, new: record || {}, old: {} });
      } catch {
        // ignore listener error
      }
    });
  }
};

const makeUuid = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

const loadSession = (): any | null => {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(SESSION_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
  }
  return null;
};

let currentSession: any | null = loadSession();

const saveSession = (session: any | null, event = 'SIGNED_IN') => {
  currentSession = session;
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      if (session) {
        window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      } else {
        window.localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // ignore
    }
  }
  authListeners.forEach((cb) => {
    try {
      cb(event, session);
    } catch {
      // ignore
    }
  });
};

const enrichRow = (table: string, row: any, store: MockStore) => {
  if (!row) return row;
  if (table === 'water_notices') {
    const ward = store.wards.find((w) => w.id === row.ward_id) || null;
    return {
      ...row,
      ward: ward ? { ward_name: ward.ward_name, ward_number: ward.ward_number } : null,
    };
  }
  return { ...row };
};

class MockQueryBuilder {
  private table: keyof MockStore;
  private op: 'select' | 'insert' | 'update' | 'upsert' | 'delete' = 'select';
  private payload: any = null;
  private filters: Array<(row: any) => boolean> = [];
  private sortField: string | null = null;
  private sortAsc = true;
  private limitCount: number | null = null;
  private singleMode: 'none' | 'single' | 'maybeSingle' = 'none';

  constructor(table: string) {
    this.table = table as keyof MockStore;
  }

  select(_columns = '*') {
    return this;
  }

  insert(values: any) {
    this.op = 'insert';
    this.payload = values;
    return this;
  }

  update(values: any) {
    this.op = 'update';
    this.payload = values;
    return this;
  }

  upsert(values: any, _options?: any) {
    this.op = 'upsert';
    this.payload = values;
    return this;
  }

  delete() {
    this.op = 'delete';
    return this;
  }

  eq(field: string, value: any) {
    this.filters.push((row) => String(row?.[field] ?? '') === String(value ?? ''));
    return this;
  }

  neq(field: string, value: any) {
    this.filters.push((row) => String(row?.[field] ?? '') !== String(value ?? ''));
    return this;
  }

  in(field: string, values: any[]) {
    const set = new Set((values || []).map((v) => String(v)));
    this.filters.push((row) => set.has(String(row?.[field] ?? '')));
    return this;
  }

  gte(field: string, value: any) {
    this.filters.push((row) => String(row?.[field] ?? '') >= String(value ?? ''));
    return this;
  }

  lte(field: string, value: any) {
    this.filters.push((row) => String(row?.[field] ?? '') <= String(value ?? ''));
    return this;
  }

  gt(field: string, value: any) {
    this.filters.push((row) => String(row?.[field] ?? '') > String(value ?? ''));
    return this;
  }

  lt(field: string, value: any) {
    this.filters.push((row) => String(row?.[field] ?? '') < String(value ?? ''));
    return this;
  }

  ilike(field: string, pattern: string) {
    const clean = String(pattern ?? '').replace(/%/g, '').toLowerCase();
    this.filters.push((row) => String(row?.[field] ?? '').toLowerCase().includes(clean));
    return this;
  }

  not(field: string, operator: string, value: any) {
    if (operator === 'is' && value === null) {
      this.filters.push((row) => row?.[field] !== null && row?.[field] !== undefined);
    } else if (operator === 'eq') {
      this.filters.push((row) => row?.[field] !== value);
    }
    return this;
  }

  or(expr: string) {
    const clauses = expr.split(',').map((part) => part.trim()).filter(Boolean);
    this.filters.push((row) =>
      clauses.some((clause) => {
        const match = clause.match(/^([a-zA-Z0-9_]+)\.eq\.(.+)$/);
        if (!match) return false;
        const [, field, val] = match;
        return String(row?.[field] ?? '') === String(val);
      })
    );
    return this;
  }

  order(field: string, options?: { ascending?: boolean }) {
    this.sortField = field;
    this.sortAsc = options?.ascending ?? true;
    return this;
  }

  limit(count: number) {
    this.limitCount = count;
    return this;
  }

  single() {
    this.singleMode = 'single';
    return this;
  }

  maybeSingle() {
    this.singleMode = 'maybeSingle';
    return this;
  }

  private execute(): { data: any; error: any } {
    const store = loadStore();
    const list: any[] = (store[this.table] as any[]) || [];

    if (this.op === 'insert') {
      const items = Array.isArray(this.payload) ? this.payload : [this.payload];
      const now = new Date().toISOString();
      const inserted = items.map((item) => {
        const record: any = {
          id: item.id || makeUuid(),
          created_at: item.created_at || now,
          updated_at: item.updated_at || now,
          ...item,
        };
        if (this.table === 'reports' && !record.submitted_at) {
          record.submitted_at = now;
        }
        if (this.table === 'notifications' && record.is_read === undefined) {
          record.is_read = false;
        }
        if (this.table === 'field_teams' && !record.status) {
          record.status = 'available';
        }
        list.unshift(record);
        return enrichRow(this.table, record, store);
      });
      store[this.table] = list;
      saveStore(store, this.table, 'INSERT', inserted[0]);
      const data = this.singleMode !== 'none' ? inserted[0] ?? null : inserted;
      return { data, error: null };
    }

    if (this.op === 'upsert') {
      const items = Array.isArray(this.payload) ? this.payload : [this.payload];
      const now = new Date().toISOString();
      const upserted = items.map((item) => {
        const idx = list.findIndex((r) => (item.id && r.id === item.id) || (item.email && r.email === item.email));
        if (idx >= 0) {
          list[idx] = { ...list[idx], ...item, updated_at: now };
          return enrichRow(this.table, list[idx], store);
        }
        const created = { id: item.id || makeUuid(), created_at: now, updated_at: now, ...item };
        list.unshift(created);
        return enrichRow(this.table, created, store);
      });
      store[this.table] = list;
      saveStore(store, this.table, 'UPDATE', upserted[0]);
      const data = this.singleMode !== 'none' ? upserted[0] ?? null : upserted;
      return { data, error: null };
    }

    if (this.op === 'update') {
      const matched: any[] = [];
      const now = new Date().toISOString();
      for (let i = 0; i < list.length; i++) {
        if (this.filters.every((fn) => fn(list[i]))) {
          const prevStatus = list[i].status;
          list[i] = { ...list[i], ...this.payload, updated_at: now };
          if (this.table === 'reports' && this.payload.status && this.payload.status !== prevStatus) {
            store.report_status_history.push({
              id: makeUuid(),
              report_id: list[i].id,
              from_status: prevStatus,
              to_status: this.payload.status,
              changed_by: currentSession?.user?.id || null,
              reason: `Status updated to ${String(this.payload.status).replace(/_/g, ' ')}.`,
              created_at: now,
            });
          }
          matched.push(enrichRow(this.table, list[i], store));
        }
      }
      store[this.table] = list;
      saveStore(store, this.table, 'UPDATE', matched[0]);
      const data = this.singleMode !== 'none' ? matched[0] ?? null : matched;
      return { data, error: null };
    }

    if (this.op === 'delete') {
      const removed: any[] = [];
      const remaining: any[] = [];
      for (const row of list) {
        if (this.filters.every((fn) => fn(row))) {
          removed.push(row);
        } else {
          remaining.push(row);
        }
      }
      store[this.table] = remaining;
      saveStore(store, this.table, 'DELETE', removed[0]);
      const data = this.singleMode !== 'none' ? removed[0] ?? null : removed;
      return { data, error: null };
    }

    // SELECT
    let results = list.filter((row) => this.filters.every((fn) => fn(row))).map((row) => enrichRow(this.table, row, store));

    if (this.sortField) {
      const field = this.sortField;
      const dir = this.sortAsc ? 1 : -1;
      results.sort((a, b) => {
        const av = a?.[field] ?? '';
        const bv = b?.[field] ?? '';
        if (av < bv) return -1 * dir;
        if (av > bv) return 1 * dir;
        return 0;
      });
    }

    if (this.limitCount !== null) {
      results = results.slice(0, this.limitCount);
    }

    if (this.singleMode === 'single') {
      if (results.length === 0) {
        return { data: null, error: { message: 'Row not found', code: 'PGRST116' } };
      }
      return { data: results[0], error: null };
    }

    if (this.singleMode === 'maybeSingle') {
      return { data: results[0] ?? null, error: null };
    }

    return { data: results, error: null };
  }

  then<TResult1 = { data: any; error: any }, TResult2 = never>(
    onfulfilled?: ((value: { data: any; error: any }) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return Promise.resolve(this.execute()).then(onfulfilled, onrejected);
  }
}

const createMockSupabaseClient = () => {
  const resolveOrCreateUserAndProfile = (email: string, roleHint?: string, fullName?: string) => {
    const store = loadStore();
    const cleanEmail = email.trim().toLowerCase();
    let profile = store.profiles.find((p) => p.email.toLowerCase() === cleanEmail);

    if (!profile) {
      // Determine role from email or hint
      const inferredRole = roleHint
        ? roleHint
        : cleanEmail.includes('admin') || cleanEmail.includes('officer')
          ? 'MUNICIPAL_ADMIN'
          : cleanEmail.includes('team') || cleanEmail.includes('field')
            ? 'FIELD_TEAM'
            : 'CITIZEN';

      const id = makeUuid();
      profile = {
        id,
        full_name: fullName || cleanEmail.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        email: cleanEmail,
        phone: '+91 94310 00000',
        role: inferredRole,
        ward_id: store.wards[4]?.id || null,
        ward_name: store.wards[4]?.ward_name || 'Ward 12 - Pokhraira Central',
        city: 'Muzaffarpur',
        preferred_language: 'en',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      store.profiles.push(profile);

      if (inferredRole === 'FIELD_TEAM') {
        const existingMember = store.team_members.find((m) => m.email.toLowerCase() === cleanEmail);
        if (!existingMember) {
          store.team_members.push({
            id: makeUuid(),
            team_id: store.field_teams[0]?.id,
            user_id: id,
            profile_id: id,
            name: profile.full_name,
            email: cleanEmail,
            phone: '+91 94318 55299',
            role: 'Field Operations Technician',
            designation: 'Field Operations Technician',
            department: 'Rapid Leakage Response Unit',
            assigned_area: 'Ward 12 - Pokhraira Central',
            ward: '12',
            team_name: store.field_teams[0]?.name || 'Team Alpha (Rapid Repair)',
            status: 'active',
            responsibilities: 'Field inspection and pipeline maintenance.',
            assigned_reports_count: 1,
            completed_reports_count: 0,
            last_activity_at: new Date().toISOString(),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
        }
      }
      saveStore(store);
    }

    const user = {
      id: profile.id,
      email: profile.email,
      role: 'authenticated',
      user_metadata: {
        full_name: profile.full_name,
        role: profile.role,
      },
      app_metadata: { provider: 'email' },
      aud: 'authenticated',
      created_at: profile.created_at,
    };

    const session = {
      access_token: `mock-jwt-${profile.id}`,
      refresh_token: `mock-refresh-${profile.id}`,
      expires_in: 86400,
      token_type: 'bearer',
      user,
    };

    return { user, profile, session };
  };

  return {
    from: (table: string) => new MockQueryBuilder(table),
    rpc: async (fnName: string, params?: Record<string, any>) => {
      const store = loadStore();
      if (fnName === 'get_ward_centers') {
        return {
          data: store.wards.map((w) => ({
            id: w.id,
            ward_number: w.ward_number,
            ward_name: w.ward_name,
            city: w.city,
            latitude: w.latitude,
            longitude: w.longitude,
          })),
          error: null,
        };
      }
      if (fnName === 'get_ward_by_coordinates') {
        const lat = Number(params?.lat ?? 26.1197);
        const lon = Number(params?.lon ?? 85.391);
        let closest = store.wards[0];
        let minDist = Infinity;
        for (const w of store.wards) {
          const d = Math.hypot((w.latitude || 26.1197) - lat, (w.longitude || 85.391) - lon);
          if (d < minDist) {
            minDist = d;
            closest = w;
          }
        }
        return {
          data: closest
            ? [
                {
                  ward_id: closest.id,
                  ward_number: closest.ward_number,
                  ward_name: closest.ward_name,
                  city: closest.city,
                },
              ]
            : [],
          error: null,
        };
      }
      if (fnName === 'sync_team_assignment_status') {
        const reportId = params?.p_report_id;
        const status = params?.p_status;
        if (reportId && status) {
          store.team_assignments = store.team_assignments.map((a) =>
            a.report_id === reportId ? { ...a, status } : a
          );
          saveStore(store, 'team_assignments', 'UPDATE');
        }
        return { data: null, error: null };
      }
      return { data: null, error: null };
    },
    auth: {
      getSession: async () => ({
        data: { session: currentSession },
        error: null,
      }),
      getUser: async (token?: string) => {
        if (token && token.startsWith('mock-jwt-')) {
          const userId = token.replace('mock-jwt-', '');
          const store = loadStore();
          const profile = store.profiles.find((p) => p.id === userId);
          if (profile) {
            return {
              data: {
                user: {
                  id: profile.id,
                  email: profile.email,
                  user_metadata: { full_name: profile.full_name, role: profile.role },
                },
              },
              error: null,
            };
          }
        }
        return {
          data: { user: currentSession?.user ?? null },
          error: null,
        };
      },
      signInWithOtp: async ({ email }: { email: string }) => {
        if (!email || !email.includes('@')) {
          return { data: { user: null, session: null }, error: { message: 'Invalid email address.' } };
        }
        return { data: { user: null, session: null }, error: null };
      },
      verifyOtp: async ({ email, token }: { email: string; token: string; type?: string }) => {
        if (!token || token.trim().length < 4) {
          return { data: { user: null, session: null }, error: { message: 'Please enter a valid verification code.' } };
        }
        const { user, session } = resolveOrCreateUserAndProfile(email, 'CITIZEN');
        saveSession(session, 'SIGNED_IN');
        return { data: { user, session }, error: null };
      },
      signInWithPassword: async ({ email, password }: { email: string; password: string }) => {
        if (!email || !password) {
          return { data: { user: null, session: null }, error: { message: 'Email and password are required.' } };
        }
        const { user, session } = resolveOrCreateUserAndProfile(email);
        saveSession(session, 'SIGNED_IN');
        return { data: { user, session }, error: null };
      },
      updateUser: async ({ password, data }: { password?: string; data?: any }) => {
        if (password && password.length < 6) {
          return { data: { user: null }, error: { message: 'Password must be at least 6 characters.' } };
        }
        if (currentSession?.user && data) {
          currentSession.user.user_metadata = { ...currentSession.user.user_metadata, ...data };
          saveSession(currentSession, 'USER_UPDATED');
        }
        return { data: { user: currentSession?.user ?? null }, error: null };
      },
      resetPasswordForEmail: async (_email: string) => ({
        data: {},
        error: null,
      }),
      signOut: async () => {
        saveSession(null, 'SIGNED_OUT');
        return { error: null };
      },
      onAuthStateChange: (callback: (event: string, session: any) => void) => {
        authListeners.add(callback);
        return {
          data: {
            subscription: {
              unsubscribe: () => {
                authListeners.delete(callback);
              },
            },
          },
        };
      },
      admin: {
        createUser: async ({ email, user_metadata }: any) => {
          const { user } = resolveOrCreateUserAndProfile(
            email,
            user_metadata?.role || 'FIELD_TEAM',
            user_metadata?.full_name
          );
          return { data: { user }, error: null };
        },
        deleteUser: async (_userId: string) => ({ data: {}, error: null }),
      },
    },
    storage: {
      from: (_bucket: string) => ({
        upload: async (path: string, file: Blob | File) => {
          let url = '/bihar_water_heritage.jpg';
          if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function' && file instanceof Blob) {
            try {
              url = URL.createObjectURL(file);
            } catch {
              url = '/bihar_water_heritage.jpg';
            }
          }
          blobUrlStore.set(path, url);
          return { data: { path }, error: null };
        },
        createSignedUrl: async (path: string, _expiresIn: number) => {
          if (!path) return { data: { signedUrl: '' }, error: null };
          if (/^https?:\/\//i.test(path) || path.startsWith('/') || path.startsWith('blob:') || path.startsWith('data:')) {
            return { data: { signedUrl: path }, error: null };
          }
          const url = blobUrlStore.get(path) || '/bihar_water_heritage.jpg';
          return { data: { signedUrl: url }, error: null };
        },
        getPublicUrl: (path: string) => ({
          data: { publicUrl: blobUrlStore.get(path) || path || '/bihar_water_heritage.jpg' },
        }),
        list: async (_dir?: string) => ({ data: [], error: null }),
        remove: async (_paths: string[]) => ({ data: [], error: null }),
      }),
    },
    functions: {
      invoke: async (fnName: string, options?: { body?: any }) => {
        if (fnName === 'analyze-report') {
          const reportId = options?.body?.reportId;
          const store = loadStore();
          const idx = store.reports.findIndex((r) => r.id === reportId);
          if (idx >= 0) {
            store.reports[idx] = {
              ...store.reports[idx],
              ai_status: 'verified',
              ai_confidence: 92.8,
              ai_summary: 'AI computer vision verified water infrastructure issue from geo-stamped field evidence.',
              ai_recommendation: 'Assign municipal rapid response team for ward inspection.',
              ai_evidence: ['Geo-tagged evidence stamp verified', 'Water infrastructure anomaly detected'],
            };
            saveStore(store, 'reports', 'UPDATE', store.reports[idx]);
          }
          return {
            data: {
              success: true,
              status: 'verified',
              confidence: 92.8,
            },
            error: null,
          };
        }
        return { data: { success: true }, error: null };
      },
    },
    channel: (name: string) => {
      const table = name.replace(/^public:/, '').split(':')[0];
      let registeredCallback: ((payload: any) => void) | null = null;
      const channelObj = {
        table,
        on: (_type: string, filterObj: any, callback: (payload: any) => void) => {
          const targetTable = filterObj?.table || table;
          registeredCallback = callback;
          if (!realtimeListeners.has(targetTable)) {
            realtimeListeners.set(targetTable, new Set());
          }
          realtimeListeners.get(targetTable)!.add(callback);
          return channelObj;
        },
        subscribe: () => channelObj,
        _unsubscribe: () => {
          if (registeredCallback && realtimeListeners.has(table)) {
            realtimeListeners.get(table)!.delete(registeredCallback);
          }
        },
      };
      return channelObj;
    },
    removeChannel: (channelObj: any) => {
      if (channelObj && typeof channelObj._unsubscribe === 'function') {
        channelObj._unsubscribe();
      }
    },
  };
};

export const supabase: any = hasLiveSupabaseCredentials
  ? createClient(rawUrl!, rawAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    })
  : createMockSupabaseClient();
