"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { RECOMMENDATION_LIMIT } from "../lib/learnerRecommendations.mjs";
import { acquirePageScrollLock } from "../lib/pageScrollLock.mjs";
import { READING_GUIDANCE_URL, generateReadingRecommendation, readingInterventionOptions } from "../lib/readingInterventions.mjs";
import styles from "./LearnerRecommendationEditor.module.css";

export default function LearnerRecommendationEditor({ name, period, profile, value, selected, trigger, fallbackFocus, onSave, onClose }) {
  const [draft, setDraft] = useState(value);
  const [selection, setSelection] = useState(selected);
  const [lastGenerated, setLastGenerated] = useState("");
  const [pendingSelection, setPendingSelection] = useState(null);
  const [drawerBounds, setDrawerBounds] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const editor = useRef(null);
  const confirmation = useRef(null);
  const pending = useRef(false);
  const selectAll = useRef(null);
  const picker = useRef(null);
  const pickerGroup = useRef(null);
  const titleId = useId();
  const confirmId = useId();
  const optionsId = useId();
  const options = readingInterventionOptions(profile, selected);
  const chosen = options.map(item => item.id).filter(id => selection.includes(id));
  const expanded = pendingSelection !== null;
  const allSelected = pendingSelection?.length === options.length;
  const dirty = draft.trim() !== value || chosen.length !== selected.length || chosen.some(id => !selected.includes(id));

  useLayoutEffect(() => {
    const dialog = editor.current;
    const release = acquirePageScrollLock();
    dialog.showModal();
    return () => {
      dialog.close();
      release();
      requestAnimationFrame(() => {
        const next = trigger?.isConnected ? trigger : fallbackFocus.current;
        next?.focus({ preventScroll: true });
      });
    };
  }, [trigger, fallbackFocus]);

  useLayoutEffect(() => {
    if (!confirming) return;
    const dialog = confirmation.current;
    dialog.showModal();
    return () => dialog.close();
  }, [confirming]);

  useLayoutEffect(() => {
    if (selectAll.current) selectAll.current.indeterminate = Boolean(pendingSelection?.length) && !allSelected;
  }, [expanded, allSelected, pendingSelection?.length]);

  useLayoutEffect(() => {
    if (!expanded) return;
    const position = () => {
      const trigger = picker.current.getBoundingClientRect();
      const viewport = editor.current.getBoundingClientRect();
      const topEdge = Math.max(8, viewport.top + 6);
      const bottomEdge = Math.min(window.innerHeight - 8, viewport.bottom - 6);
      const below = bottomEdge - trigger.bottom - 6;
      const above = trigger.top - topEdge - 6;
      const opensAbove = below < 180 && above > below;
      setDrawerBounds({
        left: trigger.left,
        width: trigger.width,
        maxHeight: Math.min(280, Math.max(100, opensAbove ? above : below)),
        ...(opensAbove ? { bottom: window.innerHeight - trigger.top + 6 } : { top: trigger.bottom + 6 }),
      });
    };
    position();
    window.addEventListener("resize", position);
    editor.current.addEventListener("scroll", position);
    const dialog = editor.current;
    return () => {
      window.removeEventListener("resize", position);
      dialog.removeEventListener("scroll", position);
    };
  }, [expanded]);

  useEffect(() => {
    if (!expanded) return;
    const dismiss = event => {
      if (!pickerGroup.current?.contains(event.target)) setPendingSelection(null);
    };
    editor.current.addEventListener("pointerdown", dismiss);
    const dialog = editor.current;
    return () => dialog.removeEventListener("pointerdown", dismiss);
  }, [expanded]);

  function closeDrawer() {
    setPendingSelection(null);
    picker.current?.focus({ preventScroll: true });
  }

  function requestClose() {
    if (pending.current) return;
    if (dirty) {
      setPendingSelection(null);
      setConfirming(true);
    } else {
      onClose();
    }
  }

  useEffect(() => {
    const back = event => {
      event.stopImmediatePropagation();
      if (pending.current) return;
      if (confirming) setConfirming(false);
      else if (expanded) closeDrawer();
      else requestClose();
    };
    window.addEventListener("crl-pwa-back", back, true);
    return () => window.removeEventListener("crl-pwa-back", back, true);
  });

  function generate() {
    const current = draft.trim();
    const retained = lastGenerated && current.endsWith(lastGenerated)
      ? current.slice(0, -lastGenerated.length).trimEnd()
      : current;
    const generated = generateReadingRecommendation(chosen).split("\n")
      .filter(statement => !retained.includes(statement)).join("\n");
    const next = [retained, generated].filter(Boolean).join("\n\n");
    if (next.length > RECOMMENDATION_LIMIT) {
      setError("Shorten the recommendation to make room for the generated text.");
      return;
    }
    setDraft(next);
    setLastGenerated(generated);
    setPendingSelection(null);
    setError("");
  }

  async function save(event) {
    event.preventDefault();
    if (pending.current || !dirty) return;
    pending.current = true;
    setSaving(true);
    setPendingSelection(null);
    setError("");
    try {
      await onSave(draft.trim(), chosen);
      onClose();
    } catch (failure) {
      setError(failure?.message || "Unable to save the recommendation.");
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  return createPortal(
    <>
      <dialog
        ref={editor}
        className={styles.dialog}
        aria-labelledby={titleId}
        data-crl-class-dialog=""
        onCancel={event => {
          event.preventDefault();
          if (expanded) closeDrawer();
          else requestClose();
        }}
        onClick={event => {
          if (event.target !== event.currentTarget) return;
          const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
          if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) requestClose();
        }}
      >
        <header className={styles.header}>
          <div>
            <h2 id={titleId}>{name}</h2>
            <p>{period} · {profile || "No reading profile yet"}</p>
          </div>
          <button type="button" className={styles.close} aria-label="Close recommendation" onClick={requestClose} disabled={saving}>×</button>
        </header>
        <form className={styles.form} onSubmit={save}>
          <div className={styles.field} ref={pickerGroup}>
            <span>Intervention</span>
            <button ref={picker} type="button" aria-label="Intervention" className={styles.picker} aria-expanded={expanded} aria-controls={optionsId} disabled={saving}
              onClick={() => expanded ? closeDrawer() : setPendingSelection(chosen)}>
              <span>{chosen.length ? `${chosen.length} selected` : "Select what applies"}</span>
              <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="m5 7.5 5 5 5-5"/></svg>
            </button>
            {expanded && (
              <div id={optionsId} className={styles.drawer} style={drawerBounds ?? { visibility: "hidden" }}>
                <fieldset className={styles.options} disabled={saving} aria-label="Reading interventions">
                  <label className={styles.selectAll}>
                    <input ref={selectAll} type="checkbox" checked={allSelected} onChange={() => setPendingSelection(allSelected ? [] : options.map(item => item.id))}/>
                    Select all
                  </label>
                  {options.map(({ id, label }) => (
                    <label key={id}>
                      <input type="checkbox" checked={pendingSelection.includes(id)}
                        onChange={event => { const checked = event.target.checked; setPendingSelection(current => checked ? [...current, id] : current.filter(item => item !== id)); }}/>
                      {label}
                    </label>
                  ))}
                </fieldset>
                <div className={styles.drawerActions}>
                  <button type="button" onClick={closeDrawer}>Cancel</button>
                  <button type="button" className={styles.primary} onClick={() => { setSelection(pendingSelection); closeDrawer(); }}>Confirm</button>
                </div>
              </div>
            )}
            {chosen.length > 0 && (
              <ul className={styles.selected}>{options.filter(item => chosen.includes(item.id)).map(item => <li key={item.id}>{item.label}</li>)}</ul>
            )}
          </div>
          <div className={styles.field}>
            <label htmlFor={`${titleId}-text`}>Recommendation</label>
            <textarea id={`${titleId}-text`} rows={4} maxLength={RECOMMENDATION_LIMIT} placeholder="Write a recommendation…" value={draft} disabled={saving}
              onChange={event => { setDraft(event.target.value); setError(""); }}/>
            <div className={styles.recommendationTools}>
              <p className={styles.guidance}>See the <a href={READING_GUIDANCE_URL} target="_blank" rel="noreferrer">DepEd reading guidance</a><br/> for more information.</p>
              <button type="button" className={styles.generate} onClick={generate} disabled={saving || !chosen.length}>Generate recommendation</button>
            </div>
          </div>
          {!confirming && error && <p className={styles.error} role="alert">{error}</p>}
          <div className={`${styles.actions} ${styles.editorActions}`}>
            <button type="button" onClick={requestClose} disabled={saving}>Cancel</button>
            <button type="submit" className={styles.primary} disabled={saving || !dirty}>{saving ? "Saving…" : "Save"}</button>
          </div>
        </form>
      </dialog>
      {confirming && (
        <dialog
          ref={confirmation}
          className={`${styles.dialog} ${styles.confirmation}`}
          role="alertdialog"
          aria-labelledby={confirmId}
          onCancel={event => { event.preventDefault(); if (!pending.current) setConfirming(false); }}
        >
          <form className={styles.form} onSubmit={save}>
            <h2 id={confirmId}>Save changes before closing?</h2>
            <p>Your changes to the interventions or recommendation haven’t been saved.</p>
            {error && <p className={styles.error} role="alert">{error}</p>}
            <div className={styles.actions}>
              <button type="button" onClick={() => setConfirming(false)} disabled={saving}>Keep editing</button>
              <button type="button" className={styles.discard} onClick={onClose} disabled={saving}>Discard</button>
              <button type="submit" className={styles.primary} disabled={saving}>{saving ? "Saving…" : "Save"}</button>
            </div>
          </form>
        </dialog>
      )}
    </>,
    document.body
  );
}
