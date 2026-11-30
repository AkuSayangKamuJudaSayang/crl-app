import { createHash } from 'node:crypto';
import { auditLearnerCreation } from './adminHistory';
import { assertRosterVersion, lockClass } from './classWorkspaces';
import { learnerIdentityConflict, UUID_PATTERN, workspaceError } from './classWorkspace.mjs';
import { readTransferScoresheet, TRANSFER_PERIODS } from './transferScoresheet.mjs';

const eligibleClass = schoolId => ({
  deletedAt: null, archivedAt: null, unassignedAt: null,
  schoolSection: { deletedAt: null, schoolId },
  schoolYear: { schoolId, deletedAt: null, archivedAt: null, definition: { deletedAt: null } },
  teacher: { schoolId, role: 'teacher', isActive: true, approvalStatus: 'approved', learnerPurgePending: false },
});

const classSelect = {
  id: true, name: true, teacherId: true,
  teacher: { select: { fullName: true } },
  schoolYear: { select: { label: true, startYear: true } },
};

function requiredId(value) {
  if (typeof value !== 'string' || !UUID_PATTERN.test(value)) throw workspaceError('Choose an assigned section or transferee.');
  return value;
}

function textField(value, label, limit, required = false) {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (required && !trimmed) throw workspaceError(`Enter ${label}.`);
  if (trimmed.length > limit) throw workspaceError(`${label} must be at most ${limit} characters.`);
  return trimmed || null;
}

function readIntake(body) {
  const lrn = textField(body.lrn, 'LRN', 12, true);
  if (!/^\d{10,12}$/.test(lrn)) throw workspaceError('LRN must contain 10 to 12 digits.');
  const sex = textField(body.sex, 'sex', 10, true);
  if (!['Male', 'Female'].includes(sex)) throw workspaceError('Choose the learner’s sex.');
  const learner = {
    firstName: textField(body.firstName, 'first name', 50, true),
    middleName: textField(body.middleName, 'middle name', 50),
    lastName: textField(body.lastName, 'last name', 50, true),
    suffix: textField(body.suffix, 'suffix', 20),
    sex,
  };
  const previousSchool = textField(body.previousSchool, 'previous school', 150);
  const results = {};
  for (const period of TRANSFER_PERIODS) {
    if (!body.results?.[period]) continue;
    try {
      results[period] = readTransferScoresheet(body.results[period]);
    } catch (error) {
      if (error.status !== 400) throw error;
      throw workspaceError(`${period}: ${error.message}`);
    }
  }
  return { lrn, details: { ...learner, previousSchool, results } };
}

async function assignedSection(db, schoolId, id, teacherId) {
  const section = await db.classSection.findFirst({
    where: { ...eligibleClass(schoolId), id: requiredId(id), ...(teacherId ? { teacherId } : {}) },
    select: classSelect,
  });
  if (!section) throw workspaceError('Choose an active section with an assigned teacher.', 409);
  return section;
}

const learnerIdentity = {
  lrn: true, firstName: true, middleName: true, lastName: true, suffix: true, sex: true,
};

export async function coordinatorTransferees(db, schoolId) {
  const transferees = await db.transferee.findMany({
    where: { schoolId, acceptedAt: null }, include: { classSection: { select: classSelect } },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
  });
  return { transferees };
}

async function ensureNewEnrollment(db, schoolId, startYear, teacherId, candidates) {
  const learners = await db.learner.findMany({
    where: {
      OR: [{ lrn: { in: candidates.map(row => row.lrn) } }, { teacherId }],
      classSection: { schoolYear: { schoolId, startYear } },
    },
    select: { ...learnerIdentity, teacherId: true },
  });
  for (const [index, candidate] of candidates.entries()) {
    if (learners.some(row => row.lrn === candidate.lrn) ||
        learnerIdentityConflict(learners.filter(row => row.teacherId === teacherId), { ...candidate.details, lrn: candidate.lrn })) {
      throw workspaceError(`Learner ${index + 1} already has an enrollment in this school year.`, 409);
    }
  }
}

// The batch ID and row order are stable when a client retries after a lost receipt.
function submissionId(teacherId, batchId, index) {
  const hex = createHash('sha256').update(`transferee:${teacherId}:${batchId}:${index}`).digest('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

export async function submitTransferees(db, user, body) {
  const batchId = requiredId(body.batchId);
  const rosterVersion = body.rosterVersion;
  if (!Number.isSafeInteger(rosterVersion) || rosterVersion < 0) throw workspaceError('Refresh the class roster before submitting.');
  if (!Array.isArray(body.learners) || body.learners.length < 1 || body.learners.length > 25) {
    throw workspaceError('Submit between 1 and 25 transferees at a time.');
  }
  await assertRosterVersion(db, user.id, rosterVersion);
  const section = await lockClass(db, user.id, body.classSectionId);
  const target = await assignedSection(db, user.schoolId, section.id, user.id);
  const startYear = target.schoolYear.startYear;
  const rows = body.learners.map((learner, index) => {
    try {
      if (!learner || typeof learner !== 'object') throw workspaceError('Enter learner details.');
      const record = readIntake(learner);
      for (const [period, result] of Object.entries(record.details.results)) {
        const year = Number(result.date.slice(0, 4));
        if (year !== startYear && year !== startYear + 1) {
          throw workspaceError(`${period}: Enter the assessment date for the selected school year.`);
        }
      }
      return { ...record, id: submissionId(user.id, batchId, index) };
    } catch (error) {
      if (error.status !== 400) throw error;
      throw workspaceError(`Learner ${index + 1}: ${error.message}`);
    }
  });
  const prior = await db.transferee.findMany({
    where: { id: { in: rows.map(row => row.id) }, teacherId: user.id, schoolId: user.schoolId, classSectionId: section.id },
    select: { id: true, submittedRosterVersion: true },
  });
  if (prior.length === rows.length && prior.every(row => row.submittedRosterVersion === rosterVersion)) {
    return { submitted: prior.length };
  }
  if (prior.length) throw workspaceError('This batch was already submitted. Open Pending Approvals to check its status.', 409);

  const pending = await db.transferee.findMany({
    where: { schoolId: user.schoolId, startYear, acceptedAt: null, OR: [{ teacherId: user.id }, { lrn: { in: rows.map(row => row.lrn) } }] },
    select: { lrn: true, teacherId: true, details: true },
  });
  const names = pending.filter(row => row.teacherId === user.id).map(row => ({ ...row.details, lrn: row.lrn }));
  const pendingLrns = new Set(pending.map(row => row.lrn));
  for (const [index, row] of rows.entries()) {
    const identity = { ...row.details, lrn: row.lrn };
    if (pendingLrns.has(row.lrn) || learnerIdentityConflict(names, identity)) {
      throw workspaceError(`Learner ${index + 1} is duplicated in this batch or already awaiting approval.`, 409);
    }
    names.push(identity);
    pendingLrns.add(row.lrn);
  }
  await ensureNewEnrollment(db, user.schoolId, startYear, user.id, rows);
  await db.transferee.createMany({
    data: rows.map(row => ({
      ...row, schoolId: user.schoolId, teacherId: user.id, startYear,
      classSectionId: section.id, submittedRosterVersion: rosterVersion,
    })),
  });
  return { submitted: rows.length };
}

export async function teacherTransferees(db, user, sectionId) {
  await assignedSection(db, user.schoolId, sectionId, user.id);
  const transferees = await db.transferee.findMany({
    where: {
      schoolId: user.schoolId, teacherId: user.id, classSectionId: sectionId,
      OR: [{ acceptedAt: null }, { enrolledLearner: { teacherId: user.id, classSectionId: sectionId } }],
    },
    select: {
      id: true, lrn: true, details: true, revision: true, acceptedAt: true,
      enrolledLearner: { select: learnerIdentity },
    },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  });
  return { transferees };
}

// Acquire the same teacher and class locks as normal enrollment. Approval
// publishes the learner and all imported results in the school transaction.
export async function approveTransferee(db, coordinator, body) {
  const id = requiredId(body.id);
  const where = { id, schoolId: coordinator.schoolId };
  const request = await db.transferee.findFirst({ where });
  if (!request) throw workspaceError('This transferee is unavailable in your school.', 404);
  if (request.acceptedAt) return { approved: true };
  if (!Number.isInteger(body.revision) || body.revision < 0) throw workspaceError('Refresh the approval list.', 409);

  const { teacherId, classSectionId } = request;
  const legacyOwner = request.submittedRosterVersion == null
    ? await db.user.findUnique({ where: { id: teacherId }, select: { learnerDataVersion: true } })
    : null;
  await assertRosterVersion(db, teacherId, request.submittedRosterVersion ?? legacyOwner?.learnerDataVersion);
  const section = await lockClass(db, teacherId, classSectionId);
  await assignedSection(db, coordinator.schoolId, classSectionId, teacherId);
  await db.$queryRaw`SELECT id FROM public.transferees WHERE id=${id}::uuid AND school_id=${coordinator.schoolId} FOR UPDATE`;
  const intake = await db.transferee.findFirst({ where });
  if (intake?.acceptedAt) return { approved: true };
  if (!intake || intake.teacherId !== teacherId || intake.classSectionId !== classSectionId || intake.revision !== body.revision) {
    throw workspaceError('This submission has changed. Refresh the approval list.', 409);
  }
  await ensureNewEnrollment(db, coordinator.schoolId, section.schoolYear.startYear, teacherId, [intake]);
  const { previousSchool, results, ...identity } = intake.details;
  const learner = await db.learner.create({
    data: { ...identity, lrn: intake.lrn, gradeLevel: 3, section: section.name, classSectionId, teacherId, isTransferee: true },
  });
  for (const [assessmentPeriod, saved] of Object.entries(results)) {
    const result = readTransferScoresheet(saved);
    const session = await db.assessmentSession.create({
      data: {
        learnerId: learner.id, teacherId, assessmentPeriod,
        dateAdministered: new Date(result.date), isCompleted: true, overallClassification: result.profile,
      },
    });
    await db.sessionMetrics.create({
      data: {
        sessionId: session.id,
        task1Score: result.task1Score,
        task2Score: result.task2Score ?? 0,
        comprehensionScore: result.comprehensionScore ?? 0,
        timerSeconds: result.timerSeconds,
        totalMiscues: result.totalMiscues ?? 0,
        miscueAccuracy: result.accuracy ?? 0,
        classificationLabel: result.profile,
        transferScoresheet: { ...result, source: 'previous_school', school: previousSchool },
      },
    });
  }
  await auditLearnerCreation(db, teacherId, [learner]);
  // Keep a retry receipt while removing duplicate learner data from the inbox.
  await db.transferee.update({
    where: { id },
    data: { lrn: null, details: {}, acceptedAt: new Date(), approvedById: coordinator.id, enrolledLearnerId: learner.id },
  });
  return { approved: true };
}
