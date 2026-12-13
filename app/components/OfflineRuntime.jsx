"use client";
import { applyLearnerRecommendationReceipt, projectLearnerRecommendations, validateLearnerRecommendationChanges } from "../../lib/learnerRecommendations.mjs";
import { verifyLocalDeletionAuthorization } from "../../lib/deletionPasswordClient.mjs";
import { learnerIdentityConflict, classIdOf, schoolYearLabel, sectionName, UUID_PATTERN, validateRemarkRecords, validateLearnerDeletion, periodEligibility } from "../../lib/classWorkspace.mjs";
import { analyticsClassScope } from "../../lib/analyticsClassScope.mjs";
import { recoveryHostPatch, recoveryWindowOpen, discardRecoveryCodes } from "../../lib/assessmentRecovery.mjs";


import { useEffect } from "react";
import { failedOfflineSyncInspection } from "../../lib/offlineSyncNotice.mjs";
import { liveAssessmentRequestTimeoutMs, assessmentReplayRequestTimeoutMs } from "../../lib/assessmentRequestTimeout.mjs";
import { purgeAssessmentSessionData } from "../../lib/assessmentOutbox";
import { queuedAssessmentCode, normalizeCanceledCodes, buildCanceledAssessmentPlan } from "../../lib/canceledAssessmentQueue.mjs";
import { disconnectAssessmentPeer } from "../../lib/assessmentPeer";
import { planDeletedLearnerCleanup, queuedLearnerIds } from "../../lib/offlineLearnerDeletion.mjs";
import { getSessionStoryQuestions, getStoryQuestions, getStoryQuestionIssues } from "../../lib/storyComprehension.mjs";
import {
  getOfflineHostSession,
  getOfflineOutbox,
  getOfflineTeacherSession,
  getOfflineTeacherSnapshot,
  offlineList,
  offlineSet,
  offlineApplyChanges,
  removeOfflineMutation,
  saveOfflineHostSession,
  saveOfflineTeacherSession,
  saveOfflineTeacherSnapshot,
  signOutOfflineTeacherSession,
  enqueueOfflineMutation,
} from "../../lib/teacherOfflineDb";
import {
  ASSESSMENT_PERIODS,
  DEFAULT_ASSESSMENT_CONTENT,
  cloneAssessmentContent,
  getAssessmentContentIssues,
  normalizeAssessmentItemPosition,
  normalizeAssessmentContentDefaults,
  normalizeAssessmentContentModes,
  normalizeAssessmentPeriodContent,
  selectAssessmentContentForRun,
  withAssessmentRunStoryAvailability,
  resolveAssessmentRunStory,
} from "../../lib/assessmentContent";

const SNAPSHOT_DEFAULT = {
  classes: { schoolYears: [], sections: [], archives: [] },
  rosterVersion: 0,
  learners: [],
  assessments: [],
  learnerTombstones: [],
  activities: null,
  contentMode: null,
  contentDefaults: null,
  user: null,
  savedAt: 0,
};

const STORY_QUESTIONS = {
  para: [
    "What must Para look for?",
    "What time or part of the day is it?",
    "What does Para land on?",
    "Who does Para see?",
    "What else is the police officer doing besides directing traffic?",
    "What could the police officer be feeling?",
  ],
  fields: [
    "What is the job of Dulnuwan?",
    "When do Ali and Dina help Dulnuwan and Bugan?",
    "Where do they rest?",
    "Why do they rest?",
    "What kind of weather or day is it?",
    "What does Dulnuwan pick up?",
  ],
};

const OFFLINE_ASSESSMENT_ACTIONS = new Set([
  "host_recover", "host_get", "host_start", "host_update", "host_advance", "host_end",
  "record_letter", "record_word", "select_story", "passage_ready",
  "passage_timer", "finish_passage", "record_passage_miscue",
  "remove_passage_miscue", "record_miscue", "remove_miscue",
  "record_comprehension", "save_experience_rating", "finalize",
  "save_final_assessment_review", "learner_join", "host_join",
  "learner_status", "learner_heartbeat",
]);

const ASSESSMENT_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
let offlineMutationChain = Promise.resolve();
let snapshotMutationChain = Promise.resolve();
let outboxSyncPromise = null;
let outboxSyncRequested = false;
// One known rejected journal item must not be retried every 30 seconds.
// The user can explicitly retry, and a real offline/online transition clears
// this hold. A completed assessment is NEVER discarded by this hold.
let blockedOutboxEntry = null;
let reachabilityProbe = { checkedAt: 0, ok: true, promise: null };

function announceCloudReachability(ok) {
  try {
    window.dispatchEvent(new CustomEvent("crl-cloud-reachability", {
      detail: { online: Boolean(ok) },
    }));
  } catch {}
}

function announceTeacherDataUpdated(reason = "sync") {
  try {
    window.dispatchEvent(new CustomEvent("crl-teacher-data-updated", {
      detail: { reason },
    }));
  } catch {}
}

// Publish only meaningful transitions; background retries must not
// repeatedly announce an unchanged waiting state to assistive technology.
function publishSyncStatus(status) {
  try {
    const previous = window.__crlOfflineSyncStatus;
    if (JSON.stringify(previous) === JSON.stringify(status)) return;
    window.__crlOfflineSyncStatus = status;
    window.dispatchEvent(new CustomEvent("crl-offline-sync-status", { detail: status }));
  } catch {}
}

function syncLearnerName(learner) {
  return [learner?.first_name || learner?.firstName, learner?.last_name || learner?.lastName]
    .filter(Boolean).join(" ").trim();
}

function describeContentChanges(previous, next) {
  const changes = [];
  for (const [category, label] of [["letters", "Letter"], ["words", "Word"], ["stories", "Story"]]) {
    const before = previous?.[category] || [];
    const after = next?.[category] || [];
    for (let index = 0; index < Math.max(before.length, after.length); index += 1) {
      if (JSON.stringify(before[index]) === JSON.stringify(after[index])) continue;
      const name = item => category === "stories" ? item?.title : item;
      const oldName = name(before[index]);
      const newName = name(after[index]);
      changes.push(`${label} ${index + 1}: ${oldName && newName && oldName !== newName ? `${oldName} → ` : ""}${newName || oldName || "item"}${after[index] === undefined ? " (removed)" : ""}`);
    }
  }
  return changes;
}

async function describeOfflineMutation(entry, userId) {
  if (entry.syncLabel) {
    // The label was captured when queued, often before its host completed.
    // Re-evaluate the durable host state at replay time to avoid stale popups.
    const saved = entry.syncLabel;
    const code = String(saved.assessmentCode || entry?.body?.code || entry?.body?.offline_code || "").trim().toUpperCase();
    if (!code || !OFFLINE_ASSESSMENT_ACTIONS.has(entry.kind)) return saved;
    const latestHost = await getOfflineHostSession(code).catch(() => null);
    return { ...saved, assessmentCode: code,
      finishedAssessment: Boolean(saved.finishedAssessment || (latestHost?.stage === "completed" && latestHost?.ended)) };
  }
  const body = entry.body || {};
  const assessmentCode = OFFLINE_ASSESSMENT_ACTIONS.has(entry.kind) ||
    entry.kind === "assessment_commit"
      ? String(body.code || body.offline_code || "").trim().toUpperCase()
      : "";
  const snapshot = await getSnapshot(userId);
  const host = (body.code || body.offline_code)
    ? await getOfflineHostSession(body.code || body.offline_code) : null;
  const learnerId = body.learner_id ?? body.learnerId ?? host?.learner_id;
  const learner = host?.learner || [...snapshot.learners, ...snapshot.learnerTombstones]
    .find(item => Number(item.id) === Number(learnerId) || Number(item.local_id) === Number(learnerId));
  const period = body.period || host?.assessment_period || "";
  const details = [];
  if (["save_school_year","edit_school_year"].includes(entry.kind)) details.push(schoolYearLabel(body.start_year));
  if(entry.kind === "save_class_section") details.push(body.name || "Section");
  if (syncLearnerName(learner)) details.push(syncLearnerName(learner));
  if (period) details.push(period);
  let title;
  const content = host?.assessment_content || {};
  if (entry.kind === "record_letter" || entry.kind === "record_word") {
    const letter = entry.kind === "record_letter";
    const index = Number(letter ? body.letter_index ?? body.letterIndex : body.word_index ?? body.wordIndex);
    const value = (letter ? content.letters : content.words)?.[index];
    title = `${letter ? "Letter" : "Word"} ${Number.isInteger(index) ? index + 1 : "result"}${value ? `: ${value}` : ""}`;
  } else if (entry.kind === "record_comprehension") {
    title = `Comprehension question ${Number(body.question_index ?? body.questionIndex) + 1}`;
    if (host?.story_title) details.push(host.story_title);
  } else if (entry.kind === "save_assessment_records") {
    title = "Assessment record edits";
    const editedIds = new Set((body.records || []).map(record => Number(record.id)));
    for (const record of snapshot.assessments.filter(item => editedIds.has(Number(item.id)))) {
      const name = syncLearnerName(record.learner || snapshot.learners.find(item => Number(item.id) === Number(record.learner_id)));
      details.push([name || "Learner assessment", record.assessment_period].filter(Boolean).join(" · "));
    }
  } else if (entry.kind === "save_activities") {
    title = "Assessment content";
    for (const category of ["letters", "words", "stories"]) {
      const values = body.content?.[category];
      if (values?.length) details.push(`${category[0].toUpperCase()}${category.slice(1)}: ${values.map(item => typeof item === "object" ? item.title : item).join(", ")}`);
    }
  } else if (["delete_learner", "delete_learners"].includes(entry.kind)) {
    title = "Learner removal";
    const ids = new Set((body.learner_ids || [learnerId]).map(Number));
    details.push(...[...snapshot.learners, ...snapshot.learnerTombstones].filter(item => ids.has(Number(item.id))).map(syncLearnerName).filter(Boolean));
  } else {
    title = ({
      save_school_year: "Add school year", edit_school_year: "Edit school year", save_class_section: "Section details",
      host_start: "Assessment session", learner_join: "Learner connection", host_join: "Learner connection",
      host_recover: "Recovered assessment", host_update: "Assessment progress", host_advance: "Assessment progress", host_end: "End assessment",
      select_story: "Story selection", passage_ready: "Start reading passage", passage_timer: "Reading timer",
      finish_passage: "Passage result", record_passage_miscue: "Passage miscue", remove_passage_miscue: "Remove passage miscue",
      record_miscue: "Reading miscue", remove_miscue: "Remove reading miscue", save_experience_rating: "Learner experience",
      finalize: "Assessment result", save_final_assessment_review: "Final assessment review",
      assessment_commit: "Assessment result", save_content_mode: "Assessment content settings",
      update_user: "Profile changes", add_learner: "New learner",
      save_learner_recommendations: "Learner recommendations",
      submit_teacher_report: body.type === "bug" ? "Bug report" : "Feedback",
    })[entry.kind] || "Saved changes";
    if (entry.kind === "add_learner") details.push(syncLearnerName(body));
    if (/story|passage|miscue/.test(entry.kind) && host?.story_title) details.push(host.story_title);
  }
  return { title, details: [...new Set(details.filter(Boolean))],
    ...(assessmentCode ? {
      assessmentCode,
      // The local completed host is durable across page refreshes and
      // device restarts. Its outbox updates must not obscure teacher work.
      finishedAssessment: Boolean(host?.stage === "completed" && host?.ended),
    } : {}),
  };
}

async function queueOfflineMutation(mutation, hostSession = null, teacherSnapshot = null) {
  // A delayed response cannot enqueue scored work after a terminal cancellation.
  const code = queuedAssessmentCode(mutation);
  if (code && mutation.kind !== "host_end" && (OFFLINE_ASSESSMENT_ACTIONS.has(mutation.kind) || mutation.kind === "assessment_commit")) {
    const host = await getOfflineHostSession(code).catch(() => null);
    if (host?.canceled) return;
  }
  const session = await getOfflineTeacherSession();
  const userId = Number(session?.user?.id || 0);
  const syncLabel = await describeOfflineMutation(mutation, userId).catch(() => ({ title: "Saved changes", details: [] }));
  await enqueueOfflineMutation({ ...mutation, userId, syncLabel }, hostSession, teacherSnapshot);
  const pending = await getOfflineOutbox(userId).catch(() => null);
  if (!pending) {
    // The mutation itself was committed. If an immediate follow-up read
    // fails, this is verified unsent work, unlike an idle maintenance error.
    publishSyncStatus(failedOfflineSyncInspection(null, {
      phase: "waiting", total: Math.max(1, Number(window.__crlOfflineSyncStatus?.total || 0)),
      completed: 0, current: syncLabel,
    }));
    return;
  }
  if (!pending.length) { publishSyncStatus({ phase: "idle" }); return; }
  const current = window.__crlOfflineSyncStatus;
  if (current?.phase === "syncing") {
    publishSyncStatus({ ...current, total: current.completed + pending.length });
  } else {
    publishSyncStatus({ phase: "waiting", completed: 0, total: pending.length, current: syncLabel,
      message: "Saved on this device. Sync resumes automatically when connected." });
  }
}

function serializeOfflineMutation(task) {
  const next = offlineMutationChain.then(task, task);
  offlineMutationChain = next.catch(() => {});
  return next;
}

function makeAssessmentCode() {
  let code = "";
  for (let index = 0; index < 6; index += 1) {
    code += ASSESSMENT_CODE_ALPHABET[
      Math.floor(Math.random() * ASSESSMENT_CODE_ALPHABET.length)
    ];
  }
  return code;
}

async function generateOfflineAssessmentCode() {
  const storedHosts = await offlineList("host_session:").catch(() => []);
  const used = new Set(
    storedHosts.map((entry) => String(entry?.value?.code || "").trim().toUpperCase())
  );
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const code = makeAssessmentCode();
    if (!used.has(code) && !window.__crlAssessmentPeerStoreV1?.sessions?.has(code)) return code;
  }
  throw new Error("Unable to generate a unique assessment code.");
}

async function canReachCloud(originalFetch, maxAgeMs = 2500) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return false;
  if (Date.now() - reachabilityProbe.checkedAt < maxAgeMs) return reachabilityProbe.ok;
  if (reachabilityProbe.promise) return reachabilityProbe.promise;

  reachabilityProbe.promise = (async () => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 1800);
    try {
      const response = await originalFetch(`/api/assessment/ping?offline_probe=${Date.now()}`, {
        method: "GET",
        cache: "no-store",
        credentials: "include",
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });
      reachabilityProbe = { checkedAt: Date.now(), ok: response.ok, promise: null };
      announceCloudReachability(response.ok);
      return response.ok;
    } catch {
      reachabilityProbe = { checkedAt: Date.now(), ok: false, promise: null };
      announceCloudReachability(false);
      return false;
    } finally {
      window.clearTimeout(timer);
    }
  })();
  return reachabilityProbe.promise;
}

// Bound an in-flight request too: a successful ping cannot guarantee that
// the next assessment request will finish before the connection disappears.
async function fetchCloudAssessment(originalFetch, input, init = {}, timeoutMs = 1800) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  const incomingSignal = init?.signal;
  let connectionLost = false;
  const onOffline = () => { connectionLost = true; controller.abort(); };
  window.addEventListener?.("offline", onOffline, { once: true });
  if (incomingSignal?.aborted) controller.abort();
  else incomingSignal?.addEventListener("abort", abort, { once: true });
  let timedOut = false;
  const timer = window.setTimeout(() => { timedOut = true; controller.abort(); }, timeoutMs);
  try {
    return await originalFetch(input, { ...init, signal: controller.signal });
  } catch (error) {
    if (timedOut || connectionLost) throw new TypeError("Assessment connection timed out or went offline; continue from the local copy.");
    throw error;
  } finally {
    window.clearTimeout(timer);
    incomingSignal?.removeEventListener("abort", abort);
    window.removeEventListener?.("offline", onOffline);
  }
}

function normalizePeriod(value) {
  const period = String(value || "BoSY").trim();
  return ["BoSY", "MoSY", "EoSY"].includes(period) ? period : "BoSY";
}

function getOfflineContentModes(snapshot, period) {
  const normalizedPeriod = normalizePeriod(period);
  return normalizeAssessmentContentModes(
    snapshot?.contentMode?.[normalizedPeriod]
  );
}

function getOfflineContentDefaults(snapshot, period) {
  const normalizedPeriod = normalizePeriod(period);
  return normalizeAssessmentContentDefaults(
    snapshot?.contentDefaults?.[normalizedPeriod]
  );
}

/*
 * Mirrors the server's catalogue read exactly: the full saved pool is narrowed
 * to what one assessment administers, using the same mode and the same seed
 * (the assessment code). An assessment that starts online and is later resumed
 * offline therefore keeps the very same letters, words and stories.
 */
function getOfflineAssessmentContent(snapshot, period, seed) {
  const normalizedPeriod = normalizePeriod(period);
  const defaults = cloneAssessmentContent(DEFAULT_ASSESSMENT_CONTENT);
  const source = snapshot?.activities?.[normalizedPeriod] || defaults[normalizedPeriod];
  const normalized = normalizeAssessmentPeriodContent(source);
  const trimmed = selectAssessmentContentForRun(
    normalized,
    getOfflineContentModes(snapshot, normalizedPeriod),
    seed,
    getOfflineContentDefaults(snapshot, normalizedPeriod)
  );
  const stories = trimmed.stories.map((story, index) => ({
    id: story?.id ?? `${normalizedPeriod.toLowerCase()}-story-${index + 1}`,
    title: String(story?.title || `Story ${index + 1}`),
    text: String(story?.text || ""),
    questions: getStoryQuestions(story),
    description: String(story?.description || "Story passage from Manage Assessment."),
    available: Boolean(String(story?.text || "").trim()),
  }));
  return {
    letters: trimmed.letters,
    words: trimmed.words,
    stories,
  };
}

function getOfflineQuestions(title, content) {
  return getSessionStoryQuestions({ story_title: title, assessment_content: content }).map(question => question.text);
}

function upsertOfflineResult(results, index, content, isCorrect, indexKey = "index") {
  const normalizedIndex = Number(index);
  const next = (Array.isArray(results) ? results : []).filter(
    (item) => Number(item?.[indexKey] ?? item?.index) !== normalizedIndex
  );
  next.push({
    [indexKey]: normalizedIndex,
    ...(indexKey !== "index" ? { index: normalizedIndex } : {}),
    content,
    isCorrect: Boolean(isCorrect),
  });
  return next.sort(
    (left, right) =>
      Number(left?.[indexKey] ?? left?.index) -
      Number(right?.[indexKey] ?? right?.index)
  );
}

function mergeOfflineComprehension(current, submitted) {
  if (!Array.isArray(submitted)) {
    return Array.isArray(current) ? current : [];
  }

  const byIndex = new Map();

  for (const item of Array.isArray(current) ? current : []) {
    const index = Number(item?.questionIndex ?? item?.question_index);
    if (Number.isInteger(index)) byIndex.set(index, item);
  }

  for (const item of submitted) {
    const index = Number(item?.questionIndex ?? item?.question_index);
    if (!Number.isInteger(index)) continue;
    byIndex.set(index, {
      questionIndex: index,
      isCorrect: Boolean(item?.isCorrect ?? item?.is_correct),
    });
  }

  return Array.from(byIndex.values()).sort(
    (left, right) =>
      Number(left.questionIndex) - Number(right.questionIndex)
  );
}

function mergeOfflineTaskResults(current, submitted, content) {
  const byIndex = new Map();
  for (const item of [...(Array.isArray(current) ? current : []), ...submitted]) {
    const index = Number(item?.index);
    if (!Number.isInteger(index) || index < 0 || index >= content.length) continue;
    byIndex.set(index, { index, content: content[index], isCorrect: Boolean(item?.isCorrect) });
  }
  return Array.from(byIndex.values()).sort((left, right) => left.index - right.index);
}

function calculateOfflineReadingProfile(totalPart1, readingAccuracy, comprehensionScore) {
  if (Number(totalPart1 || 0) <= 10) return "Low Emerging Reader";
  if (Number(readingAccuracy || 0) <= 25) return "High Emerging Reader";
  if (Number(readingAccuracy || 0) <= 50) {
    return Number(comprehensionScore || 0) === 0
      ? "High Emerging Reader"
      : "Developing Reader";
  }
  if (Number(readingAccuracy || 0) <= 75) {
    return Number(comprehensionScore || 0) <= 2
      ? "Developing Reader"
      : "Transitioning Reader";
  }
  return Number(comprehensionScore || 0) <= 4
    ? "Transitioning Reader"
    : "Reading At Grade Level";
}

function normalizeAssessmentAction(action) {
  const value = String(action || "").trim().toLowerCase();
  if (["host_join", "host-join", "join", "learner-join"].includes(value)) {
    return "learner_join";
  }
  if (["heartbeat", "learner-heartbeat"].includes(value)) {
    return "learner_heartbeat";
  }
  return value;
}

function passageWordsForHost(host) {
  const story = (host?.assessment_content?.stories || []).find(
    (item) =>
      String(item?.title || "").trim().toLowerCase() ===
      String(host?.story_title || "").trim().toLowerCase()
  );
  return String(story?.text || host?.current_content || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function calculateOfflineMetrics(host) {
  const task1 = Array.isArray(host?.task1Results) ? host.task1Results : [];
  const task2 = Array.isArray(host?.task2Results) ? host.task2Results : [];
  const miscues = Array.isArray(host?.passageMiscues) ? host.passageMiscues : [];
  const comprehension = Array.isArray(host?.comprehensionResults)
    ? host.comprehensionResults
    : [];
  const task1Score = task1.filter((item) => item?.isCorrect).length;
  const task2Score = task2.filter((item) => item?.isCorrect).length;
  const totalPart1Score = task1Score + task2Score;
  const timerSeconds =
    host?.timer_seconds !== null &&
    host?.timer_seconds !== undefined &&
    Number.isInteger(Number(host.timer_seconds))
    ? Math.max(0, Math.min(120, Number(host.timer_seconds)))
    : null;
  const passageWordCount = passageWordsForHost(host).length || 100;
  const passageWasAdministered = totalPart1Score > 10 && timerSeconds !== null;
  const totalMiscues = passageWasAdministered ? miscues.length : 0;
  const wordsRead = passageWasAdministered
    ? Math.max(0, passageWordCount - totalMiscues)
    : 0;
  const readingAccuracy = passageWasAdministered ? wordsRead : 0;
  /*
   * Comprehension answers can only exist once the passage stage actually ran,
   * so a recorded answer is always authoritative. Gating the score behind the
   * passage timer made a marked 3/6 read back as 0/6 whenever the timer value
   * had not been captured yet.
   */
  const comprehensionScore = comprehension.filter(
    (item) => item?.isCorrect
  ).length;
  const wpm = passageWasAdministered && timerSeconds > 0
    ? Number(((wordsRead / timerSeconds) * 60).toFixed(2))
    : null;

  return {
    task1Score,
    task2Score,
    totalPart1Score,
    part1ReadingLevel:
      totalPart1Score === 0
        ? "Full Refresher"
        : totalPart1Score <= 10
          ? "Moderate Refresher"
          : totalPart1Score <= 16
            ? "Light Refresher"
            : "Grade Ready",
    totalMiscues,
    wordsRead,
    passageWordCount,
    readingAccuracy,
    miscueAccuracy: readingAccuracy,
    timerSeconds,
    wpm,
    comprehensionScore,
    experienceRating: host?.experience_rating ?? null,
    observationLevel: host?.observation_level ?? null,
    remarks: host?.remarks || "",
    passageMiscues: passageWasAdministered ? miscues : [],
    storyNumber: String(host?.story_title || "").toLowerCase().includes("fields")
      ? 2
      : host?.story_title
        ? 1
        : null,
    classification: calculateOfflineReadingProfile(
      totalPart1Score,
      readingAccuracy,
      comprehensionScore
    ),
  };
}

function offlineAssessmentRecord(host, metrics) {
  return {
    id: Number(host?.server_assessment_session_id || host?.local_assessment_id || -Date.now()),
    learner_id: Number(host?.learner_id || 0),
    teacher_id: Number(host?.teacher_id || 0),
    assessment_period: normalizePeriod(host?.assessment_period),
    date_administered: host?.created_at || new Date().toISOString(),
    overall_classification: metrics.classification,
    is_completed: true,
    task1_score: metrics.task1Score,
    task2_score: metrics.task2Score,
    total_miscues: metrics.totalMiscues,
    miscue_accuracy: metrics.readingAccuracy,
    comprehension_score: metrics.comprehensionScore,
    classification_label: metrics.classification,
    timer_seconds: metrics.timerSeconds,
    experience_rating: metrics.experienceRating,
    observation_level: metrics.observationLevel,
    remarks: metrics.remarks || null,
    words_read: metrics.wordsRead,
    wpm: metrics.wpm,
    learner: host?.learner || null,
    task1_results: host?.task1Results || [],
    task2_results: host?.task2Results || [],
    passage_miscues: host?.passageMiscues || [],
    comprehension_results: host?.comprehensionResults || [],
    story_number: metrics.storyNumber,
    story_title: host?.story_title || null,
    story_questions: getSessionStoryQuestions(host).map(({ text, possibleAnswer }) => ({ text, possibleAnswer })),
    story_text: (host?.assessment_content?.stories || host?.story_choices || []).find(
      (story) => String(story?.title || "").trim().toLowerCase() ===
        String(host?.story_title || "").trim().toLowerCase()
    )?.text || "",
    offline_pending: true,
    offline_session_code: host?.code,
  };
}

function mergeHostPayload(host, payload) {
  const incoming = payload?.session || payload;
  if (!incoming || typeof incoming !== "object") return host;
  return {
    ...host,
    ...incoming,
    current_content:
      incoming.current_content ?? incoming.currentContent ?? host?.current_content ?? null,
    story_title:
      incoming.story_title ?? incoming.storyTitle ?? host?.story_title ?? "",
    task1Results:
      incoming.task1Results ?? payload?.task1Results ?? host?.task1Results ?? [],
    task2Results:
      incoming.task2Results ?? payload?.task2Results ?? host?.task2Results ?? [],
    comprehensionResults:
      incoming.comprehensionResults ??
      payload?.comprehensionResults ??
      host?.comprehensionResults ?? [],
    passageMiscues:
      incoming.metrics?.passageMiscues ??
      host?.passageMiscues ?? [],
    assessment_content:
      incoming.assessment_content ?? payload?.assessment_content ?? host?.assessment_content,
    story_choices:
      incoming.story_choices ?? payload?.story_choices ?? host?.story_choices,
    updated_at: new Date().toISOString(),
  };
}

async function rewriteQueuedReferences(transform, skippedId = "", userId = null) {
  const pending = await getOfflineOutbox();
  await Promise.all(
    pending
      .filter((entry) => entry?.id && entry.id !== skippedId &&
        (userId === null || !entry.userId || Number(entry.userId) === userId))
      .map(async (entry) => {
        const nextBody = transform(entry.body || {});
        if (nextBody === entry.body) return;
        await offlineSet(`outbox:${entry.id}`, { ...entry, body: nextBody });
      })
  );
}

const DATA_ACTIONS = new Set(["get_classes",
  "get_learners",
  "get_assessments",
  "get_activities",
  "get_assessment_detail",
]);

function parseAction(input) {
  try {
    const url = new URL(input, window.location.origin);
    return {
      url,
      pathname: url.pathname,
      action: String(url.searchParams.get("action") || "").trim().toLowerCase(),
    };
  } catch {
    return { url: null, pathname: "", action: "" };
  }
}

function jsonResponse(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...headers,
    },
  });
}

async function readResponseJson(response) {
  try {
    return await response.clone().json();
  } catch {
    return null;
  }
}

function isNetworkError(error) {
  return error instanceof TypeError || /network|fetch|offline|failed to fetch/i.test(String(error?.message || error));
}

function normalizeLearners(payload) {
  return Array.isArray(payload?.learners) ? payload.learners.filter(Boolean) : [];
}

function normalizeAssessments(payload) {
  return Array.isArray(payload?.assessments) ? payload.assessments.filter(Boolean) : [];
}

function learnerIdentity(learner) {
  return {
    id: Number(learner?.id ?? learner?.learner_id ?? learner?.learnerId ?? 0),
    lrn: String(learner?.lrn ?? learner?.LRN ?? "").trim(),
    class_section_id: classIdOf(learner),
  };
}

function sameLearner(left, right) {
  const a = learnerIdentity(left);
  const b = learnerIdentity(right);
  return (a.id && b.id && a.id === b.id) || (a.lrn && b.lrn && a.lrn === b.lrn && a.class_section_id === b.class_section_id);
}

function mergeCachedLearners(cached, cloud, tombstones = [], classes = null, readStartedAt = Date.now()) {
  const live = row => !(classes?.deletedSectionIds||[]).includes(classIdOf(row));
  cached=(cached||[]).filter(live);cloud=(cloud||[]).filter(live);
  const deleted = Array.isArray(tombstones) ? tombstones.filter(Boolean) : [];
  const cloudLearners = (Array.isArray(cloud) ? cloud.filter(Boolean) : []).filter(
    (learner) => !deleted.some((tombstone) => sameLearner(learner, tombstone))
  );
  const pending = (Array.isArray(cached) ? cached : []).filter(
    (learner) =>
      learner?.offline_pending &&
      !deleted.some((tombstone) => sameLearner(learner, tombstone)) &&
      !cloudLearners.some(
        (remote) => sameLearner(remote, learner)
      )
  );
  const byId = new Map(cached.map(row => [Number(row.id), row]));
  return [...cloudLearners.map(row => {
    const local = byId.get(Number(row.id));
    if (!local) return row;
    return {
      ...row,
      ...(Number(local.local_id) < 0 ? { local_id: Number(local.local_id) } : {}),
      ...(Number(local.recommendations_acknowledged_at) >= readStartedAt ? {
        period_recommendations: local.period_recommendations,
        recommendations_acknowledged_at: local.recommendations_acknowledged_at,
      } : {}),
    };
  }), ...pending];
}

async function rememberLearnerRecommendations(userId, sectionId, receipt, submitted) {
  const id = Number(receipt?.learner_id);
  if (!Number.isSafeInteger(id) || id <= 0 || !receipt?.period_recommendations) return;
  await updateSnapshot(userId, current => ({
    learners: current.learners.map(learner => Number(learner.id) === id && classIdOf(learner) === sectionId ? {
      ...learner,
      period_recommendations: applyLearnerRecommendationReceipt(learner.period_recommendations, receipt.period_recommendations, submitted),
      recommendations_acknowledged_at: Date.now(),
    } : learner),
  }));
}

function mergeCachedAssessments(cached, cloud, classes = null, readStartedAt = Date.now()) {
  const live = row => !(classes?.deletedSectionIds||[]).includes(classIdOf(row.learner)||classIdOf(row));
  cached=(cached||[]).filter(live);cloud=(cloud||[]).filter(live);
  const cachedAssessments = Array.isArray(cached) ? cached.filter(Boolean) : [];
  const cloudAssessments = (Array.isArray(cloud) ? cloud.filter(Boolean) : []).map(
    (remote) => {
      const local = cachedAssessments.find(
        (item) => Number(item?.id) === Number(remote?.id)
      );
      return local?.offline_pending ? { ...remote, ...local } : local ? { ...local, ...remote } : remote;
    }
  );
  const cloudIds = new Set(cloudAssessments.map(record => Number(record.id)));
  const pending = cachedAssessments.filter(record => !cloudIds.has(Number(record.id)) &&
    (record.offline_pending || record.offline_acknowledged_at >= readStartedAt));
  const periodKey = record => `${Number(record.learner_id)}:${record.assessment_period || ""}`;
  const pendingPeriods = new Set(pending.filter(record => record.is_completed).map(periodKey));
  // A learner/timeline match can be a different attempt. Keep the local
  // result visible until the server verifies its evidence and confirms its ID.
  return [...cloudAssessments.filter(record => !record.is_completed || !pendingPeriods.has(periodKey(record))), ...pending];
}

function requestBody(init) {
  if (!init?.body) return {};
  try {
    return typeof init.body === "string" ? JSON.parse(init.body) : {};
  } catch {
    return {};
  }
}

function replaceLearnerIdInAssessments(assessments, localId, serverId) {
  return assessments.map((item) =>
    Number(item?.learner_id ?? item?.learnerId) === Number(localId)
      ? {
          ...item,
          learner_id: serverId,
          learnerId: serverId,
          learner: item?.learner
            ? {
                ...item.learner,
                id: serverId,
                local_id: Number(localId),
              }
            : item?.learner,
        }
      : item
  );
}

function replaceLearnerReferencesInBody(body, localId, serverId) {
  if (!body || typeof body !== "object") return body;
  const next = { ...body };
  if (Number(next.learner_id) === Number(localId)) {
    next.learner_id = Number(serverId);
  }
  if (Number(next.learnerId) === Number(localId)) {
    next.learnerId = Number(serverId);
  }
  if (Array.isArray(next.learner_ids)) {
    next.learner_ids = next.learner_ids.map((value) =>
      Number(value) === Number(localId) ? Number(serverId) : value
    );
  }
  return next;
}

function mergeClassCatalog(cached, cloud, entries=[]) {
  if (Date.parse(cloud?.serverNow) < Date.parse(cached?.serverNow) &&
      Number(cloud?.roster_version || 0) <= Number(cached?.roster_version || 0)) return cached;
  const deletedYearIds=[...new Set([...(cached?.deletedYearIds||[]).filter(id=>!(cloud?.schoolYears||[]).some(y=>y.id===id&&!y.deletedAt&&!y.definition?.deletedAt)),...(cloud?.deletedYearIds||[])])];
  const deletedSectionIds=[...new Set([...(cached?.deletedSectionIds||[]).filter(id=>!(cloud?.sections||[]).some(s=>s.id===id&&!s.deletedAt)),...(cloud?.deletedSectionIds||[])])];
  const pending=new Set(entries.filter(entry=>["save_school_year","edit_school_year","save_class_section"].includes(entry.kind)).map(entry=>entry.body?.id));
  const merge=key=>[...(cloud?.[key]||[]).filter(item=>!pending.has(item.id)),...(cached?.[key]||[]).filter(item=>pending.has(item.id))];
  const deletedSchoolYearStarts=cloud?.deletedSchoolYearStarts??cached?.deletedSchoolYearStarts??[];
  const schoolYears=merge("schoolYears").filter(x=>!x.deletedAt&&!x.definition?.deletedAt&&!deletedYearIds.includes(x.id)&&!deletedSchoolYearStarts.includes(Number(x.startYear))).sort((a,b)=>a.startYear-b.startYear),visibleYearIds=new Set(schoolYears.map(y=>y.id));
  const schoolAssessmentTimelines=(cloud?.schoolAssessmentTimelines??cached?.schoolAssessmentTimelines)?.filter(a=>!deletedSchoolYearStarts.includes(Number(a.startYear)));
  const cloudArchives=cloud?.archives||[];
  const pendingArchives=(cached?.archives||[]).filter(item=>item.offline_pending && !cloudArchives.some(saved=>saved.kind==="learner" && Number(saved.sourceLearnerId)===Number(item.sourceLearnerId)));
  return {coordinatorManaged:cloud?.coordinatorManaged??cached?.coordinatorManaged,timelinePolicyVersion:cloud?.timelinePolicyVersion??cached?.timelinePolicyVersion,deletedSchoolYearStarts,assessmentWindows:[],schoolAssessmentTimelines,assessmentTimelines:(cloud?.assessmentTimelines??cached?.assessmentTimelines??[]).filter(a=>!deletedYearIds.includes(a.schoolYearId)),assessmentAuthorities:(cloud?.assessmentAuthorities||cached?.assessmentAuthorities||[]).filter(a=>!deletedYearIds.includes(a.schoolYearId)),schoolYears,sections:merge("sections").filter(x=>!x.deletedAt&&!deletedSectionIds.includes(x.id)&&visibleYearIds.has(x.schoolYearId)),deletedYearIds,deletedSectionIds,serverNow:cloud?.serverNow||cached?.serverNow,serverReceivedAt:cloud?.serverNow?(cloud.serverReceivedAt||Date.now()):cached?.serverReceivedAt,archives:cloud?.archives ? [...pendingArchives,...cloudArchives] : cached?.archives||[]};
}
async function rememberLearnerArchives(userId, archives) {
  if (!Array.isArray(archives) || !archives.length) return;
  const ids=new Set(archives.map(item=>item.id));
  const learners=new Set(archives.map(item=>Number(item.sourceLearnerId)));
  await updateSnapshot(userId,current=>({classes:{...current.classes,archives:[...archives,...(current.classes?.archives||[]).filter(item=>!ids.has(item.id)&&!(item.offline_pending&&learners.has(Number(item.sourceLearnerId))))]}}));
}
async function reconcileClassCatalog(userId, cloud, alreadySerialized=false) {
  if (!Array.isArray(cloud?.schoolYears)||!Array.isArray(cloud?.sections)) return;
  const work=async()=>{
    let current=await getSnapshot(userId);
    const deadYears=new Set(cloud.deletedYearIds||[]),deadSections=new Set(cloud.deletedSectionIds||[]);
    for(const section of current.classes?.sections||[]) if(deadYears.has(section.schoolYearId))deadSections.add(section.id);
    for(const learner of current.learners)if(deadSections.has(classIdOf(learner))) await discardDeletedLearner(userId,Number(learner.id),true);
    const changes=[],alias=cloud.year_alias,sectionAlias=cloud.section_alias;
    for(const entry of await getOfflineOutbox()){
      if(Number(entry.userId)!==userId)continue;
      const body=entry.body||{};
      const deleted=deadSections.has(body.class_section_id)||deadYears.has(body.school_year_id)||["save_school_year","edit_school_year"].includes(entry.kind)&&deadYears.has(body.id)||entry.kind==="save_class_section"&&deadSections.has(body.id);
      if(deleted){changes.push({key:`outbox:${entry.id}`,remove:true});continue;}
      if(sectionAlias){
        const next={...body};if(next.class_section_id===sectionAlias.from)next.class_section_id=sectionAlias.to;if(next.classSectionId===sectionAlias.from)next.classSectionId=sectionAlias.to;if(entry.kind==='save_class_section'&&next.id===sectionAlias.from)next.id=sectionAlias.to;
        if(JSON.stringify(next)!==JSON.stringify(body))changes.push({key:`outbox:${entry.id}`,value:{...entry,body:next}});
      }
      if(alias&&["save_class_section","edit_school_year"].includes(entry.kind)){
        const next={...body};if(next.school_year_id===alias.from)next.school_year_id=alias.to;if(entry.kind==="edit_school_year"&&next.id===alias.from)next.id=alias.to;
        changes.push({key:`outbox:${entry.id}`,value:{...entry,body:next}});
      }
    }
    if(sectionAlias){
      const mapLearner=row=>classIdOf(row)===sectionAlias.from?{...row,class_section_id:sectionAlias.to,...(row.classSectionId?{classSectionId:sectionAlias.to}:{})}:row;
      const mappedClasses={...current.classes,sections:[...new Map((current.classes?.sections||[]).map(x=>{const row=x.id===sectionAlias.from?{...x,id:sectionAlias.to}:x;return [row.id,row];})).values()]};
      changes.push({key:`teacher_snapshot:${userId}`,value:{...current,classes:mappedClasses,learners:current.learners.map(mapLearner),savedAt:Date.now()}});
      for(const stored of await offlineList('host_session:')){const host=stored.value;if(Number(host?.teacher_id)===userId&&host.learner&&classIdOf(host.learner)===sectionAlias.from)changes.push({key:stored.key,value:{...host,learner:mapLearner(host.learner)}});}
    }
    if(changes.length)await offlineApplyChanges(changes);
    current=await getSnapshot(userId);
    const cached=alias?{...current.classes,schoolYears:(current.classes?.schoolYears||[]).filter(x=>x.id!==alias.from),sections:(current.classes?.sections||[]).map(x=>x.schoolYearId===alias.from?{...x,schoolYearId:alias.to}:x)}:current.classes;
    const pending=await getOfflineOutbox();
    await updateSnapshot(userId,()=>({classes:mergeClassCatalog(cached,cloud,pending)}));
  };
  return alreadySerialized?work():serializeOfflineMutation(work);
}
// Bind only pre-upgrade, unscoped work to the uniquely matching backfilled
// 2026 class. Never move already scoped work or infer a newer enrollment.
async function upgradeLegacyClassWork(userId, catalog) {
  if (!Array.isArray(catalog?.schoolYears) || !Array.isArray(catalog?.sections)) return;
  await serializeOfflineMutation(async () => {
    const snapshot = await getSnapshot(userId);
    const legacyYears = new Set(catalog.schoolYears.filter(year => year.startYear === 2026).map(year => year.id));
    const match = row => {
      const name = String(row?.section || snapshot.user?.section || "Unassigned").trim().toLowerCase();
      const candidates = catalog.sections.filter(section => legacyYears.has(section.schoolYearId) && section.name.toLowerCase() === name && !section.archivedAt);
      return candidates.length === 1 ? candidates[0].id : null;
    };
    const learners = snapshot.learners.map(row => classIdOf(row) ? row : { ...row, class_section_id: match(row) });
    const changes = [];
    for (const entry of await getOfflineOutbox()) {
      if (Number(entry.userId) !== userId || entry.kind !== "add_learner" || classIdOf(entry.body)) continue;
      const id = match(entry.body);
      if (id) changes.push({ key: `outbox:${entry.id}`, value: { ...entry, body: { ...entry.body, class_section_id: id, roster_version: snapshot.rosterVersion || 0 } } });
    }
    if (changes.length || learners.some((row, index) => classIdOf(row) !== classIdOf(snapshot.learners[index]))) {
      changes.push({ key: `teacher_snapshot:${userId}`, value: { ...snapshot, learners, savedAt: Date.now() } });
      await offlineApplyChanges(changes);
    }
  });
}
async function reconcileRosterVersion(userId, value) {
  if(!Number.isInteger(value)||value<0)return;
  if(value<=Number((await getSnapshot(userId)).rosterVersion||0))return;
  await serializeOfflineMutation(async()=>{
    const current=await getSnapshot(userId);
    if(value<=Number(current.rosterVersion||0))return;
    const hosts=(await offlineList("host_session:")).map(row=>row.value).filter(host=>Number(host.teacher_id)===userId);
    const codes=hosts.map(host=>host.code);
    const entries=await getOfflineOutbox();
    const related=entry=>OFFLINE_ASSESSMENT_ACTIONS.has(entry.kind)||["add_learner","delete_learner","delete_learners","save_assessment_records","assessment_commit","save_learner_recommendations"].includes(entry.kind);
    const changes=entries.filter(entry=>(!entry.userId||Number(entry.userId)===userId)&&related(entry)).map(entry=>({key:`outbox:${entry.id}`,remove:true}));
    for(const host of hosts) changes.push({key:`host_session:${host.code}`,value:{code:host.code,teacher_id:userId,learner_id:host.learner_id,ended:true,deleted:true,stage:"ended",local_delete_pending:true}});
    for(const row of await offlineList(`sync_recovery:${userId}:`))changes.push({key:row.key,remove:true});
    changes.push({key:`teacher_snapshot:${userId}`,value:{...current,learners:[],assessments:[],learnerTombstones:[],deletedLearners:[],classes:{...current.classes,archives:[]},rosterVersion:value,savedAt:Date.now()}});
    await offlineApplyChanges(changes);
    await finishDeletedSessionCleanup(userId,codes);
    announceTeacherDataUpdated("roster-reset");
  });
}

async function getSnapshot(userId) {
  const saved = await getOfflineTeacherSnapshot(userId).catch(() => null);
  return {
    ...SNAPSHOT_DEFAULT,
    ...(saved || {}),
    learners: Array.isArray(saved?.learners) ? saved.learners : [],
    assessments: Array.isArray(saved?.assessments) ? saved.assessments : [],
    learnerTombstones: Array.isArray(saved?.learnerTombstones)
      ? saved.learnerTombstones
      : [],
  };
}

function updateSnapshot(userId, updater, persist = null) {
  const task = async () => {
    const current = await getSnapshot(userId);
    const patch = typeof updater === "function"
      ? await updater(current)
      : updater;
    const next = { ...current, ...(patch || {}), savedAt: Date.now() };
    if (persist) await persist(next);
    else await saveOfflineTeacherSnapshot(userId, next);
    return next;
  };
  const pending = snapshotMutationChain.then(task, task);
  snapshotMutationChain = pending.catch(() => {});
  return pending;
}

function setSnapshot(userId, patch) {
  return updateSnapshot(userId, patch);
}

function extractOfflineToken(session) {
  if (session?.signedOut) return "";
  return String(session?.offlineToken || session?.token || "").trim();
}

function isActiveOfflineSession(session) {
  return Boolean(
    session &&
    !session.signedOut &&
    extractOfflineToken(session) &&
    Number(session.expiresAt || 0) > Date.now() &&
    Number(session.user?.id || 0) > 0
  );
}

async function bootstrapOfflineSession({ allowSignedOut = false } = {}) {
  try {
    const response = await fetch("/api/auth/offline", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return null;
    const data = await response.json();
    if (!data?.offlineToken || !data?.user?.id) return null;
    const existing = await getOfflineTeacherSession().catch(() => null);
    if (existing?.signedOut && !allowSignedOut) return null;

    const session = {
      version: 1,
      user: data.user,
      offlineToken: data.offlineToken,
      expiresAt: Number(data.expiresAt || 0),
      signedOut: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    await saveOfflineTeacherSession(session, { allowSignedOut });
    return session;
  } catch {
    return null;
  }
}

async function rememberSuccessfulAuth(payload, { allowSignedOut = false } = {}) {
  if (!payload?.user?.id) return;
  const existing = await getOfflineTeacherSession().catch(() => null);
  if (existing?.signedOut && !allowSignedOut) return;
  await saveOfflineTeacherSession({
    ...(existing || {}),
    user: payload.user,
    signedOut: false,
    updatedAt: Date.now(),
  }, { allowSignedOut }).catch(() => {});

  const bootstrapped = await bootstrapOfflineSession({ allowSignedOut });
  if (bootstrapped?.user?.id) {
    await setSnapshot(bootstrapped.user.id, { user: bootstrapped.user });
    void warmTeacherSnapshot(bootstrapped.user.id);
    blockedOutboxEntry = null;
    void syncOutbox(true);
  }
}

function rememberCoordinatorLibrary(current,payload){if(!payload?.coordinatorManaged||!payload.catalogRevisions)return {};const versions={...current.catalogVersions};for(const [period,id] of Object.entries(payload.catalogRevisions))versions[id]={period,content:payload.activities[period],modes:payload.contentMode?.[period],defaults:payload.contentDefaults?.[period]};return {coordinatorLibrary:payload,catalogVersions:versions};}
async function warmTeacherSnapshot(userId) {
  const session = await getOfflineTeacherSession().catch(() => null);
  const token = isActiveOfflineSession(session) ? extractOfflineToken(session) : "";
  const requests = [
    ["/api/assessment?action=get_classes", "classes"],
    ["/api/assessment?action=get_learners", "learners"],
    ["/api/assessment?action=get_assessments", "assessments"],
    ["/api/assessment?action=get_activities", "activities"],
  ];

  const readStartedAt = Date.now();
  const responses = await Promise.all(
    requests.map(async ([url, key]) => {
      try {
        const response = await fetchCloudAssessment(
          window.__crlOriginalFetch,
          url,
          makeBearerInit(
            {
              credentials: "include",
              cache: "no-store",
              headers: { Accept: "application/json" },
            },
            token
          ),
          10000
        );
        if (!response.ok) return [key, null];
        return [key, await response.json()];
      } catch {
        return [key, null];
      }
    })
  );

  const cloud = Object.fromEntries(responses);
  if(cloud.classes) await reconcileRosterVersion(userId,cloud.classes.roster_version);
  if(cloud.learners) await reconcileRosterVersion(userId,cloud.learners.roster_version);
  const currentVersion = Number((await getSnapshot(userId)).rosterVersion || 0);
  for (const key of ["learners", "assessments"]) {
    if (cloud[key] && Number(cloud[key].roster_version || 0) < currentVersion) cloud[key] = null;
  }
  if (cloud.classes?.sections) { await reconcileClassCatalog(userId, cloud.classes); await upgradeLegacyClassWork(userId, cloud.classes); }
  const pendingClasses = await getOfflineOutbox();

  await updateSnapshot(userId, (current) => ({
    ...rememberCoordinatorLibrary(current,cloud.activities),
    ...(cloud.classes?.sections ? { classes: mergeClassCatalog(current.classes, cloud.classes, pendingClasses) } : {}),
    ...(cloud.learners
      ? {
          learners: mergeCachedLearners(
            current.learners,
            normalizeLearners(cloud.learners),
            current.learnerTombstones, current.classes, readStartedAt
          ),
        }
      : {}),
    ...(cloud.assessments
      ? {
          assessments: mergeCachedAssessments(
            current.assessments,
            normalizeAssessments(cloud.assessments), current.classes, readStartedAt
          ),
        }
      : {}),
    ...(cloud.activities?.activities && !current.activitiesOfflinePending
      ? { activities: cloud.activities.activities }
      : {}),
    ...(cloud.activities?.contentMode && !current.contentModeOfflinePending
      ? { contentMode: cloud.activities.contentMode }
      : {}),
    ...(cloud.activities?.contentDefaults && !current.contentModeOfflinePending
      ? { contentDefaults: cloud.activities.contentDefaults }
      : {}),
  })).catch(() => {});
}

function makeBearerInit(init, token) {
  const next = { ...(init || {}) };
  const headers = new Headers(next.headers || {});
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  next.headers = headers;
  return next;
}

async function finishDeletedSessionCleanup(userId, codes) {
  if (!codes.length) return;
  // The terminal host markers are committed first. If this second database
  // fails, its pending flag retries cleanup and blocks all late writes.
  await purgeAssessmentSessionData(codes);
  const changes = [];
  for (const code of codes) {
    const host = await getOfflineHostSession(code);
    if (host?.deleted && Number(host.teacher_id) === userId) changes.push({ key: `host_session:${code}`, value: { ...host, local_delete_pending: false } });
    disconnectAssessmentPeer(code);
  }
  if (changes.length) await offlineApplyChanges(changes);
  try { discardRecoveryCodes(userId, codes); } catch {}
  try {
    const saved = JSON.parse(window.localStorage?.getItem("crla_host_session") || "null");
    if (codes.includes(String(saved?.code || saved?.session?.code || "").toUpperCase())) window.localStorage.removeItem("crla_host_session");
  } catch {}
}

async function discardDeletedLearner(userId, learnerId, alreadySerialized = false) {
  const work = async () => {
    const commit = async () => {
      const active = await getOfflineTeacherSession();
      if (!isActiveOfflineSession(active) || Number(active.user.id) !== userId) return 0;
      const snapshot = await getOfflineTeacherSnapshot(userId) || SNAPSHOT_DEFAULT;
      const entries = await getOfflineOutbox();
      const hosts = (await offlineList("host_session:")).map(item => item.value);
      const archives = await offlineList(`sync_recovery:${userId}:`);
      const plan = planDeletedLearnerCleanup({ userId, learnerId, snapshot, entries, hosts, archives, now: Date.now() });
      if (!plan) return 0;
      await offlineApplyChanges(plan.changes);
      await finishDeletedSessionCleanup(userId, plan.codes);
      announceTeacherDataUpdated("learner-deleted");
      return plan.removed;
    };
    const pending = snapshotMutationChain.then(commit, commit);
    snapshotMutationChain = pending.catch(() => {});
    return pending;
  };
  return alreadySerialized ? work() : serializeOfflineMutation(work);
}

async function cleanupLegacyDeletedLearners(userId) {
  const archives = await offlineList(`sync_recovery:${userId}:`);
  const hosts = (await offlineList("host_session:")).map(item => item.value);
  const ids = new Set(archives.filter(row => Number(row.value?.userId) === userId).map(row => Number(row.value.learnerId)));
  for (const host of hosts) if (host?.offline_recovery_id && Number(host.teacher_id) === userId) ids.add(Number(host.learner_id));
  for (const id of ids) await discardDeletedLearner(userId, id);
  const pending = (await offlineList("host_session:")).map(row => row.value)
    .filter(host => host?.deleted && host.local_delete_pending && Number(host.teacher_id) === userId);
  if (pending.length) await serializeOfflineMutation(() => finishDeletedSessionCleanup(userId, pending.map(host => host.code)));
}

async function reconcileUnavailableLearners(entries, userId, token) {
  if (!entries.some(entry=>!entry.userId||Number(entry.userId)===userId)) return 0;
  const catalogResponse=await fetchCloudAssessment(window.__crlOriginalFetch,"/api/assessment?action=get_classes",makeBearerInit({credentials:"include",cache:"no-store"},token),10000);
  const catalog=await readResponseJson(catalogResponse);
  if(catalogResponse.ok&&catalog?.status==="ok"&&!catalog.offline){await reconcileRosterVersion(userId,catalog.roster_version);await reconcileClassCatalog(userId,catalog);}
  const snapshot = await getOfflineTeacherSnapshot(userId) || SNAPSHOT_DEFAULT;
  const hosts = (await offlineList("host_session:")).map(row => row.value);
  const candidates = queuedLearnerIds({ userId, entries, hosts, snapshot });
  if (!candidates.length && !entries.some(entry=>entry.kind==="add_learner")) return 0;
  const response = await fetchCloudAssessment(window.__crlOriginalFetch, "/api/assessment?action=get_learners",
    makeBearerInit({ credentials: "include", cache: "no-store", headers: { Accept: "application/json" } }, token), 10000);
  const data = await readResponseJson(response);
  if (!response.ok || data?.status !== "ok" || !Array.isArray(data.learners) || data.offline) return 0;
  await reconcileRosterVersion(userId,data.roster_version);
  if (Number(data.roster_version || 0) < Number((await getSnapshot(userId)).rosterVersion || 0)) return 0;
  const ownedIds = new Set(data.learners.map(learner => Number(learner.id)));
  let removed = 0;
  for (const learnerId of candidates) if (learnerId > 0 && !ownedIds.has(learnerId)) {
    removed += await discardDeletedLearner(userId, learnerId);
  }
  return removed;
}


async function discardCanceledAssessmentWork(userId, codes, automaticTimeout = false) {
  const entries = await getOfflineOutbox();
  const hosts = (await offlineList("host_session:")).map(row => row.value);
  const plan = buildCanceledAssessmentPlan({
    userId, codes, entries, hosts, automaticTimeout, now: Date.now(),
  });
  if (!plan.canceledCodes.length) return plan;

  // Keep cancellation and journal compaction in one IndexedDB transaction.
  // A canceled run retains its terminal host_end request.
  await offlineApplyChanges(plan.changes);
  await purgeAssessmentSessionData(plan.canceledCodes);

  const removedIds = new Set(plan.canceledAssessmentIds.map(Number));
  const targetCodes = new Set(plan.canceledCodes);
  await updateSnapshot(userId, current => ({
    assessments: (current.assessments || []).filter(record =>
      !targetCodes.has(String(record?.offline_session_code || "").trim().toUpperCase()) &&
      !removedIds.has(Number(record?.id))
    ),
  }));
  try { discardRecoveryCodes(userId, plan.canceledCodes); } catch {}
  try {
    const saved = JSON.parse(window.localStorage?.getItem("crla_host_session") || "null");
    if (targetCodes.has(String(saved?.code || saved?.session?.code || "").toUpperCase())) {
      window.localStorage.removeItem("crla_host_session");
    }
  } catch {}
  announceTeacherDataUpdated("assessment-canceled");
  return plan;
}

async function acknowledgeCloudCancellation(originalFetch, entry, userId, token) {
  if (entry?.kind !== "host_end" || entry.body?.auto_timeout === true ||
      Number(entry.userId) !== userId || !navigator.onLine) return null;
  const localCode = queuedAssessmentCode(entry);
  const host = await getOfflineHostSession(localCode);
  if (!host?.canceled || Number(host.teacher_id || host.teacherId) !== userId) return null;

  // A journal-only start may still be in flight or may never reach the cloud.
  // Leave those runs to ordered replay, which can resolve the server code.
  const serverCode = host.server_code || (host.offline_created === false ? localCode : "");
  if (!serverCode) return null;

  let receipt;
  try {
    const response = await fetchCloudAssessment(originalFetch, entry.url, makeBearerInit({
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ action: "host_end", code: serverCode }),
    }, token), liveAssessmentRequestTimeoutMs("host_end", "POST"));
    if (!response.ok) return null;
    receipt = await readResponseJson(response);
    if (receipt?.status !== "ok" || (!receipt.session?.ended && !receipt.already_ended)) return null;
  } catch (error) {
    if (!isNetworkError(error) && error?.name !== "AbortError") throw error;
    return null;
  }

  await serializeOfflineMutation(async () => {
    const entries = await getOfflineOutbox(userId);
    const pending = entries.find(row => row.id === entry.id);
    if (pending?.kind === "host_end" && pending.body?.auto_timeout !== true) {
      await removeOfflineMutation(entry.id);
    }
  }).catch(error => console.warn("Cloud ended the assessment. Local acknowledgement will retry:", error));
  // The learner may be paired under the original local code after sync.
  return {
    ...receipt,
    session: { ...receipt.session, code: localCode, stage: "ended", ended: true, connected: false },
  };
}

async function relatedCancellationCodes(userId, code, automaticTimeout) {
  const selected = normalizeCanceledCodes(code);
  if (!automaticTimeout || !selected.length) return selected;
  const hosts = (await offlineList("host_session:")).map(row => row.value);
  const root = hosts.find(host => String(host?.code || "").toUpperCase() === selected[0]);
  if (!root || Number(root.teacher_id || root.teacherId) !== Number(userId)) return selected;
  const snapshot = await getSnapshot(userId);
  const learners = snapshot.learners || [];
  const sectionOf = host => {
    const learner = learners.find(row => Number(row.id) === Number(host?.learner_id));
    return host?.learner?.classSectionId || host?.learner?.class_section_id ||
      learner?.classSectionId || learner?.class_section_id || null;
  };
  const section = sectionOf(root);
  if (!section) return selected;
  return normalizeCanceledCodes([
    ...selected,
    ...hosts.filter(host => host && !host.ended &&
      Number(host.teacher_id || host.teacherId) === Number(userId) &&
      String(sectionOf(host) || "") === String(section)
    ).map(host => host.code),
  ]);
}

async function acknowledgeOfflineEnrollment(userId, entry, serverLearner) {
  await updateSnapshot(userId, (current) => ({
    learners: [
      ...current.learners.filter(learner => Number(learner.id) !== Number(entry.localId) &&
        Number(learner.id) !== Number(serverLearner.id)),
      { ...serverLearner, local_id: Number(entry.localId), offline_pending: false },
    ],
    classes: {...current.classes, archives: (current.classes?.archives||[]).map(item=>item.offline_pending && Number(item.sourceLearnerId)===Number(entry.localId) ? {...item,sourceLearnerId:Number(serverLearner.id)} : item)},
    assessments: replaceLearnerIdInAssessments(current.assessments, entry.localId, serverLearner.id),
    learnerTombstones: current.learnerTombstones.map((tombstone) =>
      Number(tombstone?.id) === Number(entry.localId)
        ? { ...tombstone, id: Number(serverLearner.id) }
        : tombstone
    ),
  }));
  await rewriteQueuedReferences(
    (queuedBody) => replaceLearnerReferencesInBody(
      queuedBody,
      entry.localId,
      serverLearner.id
    ),
    entry.id,
    userId
  );
  const localHosts = await offlineList("host_session:").catch(() => []);
  await Promise.all(
    localHosts
      .filter(({ value }) => Number(value?.teacher_id) === userId &&
        Number(value?.learner_id) === Number(entry.localId))
      .map(({ value }) => saveOfflineHostSession(value.code, {
        ...value,
        learner_id: Number(serverLearner.id),
        learner: value.learner
          ? { ...value.learner, ...serverLearner, id: Number(serverLearner.id) }
          : serverLearner,
      }))
  );
}

// An assessment or profile journal can be blocked independently of adding a
// learner. Keep roster and class changes ordered with one another.
function independentOfEnrollment(entry, userId) {
  if (Number(entry.userId) && Number(entry.userId) !== userId) return false;
  return OFFLINE_ASSESSMENT_ACTIONS.has(entry.kind) ||
    ["assessment_commit", "save_assessment_records", "update_user", "submit_teacher_report", "save_learner_recommendations"].includes(entry.kind);
}

async function syncEnrollmentForAssessment(userId, learnerId, originalFetch) {
  // Let any existing replay finish first. It may already have saved this row.
  if (outboxSyncPromise) {
    let timer;
    try {
      await Promise.race([outboxSyncPromise, new Promise(resolve => {
        timer = window.setTimeout(resolve, 4000);
      })]);
    } finally {
      window.clearTimeout(timer);
    }
    if (outboxSyncPromise) return;
  }
  const work = () => serializeOfflineMutation(async () => {
    const session = await getOfflineTeacherSession();
    if (!isActiveOfflineSession(session) || Number(session.user.id) !== userId) return;
    const entries = await getOfflineOutbox();
    const index = entries.findIndex(entry => entry.kind === "add_learner" &&
      Number(entry.userId) === userId && Number(entry.localId) === learnerId && entry.body?._teacher_enrollment);
    if (index < 0 || !entries.slice(0, index).every(entry => independentOfEnrollment(entry, userId))) return;
    const entry = entries[index];
    const response = await fetchCloudAssessment(originalFetch, "/api/assessment?action=add_learner", makeBearerInit({
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ ...entry.body, action: "add_learner", _offline_replay: true }),
    }, extractOfflineToken(session)), 10000);
    const payload = await readResponseJson(response);
    if (!response.ok || !(Number(payload?.learner?.id) > 0)) {
      return {
        status: response.ok ? 502 : response.status,
        error: payload?.error || "Unable to save this learner online.",
      };
    }
    await acknowledgeOfflineEnrollment(userId, entry, payload.learner);
    await removeOfflineMutation(entry.id);
    if (blockedOutboxEntry?.id === entry.id) blockedOutboxEntry = null;
    announceTeacherDataUpdated("learner-enrollment-synchronized");
  });
  const replay = navigator.locks?.request
    ? navigator.locks.request("crl-teacher-outbox-sync", { ifAvailable: true }, lock => lock ? work() : undefined)
    : work();
  // Also coordinate with this tab's regular replay on browsers without Web Locks.
  const inFlight = Promise.resolve(replay).catch(() => {});
  outboxSyncPromise = inFlight;
  try {
    return await replay;
  } catch (error) {
    if (!isNetworkError(error)) throw error;
    return { status: 503, error: "The connection dropped while saving this learner." };
  } finally {
    if (outboxSyncPromise === inFlight) outboxSyncPromise = null;
  }
}

async function reconcileCompletedOfflineRun(userId, code, localHost, token) {
  const hostOwner = Number(localHost?.teacher_id ?? localHost?.teacherId);
  if (hostOwner !== userId || !localHost.ended || localHost.stage !== "completed") return null;
  const pending = await getOfflineOutbox(userId);
  const belongsToRun = entry => OFFLINE_ASSESSMENT_ACTIONS.has(entry.kind) &&
    Number(entry.userId || userId) === userId && queuedAssessmentCode(entry) === code;
  const final = pending.find(entry => entry.kind === "save_final_assessment_review" && belongsToRun(entry));
  const start = pending.find(entry => entry.kind === "host_start" && belongsToRun(entry));
  const response = await fetchCloudAssessment(window.__crlOriginalFetch,
    "/api/assessment?action=reconcile_offline_assessment", makeBearerInit({
      method: "POST", credentials: "include", cache: "no-store",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        action: "reconcile_offline_assessment",
        _offline_replay: true,
        code: localHost.server_code || code,
        learner_id: Number(localHost.learner_id),
        restore_expired: Boolean(final),
        offline_created: Boolean(start && localHost.offline_created && !localHost.server_code),
        period: localHost.assessment_period,
        offline_window_grant: start?.body?.offline_window_grant || localHost.offline_window_grant,
        offline_started_at: start?.body?.offline_started_at || localHost.created_at,
        remarks: localHost.remarks,
        evidence: {
          letters: (localHost.task1Results || []).map(row => ({ letterIndex: row.index, letter: row.content, isCorrect: row.isCorrect })),
          words: (localHost.task2Results || []).map(row => ({ wordIndex: row.index, word: row.content, isCorrect: row.isCorrect })),
          comprehension: localHost.comprehensionResults || [],
          miscues: localHost.passageMiscues || [],
          storyTitle: localHost.story_title,
          timerSeconds: localHost.timer_seconds,
          experienceRating: localHost.experience_rating,
          observationLevel: localHost.observation_level,
        },
      }),
    }, token), assessmentReplayRequestTimeoutMs("save_final_assessment_review"));
  const receipt = await readResponseJson(response);
  const serverId = Number(receipt?.assessment_session_id);
  if (!response.ok || receipt?.completed !== true || !Number.isSafeInteger(serverId) || serverId <= 0) {
    if ([400, 401, 403, 404, 409].includes(response.status)) return null;
    if (response.status === 429 || response.status >= 500) {
      throw new TypeError("The cloud assessment service is temporarily unavailable.");
    }
    throw new Error(receipt?.error || "The server did not acknowledge the offline assessment.");
  }

  return serializeOfflineMutation(async () => {
    const currentHost = await getOfflineHostSession(code);
    if (!currentHost || currentHost.canceled || currentHost.deleted ||
        Number(currentHost.teacher_id ?? currentHost.teacherId) !== userId) return { count: 0 };
    const entries = await getOfflineOutbox(userId);
    const acknowledged = entries.filter(belongsToRun);
    const changes = acknowledged.map(entry => ({ key: `outbox:${entry.id}`, remove: true }));
    const localId = Number(currentHost.local_assessment_id);
    const previousServerId = Number(currentHost.server_assessment_session_id);
    const isLocalRecordId = value => [localId, previousServerId].includes(Number(value));
    const edits = entries.filter(entry => entry.kind === "save_assessment_records" &&
      Number(entry.userId || userId) === userId && entry.body?.records?.some(record => isLocalRecordId(record.id)));
    for (const entry of edits) {
      changes.push({ key: `outbox:${entry.id}`, value: {
        ...entry,
        body: { ...entry.body, records: entry.body.records.map(record =>
          isLocalRecordId(record.id) ? { ...record, id: serverId } : record) },
      } });
    }
    changes.push({ key: `host_session:${code}`, value: {
      ...currentHost, server_code: localHost.server_code || code,
      server_assessment_session_id: serverId, local_pending_sync: false,
      offline_created: false, offline: false, synced_at: new Date().toISOString(),
    } });
    await updateSnapshot(userId, snapshot => {
      const pendingResult = snapshot.assessments.find(record => record.offline_session_code === code);
      const cloudResult = snapshot.assessments.find(record => Number(record.id) === serverId && record !== pendingResult);
      if (!pendingResult && cloudResult) return {};
      const result = { ...(pendingResult || offlineAssessmentRecord(currentHost, calculateOfflineMetrics(currentHost))),
        ...(edits.length ? null : cloudResult),
        id: serverId, offline_pending: Boolean(edits.length), offline_acknowledged_at: Date.now() };
      return { assessments: [...snapshot.assessments.filter(record => record !== pendingResult && record !== cloudResult), result] };
    }, snapshot => offlineApplyChanges([...changes, { key: `teacher_snapshot:${userId}`, value: snapshot }]));
    return { count: acknowledged.length };
  });
}

async function performOutboxSync() {
  const session = await getOfflineTeacherSession();
  if (!isActiveOfflineSession(session)) {
    publishSyncStatus({ phase: "idle" });
    return;
  }
  const userId = Number(session.user.id);
  // Inspect the real outbox *before* maintenance. Old orphan cleanup can
  // fail even with no pending writes, which previously caused a permanent
  // "Changes saved on this device" popup every two seconds.
  const firstRead = await getOfflineOutbox(userId);
  // On an upgraded device, an old 0/38 journal may still contain a host_end
  // behind 37 obsolete answers. Compact it before any replay starts.
  const oldCancellationCodes = [...new Set(firstRead
    .filter(entry => entry.kind === "host_end")
    .map(queuedAssessmentCode).filter(Boolean))];
  if (oldCancellationCodes.length) {
    await serializeOfflineMutation(async () => {
      const current = await getOfflineOutbox(userId);
      const hosts = (await offlineList("host_session:")).map(row => row.value);
      for (const code of oldCancellationCodes) {
        const host = hosts.find(row => String(row?.code || "").toUpperCase() === code);
        if (host?.stage === "completed" && host.ended) continue;
        const relevant = current.filter(row => queuedAssessmentCode(row) === code);
        if (!host?.canceled || relevant.some(row => !["host_start", "host_end"].includes(row.kind)) ||
            relevant.filter(row => row.kind === "host_end").length > 1) {
          await discardCanceledAssessmentWork(userId, [code],
            relevant.some(row => row.kind === "host_end" && row.body?.auto_timeout === true));
        }
      }
    });
  }
  if (!firstRead.length) {
    blockedOutboxEntry = null;
    try {
      await cleanupLegacyDeletedLearners(userId);
    } catch (maintenanceError) {
      console.warn("Offline maintenance will retry without affecting synchronized records:",
        maintenanceError?.message || maintenanceError);
    }
    const visible = window.__crlOfflineSyncStatus;
    const recentSuccess = visible?.phase === "success" && visible.userId === userId &&
      Date.now() - visible.finishedAt < 4000;
    if (!recentSuccess && !(await getOfflineOutbox(userId)).length) publishSyncStatus({ phase: "idle" });
    return;
  }
  // When there are queued writes, keep the ownership/tombstone cleanup guard
  // ahead of replay, then re-read the queue after it may have removed entries.
  await cleanupLegacyDeletedLearners(userId);
  let entries = await getOfflineOutbox(userId);
  if (oldCancellationCodes.length && navigator.onLine && window.__crlOriginalFetch &&
      await canReachCloud(window.__crlOriginalFetch)) {
    const token = extractOfflineToken(session);
    // An independent cloud cancellation must not wait for a roster edit,
    // report, or another learner's work to be accepted.
    for (const entry of entries.filter(row => row.kind === "host_end")) {
      await acknowledgeCloudCancellation(window.__crlOriginalFetch, entry, userId, token)
        .catch(error => console.warn("Cloud cancellation will retry:", error));
    }
    entries = await getOfflineOutbox(userId);
  }
  if (!entries.length) { blockedOutboxEntry = null; publishSyncStatus({ phase: "idle" }); return; }
  if (blockedOutboxEntry) {
    const blockedRow = entries.find(row => row.id === blockedOutboxEntry.id &&
      Number(row.userId || userId) === Number(blockedOutboxEntry.userId));
    if (blockedRow && Number(blockedOutboxEntry.userId) === userId) {
      const current = await describeOfflineMutation(blockedRow, userId).catch(() => null);
      publishSyncStatus({ phase: "blocked", code: blockedOutboxEntry.code, completed: 0, total: entries.length,
        current, message: blockedOutboxEntry.message });
      return;
    }
    blockedOutboxEntry = null;
  }
  const token = extractOfflineToken(session);
  const learnerIdMap = new Map();
  const hostCodeMap = new Map();
  let synchronizedAny = false;
  let assessmentRecordsSynced = false;
  let completed = 0;
  let failure = "";
  let failureCode = "";
  let blocked = false;
  let current = null;
  const completedNeedsReview = new Set();
  if (!navigator.onLine || !window.__crlOriginalFetch || !await canReachCloud(window.__crlOriginalFetch)) {
    const firstPending = await describeOfflineMutation(entries[0], userId).catch(() => null);
    publishSyncStatus({ phase: "waiting", completed: 0, total: entries.length, current: firstPending,
      message: "Saved on this device. Waiting for an internet connection." });
    return;
  }
  // Verify the roster once before replay, so obsolete learners from older
  // versions are cleared without repeatedly submitting known-invalid starts.
  await reconcileUnavailableLearners(entries, userId, token);
  if (entries.some(entry => entry.kind === "add_learner" && !classIdOf(entry.body))) await warmTeacherSnapshot(userId);
  for (const queuedEntry of entries) {
    // The catch handler runs outside this try block. Keep the entry in the
    // enclosing scope so an unacknowledged mutation cannot trigger a second
    // ReferenceError and replace the actionable error with a ghost sync toast.
    let entry = queuedEntry;
    try {
      const activeSession = await getOfflineTeacherSession();
      if (!isActiveOfflineSession(activeSession) || Number(activeSession.user.id) !== userId) {
        publishSyncStatus({ phase: "idle" });
        return;
      }
      // Re-read after preceding acknowledgements may have replaced local IDs.
      const pending = await getOfflineOutbox(userId);
      entry = pending.find(item => item.id === queuedEntry.id);
      if (!entry) continue;
      if (entry.userId && Number(entry.userId) !== userId) {
        blocked = true;
        failure = "Sign in to the account that saved these changes to synchronize them.";
        current = null;
        break;
      }
      current = await describeOfflineMutation(entry, userId);
      publishSyncStatus({ phase: "syncing", userId, completed, total: completed + pending.length, current,
        message: "Keep this app open while changes are being synchronized." });
      const originalBody = entry.body || {};
      const offlineCode = queuedAssessmentCode(entry);
      if (completedNeedsReview.has(offlineCode) && OFFLINE_ASSESSMENT_ACTIONS.has(entry.kind)) continue;
      const localHost = offlineCode
        ? await getOfflineHostSession(offlineCode).catch(() => null)
        : null;
      if (localHost?.canceled && !["host_start", "host_end"].includes(entry.kind)) {
        await removeOfflineMutation(entry.id);
        continue;
      }
      if (localHost?.deleted && Number(localHost.teacher_id) === userId) {
        const removed = await discardDeletedLearner(userId, localHost.learner_id);
        if (removed) continue;
      }
      // A complete signed LAN run can be sent as one result. Keep the journal
      // until the server acknowledges its evidence. Older entries can still
      // use the ordered replay if they cannot be submitted as a snapshot.
      if (entry.kind === "host_start" && !localHost?.server_code &&
          localHost?.stage === "completed" && localHost.ended &&
          originalBody.offline_window_grant) {
        const receipt = await reconcileCompletedOfflineRun(userId, offlineCode, localHost, token);
        if (receipt?.count > 0) {
          completed += receipt.count;
          synchronizedAny = true;
          assessmentRecordsSynced = true;
          continue;
        }
      }

      const mappedLearnerId = learnerIdMap.get(
        Number(originalBody.learner_id ?? originalBody.learnerId)
      );
      const mappedLearnerIds = Array.isArray(originalBody.learner_ids)
        ? originalBody.learner_ids.map((value) =>
            learnerIdMap.get(Number(value)) || value
          )
        : null;
      const mappedCode =
        hostCodeMap.get(String(originalBody.code || "").toUpperCase()) ||
        localHost?.server_code ||
        originalBody.code;
      const body = {
        ...originalBody,
        _offline_replay: true,
        ...(entry.kind==='host_start'&&!originalBody.offline_started_at?{offline_started_at:new Date(entry.createdAt||entry.created_at).toISOString()}:{}),
        ...(mappedLearnerId ? { learner_id: mappedLearnerId } : {}),
        ...(mappedLearnerIds ? { learner_ids: mappedLearnerIds } : {}),
        ...(mappedCode ? { code: mappedCode } : {}),
      };
      const init = makeBearerInit(
        {
          method: entry.method || "POST",
          credentials: "include",
          cache: "no-store",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(body),
        },
        token
      );

      let response;
      const managed=["save_school_year","edit_school_year","save_class_section","save_activities","save_content_mode"].includes(entry.kind);
      if(managed){
       const reviewResponse=await fetchCloudAssessment(window.__crlOriginalFetch,'/api/assessment?action=submit_coordinator_change',makeBearerInit({method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'submit_coordinator_change',request_key:String(entry.id),kind:entry.kind,payload:body})},token),15000);
       const review=await readResponseJson(reviewResponse);
       if(!reviewResponse.ok){blocked=reviewResponse.status>=400&&reviewResponse.status<500;failure=(review?.error||'Unable to submit saved changes for coordinator review.')+' Pending work remains saved on this device.';break;}
       if(review.status!=='approved'){blocked=true;failure=review.status==='rejected'?'The Reading Coordinator declined a saved change. It remains on this device. Contact your coordinator to resolve it.':'A saved change is awaiting Reading Coordinator review. All pending work remains saved on this device.';break;}
       if(managed)response=jsonResponse(review.result);else{body.offline_window_grant=review.result.offline_window_grant;init.body=JSON.stringify(body);}
      }
      if(entry.kind==='add_learner'&&!body._teacher_enrollment){const target=new URL(entry.url,window.location?.origin||'https://crl.local');target.searchParams.set('action','reconcile_legacy_enrollment');init.body=JSON.stringify({...body,action:'reconcile_legacy_enrollment'});response=await fetchCloudAssessment(window.__crlOriginalFetch,target.pathname+target.search,init,10000);}
      response=response||await fetchCloudAssessment(window.__crlOriginalFetch, entry.url, init,
        assessmentReplayRequestTimeoutMs(entry.kind));
      // A lost response before final save can leave an already-persisted answer
      // in the durable outbox. The ended host rejects ordinary stage-changing
      // writes with 404. Retry ONLY this specific response as an idempotent
      // persistence check: the server acknowledges identical saved answers,
      // but returns 409 for a mismatch and never mutates completed scores.
      // All normal offline assessment replay requests retain stage transitions.
      if (response.status === 404 && ["record_letter", "record_word"].includes(entry.kind)) {
        response = await fetchCloudAssessment(window.__crlOriginalFetch, entry.url, {
          ...init,
          body: JSON.stringify({ ...body, persist_only: true }),
        }, assessmentReplayRequestTimeoutMs(entry.kind));
      }
      // Assessment mutations are an ordered journal. If one request cannot
      // be accepted, leave it and every later request queued so stages and
      // recorded answers can never be replayed out of order.
      if (!response.ok) {
        const rejected = await readResponseJson(response);
        if (response.status === 429 && entry.kind === "submit_teacher_report") {
          failure = "Saved reports will retry when the submission service is ready.";
          continue;
        }
        if ([404, 409, 410].includes(response.status) && offlineCode &&
            OFFLINE_ASSESSMENT_ACTIONS.has(entry.kind) && entry.kind !== "host_end" &&
            localHost?.stage === "completed" && localHost.ended) {
          const reconciliation = await reconcileCompletedOfflineRun(userId, offlineCode, localHost, token);
          if (reconciliation?.count !== undefined) {
            completed += reconciliation.count;
            synchronizedAny ||= reconciliation.count > 0;
            assessmentRecordsSynced ||= reconciliation.count > 0;
            continue;
          }
          completedNeedsReview.add(offlineCode);
          continue;
        }
        // This is the server's explicit terminal cancellation receipt.
        // It is NOT a generic 409. Delete only this abandoned run's offline
        // journal and local drafts, preserving all other learners and any
        // locally completed result whose cloud state requires manual review.
        if (response.status === 410 && rejected?.code === "ASSESSMENT_CANCELED" &&
            offlineCode && OFFLINE_ASSESSMENT_ACTIONS.has(entry.kind)) {
          const canceledCodes = await relatedCancellationCodes(
            userId, offlineCode, rejected.auto_timeout === true
          );
          await serializeOfflineMutation(() =>
            discardCanceledAssessmentWork(userId, canceledCodes, rejected.auto_timeout === true)
          );
          // Cloud has already ended this host. No extra End Session replay
          // is needed for it; other section hosts retain their own ends.
          const pendingAfterCancellation = await getOfflineOutbox();
          for (const pendingEnd of pendingAfterCancellation) {
            if (pendingEnd.kind === "host_end" && queuedAssessmentCode(pendingEnd) === offlineCode)
              await removeOfflineMutation(pendingEnd.id);
          }
          blockedOutboxEntry = null;
          continue;
        }
        if ([403, 404].includes(response.status)) {
          const removed = await reconcileUnavailableLearners([{ ...entry, body }], userId, token);
          if (removed) {
            // A mixed record-edit batch may still contain valid learners.
            // Replay its remaining portion before any newer edits after it.
            if ((await getOfflineOutbox()).some(item => item.id === entry.id)) entries.splice(entries.indexOf(queuedEntry) + 1, 0, { id: entry.id });
            continue;
          }
        }
        if (entry.kind === "save_learner_recommendations" && [404, 409].includes(response.status)) {
          failure = "A learner recommendation could not sync. It remains saved on this device.";
          blocked = true;
          continue;
        }
        const reason = typeof rejected?.error === "string" ? rejected.error.trim().slice(0, 240) : "";
        failureCode = rejected?.code === "DELETION_AUTH_REQUIRED" ? "DELETION_AUTH_REQUIRED" : "";
        blocked = response.status >= 400 && response.status < 500;
        failure = failureCode ? "Confirm your account password for pending learner deletions. Your changes remain saved on this device." : response.status === 401 || response.status === 403
          ? "Sign in again to continue syncing. Your queued changes are still saved on this device."
          : response.status >= 400 && response.status < 500
            ? `${reason || "The server could not accept this item."} Your changes remain saved on this device. Retry after resolving the issue.`
            : "Connection interrupted. Your changes remain saved and will retry automatically.";
        if (blocked) blockedOutboxEntry = { id: entry.id, userId, code: failureCode, message: failure,
          needsSignIn: response.status === 401 || response.status === 403 };
        break;
      }

      const data = await readResponseJson(response);
      if (!data || typeof data !== "object" || data.error || data.status === "error" ||
        (entry.kind === "host_start" && !data.code) ||
        (entry.kind === "save_learner_recommendations" && (
          Number(data.learner_id) !== Number(body.learner_id) || !data.period_recommendations
        )) ||
        (entry.kind === "save_final_assessment_review" && data.completed !== true)) {
        throw new Error("The server did not acknowledge this change.");
      }
      await serializeOfflineMutation(async () => {
        const later = (await getOfflineOutbox()).filter(item => item.id !== entry.id);
        const hasLaterKind = kind => later.some(item => item.kind === kind);
        if (userId > 0 && ["save_school_year", "edit_school_year", "save_class_section"].includes(entry.kind)) {
          await reconcileClassCatalog(userId,data,true);
          const remaining=await getOfflineOutbox();
          const pending=remaining.filter(item=>item.id!==entry.id && ["save_school_year","edit_school_year","save_class_section"].includes(item.kind));
          await updateSnapshot(userId,current=>({classes:mergeClassCatalog(current.classes,data,pending)}));
        }
        if (userId > 0 && entry.kind === "add_learner" && data?.learner?.id && entry.localId) {
          learnerIdMap.set(Number(entry.localId), Number(data.learner.id));
          await acknowledgeOfflineEnrollment(userId, entry, data.learner);
        }

        if (
          userId > 0 &&
          ["delete_learner", "delete_learners"].includes(entry.kind)
        ) {
          const deletedIds = new Set(
            (entry.kind === "delete_learners"
              ? body.learner_ids || []
              : [body.learner_id]
            ).map(Number)
          );
          const deletedLrn = String(body?.lrn || "").trim();
          await rememberLearnerArchives(userId, data.learner_archives);
          for (const id of deletedIds) await discardDeletedLearner(userId, id, true);
          await updateSnapshot(userId, (current) => ({
            learnerTombstones: current.learnerTombstones.filter((tombstone) => {
              const identity = learnerIdentity(tombstone);
              return !deletedIds.has(identity.id) &&
                !(deletedLrn && identity.lrn === deletedLrn);
            }),
          }));
        }

        if (entry.kind === "host_start" && offlineCode && data?.code) {
          const serverCode = String(data.code).trim().toUpperCase();
          if (serverCode !== offlineCode) {
            throw new Error("The cloud relay did not preserve the offline assessment code.");
          }
          hostCodeMap.set(offlineCode, serverCode);
          if (localHost) {
            const latestHost = await getOfflineHostSession(offlineCode);
            if (latestHost) await saveOfflineHostSession(offlineCode, {
              ...latestHost,
              server_code: serverCode,
              server_assessment_session_id: data?.assessment_session_id ?? null,
              synced_at: new Date().toISOString(),
            });
          }
          await rewriteQueuedReferences(
            (queuedBody) =>
              String(queuedBody?.code || "").trim().toUpperCase() === offlineCode
                ? { ...queuedBody, code: serverCode }
                : queuedBody,
            entry.id
          );
        }

        if (userId > 0 && entry.kind === "save_activities" && !hasLaterKind("save_activities")) {
          await updateSnapshot(userId, (current) => ({
            activities: data?.activities || current.activities,
            ...(data?.contentMode && !hasLaterKind("save_content_mode") ? { contentMode: data.contentMode } : {}),
            activitiesOfflinePending: false,
          }));
        }

        if (userId > 0 && entry.kind === "save_content_mode" && !hasLaterKind("save_content_mode")) {
          await updateSnapshot(userId, (current) => ({
            contentMode: data?.contentMode || current.contentMode,
            contentDefaults: data?.contentDefaults || current.contentDefaults,
            contentModeOfflinePending: false,
          }));
        }

        if (userId > 0 && entry.kind === "save_learner_recommendations") {
          await rememberLearnerRecommendations(userId, body.class_section_id, data, body.recommendations);
        }
        if (userId > 0 && entry.kind === "save_assessment_records") {
          const savedRecords = Array.isArray(data?.assessments)
            ? data.assessments
            : [];
          if (savedRecords.length) {
            const pendingRecordIds = new Set(later.filter(item => item.kind === "save_assessment_records")
              .flatMap(item => item.body?.records || []).map(item => Number(item.id)));
            const byId = new Map(
              savedRecords.filter(assessment => !pendingRecordIds.has(Number(assessment.id)))
                .map((assessment) => [Number(assessment.id), assessment])
            );
            await updateSnapshot(userId, (current) => ({
              assessments: current.assessments.map((assessment) =>
                byId.has(Number(assessment.id))
                  ? {
                      ...assessment,
                      ...byId.get(Number(assessment.id)),
                      offline_pending: false,
                    }
                  : assessment
              ),
            }));
          }
        }

        const serverId = Number(data.assessment_session_id || localHost?.server_assessment_session_id);
        if (entry.kind === "save_final_assessment_review" && localHost && serverId > 0) {
          const localId = Number(localHost.local_assessment_id);
          const pendingEdit = later.some(item => item.kind === "save_assessment_records" &&
            item.body?.records?.some(record => [localId, serverId].includes(Number(record.id))));
          await updateSnapshot(userId, current => {
            const localRecord = current.assessments.find(record => record.offline_session_code === offlineCode);
            if (!localRecord) return {};
            const cloudRecord = current.assessments.find(record => Number(record.id) === serverId);
            const record = { ...localRecord, ...(pendingEdit ? null : cloudRecord),
              id: serverId, offline_pending: pendingEdit, offline_acknowledged_at: Date.now() };
            return { assessments: [...current.assessments.filter(row => row !== localRecord && row !== cloudRecord), record] };
          });
          // Records edited before their offline-created session reached the
          // server must use that session's acknowledged ID when replayed.
          await rewriteQueuedReferences(queuedBody => Array.isArray(queuedBody.records)
            ? { ...queuedBody, records: queuedBody.records.map(record => Number(record.id) === localId
              ? { ...record, id: serverId } : record) } : queuedBody, entry.id);
        }

        await removeOfflineMutation(entry.id);
      });
      if (blockedOutboxEntry?.id === entry.id) blockedOutboxEntry = null;
      synchronizedAny = true;
      assessmentRecordsSynced ||= entry.kind === "save_final_assessment_review";
      completed += 1;
    } catch (syncError) {
      // No queued mutation is discarded without a server acknowledgement.
      console.warn("Saved change sync paused:", entry?.kind, syncError?.message || syncError);
      failure = isNetworkError(syncError)
        ? "Connection interrupted. Your changes remain saved and will retry automatically."
        : "The server has not acknowledged this change. It remains saved locally; retry synchronization.";
      blocked = !isNetworkError(syncError);
      if (blocked) blockedOutboxEntry = { id: entry.id, userId, message: failure };
      break;
    }
  }

  if (synchronizedAny) {
    // Release local authority only after checking the journal and updating
    // its host in the same mutation queue. A mark entered during reconnect
    // must keep the run local until that new mark has also been acknowledged.
    await serializeOfflineMutation(async () => {
      const remainingEntries = await getOfflineOutbox(userId);
      const pendingCodes = new Set(remainingEntries.map(queuedAssessmentCode).filter(Boolean));
      const storedHosts = await offlineList("host_session:").catch(() => []);
      for (const { value: host } of storedHosts) {
        if (!host || Number(host.teacher_id ?? host.teacherId) !== userId || host.deleted ||
            pendingCodes.has(String(host.code || "").trim().toUpperCase())) continue;
        const serverReady = !host.offline_created || Boolean(host.server_code);
        if (serverReady && (host.local_pending_sync || host.offline_created)) {
          await saveOfflineHostSession(host.code, {
            ...host, local_pending_sync: false, offline_created: false, offline: false,
            synced_at: new Date().toISOString(),
          });
        }
      }
    });
  }
  await serializeOfflineMutation(async () => {
    const remaining = await getOfflineOutbox(userId);
    const activeSession = await getOfflineTeacherSession();
    if (!isActiveOfflineSession(activeSession) || Number(activeSession.user.id) !== userId) {
      publishSyncStatus({ phase: "idle" });
    } else if (remaining.length) {
      const reviewCount = new Set(remaining.filter(entry => OFFLINE_ASSESSMENT_ACTIONS.has(entry.kind) &&
        completedNeedsReview.has(queuedAssessmentCode(entry))).map(queuedAssessmentCode)).size;
      publishSyncStatus({ phase: blocked || reviewCount ? "blocked" : "waiting", code: failureCode, completed, total: completed + remaining.length, current,
        message: failure || (reviewCount ? `${reviewCount} completed offline ${reviewCount === 1 ? "assessment needs" : "assessments need"} review. The original results are still saved on this device.`
          : "More changes are queued. Synchronization continues automatically.") });
    } else if (synchronizedAny) {
      publishSyncStatus({ phase: "success", userId, completed, total: completed, current,
        assessmentRecordsSynced, finishedAt: Date.now(),
        message: "All queued changes have been acknowledged by the server." });
    } else {
      publishSyncStatus({ phase: "idle" });
    }
  });
  if (synchronizedAny) {
    announceTeacherDataUpdated("outbox-synchronized");
    // Cloud reads can be slower than the receipt. They must never leave a
    // completed sync displaying a pending count or a progress notice.
    await warmTeacherSnapshot(userId).catch(() => {});
  }
}

function syncOutbox(recheck = false) {
  if (outboxSyncPromise) {
    outboxSyncRequested ||= recheck;
    return outboxSyncPromise;
  }
  // A second open teacher tab must not replay the same journal concurrently.
  const replay = navigator.locks?.request
    ? navigator.locks.request("crl-teacher-outbox-sync", performOutboxSync)
    : performOutboxSync();
  outboxSyncPromise = Promise.resolve(replay).catch(async (syncError) => {
    // A failed IndexedDB operation or obsolete-maintenance step is NOT proof
    // of unsent work. Only a verified queue (or a previously verified pending
    // count when the database cannot be read) warrants a visible warning.
    console.warn("Offline synchronization check will retry:", syncError?.message || syncError);
    const previous = window.__crlOfflineSyncStatus;
    const userId = Number((await getOfflineTeacherSession().catch(() => null))?.user?.id || 0);
    const remaining = userId ? await getOfflineOutbox(userId).catch(() => null) : [];
    publishSyncStatus(failedOfflineSyncInspection(remaining, previous));
  }).finally(() => {
    outboxSyncPromise = null;
    if (outboxSyncRequested) {
      outboxSyncRequested = false;
      void syncOutbox();
    }
  });
  return outboxSyncPromise;
}

async function offlineTeacherData(action) {
  const url = arguments[1];
  const session = await getOfflineTeacherSession();
  if (!isActiveOfflineSession(session)) return null;
  const userId = Number(session?.user?.id || 0);
  if (!userId) return null;
  const pendingRecommendations = action === "get_learners" ? await getOfflineOutbox(userId).catch(() => []) : [];
  const snapshot = await getSnapshot(userId);

  if (action === "get_classes") {
    const classes=snapshot.classes||SNAPSHOT_DEFAULT.classes,deadStarts=classes.deletedSchoolYearStarts||[],deadIds=classes.deletedYearIds||[],schoolYears=(classes.schoolYears||[]).filter(y=>!y.deletedAt&&!y.definition?.deletedAt&&!deadIds.includes(y.id)&&!deadStarts.includes(Number(y.startYear))),ids=new Set(schoolYears.map(y=>y.id));
    return jsonResponse({status:"ok",...classes,schoolYears,sections:(classes.sections||[]).filter(s=>!s.deletedAt&&ids.has(s.schoolYearId)),schoolAssessmentTimelines:classes.schoolAssessmentTimelines?.filter(a=>!deadStarts.includes(Number(a.startYear))),assessmentTimelines:(classes.assessmentTimelines||[]).filter(a=>!deadIds.includes(a.schoolYearId)),assessmentAuthorities:(classes.assessmentAuthorities||[]).filter(a=>!deadIds.includes(a.schoolYearId)),archives:[],roster_version:snapshot.rosterVersion||0,offline:true});
  }
  if (action === "get_learners") return jsonResponse({ status: "ok", learners: projectLearnerRecommendations(snapshot.learners, pendingRecommendations), roster_version:snapshot.rosterVersion||0, offline: true });
  if (action === "get_assessments") return jsonResponse({ status: "ok", assessments: snapshot.assessments, offline: true });
  if (action === "get_assessment_detail") {
    const assessmentId = Number(url?.searchParams?.get("assessment_id"));
    const assessment = snapshot.assessments.find(
      (item) => Number(item?.id) === assessmentId
    );
    if (!assessment) return jsonResponse({ error: "Assessment result is not available offline." }, 404);
    const classSectionId = url?.searchParams?.get("class_section_id");
    if (classSectionId) {
      const section = snapshot.classes?.sections?.find(row => row.id === classSectionId);
      if (!analyticsClassScope(snapshot.classes, section?.schoolYearId, classSectionId, snapshot.learners, [assessment], userId).assessments.length) return jsonResponse({error:"Assessment result is not available in this class."},404);
    }
    return jsonResponse({ status: "ok", assessment, offline: true });
  }
  if (action === "get_activities") {
    return jsonResponse({
      status: "ok",
      ...(snapshot.coordinatorLibrary||{}),
      activities: snapshot.coordinatorLibrary?.activities || snapshot.activities || null,
      contentMode: snapshot.coordinatorLibrary?.contentMode || snapshot.contentMode || null,
      contentDefaults: snapshot.coordinatorLibrary?.contentDefaults || snapshot.contentDefaults || null,
      offline: true,
    });
  }
  return null;
}

async function handleOfflineTeacherMutation(action, init) {
  const session = await getOfflineTeacherSession();
  if (!isActiveOfflineSession(session)) return null;
  const userId = Number(session?.user?.id || 0);
  if (!userId) return null;
  const body = requestBody(init);
  if(action==='add_learner')body._teacher_enrollment=true;
  const snapshot = await getSnapshot(userId);

  if(["save_school_year","edit_school_year","save_class_section","save_activities","save_content_mode","archive_school_year","archive_class","delete_school_year","delete_class_section","restore_class_archive","import_class_archive","delete_class_archive","download_class_archive","restore_learner_archives","purge_class_archives"].includes(action))return jsonResponse({error:"Only the Reading Coordinator can manage classes, learners, archives and assessment contents.",code:"COORDINATOR_MANAGED"},403);
  if (["save_school_year", "edit_school_year", "save_class_section"].includes(action)) {
    if (!UUID_PATTERN.test(String(body.id || ""))) return jsonResponse({error:"A valid class identifier is required."},400);
    const classes = {...SNAPSHOT_DEFAULT.classes, ...(snapshot.classes || {})};
    let next;
    try {
      if (["save_school_year", "edit_school_year"].includes(action)) {
        const currentYear=classes.schoolYears.find(item=>item.id===body.id);
        if(action==="edit_school_year"&&(!currentYear||currentYear.archivedAt))return jsonResponse({error:"Choose an active school year."},409);
        if((classes.deletedYearIds||[]).includes(body.id))return jsonResponse({error:"This school year was deleted."},409);
        const label=schoolYearLabel(body.start_year);
        const existing=classes.schoolYears.find(item=>item.startYear===Number(body.start_year));
        if (existing && existing.id!==body.id) return jsonResponse({error:"This school year already exists. Choose it from the menu."},409);
        next={...classes,schoolYears:[...classes.schoolYears.filter(item=>item.id!==body.id),{id:body.id,startYear:Number(body.start_year),label,teacherId:userId,offline_pending:true}]};
      } else {
        const name=sectionName(body.name), year=classes.schoolYears.find(item=>item.id===body.school_year_id);
        if(!year||year.archivedAt||(classes.deletedSectionIds||[]).includes(body.id)) return jsonResponse({error:"Choose an active school year and section."},409);
        const existing=classes.sections.find(item=>item.id===body.id);
        if(existing?.archivedAt || existing && existing.schoolYearId!==year.id) return jsonResponse({error:"This section cannot be changed."},409);
        if(classes.sections.some(item=>item.id!==body.id && item.schoolYearId===year.id && item.name.toLowerCase()===name.toLowerCase())) return jsonResponse({error:"This section already exists in the school year."},409);
        next={...classes,sections:[...classes.sections.filter(item=>item.id!==body.id),{...existing,id:body.id,schoolYearId:year.id,teacherId:userId,name,nameKey:name.toLowerCase(),offline_pending:true}]};
      }
    } catch(error){return jsonResponse({error:error.message},400);}
    await updateSnapshot(userId,current=>({classes:next,...(action==='save_class_section'?{learners:current.learners.map(item=>classIdOf(item)===body.id?{...item,section:body.name.trim()}:item)}:{})}));
    await queueOfflineMutation({kind:action,url:`/api/assessment?action=${action}`,method:"POST",body});
    return jsonResponse({status:"ok",...next,roster_version:snapshot.rosterVersion||0,offline:true});
  }

  if (action === "save_activities") {
    const period = normalizePeriod(body?.period);
    const source = body?.content || body?.activities;
    const periodContent = source?.[period] || source;
    if (!periodContent) {
      return jsonResponse({ error: "Assessment content is missing." }, 400);
    }
    const normalized = normalizeAssessmentPeriodContent(periodContent);
    const issues = getAssessmentContentIssues(normalized);
    normalized.stories.forEach((story, index) => {
      for (const message of getStoryQuestionIssues(story, { requireAnswers: true })) issues.push({ category: "stories", index, message: `Story ${index + 1}: ${message}` });
    });
    if (issues.length) {
      return jsonResponse(
        { error: "Assessment content is incomplete.", issues },
        400
      );
    }
    const nextActivities = {
      ...cloneAssessmentContent(snapshot.activities || DEFAULT_ASSESSMENT_CONTENT),
      [period]: normalized,
    };
    await setSnapshot(userId, {
      activities: nextActivities,
      activitiesOfflinePending: true,
    });
    await queueOfflineMutation({
      syncLabel: { title: "Assessment content", details: [period, ...describeContentChanges(snapshot.activities?.[period], normalized)] },
      kind: "save_activities",
      url: "/api/assessment?action=save_activities",
      method: "POST",
      body: {
        action: "save_activities",
        period,
        content: normalized,
      },
    });
    return jsonResponse({
      status: "ok",
      period,
      activities: nextActivities,
      offline: true,
    });
  }

  if (action === "save_content_mode") {
    const period = normalizePeriod(body?.period);
    /*
     * Whatever the request leaves out keeps its stored value, so a mode-only
     * change from an older bundle cannot drop the chosen fixed set.
     */
    const modes = normalizeAssessmentContentModes(
      body?.modes ??
        body?.mode ??
        (snapshot.contentMode || {})[period]
    );
    const defaults =
      body?.defaults === undefined
        ? (snapshot.contentDefaults || {})[period] || null
        : normalizeAssessmentContentDefaults(body.defaults);
    const nextContentMode = {
      ...(snapshot.contentMode || {}),
      [period]: modes,
    };
    const nextContentDefaults = {
      ...(snapshot.contentDefaults || {}),
      [period]: defaults,
    };
    await setSnapshot(userId, {
      contentMode: nextContentMode,
      contentDefaults: nextContentDefaults,
      contentModeOfflinePending: true,
    });
    await queueOfflineMutation({
      kind: "save_content_mode",
      url: "/api/assessment?action=save_content_mode",
      method: "POST",
      body: {
        action: "save_content_mode",
        period,
        modes,
        ...(body?.defaults === undefined ? {} : { defaults }),
      },
    });
    return jsonResponse({
      status: "ok",
      period,
      modes,
      mode: modes.letters,
      defaults,
      contentMode: nextContentMode,
      contentDefaults: nextContentDefaults,
      offline: true,
    });
  }

  if (action === "update_user") {
    const schoolId = String(body?.school_id ?? body?.schoolId ?? "").trim();
    const schoolName = String(body?.school_name ?? body?.schoolName ?? "").trim();
    if (!/^\d{6}$/.test(schoolId)) {
      return jsonResponse({ error: "School ID must contain exactly 6 numbers." }, 400);
    }
    if (!schoolName) {
      return jsonResponse({ error: "School name is required." }, 400);
    }
    const user = { ...(snapshot.user || session.user), ...(body || {}) };
    await saveOfflineTeacherSession({ ...session, user, updatedAt: Date.now() }, { allowSignedOut: false });
    await setSnapshot(userId, { user });
    await queueOfflineMutation({
      kind: "update_user",
      url: "/api/auth?action=update_user",
      method: "POST",
      body,
    });
    return jsonResponse({ status: "ok", user, offline: true });
  }

  if (action === "add_learner") {
    const selectedClass=snapshot.classes?.sections?.find(item=>item.id===body.class_section_id);
    if(!selectedClass || selectedClass.archivedAt || snapshot.classes?.schoolYears?.find(y=>y.id===selectedClass.schoolYearId)?.archivedAt) return jsonResponse({error:"Choose an active school year and section first."},409);
    const lrn = String(body?.lrn || "").trim();
    const selectedYearClassIds=new Set((snapshot.classes?.sections||[])
      .filter(item=>item.schoolYearId===selectedClass.schoolYearId)
      .map(item=>item.id));
    const existingLearner = snapshot.learners.find(
      (item) => selectedYearClassIds.has(classIdOf(item))&&learnerIdentityConflict([item], body)
    );
    if (existingLearner) {
      return jsonResponse({
        error: "A learner with this name or LRN already exists in this school year.",
        code: "DUPLICATE_LEARNER",
        learner: existingLearner,
      }, 409);
    }
    const localId = -Math.floor(Date.now() + Math.random() * 1000);
    const learner = {
      id: localId,
      lrn,
      first_name: String(body?.first_name || body?.firstName || "").trim(),
      middle_name: String(body?.middle_name || body?.middleName || "").trim(),
      suffix: String(body?.suffix || "").trim(),
      last_name: String(body?.last_name || body?.lastName || "").trim(),
      sex: String(body?.sex || "").trim(),
      grade_level: Number(body?.grade_level || 3),
      section: selectedClass.name,
      class_section_id: selectedClass.id,
      created_at: new Date().toISOString(),
      offline_pending: true,
    };
    await updateSnapshot(userId, (current) => ({
      learners: [
        ...current.learners.filter((item) => !sameLearner(item, learner)),
        learner,
      ],
      learnerTombstones: current.learnerTombstones.filter(
        (tombstone) => !sameLearner(tombstone, learner)
      ),
    }));
    await queueOfflineMutation({
      kind: "add_learner",
      localId,
      url: "/api/assessment?action=add_learner",
      method: "POST",
      body,
    });
    return jsonResponse({ status: "ok", learner, offline: true });
  }

  if (action === "save_learner_recommendations") {
    const learnerId = Number(body.learner_id);
    const selectedClass = snapshot.classes?.sections?.find(item => item.id === body.class_section_id);
    const year = snapshot.classes?.schoolYears?.find(item => item.id === selectedClass?.schoolYearId);
    if (!selectedClass || selectedClass.archivedAt || selectedClass.deletedAt || selectedClass.unassignedAt ||
        !year || year.archivedAt || year.deletedAt || Number(body.roster_version ?? 0) !== Number(snapshot.rosterVersion ?? 0)) {
      return jsonResponse({ error: "Choose an active school year and section." }, 409);
    }
    const learner = snapshot.learners.find(item =>
      [Number(item.id), Number(item.local_id)].includes(learnerId) && classIdOf(item) === selectedClass.id);
    if (!learner) return jsonResponse({ error: "This learner is unavailable in the selected class." }, 404);
    let recommendations;
    try { recommendations = validateLearnerRecommendationChanges(body.recommendations); }
    catch (error) { return jsonResponse({ error: error.message }, 400); }
    await queueOfflineMutation({
      kind: action, url: "/api/assessment?action=save_learner_recommendations", method: "POST",
      body: { ...body, learner_id: Number(learner.id), recommendations },
    });
    const [updated] = projectLearnerRecommendations([learner], await getOfflineOutbox(userId));
    return jsonResponse({ status: "ok", learner_id: updated.id, period_recommendations: updated.period_recommendations, offline: true });
  }

  if (action === "save_assessment_records") {
    let records;
    try { records=validateRemarkRecords(body?.records); } catch(error){return jsonResponse({error:error.message},400);}
    const edits=new Map(records.map(record=>[record.id,record]));
    for(const record of records){
      const assessment=snapshot.assessments.find(item=>Number(item.id)===record.id);
      const learner=snapshot.learners.find(item=>Number(item.id)===Number(assessment?.learner_id));
      if(!assessment?.is_completed || !learner) return jsonResponse({error:"Completed assessment record not found."},404);
      if(snapshot.classes?.sections?.find(item=>item.id===classIdOf(learner))?.archivedAt) return jsonResponse({error:"This section is archived."},409);
    }
    const updated=snapshot.assessments.map(item=>edits.has(Number(item.id))?{...item,remarks:edits.get(Number(item.id)).remarks,offline_pending:true}:item);
    await updateSnapshot(userId,()=>({assessments:updated}));
    await queueOfflineMutation({kind:"save_assessment_records",url:"/api/assessment?action=save_assessment_records",method:"POST",body:{action:"save_assessment_records",records}});
    return jsonResponse({status:"ok",assessments:updated.filter(item=>edits.has(Number(item.id))),offline:true});
  }

  if (action === "delete_learner" || action === "delete_learners") {
    const ids = action === "delete_learners"
      ? (Array.isArray(body?.learner_ids) ? body.learner_ids.map(Number) : [])
      : [Number(body?.learner_id ?? body?.learnerId ?? body?.id ?? 0)];
    const lrns = action === "delete_learner"
      ? [String(body?.lrn ?? body?.LRN ?? "").trim()]
      : [];
    const deletedIds = snapshot.learners
      .filter((learner) => {
        const id = Number(learner?.id ?? 0);
        const lrn = String(learner?.lrn ?? learner?.LRN ?? "").trim();
        return ids.includes(id);
      })
      .map((learner) => Number(learner?.id ?? 0));
    const deletedLearners = snapshot.learners.filter((learner) => {
      const id = Number(learner?.id ?? 0);
      const lrn = String(learner?.lrn ?? learner?.LRN ?? "").trim();
      return ids.includes(id);
    });
    try {
      validateLearnerDeletion(deletedLearners, body, ids.length);
      await verifyLocalDeletionAuthorization(userId,action,body,deletedLearners);
    } catch(error){return jsonResponse({error:error.message,code:"DELETION_AUTH_REQUIRED"},400);}
    await updateSnapshot(userId, (current) => ({
      classes: {...current.classes, archives: [
        ...(current.classes?.archives || []),
        ...deletedLearners.map(learner => {
          const section=current.classes?.sections?.find(item=>item.id===classIdOf(learner));
          const year=current.classes?.schoolYears?.find(item=>item.id===section?.schoolYearId);
          return {id:`pending-learner:${learner.id}`,deletionGroupId:body.deletion_group_id||null,kind:"learner",sourceLearnerId:Number(learner.id),sourceSectionId:classIdOf(learner),learnerName:syncLearnerName(learner),schoolYearLabel:year?.label||"",sectionName:section?.name||"",learnerCount:1,createdAt:new Date().toISOString(),offline_pending:true};
        })
      ]},
      learners: current.learners.filter((learner) => {
        const id = Number(learner?.id ?? 0);
        const lrn = String(learner?.lrn ?? learner?.LRN ?? "").trim();
        return !ids.includes(id);
      }),
      assessments: current.assessments.filter(
        (item) => !deletedIds.includes(Number(item?.learner_id))
      ),
      learnerTombstones: [
        ...current.learnerTombstones.filter(
          (tombstone) => !deletedLearners.some(
            (learner) => sameLearner(tombstone, learner)
          )
        ),
        ...deletedLearners.map((learner) => ({
          ...learnerIdentity(learner),
          assessments: current.assessments.filter(item => Number(item.learner_id) === Number(learner.id)),
          deleted_at: new Date().toISOString(),
          offline_pending: true,
        })),
      ],
    }));
    await queueOfflineMutation({
      kind: action,
      syncLabel: { title: "Learner removal", details: deletedLearners.map(syncLearnerName).filter(Boolean) },
      url: `/api/assessment?action=${action}`,
      method: "POST",
      body,
    });
    return jsonResponse({ status: "ok", deleted_learner_ids: deletedIds.filter((id) => id !== 0), deleted_count: deletedIds.length, offline: true });
  }

  return null;
}

async function handleOfflineAssessment(action, init, url) {
  const session = await getOfflineTeacherSession();
  if (!isActiveOfflineSession(session)) return null;
  const userId = Number(session?.user?.id || 0);
  if (!userId) return null;
  const body = requestBody(init);
  action = normalizeAssessmentAction(action || body?.action);
  const code = String(body?.code || url.searchParams.get("code") || "").trim().toUpperCase();

  if (action === "host_start") {
    const snapshot = await getSnapshot(userId);
    const requestedLearnerId = Number(body?.learner_id ?? body?.learnerId ?? 0);
    const learner = snapshot.learners.find(
      (item) =>
        Number(item?.id) === requestedLearnerId ||
        Number(item?.local_id) === requestedLearnerId
    );
    if (!learner) {
      return jsonResponse({ error: "The selected learner is not available offline." }, 404);
    }
    const learnerId = Number(learner.id);
    const selectedClass=snapshot.classes?.sections?.find(item=>item.id===classIdOf(learner));
    if(!selectedClass || selectedClass.archivedAt || snapshot.classes?.schoolYears?.find(y=>y.id===selectedClass.schoolYearId)?.archivedAt || body.class_section_id && body.class_section_id!==classIdOf(learner)) return jsonResponse({error:"Choose the learner's active class."},409);
    const period=body.period;
    const window=snapshot.classes?.assessmentAuthorities?.find(w=>w.schoolYearId===selectedClass.schoolYearId&&w.period===period)||snapshot.classes?.assessmentWindows?.find(w=>w.schoolYearId===selectedClass.schoolYearId&&w.activePeriod===period);
    if(snapshot.classes?.timelinePolicyVersion!==2||!window?.grant||!window.expiresAt||Date.parse(window.expiresAt)<=Date.now())return jsonResponse({error:'This timeline is not activated for this school year, or offline activation needs refreshing. Connect to synchronize live assessments.'},409);
    const revisionId=window.catalogRevisionId,library=snapshot.catalogVersions?.[revisionId];
    if(!ASSESSMENT_PERIODS.includes(period)||!library||library.period!==period)return jsonResponse({error:"Connect once to download shared contents for the selected timeline before starting offline."},409);
    const issue=periodEligibility(snapshot.assessments,learnerId,period);
    if(issue) return jsonResponse({error:issue},409);
    /*
     * The code is the run seed, so it is issued before the items are drawn.
     * The learner joins this same code and is handed this same set.
     */
    const offlineCode = await generateOfflineAssessmentCode();
    const assessmentContent = getOfflineAssessmentContent({...snapshot,activities:{[period]:library.content},contentMode:{[period]:library.modes},contentDefaults:{[period]:library.defaults}}, period, offlineCode);
    const contentIssues = getAssessmentContentIssues(assessmentContent);
    if (contentIssues.length) {
      return jsonResponse(
        {
          error: `${period} shared contents are incomplete. Connect to download the latest saved version, or ask the Reading Coordinator to review it.`,
          issues: contentIssues,
        },
        400
      );
    }

    const storedHosts = await offlineList("host_session:").catch(() => []);
    for (const entry of storedHosts) {
      const stale = entry?.value;
      if (
        !stale ||
        stale.ended ||
        Number(stale.learner_id) !== learnerId
      ) {
        continue;
      }

      const staleCode = String(stale.code || "").trim().toUpperCase();
      if (!staleCode) continue;

      await saveOfflineHostSession(staleCode, {
        ...stale,
        stage: "ended",
        current_content: "Assessment invitation expired.",
        connected: false,
        ended: true,
        updated_at: new Date().toISOString(),
      });
      await queueOfflineMutation({
        kind: "host_end",
        url: "/api/assessment?action=host_end",
        method: "POST",
        body: { action: "host_end", code: staleCode },
      });
    }

    const host = {
      code: offlineCode,
      teacher_id: userId,
      learner_id: learnerId,
      learner,
      assessment_period: period,
      // Offline start still begins with an invitation. The first assessment
      // item is released only after a learner joins the newly issued code.
      stage: "waiting",
      current_content: "Waiting for learner to connect...",
      story_title: "",
      ended: false,
      connected: false,
      linked_at: null,
      offline: true,
      offline_created: true,
      lan_assessment: true,
      offline_window_grant: window.grant,
      catalog_revision_id:revisionId,
      assessment_content: assessmentContent,
      story_choices: assessmentContent.stories,
      task1Results: [],
      task2Results: [],
      passageMiscues: [],
      comprehensionResults: [],
      timer_seconds: null,
      experience_rating: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    await queueOfflineMutation({
      kind: "host_start",
      offlineCode: host.code,
      url: "/api/assessment?action=host_start",
      method: "POST",
      body: {
        action: "host_start",
        learner_id: learnerId,
        period,
        offline_code: host.code,
        class_section_id:selectedClass.id,
        offline_window_grant:window?.grant,
        offline_started_at:new Date().toISOString(),
        catalog_revision_id:revisionId,
      },
    }, host);
    return jsonResponse({
      status: "ok",
      code: host.code,
      learner_id: learnerId,
      period,
      offline: true,
    });
  }

  if (!code) return null;
  const existing = await getOfflineHostSession(code).catch(() => null);

  if (existing?.canceled && !["host_get", "host_end", "learner_status", "learner_heartbeat"].includes(action)) {
    return jsonResponse({ error: "This assessment has been canceled.", ended: true, code: "ASSESSMENT_CANCELED" }, 410);
  }
  if (action === "host_get") {
    if(existing&&!existing.ended&&!['completed','terminated'].includes(existing.stage)&&(existing.updated_at||existing.created_at)&&!recoveryWindowOpen(existing)){
      const stopped={...existing,ended:true,stage:'ended',linked_at:null,current_content:'Assessment recovery window expired.',updated_at:new Date().toISOString()};
      await queueOfflineMutation({kind:'host_end',url:'/api/assessment?action=host_end',method:'POST',body:{action:'host_end',code}},stopped);
      return jsonResponse({status:'ok',session:stopped,offline:true});
    }
    if (!existing) return jsonResponse({ error: "Assessment session not found offline." }, 404);
    if (existing.deleted) return jsonResponse({ error: "This learner has been deleted.", deleted: true }, 410);
    const hostWithMetrics = {
      ...normalizeAssessmentItemPosition(existing),
      metrics: calculateOfflineMetrics(existing),
    };
    return jsonResponse({
      status: "ok",
      session: hostWithMetrics,
      task1Results: hostWithMetrics.task1Results || [],
      task2Results: hostWithMetrics.task2Results || [],
      comprehensionResults: hostWithMetrics.comprehensionResults || [],
      offline: true,
    });
  }

  if (!existing) return jsonResponse({ error: "Assessment session not found offline." }, 404);
  if (existing.deleted) return jsonResponse({ error: "This learner has been deleted.", deleted: true }, 410);

  if (action === "host_recover") {
    if (Number(existing.teacher_id || existing.teacherId) !== userId || Number(existing.learner_id) !== Number(body?.learner_id)) return jsonResponse({ error: "Assessment does not belong to this teacher." }, 403);
    const patch = recoveryHostPatch(existing, body);
    if (!patch) return jsonResponse({ status: "ok", stale: true, session: existing, offline: true });
    const restored = normalizeAssessmentItemPosition({ ...existing, stage: patch.stage, current_content: patch.currentContent, story_title: patch.storyTitle,
      ...(patch.passagePausedAt ? { passage_paused_at: patch.passagePausedAt.toISOString() } : {}), local_pending_sync: true, updated_at: new Date().toISOString() });
    await queueOfflineMutation({ kind: action, url: `/api/assessment?action=${action}`, method: "POST", body: { ...body, action, code } }, restored);
    return jsonResponse({ status: "ok", session: restored, offline: true });
  }

  if (existing.ended && action === "learner_join") {
    return jsonResponse({ error: "This assessment code has expired." }, 410);
  }

  let next = { ...existing, offline: true };
  let completedRecord = null;
  /*
   * A session that was created before the run content was stored with it - an
   * assessment started in the cloud and picked up here, or an older local
   * record - has to be measured against the run it is actually administering.
   * The draw is seeded by the assessment code, exactly as the server seeds it,
   * so leaving the seed out here would advance the session through a different
   * order than the one the teacher's screen and the learner are following.
   */
  let content = existing.assessment_content;
  if (!content) {
    content = getOfflineAssessmentContent(
      await getSnapshot(userId),
      existing.assessment_period,
      existing.code
    );
  }
  if (!existing.assessment_content && content) {
    /* Heal the record so every device reads the same administered items. */
    next = {
      ...next,
      assessment_content: content,
      story_choices: next.story_choices?.length ? next.story_choices : content.stories,
    };
  }
  next = normalizeAssessmentItemPosition(next);
  const nowIso = new Date().toISOString();

  if (action === "learner_join") {
    const beginsAssessment = ["waiting", "connected"].includes(next.stage);
    next = {
      ...next,
      connected: true,
      linked_at: next.linked_at || nowIso,
      stage: beginsAssessment ? "letter" : next.stage,
      current_content: beginsAssessment
        ? content.letters[0] || DEFAULT_LETTERS[0]
        : next.current_content,
    };
  }

  if (["host_update", "host_advance"].includes(action)) {
    const expectedStage = String(body?.expected_stage ?? body?.expectedStage ?? "").trim();
    const expectedContent = body?.expected_current_content ?? body?.expectedCurrentContent ?? null;
    if (!expectedStage || expectedContent === null || next.ended ||
      next.stage !== expectedStage ||
      (next.current_content !== String(expectedContent) && !String(next.current_content || "").startsWith("Waiting"))) {
      return jsonResponse({ status: "ok", stale: true, session: next, offline: true });
    }
    next = {
      ...next,
      ...(body?.stage ? { stage: String(body.stage) } : {}),
      ...(body?.currentContent !== undefined
        ? { current_content: body.currentContent }
        : {}),
      ...(body?.current_content !== undefined
        ? { current_content: body.current_content }
        : {}),
      ...(body?.storyTitle !== undefined
        ? { story_title: body.storyTitle }
        : {}),
      ...(body?.story_title !== undefined
        ? { story_title: body.story_title }
        : {}),
      /*
       * The item number is stored with the state that names it, so a fallback
       * read states the same item the live link is on instead of trailing it by
       * one and pulling the learner's screen backwards.
       */
      ...(Number.isInteger(Number(body?.item_index ?? body?.itemIndex))
        ? {
            item_index: Number(body?.item_index ?? body?.itemIndex),
            itemIndex: Number(body?.item_index ?? body?.itemIndex),
          }
        : {}),
    };
  }

  if (action === "record_letter") {
    const index = Number(body?.letter_index ?? body?.letterIndex);
    if (!Number.isInteger(index) || index < 0 || index >= content.letters.length) {
      return jsonResponse({ error: "Invalid letter index." }, 400);
    }
    const results = Array.isArray(body?.task1_results)
      ? mergeOfflineTaskResults(next.task1Results, body.task1_results, content.letters)
      : upsertOfflineResult(
          next.task1Results,
          index,
          content.letters[index],
          body?.is_correct ?? body?.isCorrect
        );
    const complete = results.length >= content.letters.length;
    const zeroScore = complete && results.every((item) => !item.isCorrect);
    const advances = body?.persist_only !== true && next.stage === "letter" &&
      (next.current_content === content.letters[index] || complete);
    next = {
      ...next,
      task1Results: results,
      ...(advances ? { item_index: complete ? 0 : index + 1, itemIndex: complete ? 0 : index + 1 } : {}),
      stage: advances ? (zeroScore ? "terminated" : complete ? "word" : "letter") : next.stage,
      current_content: !advances ? next.current_content : zeroScore
        ? "ZERO_SCORE_PART1_TASK1"
        : complete
          ? content.words[0]
          : content.letters[index + 1] || next.current_content,
      connected: advances && zeroScore ? false : next.connected,
    };
  }

  if (action === "record_word") {
    const index = Number(body?.word_index ?? body?.wordIndex);
    if (!Number.isInteger(index) || index < 0 || index >= content.words.length) {
      return jsonResponse({ error: "Invalid word index." }, 400);
    }
    const results = Array.isArray(body?.task2_results)
      ? mergeOfflineTaskResults(next.task2Results, body.task2_results, content.words)
      : upsertOfflineResult(
          next.task2Results,
          index,
          content.words[index],
          body?.is_correct ?? body?.isCorrect
        );
    const complete = results.length >= content.words.length;
    const task1Score = (next.task1Results || []).filter((item) => item?.isCorrect).length;
    const task2Score = results.filter((item) => item?.isCorrect).length;
    const earlyStop = complete && task1Score + task2Score <= 10;
    const advances = body?.persist_only !== true && next.stage === "word" &&
      (next.current_content === content.words[index] || complete);
    next = {
      ...next,
      task2Results: results,
      ...(advances ? { item_index: complete ? 0 : index + 1, itemIndex: complete ? 0 : index + 1 } : {}),
      stage: advances ? (earlyStop ? "terminated" : complete ? "story_choice" : "word") : next.stage,
      current_content: !advances ? next.current_content : earlyStop
        ? "PART1_TOTAL_LOW"
        : complete
          ? "Choose a story passage. The teacher will select it."
          : content.words[index + 1] || next.current_content,
      connected: advances && earlyStop ? false : next.connected,
    };
  }

  if (action === "select_story") {
    if (next.ended) return jsonResponse({ error: "This assessment has ended." }, 410);
    if (next.stage !== "story_choice") {
      if (next.story_title && ["passage", "passage_paused", "comprehension", "learner_experience", "teacher_review", "completed"].includes(next.stage)) {
        return jsonResponse({ status: "ok", already_selected: true, session: next, offline: true });
      }
      return jsonResponse({ error: "The assessment is not currently at story selection." }, 409);
    }
    const storyId = Number(body?.story_id ?? body?.storyId);
    // Frozen coordinator revisions can include complete passages without an
    // "available" flag. Their text, not that optional flag, is authoritative.
    const story = resolveAssessmentRunStory(content.stories, storyId);
    if (!story) {
      return jsonResponse({ error: "The selected passage is missing from this assessment's saved content. Reconnect to refresh it before continuing." }, 409);
    }
    next = {
      ...next,
      stage: "passage",
      story_title: story.title,
      current_content: story.text,
      passage_started_at: null,
      passage_paused_at: null,
      passage_paused_seconds: 0,
      timer_seconds: null,
    };
  }

  if (action === "passage_ready") {
    if (next.stage !== "passage") {
      return jsonResponse(
        { error: "The story is still being prepared. Please wait a moment before starting the timer." },
        409
      );
    }
    if (!next.passage_started_at) next = {
      ...next,
      passage_started_at: body?.started_at || nowIso,
      passage_paused_at: null,
      passage_paused_seconds: 0,
    };
  }

  if (action === "passage_timer") {
    if (!next.passage_started_at) {
      return jsonResponse({ error: "The passage timer has not started yet." }, 409);
    }
    const mode = String(body?.mode || "").toLowerCase();
    if (mode === "pause" && !next.passage_paused_at) {
      next = { ...next, passage_paused_at: nowIso };
    } else if (mode === "resume" && next.passage_paused_at) {
      const added = Math.max(
        0,
        Math.floor((Date.now() - new Date(next.passage_paused_at).getTime()) / 1000)
      );
      next = {
        ...next,
        passage_paused_at: null,
        passage_paused_seconds: Number(next.passage_paused_seconds || 0) + added,
      };
    }
  }

  if (["record_passage_miscue", "record_miscue"].includes(action)) {
    const wordIndex = Number(body?.word_index ?? body?.wordIndex);
    const item = {
      wordIndex,
      word: passageWordsForHost(next)[wordIndex] || "",
      miscueType: String(body?.miscue_type ?? body?.miscueType ?? ""),
      misreadWord: String(body?.misread_word ?? body?.misreadWord ?? ""),
    };
    next = {
      ...next,
      passageMiscues: [
        ...(next.passageMiscues || []).filter(
          (miscue) => Number(miscue?.wordIndex) !== wordIndex
        ),
        item,
      ].sort((left, right) => Number(left.wordIndex) - Number(right.wordIndex)),
    };
  }

  if (["remove_passage_miscue", "remove_miscue"].includes(action)) {
    const wordIndex = Number(body?.word_index ?? body?.wordIndex);
    next = {
      ...next,
      passageMiscues: (next.passageMiscues || []).filter(
        (miscue) => Number(miscue?.wordIndex) !== wordIndex
      ),
    };
  }

  if (action === "finish_passage") {
    const startedAt = new Date(next.passage_started_at || nowIso).getTime();
    const activePauseSeconds = next.passage_paused_at
      ? Math.max(0, Math.floor((Date.now() - new Date(next.passage_paused_at).getTime()) / 1000))
      : 0;
    const timerSeconds = Math.max(
      0,
      Math.min(
        120,
        Math.floor((Date.now() - startedAt) / 1000) -
          Number(next.passage_paused_seconds || 0) -
          activePauseSeconds
      )
    );
    const submitted = Array.isArray(body?.passage_miscues)
      ? body.passage_miscues.map((item) => ({
          wordIndex: Number(item?.wordIndex ?? item?.word_index),
          word: item?.word || "",
          miscueType: String(item?.miscueType ?? item?.miscue_type ?? ""),
          misreadWord: String(item?.misreadWord ?? item?.misread_word ?? ""),
        }))
      : next.passageMiscues || [];
    const passageWords = passageWordsForHost(next);
    const requestedWordsRead = Math.max(
      0,
      Math.min(passageWords.length || 100, Number(body?.words_read ?? body?.wordsRead ?? 100))
    );
    const wordsReached = timerSeconds < 120 ? passageWords.length || 100 : requestedWordsRead;
    const miscuesByIndex = new Map(
      submitted.map((item) => [Number(item.wordIndex), item])
    );
    for (let index = wordsReached; index < (passageWords.length || 100); index += 1) {
      if (!miscuesByIndex.has(index)) {
        miscuesByIndex.set(index, {
          wordIndex: index,
          word: passageWords[index] || "",
          miscueType: "Omission",
          misreadWord: "",
        });
      }
    }
    const questions = getOfflineQuestions(next.story_title, next.assessment_content || content);
    next = {
      ...next,
      passageMiscues: Array.from(miscuesByIndex.values()).sort(
        (left, right) => Number(left.wordIndex) - Number(right.wordIndex)
      ),
      timer_seconds: timerSeconds,
      passage_paused_at: null,
      stage: "comprehension",
      current_content: questions[0],
    };
  }

  if (action === "record_comprehension") {
    const questionIndex = Number(body?.question_index ?? body?.questionIndex);
    const questions = getOfflineQuestions(next.story_title, next.assessment_content || content);
    if (
      !Number.isInteger(questionIndex) ||
      questionIndex < 0 ||
      questionIndex >= questions.length
    ) {
      return jsonResponse({ error: "Invalid comprehension question index." }, 400);
    }
    const results = upsertOfflineResult(
      next.comprehensionResults,
      questionIndex,
      questions[questionIndex] || "",
      body?.is_correct ?? body?.isCorrect,
      "questionIndex"
    );
    next = {
      ...next,
      comprehensionResults: results,
      current_content: next.stage === "comprehension" &&
        next.current_content === questions[questionIndex] && body?.persist_only !== true
        ? questions[questionIndex + 1] || next.current_content
        : next.current_content,
    };
  }

  if (action === "save_experience_rating") {
    next = {
      ...next,
      experience_rating: Number(body?.experience_rating ?? body?.experienceRating),
      timer_seconds: Number(body?.timer_seconds ?? next.timer_seconds),
      passageMiscues: Array.isArray(body?.passage_miscues)
        ? body.passage_miscues
        : next.passageMiscues,
      comprehensionResults: mergeOfflineComprehension(
        next.comprehensionResults,
        body?.comprehension_results
      ),
      stage: "teacher_review",
      current_content: "TEACHER_REVIEW",
    };
  }

  if (action === "finalize") {
    next = { ...next, stage: "teacher_review", current_content: "TEACHER_REVIEW" };
  }

  if (action === "save_final_assessment_review") {
    const task1Results = Array.isArray(body?.task1_results)
      ? body.task1_results
      : next.task1Results;
    const task2Results = Array.isArray(body?.task2_results)
      ? body.task2_results
      : next.task2Results;
    next = {
      ...next,
      task1Results,
      task2Results,
      passageMiscues: Array.isArray(body?.passage_miscues)
        ? body.passage_miscues
        : next.passageMiscues,
      comprehensionResults: mergeOfflineComprehension(
        next.comprehensionResults,
        body?.comprehension_results
      ),
      timer_seconds:
        next.stage === "terminated"
          ? null
          : Number(body?.timer_seconds ?? next.timer_seconds),
      observation_level:
        next.stage === "terminated"
          ? null
          : Number(body?.observation_level ?? body?.observationLevel) || null,
      remarks: String(body?.remarks || "").trim(),
      stage: "completed",
      current_content: "Assessment completed.",
      connected: false,
      ended: true,
    };
    const metrics = calculateOfflineMetrics(next);
    const localAssessmentId = Number(next.local_assessment_id || -Date.now());
    next.local_assessment_id = localAssessmentId;
    next.metrics = metrics;
    completedRecord = offlineAssessmentRecord(next, metrics);
  }

  if (action === "host_end") {
    if (body?.auto_timeout === true) {
      // The cloud mutation closes the whole class section. Mirror that locally
      // before navigation, or another offline run can retain a hidden open host.
      const snapshot = await getSnapshot(userId);
      const learnerRows = snapshot?.learners || [];
      const match = learnerRows.find(item => Number(item.id) === Number(existing.learner_id));
      const sectionId = existing.learner?.classSectionId || existing.learner?.class_section_id ||
        match?.classSectionId || match?.class_section_id;
      if (sectionId) {
        const rows = await offlineList("host_session:").catch(() => []);
        for (const row of rows) {
          const host = row?.value;
          if (!host || host.ended || String(host.code || "").toUpperCase() === code ||
              Number(host.teacher_id || host.teacherId) !== userId) continue;
          const learner = learnerRows.find(item => Number(item.id) === Number(host.learner_id));
          const hostSection = host.learner?.classSectionId || host.learner?.class_section_id ||
            learner?.classSectionId || learner?.class_section_id;
          if (String(hostSection || "") !== String(sectionId)) continue;
          await saveOfflineHostSession(host.code, {
            ...host, stage: "ended", ended: true, connected: false, linked_at: null,
            current_content: "Assessment ended after the connection was lost.",
            updated_at: new Date().toISOString(), local_pending_sync: true,
          });
        }
      }
    }
    next = {
      ...next,
      stage: "ended",
      current_content: body?.auto_timeout === true
        ? "Assessment ended after the connection was lost."
        : "Assessment session ended by teacher.",
      connected: false,
      linked_at: null,
      ended: true,
    };
  }

  const queuesMutation = ![
    "host_get",
    "learner_status",
    "learner_heartbeat",
  ].includes(action);

  next = {
    ...normalizeAssessmentItemPosition(next),
    assessment_content: content,
    story_choices: content.stories,
    metrics: calculateOfflineMetrics(next),
    local_pending_sync:
      Boolean(next.local_pending_sync) || queuesMutation,
    updated_at: nowIso,
  };
  const mutation = {
    kind: action,
    url: `/api/assessment?action=${action}`,
    method: "POST",
    body: { ...body, action, code },
  };
  // Final records, the completed checkpoint and its replay must agree even if
  // storage fails or the app closes during saving. Retain snapshot write order.
  if (completedRecord) {
    await updateSnapshot(userId, (current) => ({
      assessments: [
        ...current.assessments.filter(item => item?.offline_session_code !== code),
        completedRecord,
      ],
    }), snapshot => queueOfflineMutation(mutation, next, snapshot));
  } else if (queuesMutation) {
    await queueOfflineMutation(mutation, next);
  } else {
    await saveOfflineHostSession(code, next);
  }

  if (["learner_status", "learner_heartbeat"].includes(action)) {
    return jsonResponse({
      status: next.ended ? (next.stage === "completed" ? "completed" : "ended") : "ok",
      ...next,
      completed: next.stage === "completed",
      offline: true,
    });
  }

  if (action === "learner_join") {
    return jsonResponse({
      status: "ok",
      ...next,
      period: next.assessment_period,
      offline: true,
    });
  }

  if (["host_update", "host_advance", "select_story", "host_end"].includes(action)) {
    if (action === "host_end" && navigator.onLine) void syncOutbox();
    return jsonResponse({ status: "ok", session: next, offline: true });
  }

  if (action === "passage_ready") {
    return jsonResponse({
      status: "ok",
      timer_started: true,
      passage_started_at: next.passage_started_at,
      passage_paused_at: next.passage_paused_at,
      passage_paused_seconds: next.passage_paused_seconds,
      session: next,
      offline: true,
    });
  }

  if (action === "passage_timer") {
    return jsonResponse({
      status: "ok",
      paused: Boolean(next.passage_paused_at),
      passage_started_at: next.passage_started_at,
      passage_paused_at: next.passage_paused_at,
      passage_paused_seconds: next.passage_paused_seconds,
      offline: true,
    });
  }

  if (action === "finish_passage") {
    return jsonResponse({
      status: "ok",
      stage: next.stage,
      current_content: next.current_content,
      story_title: next.story_title,
      scoring: next.metrics,
      offline: true,
    });
  }

  if (action === "save_experience_rating") {
    return jsonResponse({ status: "ok", scoring: next.metrics, offline: true });
  }

  if (action === "save_final_assessment_review") {
    if (navigator.onLine) void syncOutbox();
    return jsonResponse({
      status: "ok",
      saved: true,
      completed: true,
      classification: next.metrics.classification,
      experienceRating: next.metrics.experienceRating,
      metrics: next.metrics,
      offline: true,
    });
  }

  if (["record_letter", "record_word"].includes(action)) {
    const terminated = next.stage === "terminated";
    return jsonResponse({
      status: "ok",
      completed: false,
      terminated,
      early_termination: terminated
        ? next.current_content === "ZERO_SCORE_PART1_TASK1"
          ? "part1_task1_zero"
          : "part1_total_low"
        : null,
      scoring: { ...next.metrics, hardTerminate: terminated },
      session: next,
      offline: true,
    });
  }

  return jsonResponse({
    status: "ok",
    saved: true,
    offline: true,
    session: next,
    scoring: next.metrics,
  });
}

async function rememberSuccessfulAssessment(action, body, payload, userId) {
  if (!userId || !payload || typeof payload !== "object") return;
  action = normalizeAssessmentAction(action || body?.action);

  if (action === "host_start" && payload?.code) {
    const snapshot = await getSnapshot(userId);
    const learnerId = Number(body?.learner_id ?? body?.learnerId ?? payload?.learner_id);
    const retired = await getOfflineHostSession(payload.code);
    if ((retired?.deleted || retired?.canceled) && Number(retired.learner_id) === learnerId) return;
    const learner = snapshot.learners.find((item) => Number(item?.id) === learnerId) || null;
    const period = normalizePeriod(body?.period || payload?.period);
    /* Same seed as the server used for this run, so the cached copy matches. */
    const assessmentContent = withAssessmentRunStoryAvailability(
      payload.assessment_content || getOfflineAssessmentContent(
        snapshot,
        period,
        String(payload?.code || "").trim().toUpperCase()
      )
    );
    await saveOfflineHostSession(payload.code, {
      code: String(payload.code).toUpperCase(),
      teacher_id: userId,
      learner_id: learnerId,
      learner,
      assessment_period: period,
      stage: "waiting",
      current_content: "Waiting for learner to connect...",
      story_title: "",
      ended: false,
      connected: false,
      linked_at: null,
      offline: false,
      offline_created: false,
      server_assessment_session_id: payload?.assessment_session_id ?? null,
      assessment_content: assessmentContent,
      story_choices: assessmentContent.stories,
      task1Results: [],
      task2Results: [],
      passageMiscues: [],
      comprehensionResults: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    return;
  }

  const code = String(body?.code || payload?.session?.code || payload?.code || "")
    .trim()
    .toUpperCase();
  if (!code) return;
  const existing = await getOfflineHostSession(code).catch(() => null);
  if (!existing || existing.local_pending_sync || existing.deleted || existing.canceled) return;

  let next = mergeHostPayload(existing, payload);
  const content = next.assessment_content || existing.assessment_content;
  if (action === "record_letter" && content?.letters) {
    const index = Number(body?.letter_index ?? body?.letterIndex);
    if (Number.isInteger(index)) {
      next.task1Results = Array.isArray(body?.task1_results)
        ? body.task1_results
        : upsertOfflineResult(
            next.task1Results,
            index,
            content.letters[index],
            body?.is_correct ?? body?.isCorrect
          );
    }
  }
  if (action === "record_word" && content?.words) {
    const index = Number(body?.word_index ?? body?.wordIndex);
    if (Number.isInteger(index)) {
      next.task2Results = Array.isArray(body?.task2_results)
        ? body.task2_results
        : upsertOfflineResult(
            next.task2Results,
            index,
            content.words[index],
            body?.is_correct ?? body?.isCorrect
          );
    }
  }
  if (action === "record_comprehension") {
    const index = Number(body?.question_index ?? body?.questionIndex);
    if (Number.isInteger(index)) {
      next.comprehensionResults = upsertOfflineResult(
        next.comprehensionResults,
        index,
        getOfflineQuestions(next.story_title, next.assessment_content || content)[index] || "",
        body?.is_correct ?? body?.isCorrect,
        "questionIndex"
      );
    }
  }
  if (action === "save_experience_rating") {
    next = {
      ...next,
      experience_rating: Number(
        body?.experience_rating ?? body?.experienceRating ?? next.experience_rating
      ) || null,
      timer_seconds: Number(body?.timer_seconds ?? next.timer_seconds),
      passageMiscues: Array.isArray(body?.passage_miscues)
        ? body.passage_miscues
        : next.passageMiscues,
      comprehensionResults: mergeOfflineComprehension(
        next.comprehensionResults,
        body?.comprehension_results
      ),
    };
  }
  if (action === "save_final_assessment_review") {
    next = {
      ...next,
      task1Results: Array.isArray(body?.task1_results)
        ? body.task1_results
        : next.task1Results,
      task2Results: Array.isArray(body?.task2_results)
        ? body.task2_results
        : next.task2Results,
      passageMiscues: Array.isArray(body?.passage_miscues)
        ? body.passage_miscues
        : next.passageMiscues,
      comprehensionResults: mergeOfflineComprehension(
        next.comprehensionResults,
        body?.comprehension_results
      ),
      timer_seconds:
        next.stage === "terminated"
          ? null
          : Number(body?.timer_seconds ?? next.timer_seconds),
      observation_level:
        next.stage === "terminated"
          ? null
          : Number(body?.observation_level ?? body?.observationLevel) || null,
      remarks: String(body?.remarks || "").trim(),
      stage: "completed",
      ended: true,
      connected: false,
    };
    const metrics = calculateOfflineMetrics(next);
    next.metrics = metrics;
    const record = {
      ...offlineAssessmentRecord(next, metrics),
      id: Number(next.server_assessment_session_id || -Date.now()),
      offline_pending: false,
    };
    await updateSnapshot(userId, (current) => ({
      assessments: [
        ...current.assessments.filter(
          (item) =>
            !(
              Number(item?.learner_id) === Number(next.learner_id) &&
              String(item?.assessment_period || "") ===
                String(next.assessment_period || "")
            )
        ),
        record,
      ],
    }));
    void warmTeacherSnapshot(userId);
  }
  next.metrics = calculateOfflineMetrics(next);
  next.updated_at = new Date().toISOString();
  await saveOfflineHostSession(code, next);
}

export default function OfflineRuntime() {
  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    if (!window.__crlOriginalFetch) {
      window.__crlOriginalFetch = window.fetch.bind(window);
    }

    const originalFetch = window.__crlOriginalFetch;
    const wrappedFetch = async (input, init) => {
      const inputUrl = typeof input === "string" ? input : input?.url;
      // Third-party realtime/font traffic must not wait for teacher IndexedDB,
      // and must never inherit a cached teacher credential.
      try {
        if (new URL(inputUrl, window.location.origin).origin !== window.location.origin) {
          return originalFetch(input, init);
        }
      } catch { return originalFetch(input, init); }
      const parsed = parseAction(inputUrl || "");
      let body = requestBody(init);
      const url = parsed.url;
      if (!url || url.origin !== window.location.origin) return originalFetch(input, init);
      const pathname = parsed.pathname;
      if (pathname === "/api/assessment/ping") return originalFetch(input, init);
      const action = normalizeAssessmentAction(parsed.action || body?.action);
      // Public learner entry must not depend on a teacher's IndexedDB session,
      // cached bearer token, local host projection or five-second mutation path.
      if (pathname === "/api/assessment/join" && (init?.method || "GET").toUpperCase() === "POST") {
        return fetchCloudAssessment(originalFetch, input, { ...init, credentials: "omit" }, 15000);
      }
      // Presence must be live proof. Never replay or answer it from IndexedDB.
      if (pathname === "/api/assessment/presence") {
        const cached = body?.role === "teacher" ? await getOfflineTeacherSession().catch(() => null) : null;
        const token = extractOfflineToken(cached);
        const presenceInit = token ? makeBearerInit(init, token) : init;
        const response = await fetchCloudAssessment(originalFetch, input, presenceInit, 10000);
        if (response.ok) {
          reachabilityProbe = { checkedAt: Date.now(), ok: true, promise: null };
          announceCloudReachability(true);
        }
        return response;
      }
      // Portal identity and school directory never inherit teacher bearer tokens
      // or depend on teacher IndexedDB. These online-only APIs own separate sessions.
      if(pathname==='/api/access'||pathname==='/api/admin'||pathname.startsWith('/api/coordinator'))return originalFetch(input,init);
      const tokenSession = await getOfflineTeacherSession().catch(() => null);
      const offlineToken = extractOfflineToken(tokenSession);
      const isApi = pathname.startsWith("/api/");
      const isAuthLogin = pathname === "/api/auth" && ["login", "verify_login_2fa", "signup"].includes(action);
      const isOfflineAuthVerify = pathname === "/api/auth" && action === "verify";
      const isLogout = pathname === "/api/auth" && action === "logout";
      const isTeacherData = pathname === "/api/assessment" && DATA_ACTIONS.has(action);
      const isTeacherMutation = pathname === "/api/assessment" || (pathname === "/api/auth" && action === "update_user");
      const isAssessmentRequest = pathname === "/api/assessment" && OFFLINE_ASSESSMENT_ACTIONS.has(action);
      const method = (init?.method || "GET").toUpperCase();
      const confirmsAssessmentTransition = isAssessmentRequest && ["select_story", "host_end"].includes(action);
      const assessmentConnectionError = () => jsonResponse({
        error: navigator.onLine
          ? "Could not reach the assessment service. Check the connection and try again."
          : "Reconnect to the internet to continue this assessment. Offline access is unavailable on this device.",
      }, 503);
      const canUseLocalTeacherData =
        isTeacherData ||
        (isTeacherMutation && method !== "GET") ||
        isAssessmentRequest ||
        (pathname === "/api/assessment/commit" && method !== "GET");

      if (["archive_class","archive_school_year","delete_school_year","delete_class_section","import_class_archive","restore_learner_archives","restore_class_archive","purge_class_archives"].includes(action) && (await getOfflineOutbox()).some(entry=>!entry.userId||Number(entry.userId)===Number(tokenSession?.user?.id))) return jsonResponse({error:"Wait for saved changes to finish syncing before archiving or importing a section."},409);
      if (isLogout) {
        try {
          const response = await fetchCloudAssessment(originalFetch, input, makeBearerInit(init, offlineToken), 10000);
          if (response.ok) {
            await signOutOfflineTeacherSession().catch(() => {});
            publishSyncStatus({ phase: "idle" });
          }
          return response;
        } catch {
          return jsonResponse({ error: "Connect to the internet and try signing out again." }, 503);
        }
      }

      const offlineSessionActive = isActiveOfflineSession(tokenSession);
      if (pathname === "/api/teacher/import-learners" && method === "POST" && offlineSessionActive &&
          (await getOfflineOutbox()).some(entry =>
            (!entry.userId || Number(entry.userId) === Number(tokenSession.user.id)) &&
            !independentOfEnrollment(entry, Number(tokenSession.user.id)))) {
        // The online roster cannot see enrollments still on this device.
        // Use the same ordered learner writes as manual entry until they sync.
        return jsonResponse({ code: "LOCAL_ROSTER_PENDING" }, 409);
      }
      if (pathname === "/api/public/report" && method === "POST" &&
          typeof body?.teacher_submission_id === "string") {
        const message = typeof body.message === "string" && body.message.trim();
        if (!UUID_PATTERN.test(body.teacher_submission_id) || !["bug","feedback"].includes(body.type) ||
            !message || message.length > 4000) return jsonResponse({ error: "Enter a valid report message." }, 400);
        if (navigator.onLine && (!offlineSessionActive || await canReachCloud(originalFetch))) {
          try {
            const response = await fetchCloudAssessment(originalFetch, input,
              makeBearerInit(init, offlineSessionActive ? offlineToken : ""), 10000);
            if (!offlineSessionActive || ![502, 503, 504].includes(response.status)) return response;
          } catch (error) {
            if (!offlineSessionActive || (!isNetworkError(error) && error?.name !== "AbortError") ||
                init?.signal?.aborted) throw error;
          }
        }
        if (!offlineSessionActive) return jsonResponse({ error: "Sign in again to send or save this message." }, 401);
        await serializeOfflineMutation(() => queueOfflineMutation({
          kind: "submit_teacher_report", url: "/api/public/report", method: "POST", body,
        }));
        return jsonResponse({ status: "queued", offline: true }, 202);
      }
      if (isTeacherData && action === "get_classes" && url.searchParams.get("fresh") === "1") {
        if (!navigator.onLine) return jsonResponse({ error: "Connect to the internet to refresh live assessments." }, 503);
        const response = await fetchCloudAssessment(originalFetch, input, makeBearerInit(init, offlineToken), 10000);
        if (!response.ok || !offlineSessionActive) return response;
        const payload = await readResponseJson(response);
        if (!Array.isArray(payload?.schoolYears) || !Array.isArray(payload?.sections)) return response;
        const userId = Number(tokenSession.user.id);
        payload.serverReceivedAt = Date.now();
        await reconcileRosterVersion(userId, payload.roster_version);
        await reconcileClassCatalog(userId, payload);
        await upgradeLegacyClassWork(userId, payload);
        return jsonResponse({ ...payload, ...(await getSnapshot(userId)).classes });
      }


      // End Session and the 60-second disconnect timeout are cancellations,
      // not assessment submissions. Discard every queued answer, passage
      // note, metric and final review for these codes *before* synchronizing
      // anything. Then close a known cloud host before returning to the roster.
      if (offlineSessionActive && isAssessmentRequest && action === "host_end" &&
          method !== "GET" && body?.code) {
        const userId = Number(tokenSession.user.id);
        const affectedCodes = await relatedCancellationCodes(
          userId, body.code, body.auto_timeout === true);
        const canceled = await serializeOfflineMutation(() =>
          discardCanceledAssessmentWork(userId, affectedCodes, body.auto_timeout === true));
        const code = normalizeCanceledCodes(body.code)[0];
        if (canceled.canceledCodes.includes(code)) {
          const queuedEnd = canceled.changes.map(change => change.value)
            .find(entry => entry?.kind === "host_end" && queuedAssessmentCode(entry) === code);
          const receipt = await acknowledgeCloudCancellation(originalFetch, queuedEnd, userId, offlineToken)
            .catch(error => {
              console.warn("Assessment ended locally. Cloud cancellation will retry:", error);
              return null;
            });
          if (navigator.onLine) void syncOutbox(true);
          return jsonResponse(receipt || {
            status: "ok", canceled: true, completed: false, offline: true,
            session: { code, stage: "ended", ended: true, connected: false },
          });
        }
      }

      if (isAssessmentRequest && action === "host_start" && body?.connection_mode === "offline" && !offlineSessionActive) {
        return jsonResponse({ status: "error", error: "Sign in online once to prepare Offline Mode." }, 401);
      }

      if (offlineSessionActive && isAssessmentRequest && action === "host_start") {
        const requestedLearnerId = Number(body?.learner_id ?? body?.learnerId);
        const userId = Number(tokenSession.user.id);
        const findLearner = async () => (await getSnapshot(userId)).learners.find(
          learner => Number(learner.id) === requestedLearnerId ||
            Number(learner.local_id) === requestedLearnerId
        );
        let learner = await findLearner();
        const offlineStart = body?.connection_mode === "offline";
        let enrollmentError;
        if (!offlineStart && (requestedLearnerId < 0 || learner?.offline_pending)) {
          if (!(Number(learner?.id) > 0) || learner.offline_pending) {
            enrollmentError = await syncEnrollmentForAssessment(userId, Number(learner?.id ?? requestedLearnerId), originalFetch);
            learner = await findLearner();
          }
          if (Number(learner?.id) > 0 && !learner.offline_pending) {
            body = { ...body, learner_id: Number(learner.id) };
            init = { ...init, body: JSON.stringify(body) };
          }
        }
        const pendingEnrollment = Number(body?.learner_id ?? body?.learnerId) < 0 || learner?.offline_pending;
        if (offlineStart || pendingEnrollment) {
          if (!offlineStart && enrollmentError?.status >= 400 && enrollmentError.status < 500) {
            return jsonResponse({ error: enrollmentError.error }, enrollmentError.status);
          }
          if (!offlineStart && !body?.allow_offline_start) {
            return jsonResponse({ error: enrollmentError?.error ||
              "The learner is saved on this device. Connect a learner device in Offline Mode Settings to assess now, or resolve pending enrollment changes before starting online." }, enrollmentError?.status || 409);
          }
          const localResponse = await serializeOfflineMutation(
            () => handleOfflineAssessment(action, init, url)
          );
          if (localResponse) {
            if (navigator.onLine) window.setTimeout(() => void syncOutbox(), 0);
            return localResponse;
          }
          return jsonResponse({ status: "error", error: "Offline assessment data is not ready. Open your class online once." }, 503);
        }
      }

      // Only sessions that were created offline, or that currently have
      // unsynchronised local writes, are local-first. An online-created host is
      // also mirrored to IndexedDB for continuity, but its normal host_get
      // reads must still reach the cloud: that is where a learner joining on a
      // separate device updates the session. Treating every mirrored host as
      // local-first left the teacher permanently on the stale "waiting"
      // snapshot even though the learner had joined successfully.
      if ((isAssessmentRequest || pathname === "/api/assessment/commit") && url) {
        const code = String(body?.code || url.searchParams.get("code") || "")
          .trim()
          .toUpperCase();
        const localHost = code
          ? await getOfflineHostSession(code).catch(() => null)
          : null;
        if (localHost?.deleted && (!localHost.teacher_id || Number(localHost.teacher_id) === Number(tokenSession?.user?.id))) {
          return jsonResponse({ error: "This learner has been deleted.", deleted: true }, 410);
        }
        if (localHost?.offline_created || localHost?.local_pending_sync ||
            (localHost?.lan_assessment && !localHost.ended)) {
          const localResponse = await serializeOfflineMutation(
            () => handleOfflineAssessment(action, init, url)
          );
          if (localResponse) {
            if (navigator.onLine) window.setTimeout(() => void syncOutbox(), 0);
            return localResponse;
          }
        }
      }

      if (offlineSessionActive && !isAssessmentRequest &&
        (["save_school_year", "edit_school_year", "save_class_section", "save_activities", "save_content_mode", "save_assessment_records", "add_learner", "delete_learner", "delete_learners", "update_user", "save_learner_recommendations"].includes(action) && method !== "GET" ||
          isTeacherData && ["get_activities", "get_assessment_detail"].includes(action)) &&
        (await getOfflineOutbox()).some(entry => action !== "add_learner" ||
          !independentOfEnrollment(entry, Number(tokenSession.user.id)))) {
        const localResponse = method === "GET"
          ? await offlineTeacherData(action, url)
          : await serializeOfflineMutation(() => handleOfflineTeacherMutation(action, init));
        if (localResponse) {
          if (navigator.onLine) window.setTimeout(() => void syncOutbox(), 0);
          return localResponse;
        }
      }

      // A known disconnected browser should never wait for an operating
      // system network timeout. Serve supported teacher work from IndexedDB
      // immediately; the same handlers are reused below for sudden failures
      // while navigator.onLine still reports true.
      const cloudReachable =
        navigator.onLine &&
        (confirmsAssessmentTransition || !offlineSessionActive || !canUseLocalTeacherData || await canReachCloud(originalFetch));

      if (!cloudReachable) {
        if (!offlineSessionActive) {
          if (confirmsAssessmentTransition) return assessmentConnectionError();
          throw new TypeError(
            "CRL-App is offline and this device has no active offline teacher session."
          );
        }
        if (isOfflineAuthVerify) {
          return jsonResponse({ valid: true, user: tokenSession.user, offline: true });
        }
        if (isTeacherData) {
          const cached = await offlineTeacherData(action, url);
          if (cached) return cached;
        }
        if (isTeacherMutation && method !== "GET") {
          const mutation = await serializeOfflineMutation(
            () => handleOfflineTeacherMutation(action, init)
          );
          if (mutation) return mutation;
        }
        if (isAssessmentRequest && url) {
          const assessment = await serializeOfflineMutation(
            () => handleOfflineAssessment(action, init, url)
          );
          if (assessment) return assessment;
        }
        if (
          pathname === "/api/assessment/commit" &&
          method !== "GET"
        ) {
          await queueOfflineMutation({
            kind: "assessment_commit",
            url: "/api/assessment/commit",
            method: "POST",
            body,
          });
          return jsonResponse({ status: "queued", offline: true });
        }
        throw new TypeError(
          "CRL-App is offline. This request will be retried automatically when the connection returns."
        );
      }

      let requestInit = init;
      if (offlineToken && isApi && !isAuthLogin && (!confirmsAssessmentTransition || offlineSessionActive)) {
        requestInit = makeBearerInit(init, offlineToken);
      }

      try {
        const readStartedAt = Date.now();
        const response = isAssessmentRequest && action !== "host_start"
          ? await fetchCloudAssessment(originalFetch, input, requestInit,
              liveAssessmentRequestTimeoutMs(action, method))
          : await originalFetch(input, requestInit);

        if (response.ok) {
          if ((isAuthLogin || isOfflineAuthVerify) && pathname === "/api/auth") {
            const payload = await readResponseJson(response);
            if (payload?.user?.id && (payload?.status === "ok" || payload?.valid)) {
              await rememberSuccessfulAuth(payload, { allowSignedOut: isAuthLogin });
            }
          }

          if (pathname === "/api/assessment" && ["save_school_year","edit_school_year","save_class_section","archive_class","archive_school_year","delete_school_year","delete_class_section","import_class_archive","restore_learner_archives","restore_class_archive","purge_class_archives"].includes(action) && tokenSession?.user?.id) {
            const payload=await readResponseJson(response);
            if(payload?.schoolYears) await reconcileClassCatalog(Number(tokenSession.user.id),payload);
          }
          if (isTeacherData) {
            const userId = Number(tokenSession?.user?.id || 0);
            if (userId) {
              const payload = await readResponseJson(response);
              const snapshot = await getSnapshot(userId);
              if (["get_learners", "get_classes", "get_assessments"].includes(action)) await reconcileRosterVersion(userId,payload?.roster_version);
              // An old in-flight read cannot repopulate a reset roster.
              if (["get_learners", "get_assessments"].includes(action)) {
                const latest = await getSnapshot(userId);
                if (Number(payload?.roster_version || 0) < Number(latest.rosterVersion || 0)) {
                  return jsonResponse({ status: "ok", roster_version: latest.rosterVersion, [action === "get_learners" ? "learners" : "assessments"]: action === "get_learners" ? latest.learners : latest.assessments });
                }
              }
              if (action === "get_classes") {
                await reconcileClassCatalog(userId,payload);
                await upgradeLegacyClassWork(userId, payload);
                const pending=await getOfflineOutbox();
                const saved=await updateSnapshot(userId,current=>({classes:mergeClassCatalog(current.classes,payload,pending)}));
                return jsonResponse({...payload,...saved.classes});
              }
              if (action === "get_learners") {
                const cloudLearners = normalizeLearners(payload);
                const nextSnapshot = await updateSnapshot(userId, (current) => ({
                  learners: mergeCachedLearners(
                    current.learners,
                    cloudLearners,
                    current.learnerTombstones, current.classes, readStartedAt
                  ),
                }));
                const learners = projectLearnerRecommendations(nextSnapshot.learners, await getOfflineOutbox(userId).catch(() => []));
                // The visible roster must receive the reconciled local-first
                // view too. Returning the raw cloud response made a newly
                // added offline learner disappear during the reconnect window
                // even though it was still safely stored in IndexedDB.
                return jsonResponse({ ...(payload || {}), learners });
              }
              if (action === "get_assessments") {
                const cloudAssessments = normalizeAssessments(payload);
                const nextSnapshot = await updateSnapshot(userId, (current) => ({
                  assessments: mergeCachedAssessments(
                    current.assessments,
                    cloudAssessments, current.classes, readStartedAt
                  ),
                }));
                const assessments = nextSnapshot.assessments;
                return jsonResponse({ ...(payload || {}), assessments });
              }
              if (action === "get_assessment_detail" && payload?.assessment) {
                const pendingRecord = snapshot.assessments.find(assessment => Number(assessment.id) === Number(payload.assessment.id) && assessment.offline_pending);
                if (pendingRecord) return await offlineTeacherData(action, url) || response;
                await updateSnapshot(userId, (current) => ({
                  assessments: current.assessments.map((assessment) =>
                    Number(assessment?.id) === Number(payload.assessment.id)
                      ? { ...assessment, ...payload.assessment }
                      : assessment
                  ),
                }));
              }
              if(action === "get_activities" && payload.coordinatorManaged)await updateSnapshot(userId,current=>rememberCoordinatorLibrary(current,payload));
              if (action === "get_activities" && !payload.coordinatorManaged && (snapshot.activitiesOfflinePending || snapshot.contentModeOfflinePending)) {
                return await offlineTeacherData(action, url) || response;
              }
              if (
                action === "get_activities" &&
                payload?.activities &&
                !snapshot.activitiesOfflinePending
              ) {
                await setSnapshot(userId, { activities: payload.activities });
              }
            }
          }

          if (isAssessmentRequest) {
            const userId = Number(tokenSession?.user?.id || 0);
            if (userId > 0) {
              const payload = await readResponseJson(response);
              const mirror = serializeOfflineMutation(() => rememberSuccessfulAssessment(action, body, payload, userId));
              if (confirmsAssessmentTransition) {
                // A failed browser cache write cannot undo a committed server transition.
                await mirror.catch(error => console.warn("Could not mirror the assessment transition:", error));
              } else {
                await mirror;
              }
            }
          }

          if (offlineSessionActive && pathname === "/api/assessment" && action === "save_learner_recommendations") {
            const receipt = await readResponseJson(response);
            await rememberLearnerRecommendations(Number(tokenSession.user.id), body.class_section_id, receipt, body.recommendations)
              .catch(() => { /* The cloud save has already succeeded. */ });
          }

          if (offlineSessionActive && pathname === "/api/assessment" && action === "add_learner") {
            const { learner } = (await readResponseJson(response)) || {};
            if (Number(learner?.id) > 0) {
              const userId = Number(tokenSession.user.id);
              await updateSnapshot(userId, current => ({
                learners: mergeCachedLearners(current.learners, [...current.learners.filter(row =>
                  !row.offline_pending && Number(row.id) !== Number(learner.id)), learner],
                  current.learnerTombstones, current.classes),
              })).catch(() => {
                // The cloud already acknowledged the addition. A local cache
                // failure must not present it as an unsaved entry.
              });
            }
          }

          if (offlineSessionActive && pathname === "/api/assessment" && ["delete_learner", "delete_learners"].includes(action)) {
            const ids = action === "delete_learners" ? body.learner_ids || [] : [body.learner_id];
            const payload = await readResponseJson(response);
            await serializeOfflineMutation(async () => {
              await rememberLearnerArchives(Number(tokenSession.user.id), payload?.learner_archives);
              for (const id of ids) await discardDeletedLearner(Number(tokenSession.user.id), Number(id), true);
            });
          }
          return response;
        }

        const temporaryAssessmentFailure = isAssessmentRequest && [502, 503, 504].includes(response.status);
        if (navigator.onLine && !temporaryAssessmentFailure &&
          !(action === "save_learner_recommendations" && offlineSessionActive && [502, 503, 504].includes(response.status))) return response;
      } catch (error) {
        const interruptedAssessment = isAssessmentRequest && error?.name === "AbortError";
        if (!isNetworkError(error) && !interruptedAssessment && navigator.onLine) throw error;
      }
      if (confirmsAssessmentTransition && !offlineSessionActive) return assessmentConnectionError();
      if (!confirmsAssessmentTransition || !navigator.onLine) {
        reachabilityProbe = { checkedAt: Date.now(), ok: false, promise: null };
        announceCloudReachability(false);
      }

      if (!offlineSessionActive) {
        throw new TypeError("CRL-App is offline and this device has no active offline teacher session.");
      }

      if (isOfflineAuthVerify) {
        return jsonResponse({ valid: true, user: tokenSession.user, offline: true });
      }

      if (isTeacherData) {
        const cached = await offlineTeacherData(action, url);
        if (cached) return cached;
      }

      if (isTeacherMutation && (init?.method || "GET").toUpperCase() !== "GET") {
        const mutation = await serializeOfflineMutation(
          () => handleOfflineTeacherMutation(action, init)
        );
        if (mutation) return mutation;
      }

      if (isAssessmentRequest && url) {
        const assessment = await serializeOfflineMutation(
          () => handleOfflineAssessment(action, init, url)
        );
        if (assessment) return assessment;
      }

      if (pathname === "/api/assessment/commit" && (init?.method || "GET").toUpperCase() !== "GET") {
        await queueOfflineMutation({
          kind: "assessment_commit",
          url: "/api/assessment/commit",
          method: "POST",
          body: requestBody(init),
        });
        return jsonResponse({ status: "queued", offline: true });
      }

      if (confirmsAssessmentTransition) return assessmentConnectionError();
      throw new TypeError("CRL-App is offline. This request will be retried automatically when the connection returns.");
    };

    window.fetch = wrappedFetch;

    const onlineHandler = () => {
      reachabilityProbe = { checkedAt: 0, ok: true, promise: null };
      blockedOutboxEntry = null;
      void syncOutbox(true);
    };
    const retryHandler = () => {
      blockedOutboxEntry = null;
      reachabilityProbe = { checkedAt: 0, ok: true, promise: null };
      void syncOutbox(true);
    };
    const checkHandler = () => { void syncOutbox(); };
    const sessionReadyHandler = () => {
      if (blockedOutboxEntry?.needsSignIn) blockedOutboxEntry = null;
      void syncOutbox(true);
    };
    window.addEventListener("online", onlineHandler);
    window.addEventListener("crl-offline-sync-retry", retryHandler);
    window.addEventListener("crl-offline-sync-check", checkHandler);
    window.addEventListener("crl-offline-session-ready", sessionReadyHandler);
    // Mutations and network recovery trigger immediate replay. An idle
    // workspace no longer scans IndexedDB every two seconds; the infrequent
    // safety check also stops in a hidden tab.
    const visibilityHandler = () => {
      if (!document.hidden && navigator.onLine) void syncOutbox();
    };
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", visibilityHandler);
    }
    const syncTimer = window.setInterval(() => {
      if (navigator.onLine && (typeof document === "undefined" || !document.hidden)) void syncOutbox();
    }, 30000);
    void syncOutbox();

    return () => {
      window.removeEventListener("online", onlineHandler);
      window.removeEventListener("crl-offline-sync-retry", retryHandler);
      window.removeEventListener("crl-offline-sync-check", checkHandler);
      window.removeEventListener("crl-offline-session-ready", sessionReadyHandler);
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", visibilityHandler);
      }
      window.clearInterval(syncTimer);
      if (window.fetch === wrappedFetch) window.fetch = originalFetch;
    };
  }, []);

  return null;
}
