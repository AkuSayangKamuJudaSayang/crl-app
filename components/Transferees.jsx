'use client';

import { useEffect, useId, useRef, useState } from 'react';
import ClassDialog from './ClassDialog';
import { manilaDate, readTransferScoresheet, TRANSFER_PERIODS } from '../lib/transferScoresheet.mjs';
import styles from './Transferees.module.css';

const coordinatorUrl = '/api/transferees?role=coordinator';
const identityFields = [
  ['lrn', 'LRN', 12, true],
  ['lastName', 'Last name', 50, true],
  ['firstName', 'First name', 50, true],
  ['middleName', 'Middle name', 50],
  ['suffix', 'Suffix', 20],
  ['previousSchool', 'Previous school', 150],
];
const scoreFields = [
  { key: 'date', label: 'Assessment date', type: 'date', required: true },
  { key: 'task1Score', label: 'Letter sounds / 10', max: 10, required: true },
  { key: 'task2Score', label: 'Word reading / 10', max: 10, required: true, stage: 'words' },
  { key: 'wordsRead', label: 'Correct words read / 100', max: 100, required: true, stage: 'passage' },
  { key: 'comprehensionScore', label: 'Comprehension / 6', max: 6, required: true, stage: 'passage' },
  { key: 'totalMiscues', label: 'Total miscues', max: 100, stage: 'passage' },
  { key: 'timerSeconds', label: 'Reading time (seconds)', max: 120, min: 1, stage: 'passage' },
  { key: 'reportedWpm', label: 'Recorded WPM', max: 6000, step: '0.01', stage: 'passage' },
  { key: 'accuracy', label: 'Reading accuracy', computed: true, stage: 'passage' },
  { key: 'wpm', label: 'Correct words per minute', computed: true, stage: 'passage' },
  { key: 'profile', label: 'Reading profile', computed: true },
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

function useTransferList(url, enabled = true, onLoaded) {
  const [state, setState] = useState({ rows: [], reading: enabled, error: '' });
  const controller = useRef(null);
  const onLoadedRef = useRef(onLoaded);
  useEffect(() => { onLoadedRef.current = onLoaded; }, [onLoaded]);

  async function refresh() {
    controller.current?.abort();
    const load = new AbortController();
    controller.current = load;
    setState(current => ({ ...current, reading: true, error: '' }));
    try {
      const { transferees } = await request(url, { signal: load.signal });
      if (!load.signal.aborted) {
        setState({ rows: transferees, reading: false, error: '' });
        onLoadedRef.current?.(transferees);
      }
    } catch (error) {
      if (!load.signal.aborted) setState(current => ({ ...current, reading: false, error: error.message }));
    }
  }
  useEffect(() => {
    if (enabled) void refresh();
    else setState({ rows: [], reading: false, error: '' });
    return () => controller.current?.abort();
  }, [url, enabled]);
  return { ...state, refresh, remove: id => setState(current => ({ ...current, rows: current.rows.filter(row => row.id !== id) })) };
}

const learnerName = learner => `${learner.lastName}, ${[learner.firstName, learner.middleName, learner.suffix].filter(Boolean).join(' ')}`;
const classLabel = row => `${row.teacher.fullName} · ${row.name} · ${row.schoolYear.label}`;
const newLearner = () => ({ key: crypto.randomUUID(), results: {} });

function TransfereeInfo({ row }) {
  const learner = row.enrolledLearner || row.details;
  return <div className={styles.learnerInfo}>
    <h3>{learnerName(learner)}</h3>
    <p>LRN: {row.lrn ?? learner.lrn} · Sex: {learner.sex}</p>
    {row.classSection && <p className={styles.destination}>{classLabel(row.classSection)}</p>}
  </div>;
}

function Scoresheet({ results, onChange }) {
  const editing = Boolean(onChange);
  const periods = TRANSFER_PERIODS.map(period => {
    const draft = results[period];
    let preview = draft;
    if (editing && draft) {
      try { preview = readTransferScoresheet(draft); } catch { preview = null; }
    }
    return { period, draft, preview };
  });

  return <div className={styles.sheetScroll} role="region" aria-label="Previous assessment scoresheet" tabIndex={0}>
    <table className={styles.sheet}>
      <caption>Previous assessment scoresheet</caption>
      <thead><tr>
        <th scope="col">Assessment measure</th>
        {periods.map(({ period, draft }) => <th scope="col" key={period}>
          {period}
          {editing
            ? <label className={styles.check}><input type="checkbox" checked={Boolean(draft)}
                aria-label={`Enter ${period} scoresheet`}
                onChange={event => onChange(period, event.target.checked ? {} : null)} /> Enter scores</label>
            : <small>{draft ? 'Completed' : 'No scoresheet'}</small>}
        </th>)}
      </tr></thead>
      <tbody>{scoreFields.map(field => <tr key={field.key}>
        <th scope="row">{field.label}{!field.required && !field.computed && editing && <small>Optional</small>}</th>
        {periods.map(({ period, draft, preview }) => {
          const available = draft && (
            (!field.stage) ||
            (Number(draft.task1Score) > 0 && (field.stage === 'words' || Number(draft.task1Score) + Number(draft.task2Score) > 10))
          );
          const value = preview?.[field.key];
          return <td key={period}>{!available ? '—' : editing && !field.computed
            ? <input aria-label={`${period} ${field.label}`} type={field.type || 'number'}
                min={field.type === 'date' ? undefined : field.min ?? 0}
                max={field.type === 'date' ? manilaDate() : field.max}
                step={field.step} required={field.required}
                inputMode={field.type === 'date' ? undefined : field.step ? 'decimal' : 'numeric'}
                value={draft[field.key] ?? ''}
                onChange={event => onChange(period, { ...draft, [field.key]: event.target.value })} />
            : value == null ? '—' : field.key === 'accuracy' ? `${value}%` : value}</td>;
        })}
      </tr>)}</tbody>
    </table>
  </div>;
}

function ApprovalStatus({ id, url, offline, onApproved, onClose }) {
  const { rows, reading, error, refresh } = useTransferList(url, !offline, items => {
    if (items.some(item => item.acceptedAt)) void onApproved();
  });
  return <section id={id} className={`${styles.inbox} ${styles.approvalPopover}`} aria-label="Pending Approvals">
      <div className={styles.listHeading}>
        <h3>Submission status</h3>
        <div className={styles.approvalActions}>
          <button type="button" className={styles.button} disabled={offline || reading} onClick={refresh}>Refresh</button>
          <button type="button" className={styles.button} onClick={onClose} aria-label="Close approvals">×</button>
        </div>
      </div>
      {offline && <p className={styles.empty}>Connect to the internet to check approvals.</p>}
      {reading && <p role="status" className={styles.empty}>Checking approvals…</p>}
      {error && <p role="alert" className={styles.error}>{error}</p>}
      {!offline && !reading && !error && !rows.length && <p className={styles.empty}>No submissions for this class.</p>}
      {rows.map(row => <article className={styles.card} key={row.id}>
        <TransfereeInfo row={row} />
        <span className={row.acceptedAt ? styles.approved : styles.pending}>{row.acceptedAt ? 'Approved' : 'Pending approval'}</span>
      </article>)}
  </section>;
}

export function TeacherTransferees({ section, schoolYear, rosterVersion, offline, onApproved, onClose }) {
  const [rows, setRows] = useState(() => [newLearner()]);
  const [statusOpen, setStatusOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const batchRef = useRef(null);
  const approvalAnchor = useRef(null);
  const approvalButton = useRef(null);
  const approvalId = useId();
  const url = `/api/transferees?section=${encodeURIComponent(section.id)}`;

  function closeApprovals() {
    setStatusOpen(false);
    approvalButton.current?.focus({ preventScroll: true });
  }
  useEffect(() => {
    if (!statusOpen) return undefined;
    const onPointerDown = event => {
      if (!approvalAnchor.current?.contains(event.target)) setStatusOpen(false);
    };
    const onEscape = event => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      event.stopPropagation();
      closeApprovals();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onEscape, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onEscape, true);
    };
  }, [statusOpen]);

  function changeRows(change) {
    batchRef.current = null;
    setRows(change);
  }
  function update(key, fields) {
    changeRows(items => items.map(row => row.key === key ? { ...row, ...fields } : row));
  }
  async function submit(event) {
    event.preventDefault();
    if (busy || offline) return;
    setBusy(true);
    setError('');
    setNotice('');
    batchRef.current ||= crypto.randomUUID();
    try {
      const { submitted } = await request(url, {
        body: { action: 'submit', classSectionId: section.id, rosterVersion, batchId: batchRef.current, learners: rows },
      });
      changeRows([newLearner()]);
      setNotice(`${submitted} ${submitted === 1 ? 'transferee' : 'transferees'} submitted for approval.`);
      setStatusOpen(true);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ClassDialog title="Add Transferees" headerAction={
      <div className={styles.approvalAnchor} ref={approvalAnchor}>
        <button type="button" className={styles.primary} ref={approvalButton} disabled={busy}
          aria-expanded={statusOpen} aria-controls={statusOpen ? approvalId : undefined}
          onClick={() => setStatusOpen(open => !open)}>Pending Approvals</button>
        {statusOpen && <ApprovalStatus id={approvalId} url={url} offline={offline} onApproved={onApproved} onClose={closeApprovals} />}
      </div>}
      onClose={() => statusOpen ? closeApprovals() : onClose()} busy={busy} showClose wide>
      <form className={styles.form} onSubmit={submit}>
        <div><strong>{section.name} · {schoolYear}</strong><p className={styles.hint}>Submit learners for coordinator approval. Enter scores only for completed periods.</p></div>
        {offline && <p className={styles.empty}>Connect to the internet to submit transferees.</p>}
        {notice && <p className={styles.notice} role="status">{notice}</p>}
        {rows.map((row, index) => <fieldset key={row.key} className={styles.fields} disabled={busy}>
          <legend>Transferee {index + 1}</legend>
          <div className={styles.formGrid}>
            {identityFields.map(([name, label, length, required]) => <label key={name}>
              {label}{!required && <small>Optional</small>}
              <input aria-label={label} required={required} maxLength={length}
                inputMode={name === 'lrn' ? 'numeric' : undefined} pattern={name === 'lrn' ? '[0-9]{10,12}' : undefined}
                value={row[name] ?? ''} onChange={event => update(row.key, { [name]: name === 'lrn' ? event.target.value.replace(/\D/g, '') : event.target.value })} />
            </label>)}
            <label>Sex<select aria-label="Sex" required value={row.sex ?? ''} onChange={event => update(row.key, { sex: event.target.value })}>
              <option value="" disabled>Choose sex</option><option>Female</option><option>Male</option>
            </select></label>
          </div>
          <Scoresheet results={row.results} onChange={(period, draft) => {
            const results = { ...row.results };
            if (draft) results[period] = draft;
            else delete results[period];
            update(row.key, { results });
          }} />
          {rows.length > 1 && <button type="button" className={styles.button} onClick={() => changeRows(items => items.filter(item => item.key !== row.key))}>Remove transferee {index + 1}</button>}
        </fieldset>)}
        <div>
          <button type="button" className={styles.button} disabled={busy || rows.length >= 25}
            onClick={() => changeRows(items => [...items, newLearner()])}>+ Add another transferee</button>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}>
          <button type="button" className={styles.button} disabled={busy} onClick={onClose}>Back</button>
          <button type="submit" className={styles.primary} disabled={busy || offline}>
            {busy ? 'Submitting…' : `Submit ${rows.length} for approval`}
          </button>
        </div>
      </form>
    </ClassDialog>
  );
}

export function CoordinatorTransferees() {
  const { rows, reading, error, refresh, remove } = useTransferList(coordinatorUrl);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [approvalError, setApprovalError] = useState('');
  const [notice, setNotice] = useState('');

  async function approve() {
    if (busy) return;
    setBusy(true);
    setApprovalError('');
    try {
      await request(coordinatorUrl, { body: { action: 'approve', id: preview.id, revision: preview.revision } });
      remove(preview.id);
      setNotice(`${learnerName(preview.details)} was approved and added to the teacher’s class.`);
      setPreview(null);
    } catch (failure) {
      setApprovalError(failure.message);
    } finally {
      setBusy(false);
    }
  }
  return <section className={styles.workspace} aria-label="Transferee approvals">
    <header className={styles.header}>
      <div><h2>Transferees</h2><p>Review scoresheets submitted for enrollment.</p></div>
      <button type="button" className={styles.button} disabled={reading || busy} onClick={refresh}>Refresh</button>
    </header>
    {reading && <p role="status" className={styles.empty}>Loading submissions…</p>}
    {notice && <p role="status" className={styles.notice}>{notice}</p>}
    {error && <p role="alert" className={styles.error}>{error}</p>}
    {!reading && !error && !rows.length && <p className={styles.empty}>No transferees awaiting approval.</p>}
    {rows.map(row => <article className={styles.card} key={row.id}>
      <TransfereeInfo row={row} />
      <button type="button" className={styles.button} disabled={reading}
        onClick={() => { setPreview(row); setApprovalError(''); }}>Details</button>
    </article>)}
    {preview && <ClassDialog title="Review transferee" wide showClose busy={busy} onClose={() => setPreview(null)}>
      <div className={styles.inbox}>
        <TransfereeInfo row={preview} />
        {preview.details.previousSchool && <p className={styles.hint}>Previous school: {preview.details.previousSchool}</p>}
        <Scoresheet results={preview.details.results} />
        {approvalError && <p role="alert" className={styles.error}>{approvalError}</p>}
        <div className={styles.actions}>
          <button type="button" className={styles.button} disabled={busy} onClick={() => setPreview(null)}>Close details</button>
          <button type="button" className={styles.primary} disabled={busy} onClick={approve}>{busy ? 'Approving…' : 'Approve transferee'}</button>
        </div>
      </div>
    </ClassDialog>}
  </section>;
}
