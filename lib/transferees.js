import { auditLearnerCreation } from './adminHistory';
import { assertRosterVersion, lockClass, requireClass } from './classWorkspaces';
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
  if (!UUID_PATTERN.test(String(value || ''))) throw workspaceError('Choose an assigned section or transferee.');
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
  const previousSchool = textField(body.previousSchool, 'previous school', 150, true);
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

export async function coordinatorTransferees(db, schoolId) {
  const [classes, transferees] = await Promise.all([
    db.classSection.findMany({
      where: eligibleClass(schoolId), select: classSelect,
      orderBy: [{ schoolYear: { startYear: 'desc' } }, { name: 'asc' }],
    }),
    db.transferee.findMany({
      where: { schoolId, acceptedAt: null }, include: { classSection: { select: classSelect } },
      orderBy: { createdAt: 'desc' },
    }),
  ]);
  return { classes, transferees };
}

export async function saveTransferee(db, schoolId, body) {
  const target = await assignedSection(db, schoolId, body.classSectionId);
  const data = {
    ...readIntake(body),
    classSectionId: target.id, teacherId: target.teacherId, startYear: target.schoolYear.startYear,
  };
  for (const [period, result] of Object.entries(data.details.results)) {
    const year = Number(result.date.slice(0, 4));
    if (year !== data.startYear && year !== data.startYear + 1) {
      throw workspaceError(`${period}: Enter the assessment date for the selected school year.`);
    }
  }
  if (!body.id) {
    await db.transferee.create({ data: { ...data, schoolId } });
    return { saved: true };
  }
  const updated = await db.transferee.updateMany({
    where: { id: requiredId(body.id), schoolId, acceptedAt: null, revision: requiredRevision(body.revision) },
    data: { ...data, revision: { increment: 1 } },
  });
  if (!updated.count) throw workspaceError('This assignment has changed. Close the form and refresh the list.', 409);
  return { saved: true };
}

function requiredRevision(value) {
  if (!Number.isInteger(value) || value < 0) throw workspaceError('Refresh the transferee list before continuing.', 409);
  return value;
}

export async function withdrawTransferee(db, schoolId, body) {
  const deleted = await db.transferee.deleteMany({
    where: { id: requiredId(body.id), schoolId, acceptedAt: null, revision: requiredRevision(body.revision) },
  });
  if (!deleted.count) throw workspaceError('This assignment has changed. Refresh the list.', 409);
  return { withdrawn: true };
}

export async function teacherTransferees(db, user, sectionId) {
  await requireClass(db, user.id, sectionId, true);
  const transferees = await db.transferee.findMany({
    where: { schoolId: user.schoolId, teacherId: user.id, classSectionId: sectionId, acceptedAt: null, classSection: eligibleClass(user.schoolId) },
    select: { id: true, lrn: true, revision: true, details: true },
    orderBy: { createdAt: 'asc' },
  });
  return { transferees };
}

// All writes share the school transaction. The roster lock serializes this
// operation with Add learner, import, archive and roster reset.
export async function acceptTransferee(db, user, body) {
  const id = requiredId(body.id);
  const classSectionId = requiredId(body.classSectionId);
  const revision = requiredRevision(body.revision);
  await assertRosterVersion(db, user.id, body.rosterVersion);
  const section = await lockClass(db, user.id, classSectionId);
  await assignedSection(db, user.schoolId, classSectionId, user.id);
  const filter = { id, classSectionId, teacherId: user.id, schoolId: user.schoolId };
  await db.$queryRaw`SELECT id FROM public.transferees
    WHERE id=${id}::uuid AND class_section_id=${classSectionId}::uuid AND teacher_id=${user.id}
    FOR UPDATE`;
  const intake = await db.transferee.findFirst({ where: filter });
  if (!intake) throw workspaceError('This transferee is unavailable for your class.', 404);
  if (intake.acceptedAt) return { added: true };
  if (intake.revision !== revision) throw workspaceError('The coordinator updated this assignment. Refresh the list before adding it.', 409);

  const { previousSchool, results, ...identity } = intake.details;
  const lrn = intake.lrn;
  const learners = await db.learner.findMany({
    where: {
      OR: [{ lrn }, { teacherId: user.id }],
      classSection: { schoolYear: { schoolId: user.schoolId, startYear: section.schoolYear.startYear } },
    },
    select: { lrn: true, firstName: true, middleName: true, lastName: true, suffix: true, teacherId: true },
  });
  if (learners.some(row => row.lrn === lrn) ||
      learnerIdentityConflict(learners.filter(row => row.teacherId === user.id), { ...identity, lrn })) {
    throw workspaceError('This learner is already enrolled in the school year. Ask your coordinator to review the assignment.', 409);
  }

  const learner = await db.learner.create({
    data: { ...identity, lrn, gradeLevel: 3, section: section.name, classSectionId, teacherId: user.id },
  });
  for (const [assessmentPeriod, saved] of Object.entries(results)) {
    const result = readTransferScoresheet(saved);
    const session = await db.assessmentSession.create({
      data: {
        learnerId: learner.id, teacherId: user.id, assessmentPeriod,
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
  await auditLearnerCreation(db, user.id, [learner]);
  // Keep a retry receipt while removing duplicate learner data from the inbox.
  await db.transferee.update({ where: { id }, data: { lrn: null, details: {}, acceptedAt: new Date() } });
  return { added: true };
}
