SET LOCAL lock_timeout = '4s';
-- Pending transfers are restricted to the authenticated school and class.
CREATE TABLE public.transferees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id varchar(6) NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  class_section_id uuid NOT NULL,
  teacher_id integer NOT NULL,
  start_year integer NOT NULL,
  lrn varchar(12),
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  revision integer NOT NULL DEFAULT 0,
  accepted_at timestamp(3),
  created_at timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT transferees_class_section_id_teacher_id_fkey
    FOREIGN KEY (class_section_id, teacher_id) REFERENCES public.class_sections(id, teacher_id) ON DELETE CASCADE,
  CONSTRAINT transferees_school_id_start_year_lrn_key UNIQUE (school_id, start_year, lrn),
  CONSTRAINT transferees_pending_details CHECK (
    (accepted_at IS NULL AND lrn IS NOT NULL AND lrn ~ '^[0-9]{10,12}$') OR
    (accepted_at IS NOT NULL AND lrn IS NULL AND details = '{}'::jsonb)
  )
);

CREATE INDEX transferees_class_section_id_teacher_id_accepted_at_idx
  ON public.transferees (class_section_id, teacher_id, accepted_at);

ALTER TABLE public.transferees ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.transferees FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.transferees TO crl_school;
CREATE POLICY school_boundary ON public.transferees TO crl_school
  USING (school_id = (SELECT current_setting('crl.school_id', true)))
  WITH CHECK (
    school_id = (SELECT current_setting('crl.school_id', true))
    AND EXISTS (
      SELECT 1 FROM public.class_sections
      JOIN public.school_years ON school_years.id = class_sections.school_year_id
      WHERE class_sections.id = transferees.class_section_id
        AND class_sections.teacher_id = transferees.teacher_id
        AND school_years.school_id = transferees.school_id
        AND school_years.start_year = transferees.start_year
    )
  );

ALTER TABLE public.session_metrics
  ADD COLUMN transfer_scoresheet jsonb NOT NULL DEFAULT '{}'::jsonb;
