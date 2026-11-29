"use client";

import { useMemo, useState } from "react";
import { learnerPeriodProfile } from "../lib/learnerPeriodResults.mjs";
import { READING_PROFILE_LABELS } from "../lib/recordViewModel.mjs";

export default function TeacherAnalyticsPreview({ learners, results, periods, onOpen }) {
  const [period, setPeriod] = useState(periods[0]);
  const { counts, assessed } = useMemo(() => {
    const counts = Object.fromEntries(READING_PROFILE_LABELS.map(label => [label, 0]));
    let assessed = 0;
    for (const learner of learners) {
      const profile = learnerPeriodProfile(results.get(String(learner.id))?.[period]);
      if (Object.hasOwn(counts, profile)) {
        counts[profile] += 1;
        assessed += 1;
      }
    }
    return { counts, assessed };
  }, [learners, results, period]);

  return (
    <section className="teacherAnalyticsPreview" aria-labelledby="teacher-analytics-preview">
      <header>
        <h2 id="teacher-analytics-preview">Analytics</h2>
        <p>Reading profiles for the selected assessment timeline.</p>
      </header>
      <div className="teacherAnalyticsDistribution">
        <div className="teacherAnalyticsPeriods" role="group" aria-label="Analytics preview assessment timeline">
          {periods.map(item => (
            <button key={item} type="button" aria-pressed={item === period} onClick={() => setPeriod(item)}>
              {item}
            </button>
          ))}
        </div>
        <ul aria-label={`${period} reading profiles`}>
          {READING_PROFILE_LABELS.map(label => (
            <li key={label}>
              <div><span>{label}</span><strong>{counts[label]}</strong></div>
              <meter min={0} max={assessed || 1} value={counts[label]} aria-label={label}/>
            </li>
          ))}
        </ul>
      </div>
      <button type="button" className="toolbarButton primaryBlueButton teacherDashboardPrimary" aria-label="View Full Analytics" onClick={onOpen}>
        View Full <span aria-hidden="true">→</span>
      </button>
    </section>
  );
}
