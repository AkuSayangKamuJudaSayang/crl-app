SET LOCAL lock_timeout = '4s';

ALTER TABLE public.learners ADD COLUMN is_transferee boolean NOT NULL DEFAULT false;

ALTER TABLE public.transferees
  ADD COLUMN submitted_roster_version integer,
  ADD COLUMN approved_by_id integer,
  ADD COLUMN enrolled_learner_id integer REFERENCES public.learners(id) ON DELETE SET NULL,
  ADD CONSTRAINT transferees_teacher_approval_check CHECK (
    submitted_roster_version IS NULL OR accepted_at IS NULL OR approved_by_id IS NOT NULL
  );

CREATE INDEX transferees_enrolled_learner_id_idx ON public.transferees (enrolled_learner_id);

-- Retain the label on historical imports with explicit previous-school evidence.
UPDATE public.learners AS learner
SET is_transferee = true
WHERE EXISTS (
  SELECT 1 FROM public.assessment_sessions AS session
  JOIN public.session_metrics AS metrics ON metrics.session_id = session.id
  WHERE session.learner_id = learner.id
    AND metrics.transfer_scoresheet ->> 'source' = 'previous_school'
);
