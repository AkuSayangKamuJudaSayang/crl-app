import { READING_PROFILE_LABELS } from "../lib/recordViewModel.mjs";

export default function TeacherAnalyticsPreview({ counts, onOpen }) {
  const assessed = READING_PROFILE_LABELS.reduce((sum, label) => sum + (counts[label] || 0), 0);
  return (
    <section className="teacherAnalyticsPreview" aria-labelledby="teacher-analytics-preview">
      <div>
        <h2 id="teacher-analytics-preview">Analytics</h2>
        <p>Reading profiles from the latest completed assessment per learner.</p>
      </div>
      <ul>
        {READING_PROFILE_LABELS.map(label => (
          <li key={label}>
            <div><span>{label}</span><strong>{counts[label] || 0}</strong></div>
            <meter min={0} max={assessed || 1} value={counts[label] || 0} aria-label={label}/>
          </li>
        ))}
      </ul>
      <button type="button" className="toolbarButton" onClick={onOpen}>View analytics <span aria-hidden="true">→</span></button>
    </section>
  );
}
