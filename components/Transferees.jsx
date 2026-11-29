'use client';

import { useEffect, useRef, useState } from 'react';
import ClassDialog from './ClassDialog';
import { manilaDate, readTransferScoresheet, TRANSFER_PERIODS } from '../lib/transferScoresheet.mjs';
import styles from './Transferees.module.css';

const coordinatorUrl = '/api/transferees?role=coordinator';
const emptyDraft = { classSectionId: '', lrn: '', firstName: '', middleName: '', lastName: '', suffix: '', sex: '', previousSchool: '', results: {} };
const inputFields = [
  ['lrn', 'LRN', 12, true],
  ['lastName', 'Last name', 50, true],
  ['firstName', 'First name', 50, true],
  ['middleName', 'Middle name', 50],
  ['suffix', 'Suffix', 20],
  ['previousSchool', 'Previous school', 150, true],
];
const scoreFields = [
  ['wordsRead', 'Correct words read (out of 100)', 100, true],
  ['comprehensionScore', 'Comprehension (out of 6)', 6, true],
  ['totalMiscues', 'Total miscues', 100],
  ['timerSeconds', 'Reading time (seconds)', 120, false, 1],
  ['reportedWpm', 'Correct WPM from scoresheet', 6000, false, 0, '0.01'],
];

async function request(url, { signal, body } = {}) {
  const response = await fetch(url, {
    credentials: 'same-origin', cache: 'no-store', signal,
    ...(body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Unable to load transferees.');
  return data;
}

const learnerName = row => `${row.details.lastName}, ${[row.details.firstName, row.details.middleName, row.details.suffix].filter(Boolean).join(' ')}`;
const classLabel = row => `${row.schoolYear.label} · ${row.name} · ${row.teacher.fullName}`;

function TransfereeInfo({ row }) {
  return <div className={styles.learnerInfo}>
    <h3>{learnerName(row)}</h3>
    <p>LRN {row.lrn} · {row.details.sex}</p>
    <p>{row.details.previousSchool}</p>
    <div className={styles.periodTags}>
      {Object.entries(row.details.results).map(([period, record]) => (
        <span key={period}><strong>{period}</strong> {record.profile}</span>
      ))}
      {!Object.keys(row.details.results).length && <span>No prior results entered</span>}
    </div>
  </div>;
}

function NumericScore({ name, label, maximum, required, minimum = 0, step = 1, draft, update }) {
  return <label>{label}{!required && <small>Optional</small>}
    <input type="number" inputMode={step === 1 ? 'numeric' : 'decimal'} min={minimum} max={maximum} step={step}
      value={draft[name] ?? ''} onChange={event => update(name, event.target.value)} required={required} />
  </label>;
}

function PeriodScoresheet({ period, draft, setPeriod }) {
  const update = (name, value) => setPeriod({ ...draft, [name]: value });
  const wordReading = Boolean(draft) && Number(draft.task1Score) > 0;
  const passage = wordReading && Number(draft.task1Score) + Number(draft.task2Score) > 10;
  let profile;
  if (draft) {
    try { profile = readTransferScoresheet(draft).profile; } catch {}
  }
  return <fieldset className={styles.scoreCard}>
    <legend>{period}</legend>
    <label className={styles.check}><input type="checkbox" checked={Boolean(draft)}
      onChange={event => setPeriod(event.target.checked ? {} : null)} /> Enter a completed scoresheet</label>
    {draft && <>
      <div className={styles.formGrid}>
        <label>Assessment date
          <input type="date" required max={manilaDate()} value={draft.date || ''} onChange={event => update('date', event.target.value)} />
        </label>
        <NumericScore name="task1Score" label="Letter sounds (out of 10)" maximum={10} required draft={draft} update={update} />
        {wordReading && <NumericScore name="task2Score" label="Word reading (out of 10)" maximum={10} required draft={draft} update={update} />}
        {passage && scoreFields.map(([name, label, maximum, required, minimum, step]) =>
          <NumericScore key={name} {...{ name, label, maximum, required, minimum, step, draft, update }} />)}
      </div>
      {profile && <p className={styles.preview} aria-live="polite">Reading profile <strong>{profile}</strong></p>}
    </>}
  </fieldset>;
}

function TransferEditor({ draft, classes, onChange, onSubmit, onClose, error, busy }) {
  const change = (field, value) => onChange({ ...draft, [field]: value });
  const updatePeriod = (period, entry) => {
    const results = { ...draft.results };
    if (entry) results[period] = entry;
    else delete results[period];
    change('results', results);
  };
  return <ClassDialog title={draft.id ? 'Edit transferee assignment' : 'Assign a transferee'} onClose={onClose} busy={busy} wide showClose>
    <form className={styles.form} onSubmit={event => { event.preventDefault(); void onSubmit(); }}>
      <fieldset disabled={busy} className={styles.fields}>
        <legend>Learner and class</legend>
        <div className={styles.formGrid}>
          <label className={styles.full}>School year, section and teacher
            <select value={draft.classSectionId} onChange={event => change('classSectionId', event.target.value)} required>
              <option value="" disabled>Choose an assigned section</option>
              {classes.map(row => <option value={row.id} key={row.id}>{classLabel(row)}</option>)}
            </select>
          </label>
          {inputFields.map(([name, label, length, required]) => <label key={name}>{label}
            <input value={draft[name] ?? ''} onChange={event => change(name, name === 'lrn' ? event.target.value.replace(/\D/g, '') : event.target.value)}
              inputMode={name === 'lrn' ? 'numeric' : undefined} pattern={name === 'lrn' ? '[0-9]{10,12}' : undefined}
              maxLength={length} required={required} />
          </label>)}
          <label>Sex
            <select aria-label="Sex" value={draft.sex} onChange={event => change('sex', event.target.value)} required>
              <option value="" disabled>Choose sex</option>
              <option>Female</option><option>Male</option>
            </select>
          </label>
        </div>
      </fieldset>
      <fieldset disabled={busy} className={styles.fields}>
        <legend>Previous school results</legend>
        <p>Enter the scores from the Grade 3 English CRLA scoresheet for each completed period.</p>
        <div className={styles.scoreCards}>
          {TRANSFER_PERIODS.map(period => <PeriodScoresheet key={period} period={period} draft={draft.results[period]} setPeriod={entry => updatePeriod(period, entry)} />)}
        </div>
      </fieldset>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <div className={styles.actions}>
        <button type="button" className={styles.button} onClick={onClose} disabled={busy}>Cancel</button>
        <button type="submit" className={styles.primary} disabled={busy}>{busy ? 'Saving…' : draft.id ? 'Save assignment' : 'Assign to teacher'}</button>
      </div>
    </form>
  </ClassDialog>;
}

export function CoordinatorTransferees() {
  const [data, setData] = useState(null);
  const [reading, setReading] = useState(true);
  const [draft, setDraft] = useState(null);
  const [withdraw, setWithdraw] = useState(null);
  const [error, setError] = useState('');
  const [dialogError, setDialogError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const controller = useRef(null);
  async function refresh() {
    controller.current?.abort();
    const next = new AbortController();
    controller.current = next;
    setReading(true);
    setError('');
    try {
      const loaded = await request(coordinatorUrl, { signal: next.signal });
      if (!next.signal.aborted) setData(loaded);
    } catch {
      if (!next.signal.aborted) setError('Unable to load transferees. Please try again.');
    } finally {
      if (!next.signal.aborted) setReading(false);
    }
  }
  useEffect(() => {
    void refresh();
    return () => controller.current?.abort();
  }, []);

  async function save(body) {
    if (busy) return;
    setBusy(true);
    setDialogError('');
    try {
      await request(coordinatorUrl, { body });
      setDraft(null);
      setWithdraw(null);
      setNotice(body.action === 'withdraw' ? 'Assignment withdrawn.' : 'Assignment saved.');
      await refresh();
    } catch (failure) {
      setDialogError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return <section className={styles.workspace} aria-label="Transferee assignments">
    <header className={styles.header}>
      <div><h2>Transferees</h2><p>Assign incoming learners and their previous school results to a teacher.</p></div>
      <button type="button" className={styles.primary} disabled={!data?.classes.length || reading}
        onClick={() => { setDialogError(''); setNotice(''); setDraft(emptyDraft); }}>Assign transferee</button>
    </header>
    {notice && <p role="status" className={styles.notice}>{notice}</p>}
    {error && <p role="alert" className={styles.error}>{error}</p>}
    <div className={styles.listHeading}>
      <h3>Pending assignments</h3>
      <button type="button" className={styles.button} onClick={refresh} disabled={reading || busy}>Refresh list</button>
    </div>
    {reading && <p role="status" className={styles.empty}>Loading transferees…</p>}
    {data && !reading && !data.transferees.length && <p className={styles.empty}>{data.classes.length ? 'No pending transferees.' : 'Assign a teacher to a section before adding transferees.'}</p>}
    {data?.transferees.map(row => <article className={styles.card} key={row.id}>
      <div><TransfereeInfo row={row} /><p className={styles.destination}>{classLabel(row.classSection)}</p></div>
      <div className={styles.actions}>
        <button type="button" className={styles.button} disabled={!data.classes.length || busy || reading}
          onClick={() => { setDialogError(''); setDraft({ ...row.details, id: row.id, revision: row.revision, lrn: row.lrn, classSectionId: data.classes.some(item => item.id === row.classSectionId) ? row.classSectionId : '' }); }}>Edit</button>
        <button type="button" className={styles.withdraw} disabled={busy || reading}
          onClick={() => { setDialogError(''); setWithdraw(row); }}>Withdraw</button>
      </div>
    </article>)}
    {draft && <TransferEditor draft={draft} classes={data.classes} onChange={setDraft} onSubmit={() => save(draft)}
      onClose={() => setDraft(null)} busy={busy} error={dialogError} />}
    {withdraw && <ClassDialog title="Withdraw transferee assignment?" onClose={() => setWithdraw(null)} busy={busy} showClose>
      <div className={styles.confirm}>
        <p>{learnerName(withdraw)} will be removed from the teacher’s pending list.</p>
        {dialogError && <p role="alert" className={styles.error}>{dialogError}</p>}
        <div className={styles.actions}>
          <button type="button" className={styles.button} onClick={() => setWithdraw(null)} disabled={busy}>Cancel</button>
          <button type="button" className={styles.withdraw} disabled={busy}
            onClick={() => save({ action: 'withdraw', id: withdraw.id, revision: withdraw.revision })}>{busy ? 'Withdrawing…' : 'Withdraw assignment'}</button>
        </div>
      </div>
    </ClassDialog>}
  </section>;
}

export function TeacherTransferees({ section, schoolYear, rosterVersion, offline, onAdded, onClose }) {
  const [list, setList] = useState(null);
  const [reading, setReading] = useState(!offline);
  const [adding, setAdding] = useState(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const controller = useRef(null);
  const url = `/api/transferees?section=${encodeURIComponent(section.id)}`;

  async function refresh() {
    controller.current?.abort();
    const next = new AbortController();
    controller.current = next;
    setReading(true);
    setError('');
    try {
      const data = await request(url, { signal: next.signal });
      if (!next.signal.aborted) setList(data.transferees);
    } catch (failure) {
      if (!next.signal.aborted) setError(failure.message);
    } finally {
      if (!next.signal.aborted) setReading(false);
    }
  }
  useEffect(() => {
    if (!offline) void refresh();
    else setReading(false);
    return () => controller.current?.abort();
  }, [offline, url]);

  async function add(row) {
    if (adding || offline) return;
    setAdding(row.id);
    setError('');
    setNotice('');
    try {
      await request(url, { body: { id: row.id, revision: row.revision, classSectionId: section.id, rosterVersion } });
      setList(current => current.filter(item => item.id !== row.id));
      setNotice(`${learnerName(row)} was added to the class.`);
      void onAdded();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setAdding(null);
    }
  }

  return <ClassDialog title="Add Transferees" onClose={onClose} busy={Boolean(adding)} showClose wide>
    <div className={styles.inbox}>
      <div className={styles.listHeading}><h3>{section.name} · {schoolYear}</h3>
        <button type="button" className={styles.button} onClick={refresh} disabled={offline || reading || Boolean(adding)}>Refresh list</button>
      </div>
      {offline && <p className={styles.empty}>Connect to the internet to add assigned transferees.</p>}
      {notice && <p className={styles.notice} role="status">{notice}</p>}
      {error && <p className={styles.error} role="alert">{error}</p>}
      {reading && <p role="status" className={styles.empty}>Loading assigned transferees…</p>}
      {!offline && !reading && list?.length === 0 && <p className={styles.empty}>No transferees assigned to this class.</p>}
      {!offline && list?.map(row => <article className={styles.card} key={row.id}>
        <TransfereeInfo row={row} />
        <button type="button" className={styles.primary} disabled={reading || Boolean(adding)}
          onClick={() => add(row)}>{adding === row.id ? 'Adding…' : 'Add to class'}</button>
      </article>)}
      <div className={styles.actions}><button type="button" className={styles.button} onClick={onClose} disabled={Boolean(adding)}>Back</button></div>
    </div>
  </ClassDialog>;
}
