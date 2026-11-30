"use client";

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { acquirePageScrollLock } from "../lib/pageScrollLock.mjs";
import styles from "./ClassWorkspace.module.css";
export default function ClassDialog({
  title,
  onClose,
  busy = false,
  children,
  wide = false,
  showClose = false,
  headerAction,
  parked = false
}) {
  const ref = useRef(null),
    id = useId(),
    closeRef = useRef(onClose),
    busyRef = useRef(busy);
  useEffect(() => {
    closeRef.current = onClose;
    busyRef.current = busy;
  }, [onClose, busy]);
  useEffect(() => {
    const previous = document.activeElement;
    const releaseScroll = acquirePageScrollLock();
    ref.current?.focus();
    const handle = e => {
      if (e.key === 'Escape' && !e.defaultPrevented && !busyRef.current) {
        if (e.target?.closest?.('[role=combobox][aria-expanded="true"]')) return;
        e.preventDefault();
        e.stopPropagation();
        closeRef.current();
      }
      if (e.key === 'Tab') {
        const nodes = [...ref.current.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled)')].filter(node=>node.tabIndex>=0&&!node.closest('[inert]')&&node.getClientRects().length);
        const first = nodes[0],
          last = nodes.at(-1);
        if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && (document.activeElement === last || document.activeElement === ref.current)) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    const back = e => {
      if (Array.from(document.querySelectorAll('[data-crl-class-dialog]')).at(-1) !== ref.current) return;
      e.stopImmediatePropagation();
      if (!busyRef.current) closeRef.current();
    };
    window.addEventListener('crl-pwa-back', back, true);
    ref.current?.addEventListener('keydown', handle);
    const el = ref.current;
    return () => {
      el?.removeEventListener('keydown', handle);
      window.removeEventListener('crl-pwa-back', back, true);
      releaseScroll();
      previous?.focus?.({ preventScroll: true });
    };
  }, []);
  if (typeof document === 'undefined') return null;
  return createPortal(
    <div className={styles.shade} inert={parked || undefined}>
      <div className={`${styles.dialog} ${wide ? styles.wideDialog : ""}`} tabIndex={-1} ref={ref}
        data-crl-class-dialog="" role="dialog" aria-modal={!parked} aria-labelledby={id}>
        <div className={styles.dialogHeader}>
          {headerAction
            ? <div className={styles.dialogTitleGroup}><h2 id={id}>{title}</h2>{headerAction}</div>
            : <h2 id={id}>{title}</h2>}
          {showClose && <button type="button" className={styles.dialogClose} aria-label="Close" disabled={busy} onClick={onClose}>×</button>}
        </div>
        <div className={styles.dialogBody} data-dialog-scroll>{children}</div>
      </div>
    </div>,
    document.body,
  );
}
