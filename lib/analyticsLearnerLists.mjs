import { formatName, READING_PROFILE_LABELS } from './recordViewModel.mjs';

// The caller provides the same latest completed, class-scoped observations
// used by the graph. Names stay in the on-screen overlay.
export function profileLearnerLists(observations) {
  const lists = {};
  const seen = new Set();
  for (const { period, profile, learner } of observations) {
    if (!period || !learner || learner.id == null || !READING_PROFILE_LABELS.includes(profile)) continue;
    const key = `${period}:${learner.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const entry = analyticsLearner(learner);
    if (!entry) continue;
    (lists[period] ??= {});
    (lists[period][profile] ??= []).push(entry);
  }
  for (const profiles of Object.values(lists)) {
    for (const rows of Object.values(profiles)) rows.sort((a, b) => a.name.localeCompare(b.name));
  }
  return lists;
}

export function analyticsLearner(learner) {
  if (!learner || learner.id == null) return null;
  const name = formatName({
    first_name: learner.first_name ?? learner.firstName,
    last_name: learner.last_name ?? learner.lastName,
    middle_name: learner.middle_name ?? learner.middleName,
    suffix: learner.suffix,
  });
  return name ? { id: learner.id, name, section: learner.section } : null;
}
