import { classIdOf } from "./classWorkspace.mjs";
import { rosterRecords } from "./rosterRecords.mjs";

const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export async function exportTeacherClassWorkbook({
  teacher, section, year, learners, assessments, period, mode,
  offline = false, fetcher = fetch, buildOffline,
}) {
  const teacherId = Number(teacher?.id);
  const sectionId = section?.id;
  const owner = row => row.teacher_id ?? row.teacherId;
  const belongsToTeacher = row => owner(row) == null || Number(owner(row)) === teacherId;
  if (!Number.isSafeInteger(teacherId) || teacherId <= 0 || !sectionId || !year?.label ||
      !belongsToTeacher(section) || section.deletedAt || section.unassignedAt ||
      section.schoolYearId !== year.id || !belongsToTeacher(year) || year.deletedAt) {
    throw new Error("Choose a school year and section assigned to your account.");
  }

  const roster = learners.filter(row => classIdOf(row) === sectionId && belongsToTeacher(row));
  const ids = new Set(roster.map(row => Number(row.id)));
  const records = assessments.filter(row => ids.has(Number(row.learner_id ?? row.learnerId)) && belongsToTeacher(row));
  const hasPendingResult = rosterRecords(roster, records, period)
    .some(({ assessment }) => Boolean(assessment.offline_pending));

  const fromDevice = async () => {
    const build = buildOffline || (await import("./offlineExcelExport.js")).buildOfflineAssessmentWorkbook;
    const blob = await build({
      teacher: { ...teacher, section: section.name, schoolYear: year.label, classSectionId: sectionId },
      learners: roster,
      assessments: records,
      period,
    });
    return { blob, source: "device" };
  };

  // The server cannot include a completed result that exists only on this device.
  if (offline || section.offline_pending || roster.some(row => row.offline_pending) || hasPendingResult) return fromDevice();

  const query = new URLSearchParams({ period, mode, class_section_id: sectionId });
  try {
    const response = await fetcher(`/api/reports/excel?${query}`, {
      credentials: "include",
      cache: "no-store",
      headers: { Accept: XLSX_MIME },
      signal: AbortSignal.timeout(12000),
    });

    if (response.ok && response.headers.get("content-type")?.split(";")[0] === XLSX_MIME) {
      return { blob: await response.blob(), source: "server" };
    }

    const unavailable = response.status >= 500 ||
      (response.status === 404 && response.headers.get("x-railway-fallback") === "true");
    if (!unavailable) {
      const data = await response.json().catch(() => null);
      throw new Error(data?.error || "The assessment export did not return an Excel workbook.");
    }
  } catch (error) {
    if (!(error instanceof TypeError) && !["TimeoutError", "AbortError"].includes(error?.name)) throw error;
  }

  return fromDevice();
}
