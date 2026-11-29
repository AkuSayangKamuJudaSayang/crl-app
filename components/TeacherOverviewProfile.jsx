"use client";

import { useEffect, useId, useRef, useState } from "react";
import TeacherAvatar from "./TeacherAvatar";

export default function TeacherOverviewProfile({ user, onEdit, onSecurity, onReports }) {
  const [open, setOpen] = useState(false);
  const account = useRef(null);
  const trigger = useRef(null);
  const menuId = useId();
  const name = user?.full_name || user?.username || "Teacher";

  useEffect(() => {
    if (!open) return;
    const dismissOutside = event => {
      if (!account.current?.contains(event.target)) setOpen(false);
    };
    const dismiss = event => {
      if (event.type === "keydown" && event.key !== "Escape") return;
      event.stopImmediatePropagation();
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", dismissOutside);
    account.current?.addEventListener("keydown", dismiss);
    window.addEventListener("crl-pwa-back", dismiss, true);
    const current = account.current;
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      current?.removeEventListener("keydown", dismiss);
      window.removeEventListener("crl-pwa-back", dismiss, true);
    };
  }, [open]);

  const choose = action => {
    setOpen(false);
    trigger.current?.focus();
    action();
  };

  return (
    <div className="teacherOverviewProfile" ref={account} onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <TeacherAvatar name={name} photo={user?.profile_photo} large/>
      <div className="teacherOverviewIdentity">
        <strong>{name}</strong>
        {user?.username && <span>@{user.username}</span>}
      </div>
      <button type="button" className="teacherAccountTrigger" aria-label="Teacher account options" aria-expanded={open} aria-controls={menuId} ref={trigger}
        onClick={() => setOpen(value => !value)}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>
      </button>
      {open && <div id={menuId} className="teacherAccountActions">
        <button type="button" onClick={() => choose(onEdit)}>Edit profile</button>
        <button type="button" onClick={() => choose(onSecurity)}>Security &amp; Privacy</button>
        <button type="button" onClick={() => choose(onReports)}>Report and Feedback</button>
      </div>}
    </div>
  );
}
