-- ==============================================================================
-- MULTI-CATEGORY CIVIC REPORTING SYSTEM MIGRATION
-- Expands JalSetu / Civic Sync to support all 8 municipal civic categories:
-- 1. water
-- 2. roads_transport
-- 3. electricity
-- 4. sanitation
-- 5. public_health
-- 6. infrastructure
-- 7. parks_environment
-- 8. other_civic
-- ==============================================================================

-- 1. Create Civic Category Enum
DO $$ BEGIN
    CREATE TYPE civic_category_enum AS ENUM (
        'water',
        'roads_transport',
        'electricity',
        'sanitation',
        'public_health',
        'infrastructure',
        'parks_environment',
        'other_civic'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. Expand issue_type_enum with all 8-category issue types (including Other Issue per category)
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'water_other';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'potholes';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'damaged_roads';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'traffic_signals';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'blocked_roads';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'roads_other';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'power_outage';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'broken_streetlights';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'exposed_wiring';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'electricity_other';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'garbage_collection';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'overflowing_dustbins';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'dirty_public_places';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'sanitation_other';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'sanitation_hazards';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'mosquito_breeding';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'unsafe_public_conditions';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'public_health_other';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'damaged_public_buildings';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'broken_footpaths';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'damaged_public_facilities';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'infrastructure_other';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'fallen_trees';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'damaged_parks';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'pollution';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'illegal_dumping';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'parks_other';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'encroachment';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'stray_cattle';
ALTER TYPE issue_type_enum ADD VALUE IF NOT EXISTS 'noise_nuisance';

-- 3. Add category, department, and dynamic_details columns to public.reports
ALTER TABLE public.reports
    ADD COLUMN IF NOT EXISTS category civic_category_enum NOT NULL DEFAULT 'water',
    ADD COLUMN IF NOT EXISTS department VARCHAR(150),
    ADD COLUMN IF NOT EXISTS dynamic_details JSONB DEFAULT '{}'::jsonb;

-- 4. Backfill existing water reports so no existing data is lost
UPDATE public.reports
SET
    category = 'water',
    department = COALESCE(department, 'Water Supply & Drainage Division')
WHERE issue_type IN ('pipeline_leakage', 'low_pressure', 'dirty_water', 'no_water', 'broken_tap', 'water_other');

CREATE INDEX IF NOT EXISTS idx_reports_category ON public.reports(category);
CREATE INDEX IF NOT EXISTS idx_reports_category_status ON public.reports(category, status);

-- 5. Add category specialization to field_teams
ALTER TABLE public.field_teams
    ADD COLUMN IF NOT EXISTS category civic_category_enum DEFAULT 'water',
    ADD COLUMN IF NOT EXISTS department VARCHAR(150) DEFAULT 'Water Supply & Drainage Division';

-- 6. Ensure Row Level Security allows authenticated citizens and public readers to view category reports
DROP POLICY IF EXISTS "Public can view civic reports by category" ON public.reports;
CREATE POLICY "Public can view civic reports by category"
    ON public.reports
    FOR SELECT
    USING (true);
