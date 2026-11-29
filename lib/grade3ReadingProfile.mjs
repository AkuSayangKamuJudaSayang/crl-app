export function calculatePart1Profile(
  task1Score,
  task2Score,
  task1Complete,
  task2Complete
) {
  /*
   * CRLA Grade 3 English Part 1 follows the workbook's cumulative score:
   *
   * Task 1 = 0, once complete
   *   -> Low Emerging Reader / Full Refresher
   *   -> stop and record
   *
   * Once Task 2 is complete:
   *   Total 0      -> Full Refresher
   *   Total 1-10   -> Moderate Refresher / Low Emerging
   *   Total 11-16  -> Light Refresher / High Emerging
   *   Total 17-20  -> Grade Ready / High Emerging
   *
   * The workbook's "Total Score" is Task 1 + Task 2.
   */
  const totalScore =
    Number(task1Score || 0) +
    Number(task2Score || 0);

  if (
    task1Complete &&
    Number(task1Score || 0) === 0
  ) {
    return {
      profile:
        "Low Emerging Reader",
      refresher:
        "Full Refresher",
      hardTerminate:
        true,
      hardTerminateStage:
        "letter",
    };
  }

  if (!task2Complete) {
    if (task1Complete) {
      return {
        profile:
          "Low Emerging Reader",
        refresher:
          "Moderate Refresher",
        hardTerminate:
          false,
        hardTerminateStage:
          null,
      };
    }

    return {
      profile: null,
      refresher: null,
      hardTerminate: false,
      hardTerminateStage: null,
    };
  }

  if (totalScore === 0) {
    return {
      profile:
        "Low Emerging Reader",
      refresher:
        "Full Refresher",
      hardTerminate:
        false,
      hardTerminateStage:
        null,
    };
  }

  if (totalScore <= 10) {
    return {
      profile:
        "Low Emerging Reader",
      refresher:
        "Moderate Refresher",
      hardTerminate:
        true,
      hardTerminateStage:
        "word",
    };
  }

  if (totalScore <= 16) {
    return {
      profile:
        "High Emerging Reader",
      refresher:
        "Light Refresher",
      hardTerminate:
        false,
      hardTerminateStage:
        null,
    };
  }

  return {
    profile:
      "High Emerging Reader",
    refresher:
      "Grade Ready",
    hardTerminate:
      false,
    hardTerminateStage:
      null,
  };
}

function calculatePart2Profile(
  accuracy,
  comprehensionScore
) {
  const readingAccuracy = Number(
    accuracy || 0
  );

  const comprehension = Number(
    comprehensionScore || 0
  );

  /*
   * CRLA Grade 3 English Part 2:
   * <=25%                    -> High Emerging
   * 26-50% + 0              -> High Emerging
   * 26-50% + 1-6            -> Developing
   * 51-75% + 0-2            -> Developing
   * 51-75% + 3-6            -> Transitioning
   * 76-100% + 0-4           -> Transitioning
   * 76-100% + 5-6           -> Reading At Grade Level
   */
  if (
    readingAccuracy <= 25
  ) {
    return "High Emerging Reader";
  }

  if (
    readingAccuracy >= 26 &&
    readingAccuracy <= 50
  ) {
    return comprehension === 0
      ? "High Emerging Reader"
      : "Developing Reader";
  }

  if (
    readingAccuracy >= 51 &&
    readingAccuracy <= 75
  ) {
    return comprehension <= 2
      ? "Developing Reader"
      : "Transitioning Reader";
  }

  if (
    readingAccuracy >= 76 &&
    readingAccuracy <= 100
  ) {
    return comprehension <= 4
      ? "Transitioning Reader"
      : "Reading At Grade Level";
  }

  return "High Emerging Reader";
}

export function calculateClassification(
  task1Score,
  task2Score,
  task1Complete,
  task2Complete,
  miscueAccuracy,
  comprehensionScore,
  passageStarted
) {
  const totalPart1Score =
    Number(task1Score || 0) +
    Number(task2Score || 0);

  // The Grade 3 English scoresheet assigns every Part 1 total from 0–10
  // to Low Emerging before applying the Part 2 fluency/comprehension formula.
  if (totalPart1Score <= 10) {
    return "Low Emerging Reader";
  }

  const part1 =
    calculatePart1Profile(
      task1Score,
      task2Score,
      task1Complete,
      task2Complete
    );

  if (
    passageStarted
  ) {
    return calculatePart2Profile(
      miscueAccuracy,
      comprehensionScore
    );
  }

  return (
    part1.profile ||
    null
  );
}
