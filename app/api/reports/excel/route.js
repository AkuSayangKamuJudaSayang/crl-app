import { transferAssessmentFields } from "../../../../lib/transferScoresheet.mjs";
import { assessmentRecordDisposition, assessmentRecordFilename } from "../../../../lib/assessmentRecordFilename.mjs";
import {withSchoolScope} from '../../../../lib/prisma';
import { requireClass } from "../../../../lib/classWorkspaces";
import { blankExportRow } from "../../../../lib/rosterRecords.mjs";
import { logSecureError } from "../../../../lib/security";
import path from "node:path";
import fs from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import {getCoordinatorUser} from "../../../../lib/portalAuth";
import { requireTeacher } from "../../../../lib/auth";
import { buildScoresheetWorkbook } from "../../../../lib/excelExport";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/*
 * CRL-App Excel Report Export
 *
 * Fills the official CRLA3_Grade3Scoresheet_v3.xlsx template while preserving
 * its charts, images, number formats and formulas. See lib/excelExport.js.
 *
 *   GET /api/reports/excel?period=BoSY|MoSY|EoSY
 *   GET /api/reports/excel?mode=scoresheet|summary&learnerId=<id>
 */

const TEMPLATE_FILE = "CRLA3_Grade3Scoresheet_v3.xlsx";
const CHART_PACK_FILE = "CRLA3_Grade3Scoresheet_v3.class-summary-charts-v2.gz.b64";

// Grade 3 English passages use the scoresheet's 100-word reading measure.
const PASSAGE_WORD_COUNT = 100;

const PART1_LEVELS = [
  "Full Refresher",
  "Moderate Refresher",
  "Light Refresher",
  "Grade Ready",
];

const PART2_LEVELS = [
  "Low Emerging Reader",
  "High Emerging Reader",
  "Developing Reader",
  "Transitioning Reader",
  "Reading At Grade Level",
];

function jsonError(message, status = 500) {
  return NextResponse.json(
    { error: message },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}

function normalizePeriod(value) {
  const period = String(value || "BoSY").trim().toLowerCase();
  if (period === "mosy") return "MoSY";
  if (period === "eosy") return "EoSY";
  return "BoSY";
}

function normalizeMode(value) {
  const mode = String(value || "scoresheet").trim().toLowerCase();
  return mode === "summary" ? "summary" : "scoresheet";
}

function parseOptionalPositiveInt(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  const number = Number(value);
  if (!Number.isInteger(number) || number <= 0) {
    return null;
  }
  return number;
}

/*
 * Mirrors getStoryNumber in the assessment route so the exported scoresheet
 * and the live session agree on which numbered story slot was read.
 */
function getStoryNumber(title) {
  const normalized = String(title || "").trim().toLowerCase();
  if (normalized === "para the parrot") return 1;
  if (normalized === "a day in the fields") return 2;
  return null;
}

function normalizeSexValue(value) {
  const normalized = String(value || "").trim().toLowerCase();
  if (["male", "m", "boy"].includes(normalized)) return "Male";
  if (["female", "f", "girl"].includes(normalized)) return "Female";
  return "";
}

function formatLearnerName(learner) {
  if (!learner) return "";
  const middle = learner.middleName
    ? `${learner.middleName.charAt(0).toUpperCase()}.`
    : "N/A";
  return `${learner.lastName}, ${learner.firstName}, ${middle}`;
}

function calculatePart1Level(totalScore) {
  if (totalScore <= 0) return "Full Refresher";
  if (totalScore <= 10) return "Moderate Refresher";
  if (totalScore <= 16) return "Light Refresher";
  return "Grade Ready";
}

function calculateReadingProfile(readingPercent, comprehensionScore) {
  const accuracy = Number(readingPercent || 0);
  const comprehension = Number(comprehensionScore || 0);

  if (accuracy <= 25) return "High Emerging Reader";
  if (accuracy <= 50 && comprehension === 0) return "High Emerging Reader";
  if (accuracy <= 50 && comprehension >= 1) return "Developing Reader";
  if (accuracy <= 75 && comprehension <= 2) return "Developing Reader";
  if (accuracy <= 75 && comprehension >= 3) return "Transitioning Reader";
  if (accuracy <= 100 && comprehension <= 4) return "Transitioning Reader";
  return "Reading At Grade Level";
}

function getTimerSeconds(session) {
  const value = session?.sessionMetrics?.timerSeconds;
  if (value === null || value === undefined) return null;
  const seconds = Number(value);
  return Number.isFinite(seconds) && seconds >= 0 ? Math.min(120, Math.round(seconds)) : null;
}

function calculateRow(session, index) {
  const transfer = transferAssessmentFields(session.sessionMetrics);
  const imported = transfer.imported_scoresheet;
  const letters = session.letterResults || [];
  const words = session.wordResults || [];
  const miscues = session.passageMiscues || [];
  const comprehension = session.comprehensionResults || [];

  const task1Score = imported ? session.sessionMetrics.task1Score : letters.filter((result) => Boolean(result.isCorrect)).length;
  const task2Score =
    imported ? transfer.task2_score : words.length > 0
      ? words.filter((result) => Boolean(result.isCorrect)).length
      : null;

  const totalScore = task1Score + (task2Score || 0);
  const part1 = calculatePart1Level(totalScore);

  const totalMiscues = imported ? transfer.total_miscues : miscues.length;
  const timerSeconds = getTimerSeconds(session);

  const passageWasAdministered = imported ? transfer.words_read !== null : totalScore > 10 && timerSeconds !== null;
  const wordsRead = imported ? transfer.words_read : passageWasAdministered
    ? Math.max(0, PASSAGE_WORD_COUNT - totalMiscues)
    : null;

  const readingPercent = passageWasAdministered
    ? Number(((wordsRead / PASSAGE_WORD_COUNT) * 100).toFixed(2))
    : null;

  const minutes =
    timerSeconds !== null ? Math.floor(timerSeconds / 60) : null;
  const seconds = timerSeconds !== null ? timerSeconds % 60 : null;

  const wpm =
    imported ? transfer.wpm : passageWasAdministered && timerSeconds > 0
      ? Number((wordsRead / (timerSeconds / 60)).toFixed(2))
      : null;

  const comprehensionScore = imported ? transfer.comprehension_score : passageWasAdministered
    ? comprehension.filter((result) => Boolean(result.isCorrect)).length
    : null;

  const readingProfile =
    imported ? session.overallClassification : totalScore <= 10
      ? "Low Emerging Reader"
      : calculateReadingProfile(readingPercent, comprehensionScore);

  const experienceRating = session.sessionMetrics?.experienceRating;
  const observationLevel = session.sessionMetrics?.observationLevel;
  const remarks = session.sessionMetrics?.remarks || "";

  const experience =
    experienceRating === null || experienceRating === undefined
      ? null
      : Number.isFinite(Number(experienceRating))
        ? Number(experienceRating)
        : null;

  return {
    sn: index + 1,
    lrn: session.learner?.lrn || "",
    name: formatLearnerName(session.learner),
    sex: normalizeSexValue(session.learner?.sex),
    date: session.dateAdministered
      ? new Date(session.dateAdministered)
      : null,
    task1: task1Score,
    task2: task2Score,
    total: totalScore,
    totalFraction: Number((totalScore / 20).toFixed(6)),
    part1,
    /*
     * The numbered scoresheet slot comes from the story the learner actually
     * read. This was hardcoded to 1, so a learner who chose story 2 still
     * exported as story 1.
     */
    story: passageWasAdministered
      ? getStoryNumber(
          session.storyTitle ||
            session.hostSessions?.[0]?.storyTitle
        )
      : null,
    miscues: passageWasAdministered ? totalMiscues : null,
    wordsRead,
    minutes,
    seconds,
    wpm,
    readingPct: readingPercent,
    readingPctFraction:
      readingPercent == null
        ? null
        : Number((readingPercent / 100).toFixed(6)),
    comprehensionScore,
    compFraction:
      comprehensionScore == null
        ? null
        : Number((comprehensionScore / 6).toFixed(6)),
    experience,
    observation: observationLevel ? `Level ${observationLevel}` : null,
    readingProfile,
    remarks,
  };
}

async function loadSessions(teacherId, period, learnerId, classSectionId) {
  return prisma.assessmentSession.findMany({
    where: {
      teacherId,
      isCompleted: true,
      learner: { classSectionId, teacherId },
      assessmentPeriod: period,
      ...(learnerId ? { learnerId } : {}),
    },
    include: {
      learner: true,
      letterResults: { orderBy: { letterIndex: "asc" } },
      wordResults: { orderBy: { wordIndex: "asc" } },
      passageMiscues: { orderBy: { wordIndex: "asc" } },
      comprehensionResults: { orderBy: { questionIndex: "asc" } },
      sessionMetrics: true,
      /*
       * The administered story title lives on the host session, not on the
       * assessment session, and it is what the numbered scoresheet slot is
       * derived from.
       */
      hostSessions: {
        select: { storyTitle: true },
        orderBy: { id: "desc" },
        take: 1,
      },
    },
    orderBy: [
      { learner: { lastName: "asc" } },
      { learner: { firstName: "asc" } },
      { dateAdministered: "asc" },
    ],
  });
}

function getTemplatePath() {
  return path.join(process.cwd(), "public", "templates", TEMPLATE_FILE);
}

function summarizeSex(rows, sex) {
  const filtered =
    sex === "Total" ? rows : rows.filter((row) => row.sex === sex);

  const count = filtered.length;

  const part1Counts = PART1_LEVELS.map(
    (level) => filtered.filter((row) => row.part1 === level).length
  );

  const profileCounts = PART2_LEVELS.map(
    (level) => filtered.filter((row) => row.readingProfile === level).length
  );

  const average = (values) => {
    const numbers = values.filter(
      (value) => typeof value === "number" && Number.isFinite(value)
    );
    if (!numbers.length) return null;
    return Number(
      (numbers.reduce((sum, value) => sum + value, 0) / numbers.length).toFixed(4)
    );
  };

  return {
    count,
    part1Counts,
    profileCounts,
    avgFluency: average(filtered.map((row) => row.readingPct)),
    avgComp: average(filtered.map((row) => row.comprehensionScore)),
    avgWpm: average(filtered.map((row) => row.wpm)),
  };
}

async function scopedHandler(request) {
  let teacher;

  try {
    // A target teacher is accepted only through the separate coordinator session.
    const target=request.nextUrl.searchParams.get("teacher_id");
    if(target!==null){
      const admin=await getCoordinatorUser(request);
      if(!admin) return jsonError("Reading Coordinator authorization required.",403);
      if(!/^[1-9]\d*$/.test(target)||!Number.isSafeInteger(Number(target))) return jsonError("Choose a valid teacher.",400);
      teacher={id:Number(target)};
    }else teacher = await requireTeacher();
  } catch (error) {
    return jsonError(
      "Authentication required.",
      Number(error?.status) || 401
    );
  }

  const period = normalizePeriod(request.nextUrl.searchParams.get("period"));
  const learnerId = parseOptionalPositiveInt(
    request.nextUrl.searchParams.get("learnerId")
  );

  const teacherProfile = await prisma.user.findUnique({
    where: { id: Number(teacher.id) },
    select: {
      id: true,
      fullName: true,
      section: true,
      schoolId: true,
      schoolName: true,
      role: true,
    },
  });

  if (!teacherProfile || teacherProfile.role !== "teacher") {
    return jsonError("Teacher account was not found.", 404);
  }

  const exportTeacher = {
    ...teacher,
    fullName: teacherProfile.fullName || teacher?.fullName || "",
    section: teacherProfile.section || teacher?.section || "",
    schoolId: teacherProfile.schoolId || teacher?.schoolId || "",
    schoolName: teacherProfile.schoolName || teacher?.schoolName || "",
    role: teacherProfile.role || teacher?.role || "",
  };

  try {
    const selectedClass = await requireClass(prisma, exportTeacher.id, request.nextUrl.searchParams.get("class_section_id"));
    exportTeacher.section = selectedClass.name;
    exportTeacher.schoolYear = selectedClass.schoolYear.label;
    const classSectionId = selectedClass.id;
    const templatePath = getTemplatePath();

    try {
      await fs.access(templatePath);
    } catch {
      return jsonError(
        `CRLA Excel template not found at public/templates/${TEMPLATE_FILE}.`,
        500
      );
    }

    if (learnerId) {
      const learner = await prisma.learner.findFirst({
        where: {
          id: learnerId,
          teacherId: exportTeacher.id,
          classSectionId,
        },
        select: { id: true },
      });

      if (!learner) {
        return jsonError("Learner not found or not assigned to this teacher.", 404);
      }
    }

    const sessions = await loadSessions(
      exportTeacher.id,
      period,
      learnerId,
      classSectionId
    );

    const learners = await prisma.learner.findMany({
      where: { teacherId: exportTeacher.id, classSectionId, ...(learnerId ? {id:learnerId} : {}) },
      orderBy: [{lastName:"asc"},{firstName:"asc"},{id:"asc"}],
    });
    const rows = learners.map((learner,index) => {
      const session = sessions.filter(item => item.learnerId === learner.id).sort((a,b) => new Date(b.dateAdministered)-new Date(a.dateAdministered)||b.id-a.id)[0];
      return session ? {...calculateRow(session,index), sn:index+1,assessed:true} : blankExportRow(learner,index,formatLearnerName(learner));
    });
    const enrolled = { Male: 0, Female: 0, Total: 0 };
    learners.forEach((learner) => {
      const sex = normalizeSexValue(learner.sex);
      if (sex === "Male" || sex === "Female") {
        enrolled[sex] += 1;
      }
    });
    enrolled.Total = enrolled.Male + enrolled.Female;

    const summary = {};
    ["Male", "Female", "Total"].forEach((sex) => {
      summary[sex] = summarizeSex(rows.filter(row=>row.assessed!==false), sex);
    });

    const output = await buildScoresheetWorkbook({
      templateData: await fs.readFile(templatePath),
      chartParts: JSON.parse(
        gunzipSync(
          Buffer.from(
            (await fs.readFile(
              path.join(path.dirname(templatePath), CHART_PACK_FILE),
              "utf8"
            )).trim(),
            "base64"
          )
        ).toString("utf8")
      ),
      teacher: {...exportTeacher,assessmentPeriod:period},
      rows,
      enrolled,
      summary,
      outputType: "nodebuffer",
    });

    return new NextResponse(output, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": assessmentRecordDisposition(assessmentRecordFilename({schoolYear:exportTeacher.schoolYear,section:exportTeacher.section,period})),
        "Content-Length": String(output.length),
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        Pragma: "no-cache",
        Expires: "0",
      },
    });
  } catch (error) {
    if ([400,403,404,409].includes(error?.status)) return jsonError(error.message,error.status);
    logSecureError('CRL-App Excel export error:', typeof error !== "undefined" ? error : null);
    return jsonError(
      "Unable to generate the Excel assessment record.",
      Number(error?.status) || 500
    );
  }
}

export async function HEAD(request) {
  try {
    await requireTeacher();

    const templatePath = getTemplatePath();
    try {
      await fs.access(templatePath);
    } catch {
      return new NextResponse(null, {
        status: 404,
        headers: { "Cache-Control": "no-store" },
      });
    }

    return new NextResponse(null, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return new NextResponse(null, {
      status: 401,
      headers: { "Cache-Control": "no-store" },
    });
  }
}

export async function GET(request){const coordinator=await getCoordinatorUser(request);return coordinator?withSchoolScope(coordinator.schoolId,()=>scopedHandler(request)):scopedHandler(request);}
