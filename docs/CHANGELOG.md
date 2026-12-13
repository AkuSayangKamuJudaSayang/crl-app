# CRL-App version and change notes

## CRL-2026-12-13.2 — Excel export during pending sync

Dated 13 December 2026 in Asia/Manila.

Class Excel export uses the selected teacher, year, section and timeline's
saved results when a completed assessment is waiting to sync. It uses the
same CRLA workbook template and charts for failed network requests, server
errors and a verified Railway edge 404. Authorization failures still surface
as errors. The older global report fetch wrapper and its unscoped table
fallback were removed. Export is read-only and does not change the outbox.

Teacher cache v152 keeps the workbook assets and manifest through a partial
shell refresh. A cached teacher page can open during a Railway edge outage.
The teacher layout, record export and workbook file tracing were updated.
No migration, dependency or record edits are required. Rollback can use the
previous release; pending results stay in their existing local store.

Verified with a synthetic workbook containing a newer pending result, a
completed older result, an unassessed learner, a foreign learner and a
separate section. Regressions open the XLSX, inspect its scoped rows and
charts, and exercise provider outages, cache upgrades and access errors.

## CRL-2026-12-13.1 — Learner countdown and End Session

Dated 13 December 2026 in Asia/Manila.

The learner countdown uses a three-second deadline and keeps running through
connection-state changes. A reconnect or delayed timer can no longer leave
the starting overlay at 1. Returning to code entry resets it for the next run.

Confirming End Session discards the selected run's unfinished work and
requests immediate cloud cancellation when the app knows the server host.
If the cloud cannot confirm, the device keeps the cancellation queued.
Eligible manual cancellations can sync ahead of unrelated blocked writes.
This replaces waiting for the ordinary offline outbox to replay the end.
The existing disconnect timeout and completed-result protections still apply.

Updated the learner and teacher assessment controllers, OfflineRuntime,
teacher cache v151, learner cache v41, and connectivity and cancellation
regressions. The lockfile updates transitive ws from 8.21.3 to 8.23.2.
There is no database migration. Rollback uses the previous application
release and does not reopen sessions already ended.

A clean npm install, zero-finding dependency audit, assessment regression
suite, and production build passed. Regressions cover a connection change at 1,
delayed countdown ticks, exact cancellation scope, mapped cloud codes,
and retry after failed acknowledgement.

## CRL-2026-12-01.1 — Recommendations report and teacher menu

Dated 1 December 2026 in Asia/Manila.

Recommendations and Interventions now offers blue Print Report and green
Export Report actions. They use the same formal A4 portrait layout and
the current class, timeline and filters. The PDF replaces the workbook
download in this workspace. Pages repeat the report heading and columns.
The final learner row or continuation shares a page with Prepared by and
the signed-in teacher’s name. The native learner disclosure gains a light
hover highlight in both themes. The dashboard keeps its tile order and
stacks the words in Conduct Assessment and Assessment Records.

Updated the teacher dashboard, recommendations controls, report layout,
shared SVG-to-PDF export, and PWA cache v150. There is no database
migration. Roll back by deploying the previous application release.

The clean install, zero-finding dependency audit, assessment regressions
and production build passed. Chromium verified dashboard navigation at
nine widths from 320 to 1440 px in both themes, arrow hover, report
controls, empty-state handling, and the existing analytics export.
Rendered one- and eight-page synthetic reports matched between print
and export and kept the signature block with learner content.

## CRL-2026-11-30.7 — Chart hover and legend spacing

Dated 30 November 2026 in Asia/Manila.

Reading Profile Progress bars, lines and markers now share the same
cursor-following tooltip placement as Assessment Metrics, including in
chart dialogs. Assessment metric bars brighten and the active line
thickens during hover. Metric bars that open a learner list show that
action at the bottom of their tooltip. All metric legends have more
space below the divider, and learner counts appear as 12 Learners or
1 Learner beside their group label.

Updated the shared chart tooltip, chart marks, analytics styles, and
learner group headers. PWA cache v149 refreshes the chart assets. The
previous application release can be restored without a database migration.

Chromium checks with synthetic results covered cursor tracking in both
chart views and their dialogs, hover highlights, legend spacing,
tooltip dismissal and keyboard focus, and 320 px touch interactions.
The clean install, dependency audit with zero findings, assessment
regressions and production build passed.

## CRL-2026-11-30.6 — Analytics dialog scrolling and controls

Dated 30 November 2026 in Asia/Manila.

Mouse-wheel and touch scrolling now move the whole chart dialog when
the pointer or gesture is over a learner list. The shared learner
groups use the dialog's scroll area in place of individual scroll areas.
Assessment metric bar dialogs show the selected period's bar above the
learner groups. The group headings identify the measurement and the
learner count. Single-series metric charts use a blue See All Learners
action. Part 1 keeps its separate reading-level legends.

Metric tooltips follow the pointer and close when a drill-down opens.
Returning focus to the chart leaves the previous tooltip closed. Reading
profile line dialogs have their own percentage, count, assessment-date
and period-total controls, initialized from the dashboard chart.

Updated `AssessmentMetricCharts.jsx`, `ReadingAnalyticsWorkspace.module.css`,
`SharedAssessmentResults.jsx`, `AssessmentResults.css`, metric display labels,
and the service worker cache to v148. Rollback can use the prior application
release without a database migration.

The clean install, dependency audit with zero findings, assessment
regression suite and production build passed. Synthetic Chromium checks
covered wheel scrolling over names in four chart dialogs, teacher and
coordinator access, touch scrolling at 320 px, keyboard focus restoration,
cursor-driven tooltips, visible detail bars and the new chart controls.

## CRL-2026-11-30.5 — Chart tooltips and learner drill-downs

Date: 30 November 2026, Asia/Manila.

Enlarged reading-profile bar charts now show learner names grouped by
profile inside the current timeline dialog. Assessment metrics have
larger charts, bar and line modes, and tooltips on the marks. The
stacked Part 1 bar tooltip shows counts for all four refresher levels.
Select a metric bar for scores and learners. Select a line legend to
compare the chosen series and see its learners for all three periods
or any pair.

Miscues and correct answers now average the recorded values per
learner. The charts retain saved zeroes and exclude missing results.
Teacher and coordinator views share the metric calculations and
authorized learner scope. Updated the analytics UI, score groups,
regression checks, and PWA cache v147. The database schema is unchanged.

Clean install, zero-finding dependency audit, assessment regressions
and production build passed. Synthetic browser checks covered
in-dialog profile rosters, metric averages, tooltips, score groups,
single-series comparisons, the coordinator view and touch at 320 px.

## CRL-2026-11-30.4 — Assessment metric charts and transferee panel

Date: 30 November 2026, Asia/Manila.

Teacher and coordinator Analytics now offer an Assessment metrics view
beside Reading profiles. It compares letter sounds, word reading,
Part 1 reading levels, comprehension, correct WPM, miscues and correct
answers using the selected class and timeline comparison. Scores and
WPM are averages. The other quantitative totals are sums and Part 1
is a learner distribution. Each chart identifies its axis, legend and
contributing learners. Missing measurements stay blank and recorded
zeroes remain in the aggregates.

Removed the separate timeline learner buttons and dialogs. The line
legend still opens the learners for a profile across the selected
timelines. In Add New Learners, the blue Add Transferees button sits at
the top right of the form. The blue Pending Approvals button opens a
panel anchored to its button, with status refresh and dismissal by
Escape or outside click.

Updated teacher and coordinator analytics presentation, the shared
metric adapter, the transferee controls and PWA cache v146. The release
uses the existing database schema and archived assessment records.

Clean install, zero-finding dependency audit, assessment regressions
and production build passed. Synthetic tests verified shared metrics,
missing scores and stop rules. Browser checks covered the approval
flow, both button locations, the nonmodal panel, all timeline pairs,
legends, mobile chart widths, profile drill-down and bar enlargement.

## CRL-2026-11-30.3 — Teacher transferee submissions and analytics learner lists

Date: 30 November 2026, Asia/Manila.

Teachers encode one or more transferees and their prior scoresheets in
Add Transferees. The Pending Approvals overlay shows submission status
for the selected class. The coordinator reviews read-only scoresheets
and approves individually in Transferees. Approval enrolls the learner
and imports completed periods in one transaction. The roster marks the
approved enrollment Transferee. Existing pending assignments remain
available for coordinator review.

The line graph opens a learner list grouped by profile for a chosen
timeline and a learner list by timeline for a chosen profile. Both use
the same latest completed results and scope as the graph. Names stay
in the authorized overlays. Bar charts and aggregate report exports
preserve their existing views.

Updated staff pages, the transferee API and enrollment services, archive
copies, analytics, Prisma, and PWA cache v145. Apply the additive Supabase
migration 20261130111448 before the app release. Existing imports with
previous-school evidence gain the roster label. Retain the approval
constraint during rollback so older builds cannot accept teacher
submissions.

Clean install, zero-finding dependency audit, assessment regressions and
production build passed. Synthetic PostgreSQL and browser tests verified
batch atomicity, school and role isolation, approval rollback, concurrent
retries, status refresh, preserved drafts, roster labels and line-graph
lists for all timeline comparisons at mobile and desktop sizes.

## CRL-2026-11-30.2 — Align the transferee migration version

Date: 30 November 2026, Asia/Manila.

Aligned the transferee SQL filename and lock timeout with the migration
already applied to Supabase. This follow-up changes migration tracking
and these notes. No database action or app rollback is needed. The
production migration version is 20261129171508.

The preceding release also passed the synthetic teacher browser flow
from acceptance through Conduct Assessment and Assessment Records. Both
result overlays opened on Summary and the Add Learner draft survived
the round trip through the transferee inbox.

## CRL-2026-11-30.1 — Incoming transferee assignments

Date: 30 November 2026, Asia/Manila.

Reading coordinators can enter a transferee’s existing Grade 3 English
scoresheets for individual periods and assign the learner to an active
school year, section and teacher. The shared scoring rules calculate the
reading profile, including the Part 1 stop rule. Teachers accept assigned
transferees from Add learner → Add Transferees in the receiving class.
Acceptance creates the enrollment and completed records together. Missing
periods remain available for assessment. A prior scoresheet keeps the
reported results and source without creating item-level evidence.

Removed the former incoming-transfer help from Conduct Assessment and the
Add learner form. Summary opens first in staff learner results. The
enlarged timeline bar chart keeps its tooltips and drops its hover outline.

Updated staff dashboards, the transfer API and scoring adapter, result
views and exports, archive restoration, Prisma and the PWA shell (v144).
The Supabase migration adds the school-scoped assignment table and
scoresheet provenance to assessment metrics. Apply it before releasing
the new app. Rolling the app back hides the intake workflow. Retain the
additive database changes and avoid using pre-release exports for imported
scoresheets because they expect item-by-item evidence.

Clean installation, dependency audit with zero findings, assessment
regressions and the production build passed. The transfer score
verification covers score bands, stop rules, WPM and missing evidence.
Synthetic PostgreSQL tests covered role and school isolation, stale
assignments, failed-accept rollback, concurrent retry and the Excel
scoresheet. Browser checks exercised the coordinator form on mobile
and desktop. Production schema and scoped access were verified.

## CRL-2026-11-29.11 — Conduct layout, countdown and record exports

Date: 29 November 2026, Asia/Manila.

Conduct Assessment pairs Live assessment with the View Assessment Contents
card. The roster stays below both cards. Back from the contents card
returns to the selected roster. The cards stack on narrow screens.
The passage clock displays time left from 02:00 to 00:00, with the existing
elapsed values, pause/resume and timeout review behind it. Result views and
individual exports display the word and miscue type without position labels.

Excel assessment-record and individual filenames use the school year,
section, and period. The Section field on the workbook uses the section
name alone. Conduct Assessment, Add learner, and the archive dialog
explain enrollment and archiving for incoming and outgoing learners.

Updated teacher layout and assessment, shared and archived result views,
archive help, workbook generation, filename handling, tests and PWA
shell v143. Release target is GitHub main and Railway production.
No data migration, dependency change, or scoring recalculation is required.
The prior application version can be restored without changing stored data.

Clean install, zero-finding dependency audit, assessment regression suite,
and production build passed. Synthetic browser checks covered Conduct
layout and return navigation, transfer help, individual result evidence,
and workbook names at 320, 430, 800 and 1440 px. The offline countdown
check passed through pause, resume and entry into comprehension. A
recovered final-review check verified the cutoff and miscue wording.
The longer two-device browser fixture timed out later during comprehension
on both the previous and revised versions.

## CRL-2026-11-29.10 — Analytics legends and hover details

Date: 29 November 2026, Asia/Manila.

Line legends open the selected reading profile. Bar legends are plain
labels in the main and enlarged charts, and an assessed bar chart gains
a thin black outline on hover. Both chart types use short tooltip
sentences that combine learner counts and percentages with the profile
description. Tooltips close when the pointer leaves the mark or enters
the popup. Hovering a line stroke shows the nearest recorded point.

Updated shared analytics charts, styles, regression checks, and PWA
shell v142. Release target is GitHub main and Railway production. No
database migration, dependency change or data conversion is required.
The previous release can be restored without changing records.

Clean install, zero-finding dependency audit, assessment regression
suite and production build passed. Browser checks used synthetic records
at 320, 430, 800 and 1440 px. They verified plain legends and enlargement
in bar charts, the one-pixel hover outline, tooltip wording and dismissal,
and the line-profile overlay.

## CRL-2026-11-29.9 — Reading profile drill-down and PDF reports

Date: 29 November 2026, Asia/Manila.

The line legend opens a larger chart with the selected profile and its own
timeline comparison. The bar legend highlights the selected profile. Larger
type, marks, and axis spacing apply to the main charts and enlarged views.
The existing units and date or period grouping carry into line detail.

Print and Export Analytics use evenly spaced choices for either chart or
both. An A4 landscape page holds each selected graph, the summary figures,
and the teacher signature block. The combined option makes one report with
two signed pages. Direct PDF download replaces the HTML report and renders
the same page artwork at 300 DPI on the device.

Updated the shared chart, report controls, renderer, dependency and
regression checks, plus PWA shell v141. Added pinned pdf-lib 1.17.1 for
local PDF generation. The release targets GitHub main and Railway
production. No database migration or data conversion is required. The
previous application release can be restored without changing records.

Clean install, zero-finding dependency audit, assessment regression suite
and production build passed. Browser checks at 320, 430, 800 and 1440 px
verified legend actions, independent timeline pairs, enlarged labels and
marks, modal spacing and PDF downloads. The native print layout and direct
PDF export were both checked at one A4 page per graph and two pages for the
combined choice. Each print page includes the signature and teacher name.

## CRL-2026-11-29.8 — Analytics chart details, printing and export

Date: 29 November 2026, Asia/Manila.

Enlarged bars now use the same chart styling as the main chart. Selecting
a bar or its period opens the enlarged view. Bar tooltips appear on hover
and close as the pointer leaves. Period links use plain text. High Emerging
uses purple and line series use solid strokes. The axes use ten-unit
percentage ticks and ten-learner steps for ordinary class sizes.

The line graph can use period totals or assessed dates. Each available
date shows the cumulative results for that assessment period. A period
with undated completed results uses its complete total. Print and Export
Analytics offer bar, line, or both. The export is a single self-contained
HTML report with the selected graphs and the summary figures.

Updated the shared graphs and styling, teacher and coordinator analytics,
comparison and date grouping, report actions and renderer, regression
checks, and PWA shell v140. The release targets GitHub main and Railway
production. No database migration, dependency change, or data conversion
is required. The prior release can be restored without changing records.

Clean install, zero-finding dependency audit, full assessment regression
suite, and production build passed. Browser checks at 320, 430, 800, and
1440 pixels used synthetic records and covered bar heights, hover and
tap behavior, the date plot with internal scrolling, axes, print preview,
and one-file downloads. The combined exported report printed to two
A4 landscape pages.

## CRL-2026-11-29.7 — Dashboard shortcuts and reading profile graphs

Date: 29 November 2026, Asia/Manila.

The teacher dashboard stacks three equal-width task buttons with larger
right-aligned icons. Analytics replaces the numeric table beneath the chart
with interactive bar and line views. The chart type, percentage or count,
and all-period or pairwise controls can be combined. Reading profile marks
show the assessed values and a plain-language Grade 3 profile description
from DepEd Memorandum No. 064, s. 2025, Annex C.

Updated the teacher page, dashboard skeleton, shared teacher/coordinator
chart components and styles, regression checks and PWA shell v139. The
existing bar enlargement and printable analytics report remain available.
The release targets GitHub main and Railway production. No schema migration,
data conversion or dependency changes are required. The previous release
can be restored without changing stored records.

Clean install, dependency audit with zero findings, assessment regression
suite and production build passed. Browser checks verified the dashboard at
nine widths in both themes and used synthetic rosters in the built teacher
app at 320, 390, 800 and 1440 px. Checks covered chart switches, percentages
and counts, all timeline pairs, missing data, keyboard, mouse and touch
tooltips, and bar enlargement.

## CRL-2026-11-29.6 — Teacher dashboard alignment

Date: 29 November 2026, Asia/Manila.

The Low Emerging Readers card left-aligns its labels and centers the count
over the text group. Desktop Analytics gets a slightly wider column with
a matching loading layout. The Analytics shortcut reads View Full. Both
blue shortcuts lighten smoothly on hover without shifting position.

Updated the teacher dashboard, analytics preview, loading styles, regression
checks and PWA shell v138. No database migration. The presentation can be
rolled back without changing records. Clean install, zero-finding dependency
audit, regression suite, and production build passed. Browser checks verified
the main menu at nine widths in both themes and confirmed alignment, hover
and navigation in the built dashboard at 320, 800 and 1440 px.

## CRL-2026-11-29.5 — Analytics timeline preview and recommendation details

Date: 29 November 2026, Asia/Manila.

Overview now sits to the left of Analytics. The preview switches between
BoSY, MoSY, and EoSY using each learner's latest completed result in that
period. It defaults to BoSY. The Overview count continues to use the latest
completed result across all periods for each learner. The Analytics and
Low Emerging Reader shortcuts use the blue button treatment.

The learner drawer separates Intervention or Interventions from Recommendation
and moves its larger chevron below the divider. The editor adds spacing above
Cancel and Save. Updated the teacher page, dashboard loading layout,
recommendation components, regression checks and PWA shell v137. No schema
migration or data conversion is required. Release target is GitHub main and
Railway production.

Clean npm install, zero-finding dependency audit, full regression suite,
and optimized build passed. Dashboard layout passed at nine widths in both
themes. Browser checks using synthetic records at 320, 390, 800, 1180 and
1440 px verified timeline counts, shortcuts, drawer labels, and editor spacing
and save behavior.

## CRL-2026-11-29.4 — Teacher dashboard and recommendation drawers

Date: 29 November 2026, Asia/Manila.

Recommendations start collapsed on learner cards. The Edit button opens
the existing editor. LRN and sex use separate, larger lines. The DepEd link
and Generate recommendation share a responsive row. Save is enabled only
when recommendation text or confirmed intervention selections change.

The wider teacher Overview enlarges the profile and adds a Low Emerging
Readers count and shortcut. Desktop Analytics shows the profile distribution
from each enrollment's latest completed result, with a link to full Analytics.
Smaller screens use a compact Analytics button. Both summaries use the full
roster. The three main tiles are Conduct Assessment, Assessment Records and
Recommendations and Interventions. Assessment Contents remains accessible
from Conduct Assessment. Security & Privacy opens directly from the account
menu, including the existing 2FA setup and disable controls.

Updated teacher page, analytics preview, recommendation components, overview
loader, regression checks and PWA shell v136. No database migration required.
The presentation can be rolled back without a data conversion. Release target
is GitHub main and Railway production.

Clean npm install, zero-finding dependency audit, the full regression suite,
and optimized build passed. Browser checks covered the dashboard at nine
widths in both themes and the signed-in flows with synthetic records at 320,
390, 800 and 1440 px. Checks included latest completed counts, collapsed
recommendations, dirty Save states, assessment content access and simulated
2FA setup and disable from Security & Privacy.

## CRL-2026-11-29.3 — Teacher overview and intervention dropdown

Date: 29 November 2026, Asia/Manila.

Overview now shows the signed-in teacher and their profile picture. Its
account menu opens profile editing, Security & Privacy, and Report and
Feedback. The photo overlay reuses the existing crop/upload flow. The
main dashboard gives Recommendations and Interventions two tile widths
and places Assessment Contents beside Analytics. Conduct Assessment shows
Live Assessment below the class picker and above the roster, including
the existing manual refresh.

Recommendation filters use a wider side panel with more space and a
Search Learners label. Intervention choices open in a positioned dropdown
within the learner editor. Confirm applies the selections to the editor
draft and Cancel discards the pending changes. Generate recommendation
remains visible below the text box and requires a confirmed intervention.
The final editor Save continues to persist the recommendation by period.

Updated teacher page, profile card and dialogs, dashboard loader, reading
recommendation filters and editor, regression checks, and app shell v135.
No database migration. Rolling back affects presentation and preserves
profile and recommendation data. Release target is GitHub main and Railway.

Clean npm install, zero-finding dependency audit, full regression suite and
optimized build passed. Chromium at 320, 390, 800 and 1440 px with synthetic
records verified layout, profile picture cropping, profile save retry,
account tools, live assessment refresh, and dropdown confirm, cancel and
recommendation generation. Menu layout passed at nine widths in both themes.

## CRL-2026-11-29.2 — Learner recommendation overlay

Date: 29 November 2026, Asia/Manila.

The Recommendations and Interventions tile uses the shared menu font. The
section workspace places learner search, period, profile and recommendation
filters beside a list that includes LRN and sex. The columns stack on phones.
Conduct Assessment returns to its four roster columns without a remarks field.

Opening a learner shows a modal. Select individual interventions or all
profile-based options. The optional generator creates editable activity text.
A dirty close offers Keep editing, Discard, or Save. The link opens DepEd
reading guidance. The follow-up workbook includes selected interventions
alongside the original recommendation text column.

The existing recommendation JSON keeps period text at the same keys and adds
an optional intervention map by period. Existing text, archived histories,
and offline queues remain supported. The server and cache apply scoped
acknowledgements to avoid overwriting changes from another period. No schema
migration is required. A rollback retains text, but an older application may
omit the selections from reports or discard them when rewriting the record.
Updated the menu, roster, follow-up workspace and editor, shared models,
assessment API, archive serialization, offline runtime, export, regression
checks, and PWA shell v134. Release target is GitHub main and Railway production.

Clean npm install, zero-finding dependency audit, full regression suite and
optimized build passed. Chromium with synthetic learners verified 320, 390,
800 and 1440 px layouts, name/LRN search, selection and generation, unsaved
confirmation and focus, filtered export, saved-data compatibility, failed-save
retry, and offline intervention selections replayed on reconnect.

## CRL-2026-11-29.1 — Recommendations and Interventions workspace

Date: 29 November 2026, Asia/Manila.

The teacher main menu opens Recommendations and Interventions after
Assessment Records. Choose a school year and section; the list defaults to
BoSY Low Emerging Readers. The workspace owns the timeline, reading profile,
and recommendation-status filters, profile-guided editor, DepEd-informed
presets, free-text interventions, and filtered Excel export. Archived classes
can be viewed and exported when available in teacher records.

In Conduct Assessment, the fifth column provides plain recommendation remarks.
Its period selector chooses where the remark is stored. It does not filter the
roster. Leaving a changed field saves it through the existing enrollment and
period API and offline queue. A rejected save keeps the draft available for
retry. Both views use the same saved recommendations.

Changes cover the teacher page and menu, class workspace UI, remarks field,
recommendation editor, loader, PWA shell v133, and regression checks. No
database migration is required. Rolling back the app retains saved remarks.
Release target is Railway production from GitHub main.

Clean npm install, security audit with zero findings, full regression suite,
and optimized build passed. Chromium with synthetic classrooms covered 320,
390, 800, and 1440 px layouts, class selection, all profile and timeline
controls, editable presets, filtered export, read-only archival access,
remark error recovery, and offline saving and reconnect replay.

## CRL-2026-11-28.4 — Inline reading follow-up and filtered reports

Date: 28 November 2026, Asia/Manila.

Conduct Assessment adds a Reading follow-up toolbar. The chosen period sets
the profile filter, recommendation status filter, and Recommendation column.
The three assessment columns stay visible. Export follow-up report downloads
an Excel workbook of the filtered roster with the chosen period's assessment
status, profile and saved teacher recommendation.

The inline editor offers editable suggestions and predefined activities for
the learner's reading profile, plus free-text entry. Low Emerging examples
cover letter sounds, oral blending, and guided decoding. Examples draw from
[DepEd Memorandum 034, s. 2025](https://www.deped.gov.ph/wp-content/uploads/DM_s2025_034.pdf)
and [DepEd Memorandum 064, s. 2025](https://www.deped.gov.ph/wp-content/uploads/DM_s2025_064r.pdf).
A recommendation is saved only by teacher action, to one enrollment and period.

Reuses the period recommendation API and offline outbox. No new database
migration. Official CRLA reports, assessment results and scoresheet remarks
continue through their existing workflows. PWA app shell v132.

Updated the teacher page, inline recommendation editor, follow-up guidance
and export modules, service worker, and roster regression checks. Clean npm
install, zero-finding audit, full regression suite, and optimized build passed.
Chromium with synthetic records covered 320, 390, 800 and 1440 px, including
dark theme, filter combinations, independent period saves, filtered Excel
output, offline export and replay on reconnect. The release targets Railway
production from GitHub main. Rolling back the app retains saved remarks in
the existing period recommendation column.

## CRL-2026-11-28.3 — Full-width roster and period recommendations

Date: 28 November 2026, Asia/Manila.

Conduct Assessment fills the roster toolbar width. The pinned learner column
uses the extra space for identity, wider checkbox spacing, and side-by-side
View and Start actions. BoSY, MoSY and EoSY retain matching widths and scroll
on smaller screens. The Summary keeps its miscue count comparison and removes
the View buttons and word comparison dialog introduced in 28.2.

The Recommendations column opens an editor for preset or custom text saved
independently for BoSY, MoSY and EoSY. Recommendations attach to the learner's
enrollment and can be entered before or after an assessment. Only edited periods
are written. Remarks and the assessment record remain separate. Offline saves
use the ordered outbox and accept the server's scoped acknowledgement.

Updated the teacher workspace, shared result styles, recommendation editor,
teacher API, Prisma schema, offline queue, archive handling, PWA cache v131,
and regression checks. Clean npm install, full assessment regressions,
optimized production build, and dependency audit with zero findings passed.
Chromium with synthetic records verified the 320, 390, 800 and 1440 px layouts,
preset/custom saves by period, and an offline IndexedDB save replayed online.
Server regressions exercised enrollment ownership, edit isolation, and retry.
Applied and verified Supabase migration `20261128111806` before application
deployment. Retain the new column on rollback to preserve saved guidance.

## CRL-2026-11-28.2 — Roster spacing, miscue comparison and refresh stability

Date: 28 November 2026, Asia/Manila.

Conduct Assessment centers the Learner, BoSY, MoSY and EoSY headings and
stacks each status above its profile. The pinned learner column now labels
LRN and sex, displays View above Start on the right, and uses row checkboxes
and the existing toolbar selection actions. Period columns are narrower and
can scroll on smaller screens.

The results Summary has centered Reading Performance and Miscues by Type
headings, static rows, and elapsed time in minutes and seconds. View on a
miscue type opens a comparison of the recorded words, categories, positions
and read-as text for each period. Repeated spellings retain their passage
positions. Missing evidence, missing words and words with no recorded miscue
are distinguished. Escape and PWA Back close the nested comparison first.

Workspace reads no longer restart on section selection. Quiet roster refreshes
keep the current view mounted, and learner evidence requests follow assessment
identity rather than changes to the roster response object. A changed assessment
ID or offline sync state can still load updated evidence.

Updated the teacher workspace, shared results styles and dialog, period
comparison model, PWA shell v130, and regression checks. Clean install,
the zero-finding security audit, full regression suite and production build
passed. Chromium with synthetic records verified the layout at 320, 390, 800
and 1440 px in light and dark themes, including horizontal roster scrolling,
all three comparison periods on phones, stable section and background
refreshes, word evidence, Escape and PWA Back. Separate browser confirmation
tests covered online and offline archiving. No migration was required.
Rollback can use the previous application release without rewriting stored
assessment outcomes or archives.

## CRL-2026-11-28.1 — Learner period results and roster archiving

Date: 28 November 2026, Asia/Manila.

Conduct Assessment now keeps the learner name, LRN, sex, checkbox, View and
Start in a pinned column beside the BoSY, MoSY and EoSY status and profile
columns. Teachers archive from checkbox selection. A short password-confirmed
dialog offers preset reasons and an optional custom reason. The existing
encrypted learner archive, retention, signed authorization, offline queue and
per-learner acknowledgements remain in use.

The learner results overlay adds a Summary with period status, saved profiles,
reading metrics and recorded miscues by type. Missing evidence and tasks
stopped by the assessment rules remain distinct from recorded zeroes.
Individual period evidence, printing and Excel exports remain available.

Updated the teacher workspace, archive dialog, shared and coordinator learner
results, period result view model, scoped styles, PWA shell v129, and regression
checks. Clean install, security audit with zero findings, the entire assessment
regression suite and production build passed. Synthetic Chromium checks covered
pinned scrolling, archive controls and reasons, online/offline signed
confirmations, learner isolation and period comparison across 320, 390, 800 and
1440 px in light and dark themes. No schema migration or production learner
write was needed for verification. The release can be rolled back at the
application level without rewriting saved results or archives.

## CRL-2026-11-22.1 — Offline assessment sync on reconnect

Date: 22 November 2026, Asia/Manila.

Completed LAN assessments with a signed timeline can upload their full results
in one request. The server validates the frozen content and returns a receipt.
An identical retry returns the existing result. Other offline writes keep
ordered replay. Offline Mode Settings counts the signed-in teacher's remaining
writes. The dashboard shows a green progress notice for completed assessment
uploads and briefly confirms success after acknowledgement.

The teacher dashboard consumes reachability events without triggering another
ping, and pings bypass service-worker interception. Offline preload uses the
runtime's snapshot merge so it cannot restore stale pending records.

Changed the assessment route, offline runtime and preload, teacher dashboard
and settings, IndexedDB outbox, PWA shell v128, and regression checks. Clean
install, audit with zero findings, full regression suite and production build
passed. Synthetic Chromium coverage completed the teacher and learner offline
assessment and recovery retry. No database migration is required. Roll back
the application release independently of completed assessment data.

## CRL-2026-11-20.2 — Class record import duplicate protection

Date: 20 November 2026, Asia/Manila.

Class Record imports from Conduct Assessment and Assessment Records use the
same learner identity check as manual enrollment. The import skips matching
LRNs or full names within the teacher's selected school year, including across
assigned sections, and continues with eligible new learners. It also counts
repeated workbook rows. The summary remains open after the roster refresh and
distinguishes imported learners, duplicate rows and other skipped rows.

The server checks and inserts under the existing roster lock. Offline import
checks the cached school-year roster and uses the existing ordered enrollment
writes when roster changes are still awaiting sync. The main PWA cache moves
to v127. The release updates the import and enrollment routes, the teacher
import dialog and refresh, the offline import and runtime, and the import
regression checks. This is an application-only update with the existing schema.

Clean install, full dependency audit with zero reported vulnerabilities,
assessment regressions and the optimized production build passed. Import
regressions covered CSV, XLSX and XLS, same-year duplicates across sections,
distinct-year enrollment, workbook duplicates, stale roster versions and
rollback after an insert failure. Browser verification uploaded a mixed
roster in Conduct Assessment and repeated it in Assessment Records against
the actual import handler with a synthetic roster.

## CRL-2026-11-20.1 — Separate administrator archive views

Date: 20 November 2026, Asia/Manila.

The System Administrator’s Archive opens with School Years and Sections and
Learners menu buttons. Each choice loads its own list. Back returns focus to
the selected choice, and the top-bar Refresh keeps the selected view open.
Existing detail, download, retention, and password-confirmation workflows
remain available through their corresponding views. No migration or data
rewrite is required.

Updated SystemAdminDashboard, its CSS module, and the shared learner archive
heading option. Patched Next.js to 15.5.29 and Prisma’s CLI dependency Effect
to 3.22.1 after the current registry audit flagged the previous versions. The
clean npm install, full audit (zero vulnerabilities), assessment and archive
regressions, and production build passed. Chromium verified both archive views,
keyboard focus, refresh, detail and delete dialogs, and a learner download
with synthetic data at 320–1440 px across light and dark themes. The same
fixture captured the Create Sections dialog and tested batch submission.

## CRL-2026-11-19.3 — Comprehension controls and Learner installation

Date: 19 November 2026, Asia/Manila.

The teacher's comprehension questions now share the Letter Sounds and Word
Recognition arrow controls and two-column tracker. The tracker identifies the
displayed question, reflects saved and locally corrected marks, and locks future
questions. The layout stacks on narrow screens. Review and continue has its own
spacing below the Part 1 mark buttons.

The landing page offers Download in the Learner panel. It opens the existing
Learner installer, whose manifest launches `/learner`. The assessment screen
keeps its focused join and device controls. In the shared Select, field labels
activate the visible control, and the hidden native select keeps its form value
and constraint validation. This covers teacher, coordinator and other consumers
of the shared control. The main offline shell advances to v126.

Updated the teacher assessment client, landing page and styles, shared Select,
root service worker and assessment regressions. A clean install, full dependency
audit and production build passed. Chromium covered 320–1440 px comprehension
layouts, the complete offline assessment and save, and the Learner install
path, manifest identity and offline launch. Shared Select checks covered
label taps, required and disabled controls, keyboard time entry and form
submission. Physical devices were unavailable for Home Screen installation
testing. No migration is required.

## CRL-2026-11-19.2 — Offline assessment reconciliation and LAN continuity

Date: 19 November 2026, Asia/Manila.

Completed offline attempts can now reconcile after their cloud session expires.
The server matches the learner, timeline and complete assessment evidence before
acknowledging an already-saved result. An authorized expired attempt can
restore its fully saved local result against the frozen contents. A difference
in the evidence preserves the local result for review while other work
continues. The browser removes only the acknowledged attempt's queued writes
and remaps later record edits to the confirmed record ID.

An assessment started in Offline Mode stays local until it ends, including
when internet connectivity briefly returns. Teacher bug reports and feedback
can queue offline and replay once. Offline Mode Settings hides the pending
panel when the queue is clear.

Updated the assessment route, offline runtime, teacher reports, offline
settings, service worker, and regression checks. Tests covered a 74-entry
duplicate journal, an independent conflict, report retry, and the full offline
Chromium assessment flow. Physical two-device LAN testing was unavailable.
The release uses the existing database schema. Rolling back the app leaves
reconciled records intact.

## CRL-2026-11-19.1 — Assessment confirmations and admin Reports

Date: 19 November 2026, Asia/Manila.

The last letter and word marks stay pending until the teacher confirms. Review
answers returns to the current task and its tracker. Confirm continues through
the existing scoring and progression rules.

Start Passage opens confirmation. Both devices wait for the acknowledged
passage from the server or prepared offline storage. A connection failure keeps
the selection retryable, and repeat selection returns the existing passage.
The recovery dialog can end an incomplete assessment independently of other
requests and shows any cancellation error alongside the retry action.

The admin Reports page opens Bug reports and Feedback as separate views with
one Refresh control in the top bar.

Updated the teacher assessment client, assessment API, offline runtime and
request bounds, administrator Reports components, service worker and
regression checks. The dependency audit, full build and synthetic Chromium
checks passed. The Chromium checks covered the offline assessment and Reports
at phone, tablet and desktop widths. Physical device pairing was outside this
validation. The release uses the existing database schema.

## CRL-2026-11-18.4 — Teacher assessment controls and responsive roster

Date: 18 November 2026, Asia/Manila.

The passage accepts word marks only after Start Reading has initialized the
timer. Numbered miscue controls work by click, tap or keyboard. The small-screen
passage dock keeps the miscue controls, timer, finish action and active review
step visible during scrolling. Space pauses or resumes an active timer and does
not take over editable fields, keyboard-focused buttons or review dialogs.

Letter and word items have larger blue side arrows and one two-column tracker.
The tracker shows correct and incorrect marks, highlights the teacher's current
item, and allows review of reached items in their administered order. Future
items remain locked. The teacher can return to live grading without rewinding
the learner's screen. The Enrolled Learners toolbar now wraps search, filters,
Add learner, Import and selection controls in the same sticky container.

Changed the teacher assessment and roster interfaces, regression fixtures and
service worker cache v123. The release uses the existing answer journal, timer
queue and assessment scoring. No database or dependency migration is required.
Roll back by reverting the application release.

A clean install, dependency audit with zero findings, assessment regression
suite and optimized build passed. The local build used the installed Outfit
font files. Browser coverage includes the roster at 320–1440 px in light and
dark mode and the synthetic offline teacher and learner assessment.

## CRL-2026-11-18.3 — Staff sign-out, coordinator unlock and school archives

Date: 18 November 2026, Asia/Manila.

Teacher sign-out now sends the required POST, waits for server confirmation and
marks the device session signed out before leaving the dashboard. Staff sign-out
revokes the signed session. Teacher online and offline credentials issued for
the same session share a revocation key. The account version retires older
teacher credentials issued before session keys existed. Failed sign-out requests
show a retry message. Same-role tabs return to sign-in after successful sign-out.
Local assessment data and the synchronization queue remain available after a
new sign-in. Teacher offline Exit retains its existing behavior.

Reading Coordinators and Teachers now have seven failed-password attempts before
the 30-minute account lock and can send an unlock request to their System
Administrator. The administrator's seven-attempt, five-minute policy remains.
The school-wide archive moves to the System Administrator, including viewing,
encrypted downloads and password-confirmed deletion for retained learners.
School-year and section archives are available in the same workspace. Teachers
retain their own learner backup and import workflow.

Apply Supabase migration `20261118120723` before deploying the app. It adds only
the expiring session revocations table and role permissions. Roll back app code
independently of the table. Auth routes, portal and teacher dashboard controls,
offline bootstrap, archive routes and the teacher service worker v122 changed.

Clean `npm ci`, the zero-finding dependency audit, full regression suite and
optimized build passed. The local build used local Outfit files. Session tests
covered replay, both portal roles, failed revocation writes and retry, offline
credentials and legacy sessions. PostgreSQL tests and production readback
verified the migration and database role permissions.

## CRL-2026-11-18.2 — Reuse sections across school years

Date: 18 November 2026, Asia/Manila.

System Administrators can assign a reusable section in a different school year
to the same teacher or another active teacher in the school. The production
index still enforced one assignment for a section across all years. Supabase
migration `20261118024152` replaces it with one assignment per section and
calendar school year. The database derives the year from the owned school year
and retains school and teacher checks. The migration backfills only that key.

New assignments copy the most recent earlier non-deleted roster when available.
Results stay with their original year. Reassigning an existing class still
transfers that year's class, learners and results together. A real assignment or
enrollment conflict now returns a school-year-specific notice in the admin API.

Affected files are the Supabase migration, `lib/schoolAssignments.js`,
`app/api/access/route.js` and the school-management regression. Clean `npm ci`,
the zero-finding audit, the assessment suite and the optimized local build passed.
A PostgreSQL regression reproduced the old failure and verified both teacher
choices, earlier result retention, transfer, tenant scope and same-year uniqueness.
The production migration was verified by checking the index and existing year keys.
No deletion or historical result update is required. Keep the new index on
application rollback because the retired index rejects valid cross-year assignments.

## CRL-2026-11-18.1 — Fresh timelines and independent assessment periods

Date: 18 November 2026, Asia/Manila.

Teacher Overview Refresh now reads live timeline information from the server even
when offline work is queued. The card retains its last display on a failed refresh
and shows a retry notice. Regular reads can still use offline data. Late catalog
responses cannot overwrite a newer timeline at the same roster version.

Learners can take a live MoSY or EoSY assessment without completing a previous
period. The rule was removed from the teacher chooser, server start transaction
and offline eligibility helper. Class ownership, active timeline, available
content, active-session checks and the same-period completion guard still apply.
Existing calendar ordering and assessment scoring are unchanged.

New enrollments use the online path when only independent journal work is queued.
Starting a locally saved enrollment checks for its acknowledged server ID and can
retry the enrollment under the existing sync lock when earlier queued items are
unrelated. Acknowledgement remaps pending records and host references. If the
enrollment must stay local, an already paired device can use the prepared offline
assessment path. Server validation failures are surfaced and the enrollment remains
available for correction. This supersedes blocking every pending learner in the
start dialog and treating queued work as a reason to return cached live timelines.

Affected areas include the teacher Overview and Conduct Assessment, assessment
API and offline runtime, shared eligibility, service worker v121 and regression
checks. No schema migration, dependency change or production data repair is required.
Reverting the code restores the earlier behavior without altering saved results.

Validation passed for the clean npm install, dependency audit with zero findings,
assessment regression suite, offline-hub checks and optimized build with local
Outfit files supplied for the font request.

## CRL-2026-11-17.7 — Approval dialog polish and centered teacher overview

Date: 17 November 2026, Asia/Manila.

Reading Coordinator and System Administrator account approval interfaces use
the same StaffApprovalRequests dialog. Its Reject, Approve, Cancel, Confirm
approval, and Confirm rejection buttons now have full-height, consistent
themed styling with hover, disabled, keyboard focus, mobile and dark-mode
states. The previously unstyled native Cancel button inside the portalled
dialog is corrected. While submitting, the confirmation button now reads
"Please wait..." rather than "Reviewing...".

On success the shared approval screen displays a temporary, accessible
green bottom-centered prompt for approved teachers or Reading Coordinators.
Rejected registrations use a neutral bottom status. The coordinator's prior
top-of-page approval notice has been removed, but other existing notices stay.
A quiet System Administrator approval refresh preserves the shared review
component while the server-confirmed request list updates, so the prompt
does not disappear. The review permission boundary and failure handling
remain server-controlled and unchanged.

Teacher main-menu Overview now vertically and horizontally centers Sections
Assigned, Total Learners, BoSY Completed, and MoSY Completed to match the
full-width EoSY Completed card at all viewport sizes. The metric counts,
roster calculations, section associations and EoSY grid spanning are unchanged.

Affected: StaffApprovalRequests.jsx and new scoped CSS module,
AdminDashboard.jsx coordinator review message, SystemAdminDashboard.jsx
quiet approval refresh, teacher page Overview CSS, approval UI regression
and release notes. No database migration, API/auth changes, storage, score,
report or offline/sync impact; no dependency changes. A UI-only revert
restores the earlier presentation. Verify via clean audit, full build,
both role-filtered approval views and Railway runtime health.


## CRL-2026-11-17.6 — Repair pending staff signup database guard

Date: 17 November 2026, Asia/Manila.

A production teacher signup returned HTTP 503 because the invitation-era
`crl_private.guard_account_school` trigger required a Reading Coordinator ID
on every teacher insertion, whereas the approved signup workflow intentionally
creates teachers with no coordinator and awaits school review. The trigger also
blocked the coordinator_id change during a coordinator's school-scoped approval
transaction. The corrected trigger permits NULL coordinator_id only for inactive
pending or rejected teachers. Active/approved teachers still require an existing
same-school Reading Coordinator. Under the restricted crl_school role the only
coordinator reassignment exception is the atomic pending/inactive -> approved/active
transition assigning a previously unassigned teacher. Changing school or role
is still blocked. Rejected applications may remain inactive/unassigned without
making approval fail; coordinator registrations retain their separate approval
flow. Neither existing accounts nor learner/assessment rows are rewritten.

The teacher and coordinator signup routes now record only safe error code/type
when an unexpected registration failure occurs. The prior generic teacher 503
provided no diagnostic information. Both forms retain password, email, name,
rate-limit and pending-approval rules. No other role, scoring, syncing, export,
or school selector behavior is changed.

Affected: one versioned Supabase SQL function migration, targeted signup failure
diagnostics, source regression gate and documentation. DB migration must be applied
to the connected production Supabase project separately from Railway deployment.
Rollback restores the earlier trigger but would make new pending teacher
registration and review fail again. Verify via rolled-back real SQL probes for
teacher/coordinator creation, teacher approval/rejection and cross-school
restrictions, then the full clean build and Railway health.

## CRL-2026-11-17.5 — Live signup validation and approval wording

Date: 17 November 2026, Asia/Manila.

Teacher and coordinator signup now display debounced live global, case-insensitive
username availability, including usernames held by pending applications. The
anonymous no-store lookup uses the established rate limiter and aborts stale
checks. Valid email format is checked while typing and at signup submission
using shared server/client rules. A temporary lookup error does not claim
availability; final registration and the existing database unique index remain
authoritative for concurrent requests. Teacher signup now says Request Approval
and Submitting Request; approved access still requires coordinator review for a
teacher and administrator review for a coordinator. The unselected registered
school placeholder is visible in the control but excluded from the option drawer
on both signup forms. The shared Select component and other forms are unchanged.

Affected: teacher login signup JSX/CSS, coordinator PortalAccess JSX/CSS,
public throttled lookup, security rate limiter, shared registration validation,
existing signup server, focused tests and build gate. No migration, account
activation policy change, scoring, offline assessment, export, or secret change.
Rollback restores prior UI/lookup while existing pending applications stay saved.
Verification requires the new regression, original account-approval checks,
production build/audit and Railway health before calling this deployed.




## CRL-2026-11-17.4 — Retain live listeners and durable rating completion

Date: 17 November 2026, Asia/Manila.

Immediate rating feedback now stays in learner experience with a Saving your
response message. Only the successful saved scoring response publishes teacher
review and triggers the learner's existing completion/countdown. A rejected save
clears the pending message and permits retry in the same connected assessment.
This supersedes the early teacher-review notification in 17.3, which could return
the learner to code entry before a failed rating could be retried. Live and pairing listeners also survive CHANNEL_ERROR/TIMED_OUT while the SDK
rejoins its socket; an initial failed join no longer discards a consumer and
strands it on database polling. Consumers attach when the channel is constructed,
pairing can use bounded HTTP fallback, and disposal waits safely before reusing
an SDK-cached leaving channel. Closed replacements retain live consumers.
All 17.3 direct transport, timer, presence and teacher-only history fixes remain.
The deployed browser bundle also contained the environment-template URL and key,
which prevented its configured Realtime connection. Railway public client
variables were corrected to the existing project and its verified active public
key before rebuilding this release. Server credentials and learner records were
not changed. Public bundle verification must confirm the actual compiled project
and active client key after deployment.

Affected: live channel lifecycle, teacher rating handler, learner experience text, final-save and socket regressions,
worker guards and handoff. Main cache v119, learner cache v40. No schema,
dependency or production learner-data change. Rollback to 17.3 restores the early
completion risk; retain durable completion gating when changing live feedback.
Validation: clean npm ci, zero-vulnerability all-dependency audit and full
production build/regression suite; explicit delayed success and rejected-rating
checks verify transient/initial join errors, retained listeners, SDK cached-channel
disposal/rejoin races, pending experience before acknowledgement, terminal review only on
successful scoring, and retry without changing the learner's session code.
Physical Huawei/Wi-Fi timing remains outside automated validation.

## CRL-2026-11-17.3 — Immediate live controls and teacher-only item history

Date: 17 November 2026, Asia/Manila.

The 17.2 cold-socket change alone did not address all assessment latency. Online
runs now automatically negotiate the existing reliable RTC data channel after
both devices join the claimed assessment. Supported same-network devices exchange
items and controls directly, while shared Realtime, live HTTP fallback and manual
offline pairing remain available. Negotiation reuses existing invitation/answer
validation and code scope, never replaces an established/recovering link, and
retains the connection across effect cleanup. Failed/unsupported automatic RTC
does not open an error or require another manual pairing. The teacher republishes
the current session when the direct channel opens. Pairing subscription cleanup
now also releases channels whose asynchronous join finishes after disposal.

Pause/resume publishes both live transports immediately, with millisecond local
clock precision. Start and subsequent timer saves stay ordered in the background.
The observed reading-time snapshot is retained for final scoring, so queued
network commands cannot become pupil reading time. Comprehension advances are
serialized after passage persistence. Old server acknowledgements cannot reverse a newer command; transient failures
remain queued, authorization/stage failures remain visible, and passage completion
waits for pending timer persistence. New snapshot fencing prevents a stale server
read briefly overriding a live item or clock while its write catches up. Forward
and terminal server transitions remain authoritative. Finishing passage displays
the first comprehension item before waiting for its IndexedDB draft. The last
comprehension answer displays experience immediately; the authoritative boundary
and final rating still wait for saved comprehension evidence. Recording the rating
notifies the learner of teacher review immediately, while teacher final review
still requires the successful saved scoring response. This supersedes display
paths that waited for network/storage persistence before notifying the learner.

Accepted live states now carry secure, bounded delivery challenges. Matching,
fresh one-use learner acknowledgements count as verified activity alongside the
existing presence challenges. Wrong-code, unknown, expired and replayed proofs
cannot renew the connection. A live teacher's recovering flag and transient
page-hide packets no longer instantly trigger a waiting overlay. Recovery appears
after 25 seconds of sustained silence, allowing slow HTTP challenge round trips;
the independent persisted 60-second disconnect/end deadline remains unchanged.
Duplicate HTTP presence packets are no longer re-acknowledged to the database.

Previous and Next now navigate the teacher's main Letter/Word item display,
including the Letter-to-Word boundary. The saved response button is blocked; the
opposite response updates only the previous result with persist_only. Correcting
history keeps the teacher on that reviewed item until navigation. Learner content,
live stage/index, normal answer restraints and live item locks are untouched.
The separate review container was removed. Native 44px navigation controls use
theme colors, wrap on narrow screens and sit on opposite sides of the display.

Affected: teacher/learner assessment clients; assessment channel, automatic direct
link, live snapshot, reading clock and presence helpers; focused and existing
regression harnesses (including cycle-safe UI module loading); cache versions and release notes. Main worker v118; learner
worker v39. No dependency, schema, scoring-rule or production learner data changes.
Rollback requires the matched application/cache release and restores the old
latency/history behavior. Existing 17.2 print/export fixes are retained.

Validation: clean npm ci and all-severity development/optional/peer security audit;
full production build and assessment regression suite. Added delayed-response
control tests, 300ms pause precision, save ordering/retry and stale-clock protection;
six-stage live/server reconciliation; automatic two-device offer/answer simulation;
full teacher renders in all six live stages, learner startup, and actual history
JSX/navigation/correction handlers; challenge replay/expiry and
updated recovery tests. Existing actual peer/data-channel, offline, 60-second
lease, stop-rule, complete-score and final-save checks remain required. Automated
network doubles do not measure physical Huawei timing or guarantee latency on
isolated/different networks. Intentional two-second answer/preparation guards and
the passage-render readiness gate remain.

## CRL-2026-11-17.2 — Complete class prints and responsive assessment delivery

Date: 17 November 2026, Asia/Manila.

Scoresheet and class-record printing now uses a workbook-derived SVG page rather
than the fixed 297mm clipped/transformed HTML canvas introduced in 17.1. That
approach is superseded: native printer size/margin overrides could crop the right
edge and omit learners beyond the visible canvas. Each page now scales as a whole
to the actual printable width, defaults to A4 landscape, and measures/wraps all
cell text before paginating. Every learner appears once, headings repeat on
continuation pages, and full remarks wrap without clipping. Normal class pages
use available height; very long remarks may require additional pages. All workbook
colors, charts, percentage pie labels and embedded artwork remain. SVG artwork
is explicitly decoded before the print dialog. This changes printable remarks;
the Excel workbook retains its full saved text and existing single-line display.
No records or assessment scores were changed.

The first live item broadcast no longer waits for the websocket subscription's
up-to-10-second join. The installed SDK sends bounded HTTP broadcasts while the
shared socket joins/reconnects, then uses the joined socket normally. Immediate
local/peer state, the answer journal, two-second answer restraints, compare-and-set
host transitions, stop rules and ordered offline replay remain. The assessment
API validates identity once per request using a WeakMap, with fresh role/session
and school validation on every new request. External realtime requests bypass the
teacher IndexedDB fetch wrapper and cannot inherit teacher credentials. The font
faces previously lived only in the joining toolbar and disappeared in the live
screen. The joined learner screen now owns the bundled OFL Comic Neue font faces
and selects them first for letters, words, story titles, passages and questions.
This supplies the requested comic style on Huawei without relying on installed
Microsoft fonts. Offline font assets remain precached. Workers: main v117,
learner v38.

Coordinator bulk export now requires a short Cancel/Confirm dialog for all or
selected sections. The target selection is captured at confirmation, cancelled
on school-year/refresh changes, and progress appears only as a bottom-right,
theme-aware live prompt. Green export buttons retain their fill on hover. Clear
schedule success uses the same bottom-right prompt position and expires after
3.5 seconds. The admin sidebar has themed thin scrollbars; Unlock requests now
follows Account approvals and precedes Logs. Conduct Assessment lists every
completed timeline and says All Assessment Completed only when all three are
complete, including less common nonconsecutive timeline combinations.

Affected: workbookPrint, printRecords, assessment channel/API/fetch runtime,
learner assessment, teacher roster, coordinator export/schedule components,
admin sidebar, cache versions, regression gates and handoff notes. No migration,
production data seeding or new dependency. Rollback must restore a matched source
and cache release; it reintroduces the print clipping and cold-join risks.

Validation: clean npm ci; full development/optional/peer dependency audit at all
severities; full production build and assessment regression suite; cold/joined
broadcast plus peer delivery regression; request-local identity revalidation;
all eight completion combinations; complete printed 33/90/125/empty rosters and
all saved remark words for all timelines; rendered A4/Letter print geometry checks.
Physical Huawei two-device timing and physical printer output are not verified
by these automated checks. An isolated outbound websocket probe from the build
workspace timed out and is not evidence about classroom device connectivity.

## CRL-2026-11-17.1 — A4 report fidelity and strict school role responsibilities

Date: 17 November 2026, Asia/Manila.

Individual-summary Print/Export buttons now have persistent purple/green fills,
with separately darker hover states, touch-size controls and responsive spacing.
Scoped important palette rules outrank generic teacher/coordinator button styles.
Coordinator record dialogs have styled blue Print/green Export Excel actions;
Records directory tools have 24px clearance before the first section. The teacher
EoSY overview statistic is centered horizontally and vertically in its wide card.

All exported worksheets now remove frozen/split panes, reset selections to A1 and
scroll as complete sheets, including both scoresheets, Class Record, Class Summary
and reference sheets. This intentionally supersedes template-fixed headings and
left columns. Data, formulas, chart caches, conditional formats and hidden chart
helper column T remain intact. Row/header fonts are larger, names wrap, long names
receive enough row height, and full remarks remain saved while displaying clipped
on one line. Filipino summary metadata uses the same real roster/teacher, with zero
assessed counts and no invented Filipino outcomes. Blank Filipino cells are blue;
English cells and class-record reading-profile cells use the corresponding green.
Gray headers/striping and saved red/green profile highlights remain workbook-derived.

Class workbook and app print now target A4 landscape, superseding release 16.9's A3
layout. Fixed pages use the full safe width, larger 27pt-or-taller data rows, larger
headers and taller scoresheet criteria artwork. The print viewport clips the scaled
canvas's layout overflow. This prevents its wider untransformed box from causing a
second native browser shrink-to-fit pass. SVG foreground cell fills and exact print
color rules retain workbook shading when background graphics are disabled. There
are still repeated headers for larger rosters and no 100-learner truncation.

The printed male/female pie reads workbook point colors and cached values, with
percentage labels inside the blue/red wedges, white separators and a right-side
Male/Female legend. Fill parsing now distinguishes a point's solid fill from its
white outline. This supersedes raw count labels and generic muted pie colors.
All six class-summary charts, empty Filipino series and true period denominators
remain available. Individual-summary and analytics report content/signatures remain
unchanged. Analytics removes the beside-button clean-copy hint only. Whole timeline
chart areas now support click, Enter and Space to enlarge, including gaps between
bars; bars themselves have no individual hover/click targets or movement.

Reports and Unlock Requests now belong to System Administrator navigation and its
school-scoped access API. Coordinator navigation/branches were removed; coordinator
support reads/writes explicitly return 403 and its overview no longer queries
support tables. Empty legacy overview arrays avoid old-client rendering failures
without exposing support data. The new administrator panels retain report resolve/
reopen/deletion, pagination, identity-check confirmations, refresh, unlock expiry
and dismissal. Report deletion preserves its encrypted internal recovery snapshot.
Mutation transactions revalidate current administrator role/school/approval status;
unlocks verify the same school and current lock, and retain password/MFA checks.
Foreign-school reports and unlock requests are inaccessible.

Account approval responsibilities are now exclusive: Reading Coordinators review
teacher signups, and System Administrators review Reading Coordinator signups.
This supersedes the previous admin-both-roles policy. List queries, transactional
review authorization, UI filters and teacher signup/pending messages agree. Existing
approved staff, account management, school assignments and login protections remain
unchanged. No registration was approved/rejected as part of this release.

Affected areas: shared result/chart CSS and components, teacher overview/analytics,
coordinator records/directory, excelExport/workbookPrint, administrator support
panels/API, signup approvals and loginSecurity's scoped unlock review. No schema or
dependency version changes; no learner/demo data changes. Main worker v116 ensures
updated clients receive the new layouts. Existing native printer preference controls
remain browser-owned; do not claim a web page can override every saved preference.

Validation: clean npm ci, zero known vulnerabilities in the full-scope live audit,
full npm run build with 84 regression scripts and offline hub checks. Actual generated
33-learner A4 PDFs were rendered and visually inspected for four-page report layout,
all roster rows, filled page width, readable headers, language colors and pie labels.
Regression checks cover all workbook XML/relationship syntax, 0/33/90/125 rosters,
no panes on every worksheet, repeated headers, original evidence and chart caches.
New tests execute real admin support/access/coordinator handlers for role/school
isolation, stale reviewer/lock denial, atomic audit rollback, report snapshots and
single unlock resolution. Actual React chart hit areas/keyboard actions, static
bars, palette states and strict role-filtered approval lists are checked. Native
printer preferences and physical HarmonyOS hardware still require device validation.
Rollback: revert source and redeploy the prior release. No database rollback is
required; the role handoff changes access policy, not stored staff/learner records.

## CRL-2026-11-16.9 — Individual Excel export, workbook print parity and section record dialogs

Date: 16 November 2026, Asia/Manila.

Teacher and coordinator individual-result dialogs now offer adjacent purple Print
individual summary and green Export individual summary actions. Export creates a
formatted Excel workbook from the same validated, completed saved result as print,
with summary, decoding evidence, passage/question evidence, word-indexed miscues
and observations as applicable. Changed learner/period/class or closed dialogs
invalidate pending downloads. Strings remain text, including formula-like remarks.

The shared class workbook export now widens scoresheet and bilingual class-record
columns, increases header height and gives elapsed time real merged Total / separate
Mins and Secs cells. Remarks retain their complete value while displaying on one
clipped line. Chart caches and stable category references keep all four Filipino
Part 1 series present with zero-value placeholders; no Filipino assessment results
are invented. Percentage axes stay between zero and 100 percent. The summary pie
sits beside the percentage table. Print areas exclude unused learner rows, repeat
heading rows on long rosters, grow the template beyond its original 100 slots without
truncating learner records, use A3 landscape and break the summary before its four
period/language charts. Hidden category helper cells stay outside the printed area.

The record print chooser now builds the same scoped XLSX as export and reads its
cells, styles, merges, row/column geometry, artwork, chart series, caches and theme
colors and differential text/stop-rule highlights. A safe text/SVG renderer lays out fixed workbook cells on A3 landscape pages
rather than printing an approximate screen table. It repeats exact headers for long
rosters, keeps blank Filipino class-record columns and includes all six summary
charts. This supersedes the A4 screen-table ClassPrintPages approximation. The
existing browser-owned clean-print guidance, blank title and final margin rules
remain; browser/printer overrides still require the user's settings. Individual
summary and analytics paper size/signing space remain A4 landscape.

Coordinator Records loads an item-list skeleton after choosing a year and opens
View Records in a bounded, scrollable overlay. The selection/export explanatory
counter was removed. Teacher Assessment Records no longer displays Export All
Sections, superseding release 16.8's added teacher bulk button; safe shared ZIP
helpers remain, and coordinator multi-section export remains available. Assessment
Contents Add item hover now subtly changes its existing colored surface in light
and dark themes instead of flashing white.

Authorized demo-data maintenance shortened and sparsely selected observations:
15 BoSY and 22 MoSY records have remarks. Thirty-two paired EoSY demonstration
records now use the published frozen EoSY catalog, internally tracked provenance,
consistent item scores, mixed indexed miscues, comprehension responses and valid
ratings. EoSY's Low/High/Developing/Transitioning/Grade Level distribution is
5/8/5/4/10, following MoSY's 9/11/3/2/7. Twenty-five EoSY records have short remarks.
The reserved manual learner remains unassessed. These are demo fixtures, not measured
learning outcomes. No live payloads/identifiers or automatic production seed were
added to source. Read-back checks confirmed 32 completed records per period,
zero evidence-count discrepancies and zero active demo host sessions.

Affected areas: SharedAssessmentResults/AssessmentResults.css, individualSummaryExport,
excelExport/workbookPrint, RecordsPrintDialog, CoordinatorLearnerRecords/CoordinatorRecords,
DashboardSkeleton, coordinator directory/content styles and the teacher records entry.
New regression gates cover strict OOXML syntax, workbook-derived print geometry and
all timelines/report choices, empty/33/90/125-person rosters, chart/remark/header parity,
individual workbook safety and 25 independent EoSY progression plans. Main worker is
v115; learner worker is unchanged. No database schema or dependency version change.

Validation: clean npm ci, live full-scope security audit with zero known advisories,
full npm run build including 82 regression scripts and offline hub checks. Generated
33-learner A3 PDFs were rendered with WeasyPrint and visually inspected: one scoresheet,
one class record and two class-summary pages, including all 33 learners and six charts.
Strict XML checks cover every generated workbook XML/relationship part. Chromium
could not launch in this workspace because Unix sockets are restricted; native
browser print preferences and physical HarmonyOS hardware were not tested here.
Rollback: revert this release and deploy the prior source; demo record changes are
separately provenance-tagged and must never be removed by broad learner/year deletion.

## CRL-2026-11-16.8 — Wet-signature space, clean-print controls and readable section exports

Date: 16 November 2026, Asia/Manila.

Shared analytics and individual-result printing now reserve a 12mm blank signing
area after Prepared by, followed by the printed teacher name. Existing name spacing
provides measured 15.2–16.4mm of clear signing space above the name, keeping it close
to its underline. The analytics block remains centered. The individual landscape
summary uses slightly tighter result rows/profile padding so normal reports retain
all data and their signature on the first page. This supersedes the earlier small
gap, which positioned the name properly but left insufficient wet-signature space.

The common print iframe now has blank title metadata, UTF-8, and final important
zero-margin rules for default, first, left/right and named CRLA pages, with empty
margin boxes. Analytics no longer reserves a 10mm browser margin; its safe spacing
is inside the report instead. Official document branding, headings and report
content are retained. Browser-added timestamps/titles/URLs/page numbers are separate
from report content. Saved custom margins or Headers and footers settings remain
browser-controlled; web code cannot promise to override them. Both role print entry
points now give the exact clean-copy settings: Margins None, Headers and footers Off.
This corrects the earlier over-broad assumption that plain zero-margin CSS alone
would cover every saved browser preference. No PDF/browser-plugin dependencies or
server-side rendering process were added, preserving existing offline printing.

Coordinator ZIP folders now use section names such as Jupiter and Mars, without
internal UUID suffixes. Shared name allocation handles invalid path characters,
Windows device names, blanks, trailing dots/spaces, Unicode and case-insensitive
collisions using readable numbering. Every section still has all three timeline
workbooks and the complete original workbook sheets. Internal IDs continue to be
used for authorization/load requests only. This supersedes UUID-bearing folder labels.

Teacher Records now has Export All Sections under the school-year/section controls,
available for the chosen school year even before choosing one section. It reuses
the same ZIP builder and naming rules, with three workbooks per assigned section.
Online reads use the existing authenticated Excel endpoint; network-only failures
use scoped cached learner/result data and the existing offline workbook builder.
HTTP/auth/server failures abort the whole download instead of silently replacing
it with stale or partial files. Teacher/year ownership, progress, double-submit
protection and cancellation on year/account changes or unmount are preserved.
Unsaved remarks must be saved or discarded before exporting.

Affected: common print helper, analytics/individual print CSS and signature DOM;
shared print hints/role entry points; shared ZIP builder; teacher export helper/UI;
existing teacher page; regression script/package command; main preserving worker
v114; documentation. Learner worker remains v37. No schema migration, credential
change, data reseeding or learner/session mutation. Rollback affects layout/export
UI only; previously downloaded files remain independent.

Validation: clean npm ci, standalone live all-dependency security audit (zero
vulnerabilities), focused print and record-directory tests, plus the new print/export
regression passed. Tests cover safe folder collisions/traversal/device names,
complete six-workbook two-section archives, full progress, teacher/year/roster/result
ownership, online/offline output, auth failure rejection and cancellation. Generated
PDFs were visually checked: individual packet stays four A4 landscape pages with
signature on page one; analytics stays one page with generous signing space; no
page-edge clipping. Native saved browser preferences and physical Huawei/printer
output are not claimed as tested. The final production build passed all 80 regression scripts, its second live
security audit (zero vulnerabilities), Next.js compilation and route/import checks.

## CRL-2026-11-16.7 — Consistent landscape forms, symbol-only miscues and print signatures

Date: 16 November 2026, Asia/Manila.

Both staff interfaces share the revised individual-result print renderer. Summary
and decoding-evidence sheets now use A4 landscape, matching the attached official
record form's size/orientation and the existing passage/observation sheets. All four
use the fixed inline official-form branding and header style. The summary keeps
its school/year/learner data, saved results and reading profile. Its remarks and wet
signature are side by side in the landscape footer, keeping the standard prepared-by
block on the summary page. This supersedes the earlier portrait summary/evidence
choice. Long genuine notes remain printable through continuation pages, not clipped.

Child, teacher and school values have explicit underline borders in the identity
strip directly above the passage table. The observation/experience sheet no longer
repeats that strip. Saved word positions still drive the exact annotations internally,
but S/R/SC and numeric labels beneath words and the complete explanatory miscue
legend are intentionally removed from paper. This supersedes their earlier visible
labels. Insertion carets are two fixed CSS strokes placed below and left of the
word with reserved space, avoiding font-dependent glyph alignment. All six miscue
types, saved spoken-word annotations, last-word oval, saved totals, questions/guides,
correctness and warnings about unavailable or mismatched evidence are preserved.
No assessment scoring, stop-rule or data mutation is part of these layout changes.

The shared record-print chooser uses a plain Print button, expanded timeline
labels (BoSY - Beginning of School Year, MoSY - Middle of School Year, EoSY - End of
School Year) and a medium blue primary action in both interfaces. Stored timeline
values, all four report choices and scope isolation remain unchanged. Formal
analytics printing now centers the prepared-by block, puts the 12pt teacher name
above the actual underline border with a half-millimetre gap, and keeps the whole
signature block together. Comparison values, vector chart and report tables remain
unchanged, including the distinction between unassessed and measured zero.

Affected: shared individual/Part 2 report models and print CSS; shared result print
orientation; RecordsPrintDialog and its CSS; printAnalytics; existing print regression
scripts; main preserving worker v113; documentation. Learner worker remains v37.
No schema migration, credential/environment change, data reseeding or operational
reset. Rollback restores only the prior layout; no learner evidence was rewritten.

Validation: clean npm ci and standalone all-dependency security audit passed with
zero vulnerabilities. Focused tests cover shared role wiring, stale/scope guards,
landscape settings, form headers, passage-only underlines, absent legend/position
labels, insertion geometry, retained evidence warnings, timeline meanings/values,
plain blue Print action and analytics signature order/spacing. Actual renderer
fixtures were visually inspected after PDF conversion: normal individual packet
four A4 landscape pages with signature on page one and evidence on page two; each
of six built-in stories with 55 miscues fits its two form pages; analytics remains
one landscape page with a centered name above its line. Longer notes and teacher
names retain every sentence through a fifth continuation page without page-edge
clipping. Browser/physical printer and Huawei/HarmonyOS checks are not claimed.
The final production build passed all 79 regression scripts, a second live security
audit (zero vulnerabilities), Next.js compilation and route/import checks.

## CRL-2026-11-16.6 — Shared analytics, timeline print choices and administrator Archive controls

Date: 16 November 2026, Asia/Manila.

Coordinator Analytics retains the exact shared teacher progress-chart component,
comparison controls, value modes, mobile stack and enlarged chart. Role-panel button
styles no longer override chart geometry; bar fills are positioned at the baseline.
All sections now aggregates the full authorized year roster server-side, with current
assigned teacher names, completed-only results and latest-per-learner period counts.
Single sections retain the same scope checks. Empty timelines remain unassessed,
not measured zero. Scope changes dismiss an old enlarged chart or focused period.

Teacher and coordinator record Print buttons now open one shared timeline chooser
with Scoresheet, Class Record, Class Summary and Print All. Every sheet is rebuilt
from saved records for exactly the selected BoSY, MoSY or EoSY, independently of the
screen's report tab. Print All emits the three reports with explicit page breaks.
The shared read-only workbook renderer, full roster, paper column proportions (with a wider LRN cell),
assigned teacher and original-year context are preserved. Unsaved teacher remarks
must be saved or discarded before printing. Print-only DOM preparation promotes
scoresheet headings into a repeated table header; report context and paper space
repeat on continuation pages. The live report DOM is never modified. Margins remain
zero with in-document paper spacing to suppress browser margin headers and footers.
Individual CRLA form printing and Excel export are unchanged.

Administrator Archive has a date sort beside its search, Newest first / Oldest
first, and View Details plus Delete on every year and section item. Section Restore
buttons and their UI flow were intentionally removed; this supersedes the earlier
retained Restore controls. Permanent deletion uses Cancel / Confirm and
requires the signed-in administrator's password. The server rechecks current role,
school, password stamp, lockout state and the selected deletion timestamp under the
shared lifecycle lock. Empty archives are supported. Linked archive pointers must
belong to deleted assignments in the same school; stale, foreign or changed pointers
fail before mutation. Snapshot erasure, recovery-copy cleanup, a permanent marker
and a readable audit entry commit atomically. Repeated confirmation is idempotent.
Live learners/results, reusable definitions and unrelated archives are not deleted.

Migration school_archive_purge_markers adds nullable purged_at to global_school_years
and school_sections. Both columns were applied and read back before application
rollout. No data backfill, privilege/RLS changes or fixture reseeding. Purged entries
are excluded from both list and detail reads, and legacy section restoration rejects
a purged definition. Recreating a school year clears its definition marker without
reviving purged snapshots. Keep the additive columns on rollback and preserve the
purged filters if reverting UI; permanent snapshot erasure cannot be reversed by
rolling back code. Already-downloaded backups remain independent files.

Affected: shared chart CSS; coordinator analytics handler/UI; both record entry
points; RecordsPrintDialog and print-only layout; administrator Archive, its read
and purge handlers; access route/audit label; schema/additive migration; regression
scripts and documentation. Main preserving worker v112; learner worker remains v37.
Focused verification covers all 12 timeline/report choices, empty periods, a
90-learner roster, real all/single/empty analytics scopes, date sorting, password and
scope failures, stale/repeated deletion, original data isolation and audit rollback.
Actual rendered/DOM-prepared 33-learner fixtures were inspected as landscape PDFs:
repeated headers/context, no horizontally or vertically clipped text, all three
reports and complete final rows. Browser/physical printer and Huawei/HarmonyOS
verification are not claimed. Clean npm ci and the standalone live all-dependency
security audit passed (zero vulnerabilities). The final production build passed all 79 regression scripts, its second live
security audit (zero vulnerabilities), Next.js compilation and route/import checks.

## CRL-2026-11-16.5 — CRLA Part 2 print form, miscue marks and populated ratings

Date: 16 November 2026, Asia/Manila.

Individual printing retains the portrait summary/decoding evidence and adds named
A4 landscape Part 2 and observation/experience sheets using the owner's attached
blank Grade 3 English record form. The six columns are Passage, # of words, # of
miscues, Questions, Answers and correctness. Official Para/Fields sentence groups,
word counts and question row anchors match the reference. Other saved passages
retain their exact words, six questions and frozen answer guides within the same
structure. Correctness comes from saved item responses, not inferred answers.

Every placed miscue uses its zero-based saved word position: substitution underline,
insertion caret, omission strike-through, repetition double underline, reversion
marker and self-correction check, with type/position labels and a legend. Cutoff
ovals remain separate from error counts. Invalid/duplicate/out-of-range annotations
are reported rather than placed on guessed words. Missing historical passage text
does not erase recoverable question evidence or fabricate positions. The saved
total is retained and discrepancies are disclosed. No scoring or stop-rule change.

Observation sheets reproduce the four-level rubric and selected saved level, notes
and the original experience-scale artwork plus recorded rating. Blank-form branding
and scale artwork are fixed inline data, containing no learner data and requiring
no external fetch when printing offline. The print iframe waits for fonts/artwork,
with bounded failure/cleanup and existing error handling. Normal complete records
render as four pages; unusually long saved text may require continuation pages,
without clipping. Prepared-by names are now 11pt and immediately above their line.

The privileged saved-result detail API now includes experience_rating,
observation_level and remarks, avoiding omissions/stale-list dependence. Existing
teacher ownership, learner/period/section consistency and saved-result print guards
remain. The requested Answers column uses the saved teacher-only reference guide;
this supersedes its previous exclusion from printed reports. Learner transports,
learnerStory stripping and learner-facing content are unchanged.

Authorized demo refinement versioned only the 64 current provenance-identified
BoSY/MoSY fixture results, preserving older evidence internally and leaving genuine
and reserved-manual assessments untouched. Excessive miscue totals decreased while
classification distributions and part-1/comprehension scores remain consistent.
Weighted word positions, varied error types and common spoken-word confusions
replace uniformly implausible annotations. All 41 administered Part 2 results now
have experience 1–5 and observation 1–4. The 23 Part 1 stop-rule records correctly
retain null Part 2 ratings rather than claiming unadministered observations.

Post-write verification: 64 completed results, no duplicate completed periods or
active hosts, no evidence/score mismatches, max 58 miscues, 15 paired passages with
fewer MoSY miscues and none with more. Mean miscues across administered passages:
42.72 BoSY and 31.43 MoSY. Profile totals remain BoSY 14/14/0/0/4 and MoSY
9/11/3/2/7. The reserved manual learner still has no results. Provenance and audited
version ranges remain internal; no seed banners are added. No credentials, actual
learner IDs, database exports or write payloads belong in git. No schema migration,
auth change or automatic deployment seed; code rollback does not undo data versions.

Affected: individual report model/renderer; CRLA Part 2 model/renderer/inline blank
artwork; generic print readiness; teacher detail API; pure fixture refinement helper;
regression scripts; main worker v111 on the preserving update path. Learner worker
remains v37. Focused tests cover all six miscue types, row/word indexing, official
and custom stories, missing/malformed evidence, scoped printing, artwork failures,
20 randomized refinement runs and valid ratings/stop rules. WeasyPrint rendered all
six built-in stories with 55 marks into the expected two landscape form sheets,
and the complete example into four correctly oriented pages with signature on the
summary. Browser/physical printer and Huawei/HarmonyOS verification are not claimed.
Clean npm ci, both live dependency audits and full production build passed. All 77
regression scripts passed; both audits reported zero vulnerabilities. Compilation,
import validation and route generation completed successfully.

## CRL-2026-11-16.4 — Gradual MoSY improvement and shared dark palette

Date: 16 November 2026, Asia/Manila.

Teacher Overview removes Learners Assessed, retaining Sections Assigned and Total
Learners on the first row, BoSY/MoSY Completed on the second, and full-width EoSY
Completed on the last row. Five-card loading geometry matches. Full-roster counts,
Live Assessment refresh, equal-height desktop menu and mobile disclosure remain.

Coordinator and System Administrator dark mode now inherit the teacher charcoal
palette through globally loaded theme tokens. Background, surfaces, text, borders,
controls, profiles, record workspaces, dropdowns and portalled dialogs/flyouts use
the same tokens. Selected navigation uses the shared active colors. Semantic
success/danger/calendar colors and the light theme remain. Shared stylesheet tokens
are regression-checked against Teacher values to prevent drift. Existing responsive
breakpoints, touch scrollers, centered caps and 44px controls remain; viewport-height
fallbacks support browsers without dynamic viewport units.

The 32 authorized MoSY demo records now show gradual improvement from their paired
BoSY baselines: 9 Low Emerging, 11 High Emerging, 3 Developing, 2 Transitioning and
7 Reading at Grade Level, compared with BoSY 14/14/0/0/4. Thirteen learners move up
and none regress. Scores and letter/word flags, passage errors, comprehension,
timing, frozen content selection and 18 varied observations agree. The reserved
manual learner and BoSY records remain untouched. No generation banners are added.

The connector's destructive replacement confirmations expired without execution.
A reversible transaction instead retained the original MoSY fixture evidence,
marked only those identified demo sessions incomplete/superseded, and inserted new
completed versions with frozen revision/run identities and internal provenance.
Reports already select completed results; one completed MoSY per learner remains.
All new codes are distinct from original codes and select their corresponding
frozen content. Historical fixture rows remain internally for reversible cleanup.
No schema migration, auth/scoring change or automatic deployment seed. Code rollback
does not undo this data revision; its audited old/new ranges allow a separate
reversal. Genuine assessments and offline queues are unchanged.

Post-write checks: expected 9/11/3/2/7 distribution, 13 upward transitions, zero
regressions, 32 retained old fixture sessions, 64 completed BoSY/MoSY results, no
active hosts, no duplicate completed learner/period, no score/evidence mismatches,
18 observations, and no results for the reserved manual learner. No actual learner
identifiers, credentials or write payloads are included in git.

Affected: teacher overview/skeleton; global theme stylesheet and role CSS; audit
label; pure MoSY progression fixture helper; regression scripts; main worker v110
using the preserving update path. Learner worker remains v37. Focused tests cover
20 randomized matched progression plans, classification/evidence parity, unchanged
BoSY baseline, five-card overview and inherited portal colors. System Chromium
could not start because socket creation is denied in this environment, so browser
layout and physical HarmonyOS/MatePad verification are not claimed. Clean npm ci,
both live security audits and full production build passed. All 76 regression
scripts passed, both audits reported zero vulnerabilities, and compilation/import
validation/route generation completed successfully.

## CRL-2026-11-16.3 — Demo display without seed banners

Date: 16 November 2026, Asia/Manila.

The owner explicitly requested realistic demonstration data for populating/testing
the app. Normal teacher/coordinator screens, printed reports, workbook headers and
remarks no longer show seed banners or generation messages. Eighteen varied sample
observation sentences remain across the 64 authorized demo BoSY/MoSY results.
The reserved manual learner remains unassessed, with no changes to genuine scores.

Provenance is retained internally rather than inferred from mutable remark text.
Two school-scoped audit entries identify the exact contiguous generated session
ranges, owner and period in machine group keys. Normal activity labels read
Assessment records populated. The pure fixture generator retains an internal
synthetic boolean, without putting generation wording into observation text. No
schema/auth/scoring change, data reseeding or automatic setup on deployment.
This supersedes visible synthetic markers/banners documented in the prior releases;
demo outcomes remain generated fixtures and are not measured research findings.

Affected: teacher overview; shared records renderer/CSS; workbook builder; audit
labels; pure generator and regression checks; main worker v109 using the preserving
update path. DB verification confirmed 64 notes, 18 distinct observations, no seed
text, two provenance entries and zero results for the reserved learner. Code rollback
leaves these note/provenance changes in the database. Clean npm ci, both security
audits and full production build passed. All 75 regression scripts passed, and
both audits reported zero vulnerabilities. Compilation and route generation passed.

## CRL-2026-11-16.2 — Individual print layout and unfinished schedule notices

Date: 16 November 2026, Asia/Manila.

Individual learner summaries suppress automatic browser margin headers/footers in
Chromium with an A4 zero-margin page box and retain safe internal content padding.
See https://developer.chrome.com/blog/print-margins for native browser margin
behavior; other print engines/user overrides can still require the print-dialog
Headers and footers option. Summary typography and spacing keep the prepared-by
block with the normal first-page summary. Teacher name is centered above a blank
wet-signature line. The application report footer and internal record-ID references
are removed, including the Assessment evidence identity. Long genuine remarks
remain printable and are never silently clipped; unusually long content may span
pages. Existing stale-result, saved-result and section/teacher print guards remain.

The class-summary percentage table fills available width above its 1399px touch
scroll minimum and removes the unused vertical-scrollbar gutter. This aligns the
last column/table edge with the container on wide screens without changing the
15-column grid, data, Excel template or mobile horizontal scrolling. The shared
teacher/coordinator renderer receives the same fix. Both teacher import entry
points use the shared drop-zone wording: Drop class record or downloaded backup
here. File handling, authorization and duplicate-safe import remain unchanged.

Before opening another timeline calendar, a same-year enabled start-only schedule
now produces a Notice naming the unresolved period and asking for an end date or
schedule clear. Paused dates still count, other years are isolated, and that same
period remains editable to resolve the issue. All BoSY/MoSY/EoSY permutations are
covered. A new conflict arriving during editing closes the calendar and presents
the notice. Existing overlap/order and server revision checks remain authoritative.
Clear confirmation still closes immediately; an accessible bottom-right Please
wait... progress container remains until the clear request settles. Success/error
handling and duplicate-submission guards remain.

Authorized fixture maintenance updated only the 32 previously labeled BoSY test
records' sample observations and miscue annotations, preserving their scores and
classification. Passage fixtures now mix substitution, omission, insertion and
repetition with matching read-as values. Full-passage test runs avoid a misleading
time-limit cutoff. Added 32 MoSY test results using the frozen published MoSY
content, with 14 Low Emerging, 14 High Emerging and 4 Reading at Grade Level.
The reserved manual learner remains unassessed. Eighteen distinct concise sample
observations replace the verbose seed message. Clear synthetic markers, overview
notices, workbook labels and audit provenance remain, so generated outcomes cannot
be mistaken for observed assessments. No actual learner identifiers or DB write
payloads are stored in git, and deployment does not run the fixture setup.

Post-write checks confirmed 64 labeled results across the two periods, no evidence
mismatches, no duplicate learner/periods, no active fixture sessions, four distinct
miscue types for every fixture with at least four miscues and no result for the
reserved learner. The data transaction guarded teacher/class scope, roster IDs,
active sessions, existing results and published content; it is audited and atomic.
No schema/auth/scoring rule change. Code rollback leaves test fixtures intact;
subsequent test-data cleanup must target labeled records separately.

Affected: individual report renderer/styles; shared record CSS; teacher import;
coordinator schedule UI/helpers/styles; pure fixture generator; regression scripts;
main worker v108, preserving offline cache/state. Learner worker remains v37.
Validation: print scope/safety, 15/21-column grid parity, imports, all conflicting
period pairs, paused/other-year cases, rendered clear progress, fixture scoring and
record consistency passed. WeasyPrint rendered the actual synthetic summary and
shared percentage table: signature stays on page one and the wide table edges
align. Clean npm ci, both live security audits and full production build passed.
All 75 regression scripts passed; both audits reported zero vulnerabilities.
Next.js compilation, import validation and route generation completed successfully.
No physical Huawei/browser print-driver verification is claimed.

## CRL-2026-11-16.1 — Centered dashboards, background presence and synthetic BoSY fixtures

Date: 16 November 2026, Asia/Manila.

Restores the centered coordinator content width to match its header/navigation,
with a border-box 1228px outer cap and responsive internal scrollers. Teacher home
uses a centered 1280px cap, a balanced three-by-two menu above 720px and two columns
below that breakpoint, with matching loading geometry and equal-height overview.
Overview now places Sections Assigned before Total Learners and Learners Assessed
before BoSY Completed. Full-roster counter definitions remain unchanged.

Live Assessment adds an accessible, busy-guarded Refresh button that replaces the
catalog with the latest server snapshot, including coordinator stop/start changes.
Existing automatic refresh remains. Failed refreshes show a contained retry notice.
Comic Sans/its bundled Comic Neue fallback remain on learner assessment content;
teacher assessment content uses Arial/Helvetica instead.

A hidden browser tab no longer sends an interrupted-presence packet or immediately
opens recovery dialogs. Both teacher and learner HTTP heartbeat fallback continue
while hidden. Page closure, missing verified peer heartbeats and the persistent
60-second genuine-disconnection lease retain their existing recovery/end behavior.
This fixes the explicit visibility-change interruption; browsers or operating
systems that actually suspend networking still require normal reconnection.

Authorized test setup inserted 32 completed, explicitly labeled synthetic BoSY
results: 14 Low Emerging, 14 High Emerging and 4 Reading at Grade Level. The reserved
manual-assessment learner was excluded and remains without a BoSY result. The
insert-only transaction guarded the roster, existing results, inactive sessions and
frozen published content, and recorded a grouped audit event. Post-write validation
confirmed 32 labeled results, zero evidence mismatches, zero duplicate BoSY learners
and zero active synthetic hosts; the 33-person roster remains intact. No learner
identifiers or database write payloads are included in this repository.

The pure synthetic fixture helper creates internally consistent letter/word flags,
passage omissions, comprehension and classification for regression verification; it
does not connect to or seed a database. Dashboard counts, shared printable records,
workbook headers and per-result remarks identify synthetic test data. Existing
scoring rules, authorization, records exports and offline queues are preserved.
Audit event wording identifies the synthetic setup explicitly.

Affected: role layout CSS; teacher overview and live card; teacher/learner presence;
shared record renderer and workbook builder; synthetic fixture generator; regression
scripts; main worker v107 and learner worker v37, both preserving cached offline data.
No schema migration or credential change. Code rollback does not remove synthetic
database results; any later cleanup must target the labeled fixtures separately.

Validation: focused menu/centering, counter order, learner-only font, live refresh,
hidden online HTTP relay, fresh online/offline peer visibility, genuine disconnect
lease and synthetic evidence/classification checks passed. Final clean install,
security audit and full production build passed. All 75 regression scripts passed;
both live audits reported zero vulnerabilities. Next.js compilation, import checks
and route generation succeeded. Physical Huawei/HarmonyOS
background scheduling and tablet-to-tablet pairing have not been verified here.

## CRL-2026-11-15.2 — Teacher overview and shared coordinator assessment records

Date: 15 November 2026, Asia/Manila.

Teacher Overview removes the Latest Learner Update table and its limited preview
selector, including its loading skeleton. Sections Assigned replaces Needs Intervention and sits beside Total
Learners. Learners Assessed replaces Grade Ready directly below Sections Assigned.
Completed-window counts remain. Overview uses the full roster, counts assessed
learners once across timelines, and counts distinct assigned class IDs without
deleted or unassigned entries. Wide layouts stretch Overview and the menu grid to
one vertical extent; tablet/mobile layouts keep the stacked/disclosure behavior.

Coordinator Learner Records now has one school-year selector and a searchable
section directory. Each inserted section shows its assigned teacher and enrolled
count, including unassigned, empty and retained dormant rosters. Checkboxes, Select
all/Deselect all and Export All/Selected Records control exports only. Select all
uses visible search results; an unselected Export All still includes the whole
selected year. Each expanded section reuses the teacher AssessmentRecordViews for
Scoresheet, Class Summary and Class Record, with BoSY/MoSY/EoSY, print and Excel.
Coordinator remarks remain immutable in the UI and all record reads remain under
fresh coordinator authentication and school/year/section checks.

Teacher and coordinator scoresheets add a screen-only View gutter before S/N.
The gutter is removed from printed clones and never added to the Excel workbook;
all 21 original columns, header anchors and merge extents remain unchanged. View
uses the existing formal individual-result panel and its scoped signature/print
renderer. Teacher record details now load from the records tab too. Coordinator
result dialogs deduplicate available timelines and retain frozen historical content.

Custom passage numbers use the original run code and frozen catalog selection,
matching the teacher scoresheet without substituting current content. Unknown
story numbers remain blank rather than defaulting to story 1.

Bulk coordinator exports download one ZIP with a separate official-template Excel
workbook per section and timeline. Each workbook contains Scoresheet, Class Summary
and Class Record, including enrolled-but-unassessed rows. Progress counts completed
workbooks, and failure/cancellation never downloads a partial ZIP. Scoped report
promises are cached only for the selected year/refresh; late requests cannot replace
another scope. Exports refetch each requested section before generation so saved results, remarks
and teacher assignments are current. Per-section Excel exports use the selected timeline. The shared
workbook builder now writes that timeline into the assessment-type header for both
teacher and coordinator exports. Gzip chart decoding falls back to existing pako
when native DecompressionStream is absent, supporting older tablet browsers.

Responsive changes provide a 100vh dialog fallback before 100dvh for older tablet
browsers, bound coordinator/admin content, keep workbook tables in touch
scrollers, enlarge checkbox hit targets and keep the coordinator mobile nav within
the viewport. Worker v106 follows the preserving update path. No schema migration,
credential change, data cleanup or assessment/scoring rule change. Rollback is code
only; existing roster, results, remark writes for teachers and offline queues remain.

Affected: teacher page; shared record renderer/CSS; coordinator directory, record
and result components; school/year directory API query and report data adapter;
shared workbook/export utilities; role layout CSS; worker and regression scripts.

Validation: focused overview, workbook-grid, directory/selection, authorization,
read-only, metric/remarks parity, ZIP success/failure/cancellation, all-timeline
workbook headers and non-native gzip checks passed. Clean npm ci, standalone dependency audit and full npm run build passed.
All 74 regression scripts passed, and both live audits reported zero vulnerabilities.
Next.js production compilation, import validation and route generation succeeded. Optional browser layout execution was blocked
by Chromium's denied socket creation in this environment; no physical HarmonyOS
or Huawei device verification is claimed.

## CRL-2026-11-15.1 — Unified admin Archive and theme-correct section menu

Date: 15 November 2026, Asia/Manila.

Admin Archive now uses one searchable mixed list for school years and reusable
sections. Distinct text/icon badges and edge accents identify each type. The
redundant inner Archive heading and separate deleted-section container are removed.
All item-opening buttons use View Details. Section restoration still calls the
existing authenticated restore action with the same confirmation and server guards.
Details show original-year assignments and immutable learner/results snapshots,
with the existing 25-learner pagination and encrypted section backup download.
Empty years and empty reusable sections open factual empty states. Legacy section
recovery pointers are supported alongside multi-assignment references.

Reproduced the empty-year failure through the actual school-scoping client proxy:
a startYear filter on findMany was incorrectly converted into a unique-only
schoolId_startYear input. Compound identity rewriting now applies only to unique
methods, retaining all extra school/deletion/expiry constraints. Scalar list,
first/count/aggregate/group/bulk filters remain valid and unchanged. This corrects
the cause for populated year details as well. No authorization or RLS changes.

The Create Sections / Assign Sections flyout is portalled outside the admin shell.
Its own dark-theme tokens now follow the document theme immediately, including
surface, text, border and hover/focus colors, without relying on shell inheritance.

Affected files: AdminSchoolArchive JSX and its new CSS module, SystemAdmin CSS,
lib/adminSchoolArchive.js, lib/schoolContext.js, archive and school-role regression
scripts, worker version and assessment build invariant. Prior two-container Archive
presentation from CRL-2026-11-14.2 is superseded. No migration, key changes, cleanup,
assessment rule changes or offline persistence changes. Worker v105 triggers the
usual preserving shell update. Rollback is code-only.

Validation: clean npm ci, standalone audit and complete npm run build passed.
Both live audits reported zero vulnerabilities. All 73 regression scripts passed,
including archive reads through the real scoped client, all unique/non-unique
method shapes, populated/empty/legacy section snapshots, immutable evidence,
mixed-list rendering/search/actions and light/dark flyout token cascade checks.
Next.js production compilation and route generation completed successfully.

## CRL-2026-11-14.2 — Reliable activity details and system admin Archive

Date: 14 November 2026, Asia/Manila.

Coordinator activity details now retain the immutable activity metadata when old
ciphertext cannot be decoded or its historical shape is unsupported, rather than
returning a workspace-wide 500. Valid library revisions and learner evidence keep
their original pagination. A shared Details dialog gives both staff interfaces
consistent labels, actor/date information, structured metadata, loading and retry
states. Closing the dialog or changing filters invalidates pending responses.
System admin retains General, Reading Coordinators and Teachers categories and
its existing scalar-only metadata allowlist. All sign-in aliases are hidden from
the visible feed while underlying security history is preserved.

School Years and Sections now follows Coordinators and Teachers in the admin
sidebar. Named icons avoid missing icons when tabs move. Recovery is renamed
Archive. The Deleted Sections category heading is removed. Admin Archive now
lists deleted school years as well as reusable deleted sections, without changing
existing section restoration. School-year entries open their original retained
section snapshots, with 25-learner pages, basic information, timeline results,
letter/word/question evidence and miscues, plus authorized encrypted section
backup downloads. Reads verify current admin role, school, deleted-year window,
member ownership and expiry. They never substitute records from another year.
School-year deletion copy explicitly says reusable sections remain available and
that learner information/results are retained for that specific school year.
The existing atomic snapshot/deletion implementation remains unchanged.

Affected files: coordinator/access API routes; AdminDashboard, SystemAdminDashboard,
SystemAdminLogs, SchoolYearAssignments and SchoolSections; shared AuditDetailsDialog,
AuditEventDetails and styles; AdminSchoolArchive and lib/adminSchoolArchive.js;
audit labels, platform log filtering, release worker and regression scripts.

Validation: clean npm ci completed; focused authorization, historical-detail,
archive-evidence, pagination and shared-render checks passed. Full npm run build passed, including all 73 assessment/security regression scripts
and Next.js production compilation, route generation and import checks. Both the
standalone and build-gated live audits reported zero vulnerabilities. Public worker moves to v104;
learner-only worker remains unchanged. No database migration, credential changes
or data cleanup. Previously unreadable encrypted detail is reported honestly;
this change does not recreate content encrypted with an unavailable older key.
Rollback is code-only; retained archive snapshots are not rewritten by these reads.

## CRL-2026-11-14.1 — Coordinator reports, activity details and Archive

Date: 14 November 2026, Asia/Manila. Inactive assessment timelines now display
Not Live, superseding the Stopped label from CRL-2026-11-13.6. Exact server-time
restarts, retained future ends, scheduled future activation and single-live rules
remain unchanged.

Coordinator Learner Records shows the current assigned teacher above the enrolled
count. Its individual result dialog and the teacher Conduct Assessment dialog now
share SharedAssessmentResults, the existing evidence layout and the same portrait
individual print renderer. Coordinator reads remain school/year/section scoped,
completed-only and view-only. The result response supplies a validated class/year/
teacher print context and resolves historical passage/questions from the frozen
catalog revision. Missing historical content is identified without hiding saved
scores or inventing a different story/question set.

Teacher and coordinator Analytics now share the same responsive graph, percentage/
count mode, all/pair comparison controls, enlargement and integrated values table.
The shared formal landscape A4 print includes school/year/section, assigned teacher,
a vector comparison graph, exact counts/percentages, unassessed states and a teacher
signature/date block. Count axes use integer ticks. Long content can paginate;
the checked normal example fits one sheet. Individual reports retain portrait.

Remove the Live Assessments monitoring tab, links, component and detailed reader.
Its endpoint returns 410. Retain the internal active-session predicate and editing
lock so removal cannot permit content changes while a learner is being assessed.
Core teacher/learner assessment, pairing, timeline activation and offline recovery
are not retired. Coordinator Recovery is now Archive and opens the learner archive
list directly, with no category chooser or Backups feature. New and legacy backup
and recovery UI entry points return 410. System administrator section Recovery and
its original-year/cross-year preservation rules remain separate and intact.

Archive and group View use a shared search/order/selection toolbar: oldest/latest,
Select all, Deselect all, Download selected/all and Delete selected/all. Metadata
pages are exhausted before enabling all-row operations; signed deletion groups
stay one item even across pages, and single survivors show the learner's name.
Group View has per-learner checkboxes/search/LRN/results. Each result carries its
archive ID so a selected learner cannot be paired with another archive. Actions
use teacher-scoped batches: at most 100 IDs per download and 25 per purge
request to bound transaction time and expose committed progress. A single download remains an
encrypted importable learner JSON; multiple files are bundled in ZIP. Group
member selection downloads/deletes only those selected, not the whole group.

Permanent deletion still requires the signed-in account password. Successful
batches are removed immediately; failures retain the remaining selection and
show accurate partial completion. Refresh cannot race a running archive mutation.
Teacher grouping, encryption, ownership, roster epochs and import preservation
remain enforced. Purge logs identify the actual actor and original teacher.

Logs display short activity phrases and View Details opens a Details overlay with
readable fields, actor name and Manila dates. Coordinator list/totals/detail access
exclude sign-in events before pagination. Security login history remains stored;
other system-administrator history behavior is not weakened. Opaque IDs and raw
encrypted payloads are not dumped into the Details layout.

Authorized archive cleanup completed: permanently purged 165 existing learner
archives and removed their 165 matching recovery copies in one atomic statement,
with a system-maintenance audit entry. A fixed pre-cleanup cutoff protects later
test deletions. Active learners, results and section/year archives were excluded.
The initial maintenance attempt rolled back on a missing audit ID; the corrected
insert supplies an explicit UUID, and only the successful transaction took effect.

Validation: clean npm ci; full assessment regression suite and focused shared-view,
33-member grouping, pagination, owner-batching, search/order, safe-text, integer-axis,
current-teacher print-context and frozen-story checks passed. Exact print CSS was
rendered and inspected with synthetic data as a single A4 landscape sheet.
Final production build and all assessment checks passed; the live security audit
reported zero vulnerabilities. Post-cleanup checks confirmed no learner archives
or matching old recovery copies remain, while active learner and assessment counts
and section/year archives are unchanged.
Affected: coordinator shell/API, shared result/chart CSS/components, archive and
audit view models, print helpers, regression scripts and handoff notes. Worker
v103 updates staff assets. No schema migration or dependency changes.
Rollback: revert the presentation/API changes together. A completed permanent
archive purge cannot be undone through the application; downloaded backups are
not modified. Physical tablet/printer testing was not performed.

## CRL-2026-11-13.6 — Stopped timeline status and current-time restarts

Date: 13 November 2026, Asia/Manila. After Stop, inactive scheduled timelines
show Stopped instead of Paused. A stopped future schedule is also Stopped rather
than Scheduled; armed future schedules remain Scheduled and expired windows
remain Ended. Existing schedulePaused storage is retained without migration.

The clicked Stop or Go live button shows the same spinner and Please wait...
message while its request is pending, including aria-busy. Other timeline cards
keep their own normal labels and are disabled by the existing request lock.
Save dates retains its separate saving feedback.

Immediate activation now saves the trusted server instant as startsAt. This
supersedes reusing the old start on Stop -> Go live. Stop preserves both stored
dates for reference, and restarting preserves the exact future end or an explicitly
open end. An already-live activation cannot move its start, and future scheduled
starts retain automatic activation. An elapsed end remains blocked until edited;
the system does not silently remove a deadline. Revision checks, the shared
mutation lock, one-live-timeline rule across years, school-year restrictions,
database date-alias triggers, content revisions and teacher grants remain intact.

Affected: SchoolAssessmentActivation.jsx, assessmentSchedule.mjs,
schoolAssignments.js, timeline/policy/build regression scripts, public/sw.js and
documentation. Teacher worker is v102. No schema or data migration.
Validation: clean npm ci, zero-vulnerability security audit, full production build
and regression suite. Deterministic tests invoke the real mutation handler for
all three periods, covering server-clock restart, unchanged future end, expired
deadline rollback, open end, revision conflict, live-timeline conflict and redundant
activation. Real card markup is rendered to check Stopped, request-scoped
Please wait... and aria-busy for all periods. The deployed database trigger was
inspected read-only for startsAt/date-alias compatibility and a synthetic timestamp
query verified Manila boundaries. Production timelines were not changed for tests.
Rollback: revert the UI/status/activation changes together; any already restarted
start remains its recorded activation instant and no learner results are changed.

## CRL-2026-11-13.5 — Printable individual learner results

Date: 13 November 2026, Asia/Manila. Add Print individual summary to the saved
learner-result dialog opened from Conduct Assessment. Row actions now appear
View, Start, Delete, preserving their existing permissions and deletion locks.

The selected completed BoSY/MoSY/EoSY report prints in portrait A4 with school,
learner and class identification, saved assessment metrics and reading profile,
remarks, an assigned-teacher printed-name line, blank physical-signature space
and signing date. Supporting pages include saved item judgments, available
historical passage/questions and miscues, including the existing cutoff marker.
Unknown evidence is labeled; stop-rule skips do not appear as failed zeros.
Teacher answer guides are excluded. DOM text nodes prevent HTML interpretation
of names, remarks or imported content. Matching learner/period/record/class/year
and teacher ownership plus fully loaded details are required before printing.

Official DepEd CRLA guidance and a division CRLA consolidated template informed
the format. This is a supporting individual record, not an official submission
template. Research and operation are documented in INDIVIDUAL_CRLA_REPORT.md.
No assessment scoring, auth, roster persistence or synchronization logic changes.
Existing record/analytics prints retain landscape. Teacher worker v101 warms
the updated assets; uncached result details still need connectivity to load.

Affected: app/teacher/page.jsx, lib/individualLearnerReport.mjs,
lib/printRecords.js, public/sw.js, package.json, print/build regressions and docs.
Validation: clean npm ci; audit:security reported zero vulnerabilities; full
production build and assessment suite; synthetic stale-request/ownership/period,
saved-score/stop-rule/missing-value, answer-guide exclusion, signature, HTML-text
safety and action-order checks. A4 PDF render inspected visually, including full
ten-letter/ten-word/100-word/six-question evidence, first-page signature and
printable margins. Physical tablet/printer testing was not performed.
No migration. Rollback: revert these presentation/helper/worker changes together.

## CRL-2026-11-13.4 — Deleted learner groups, backup import and admin section recovery

Date: 13 November 2026, Asia/Manila. Fix the coordinator archive purge ReferenceError,
remove the Classes category, replace deleted-learner Restore with View, group bulk
deletions and import their downloaded backups from Conduct Assessment.

The actual coordinator mutation now imports writeAudit. Previously purge reached
an undeclared audit writer and returned HTTP 500. A regression invokes that exact
handler without ambient globals and checks rollback on an audit failure. The
archive action and coordinator audit share a savepoint-backed transaction under
the school-scoped request connection. Coordinator Archives and teacher Deleted Learners
now show only learner entries, with View, Download and permanent deletion. No
in-app learner Restore controls or destination chooser appear in this workflow.
Password/download failures remain visible inside the active dialog.
Historical class archives remain stored for section recovery; they are not erased
as part of this UI change. Internal legacy restore helpers remain for compatibility
and original section recovery, not exposed in the deleted-learner list.

New multi-learner deletions sign one common group ID into all per-target proofs.
The archive group survives serialized requests, retries and offline synchronization.
Single deletion stays individual. Group views load all available members even at
pagination boundaries; downloads include the full group in an authenticated,
encrypted learner-backup payload. Old individual learner downloads also import.
Prior ungrouped archive rows lack reliable batch intent and are not guessed into
groups. No historical records are merged or deleted by this release.

A narrow archive-dispatch exception allows teachers to import/download/purge
only their own learner backups; class/year operations stay coordinator-managed.
The teacher catalog exposes learner archives only, so View/download can operate
without exposing the retired class category. Dispatcher tests cover import,
download, View, catalog filtering and denial of teacher class-archive purge.
Teacher Import accepts the original learner .json backup online. Imports are
transactional and scoped to the signed-in teacher, current roster epoch and
assigned writable destination class. Same-school-year imports preserve full
assessment evidence; a different year copies identity only. Existing learner
LRNs/names are skipped rather than overwritten. Downloaded encrypted files remain
importable after the on-server archive expires or is purged, until a roster reset.
A bounded 18 MB body allowance is limited to the archive-import API action.

System administrator Recovery is now a main sidebar tab containing deleted reusable
sections. Its original-year section recovery retains learner details and results.
New assignments in any different school year copy learner identity without scores.
The existing 30-day section recovery window and owner/assignment protections remain.

Affected: coordinator and teacher archive UI/API, group signature/archive metadata,
offline pending archive metadata, backup import/class helpers, admin navigation,
section reuse, middleware and new regression workflow. No database migration.
Validation: clean npm ci, full npm run build and all regression checks passed;
live audit reported 0 vulnerabilities. Tests cover real coordinator purge audit dispatch,
33-member View-only grouping, signed group tamper rejection, legacy and group
backups, same/different years, duplicate safety and account/roster/tamper denial.
Rollback: revert release; retain encrypted archives and original encryption key.
Real account deletions/imports and physical tablet testing are not performed here.


## CRL-2026-11-13.3 — Section-scoped deletion and abandoned-session recovery

Date: 13 November 2026, Asia/Manila. A batch left a learner undeleted, hid the
underlying error, and disabled class selection across the entire content area.
Read-only production investigation found an old linked host still marked active,
with all activity outside the 60-second recovery grace. The broad 24-hour host
cleanup did not release this session before the deletion live-session guard.

After signed deletion authorization, the archive transaction now expires only
abandoned linked hosts owned by that teacher and attached to the selected learner
IDs. The grace uses the newest host created/updated and teacher/learner presence
timestamps. Fresh and foreign sessions remain protected. Expiry, archival and
removal are in the same transaction, so an archive failure rolls back all changes.
No learner is deleted or session terminated merely by loading the dashboard.

Single and bulk deletion share the acknowledged queue. Requests retain the
original section and signed roster version across navigation/retries. Transient
HTTP/network/serialization failures have at most three attempts; active-session,
authorization and validation errors are not automatically retried. API errors
retain status/code. Completion counts advance once per processed learner, with
failure names/reasons retained until retry/dismiss. Retry failed reuses each
original signed target; server authorization still runs. Progress remains global.
Only the matching Conduct Assessment enrolled-learners panel is inert while
active. Year/section selection, menu navigation and other panels stay usable.
One deletion batch runs at a time; a second request receives a wait notice.
This supersedes the whole-content lock and unexplained failure count.

Affected: teacher dashboard/API error handling, adminHistory archive transaction,
learnerDeletionRetry helper, teacher worker cache and regression checks. No schema
migration or scoring changes. Validation: clean npm ci, full npm run build and
regression suite passed; live audit reported 0 vulnerabilities.
Tests cover 33 acknowledgements across class navigation, persistent failures and
retry, bounded transient retry versus active-session rejection, fresh/foreign host
protection, archived-record preservation and transaction rollback. Live browser
assessment/deletion with real learner data is not performed automatically.
Rollback: revert release; existing archives, sessions and outbox remain intact.


## CRL-2026-11-13.2 — Learner controls without installed-mode detection

Date: 13 November 2026, Asia/Manila. Huawei Browser Home-screen launches still
showed Install CRL-App Learner while Offline Mode Settings and Exit App were
missing. Earlier UA/display-mode heuristics were insufficient for this device.

The learner assessment workspace no longer mounts an installation CTA. The
retired LearnerInstallButton compatibility export renders nothing, and its
DOM observer/portal have been removed. Installation remains on /install/learner;
manifest identity, start URL, service-worker scope and teacher installation stay
unchanged. The learner toolbar now renders Offline Mode Settings and Exit App
without UA/display-mode gating, including ordinary browser tabs and Huawei
shortcuts that report tab mode. Local connection fallback likewise no longer
requires an installed-mode flag. Existing linked-session, code validity,
reachability, recovery, exit confirmation and assessment guards remain intact.
This supersedes the installed-only toolbar and Huawei UA heuristics. No device
is falsely declared installed. Service-worker cache versions advance, retaining
working offline shells until the complete replacement has been cached.

Affected: learner assessment, learner install compatibility export/shell,
service workers, toolbar/connectivity/install regression fixtures, package
verification command and handoff. No migration or scoring/authentication change.
Validation: clean npm ci; full npm run build and regression suite passed; live
dependency audit reported 0 vulnerabilities. New tests render the actual toolbar for
Huawei, HarmonyOS, generic Android/tablet and desktop UAs without standalone APIs;
actual join tests verify offline fallback without an installed flag.
Limitations: physical Huawei launch testing still required. Existing installations
need an online reopen from the Railway origin to download the new shell. An old
Vercel-origin shortcut has separate origin storage; do not clear saved app data.
Rollback: revert this release; cached sessions/outbox remain preserved.


## CRL-2026-11-13.1 — Assessment typography and acknowledged learner deletion

Date: 13 November 2026, Asia/Manila. Requested Comic Sans for assessment content,
optional deletion reasons, Confirm button, immediate close after password approval,
and truthful deletion progress across teacher tabs and the main menu.

Assessment letters, words, story choices, passage titles/text and comprehension
questions now prefer installed Comic Sans MS / Comic Sans on teacher and learner
screens. Bundle regular/bold Comic Neue under OFL as the explicit fallback for
devices without Microsoft's font; this is a similar font, not an identical copy
of Comic Sans. Both service workers cache the new font assets; cache versions
advance without clearing saved assessments. Administrative typography is retained.

Learner deletion reasons are optional in the dialog and shared online/offline
validation (300-character maximum). Password-derived scoped signed authorization
remains mandatory. Confirm closes the dialog after verification; each bulk target
has its own signed proof and is processed serially to preserve local snapshot
ordering and short server transactions. Count advances only on acknowledgement;
failed items remain selectable for retry. Offline acknowledgements explicitly show
Sync pending. Content is inert until completion, with navigation still available.
Progress is outside the dashboard's conditional/animated content, so it remains
visible across tabs/main menu. Signing out is blocked while deletion is active.
Single deletion also closes immediately and distinguishes pending offline sync.
This supersedes the required-reason dialog and all-at-once bulk progress display.

Affected: teacher dashboard, DeleteLearnersDialog, shared deletion validation,
teacher/learner assessment content, service workers, bundled font/license and
regression checks. No schema migration or scoring/authorization changes.
Validation: clean npm ci, npm run build (full regression suite plus new
acknowledged-progress and font-asset checks), and live audit: 0 vulnerabilities.
FontTools parsed both bundled fonts (303 glyph mappings each).
Limitations: task navigation is supported; closing/reloading the browser does not
resume an online UI queue. Already queued offline mutations retain existing durable
ordered synchronization. Real Huawei tablet visual/offline checks remain necessary.
Rollback: revert this release; keep existing private history encryption settings.


## CRL-2026-11-12.43 — Railway public-origin login and redirect repair

Date: 12 November 2026, Asia/Manila. Correct credentials were rejected with
“This request must come from CRL-App.” before authentication because Railway's
HTTPS edge forwards requests to an HTTP Next.js listener. Middleware now uses
the exact platform-provided RAILWAY_PUBLIC_DOMAIN HTTPS origin for its existing
CSRF comparison and staff sign-in redirects. Non-Railway requests retain their
Next.js origin. Client forwarding headers cannot expand the trusted origin.
Cross-site fetch rejection, cookie-versus-bearer rules, native learner joining,
role/session validation, rate limits and body limits remain enforced.

Affected files: middleware.js, lib/requestOrigin.mjs, the existing actual-middleware
regression in scripts/verify-admin-security.cjs and project handoff notes.
No database migration, credential change or assessment-data change is required.
The currently configured Railway public domain is the canonical staff portal;
changing to a custom domain requires reviewing this canonical-origin setting.
Rollback restores the previous proxy mismatch on Railway; prefer correcting the
public-origin configuration instead of disabling CSRF checks.

Validation: clean npm ci and complete npm run build passed, including all 67
regression scripts and an all-severity audit with zero vulnerabilities. The
production Next.js server with an internal HTTP URL accepted the exact Railway
HTTPS origin through CSRF and rejected a foreign origin; staff redirects used
HTTPS. The local login handler returned 503 as expected without database settings.
Railway inspection independently found no application variables. Existing Vercel
production secrets are not readable through the connected API. Full live login
requires the owner to restore the existing DATABASE_URL, DIRECT_URL, JWT_SECRET,
ADMIN_DATA_ENCRYPTION_KEY, ADMIN_SIGNUP_KEY and ADMIN_ALLOWED_USERNAMES in Railway.
Do not generate replacement encryption keys: existing history requires its original
key. Deployment verification is recorded in the release response.

## CRL-2026-11-11.5–15 — Field-test repair: Huawei PWA, assessment journal, timer, scoresheet and analytics

Date: 11 November 2026, Asia/Manila.

**Huawei MatePad SE 11 / HarmonyOS:** The Learner controls recognize the Huawei
built-in browser and HarmonyOS launch environment when its installed shortcut
does not expose standard PWA display-mode signals. The Install button is hidden
on this Huawei route, while Offline Mode Settings and Exit App are available.
The normal PWA install prompt remains available on other supported browsers.
Physical verification on the exact tablet and Huawei Browser version remains
required; the browser ultimately controls PWA process lifecycle.

**Assessment responses:** The teacher can open Previous item during either
Letter Sounds or Word Recognition, examine the already-marked response and
choose only the opposite scoring button. The originally selected button is
disabled. Correcting a mark replaces the recorded answer at the same item
index, persists independently of stage advancement and does not rewind the
learner's active item. Previous at Word 1 also reaches Letter 10 in teacher
review, so the letter-to-word transition does not prevent a correction. Return to current cancels review. Normal current-item
scoring is disabled during this teacher-only review.

**Reading timer:** The local monotonic passage clock is no longer reset merely
because a late host-session update reports a different start timestamp. The
clock is initialized for a new session and honors paused frozenSeconds.
Error rollback also restores frozenSeconds. A stale host refresh that briefly
omits the passage start no longer resets the visible timer to zero. Affected offline/online recovery,
pause/resume and 120-second cutoff flows retain their existing controls.

**Scoresheet:** A combined minutes:seconds cell had been written under Mins
and WPM was incorrectly displaced under Secs. The English scoresheet now has
the template's 21 exact physical columns, with integer minutes and remainder
seconds (0–59). The unsupported extra comprehension-percentage cell was
removed from the onscreen row, not from original assessment data. Server and
offline Excel exports round seconds to integer and cap at the two-minute
CRLA window. Existing records are displayed using corrected formatting without
rewriting their raw stored timing values.

**Offline-to-cloud synchronization:** An outbox item recorded before an
assessment completed re-reads the durable local host status at sync time. This
prevents a completed run from repeatedly displaying a stale Word 10 popup
without discarding unsynchronized data. Previously persisted letter and word
answers can be acknowledged idempotently by the server after their host has
ended, eliminating stuck retry loops caused by 404 for identical old answers. On
an ordinary 404, the replay worker makes one persist-only verification
request without changing the normal stage-by-stage offline replay protocol.
A mismatched or absent completed answer returns a review-required conflict
rather than silently changing saved scores. Non-network errors are logged
and surfaced as actionable blocked sync; transient disconnections preserve
the local outbox and retry. Successful cloud acknowledgment is still required
before results are available on another device signed in to the same account.
Sync cannot copy data while every connection to the server is unavailable.

**Teacher and Reading Coordinator analytics:** Both interfaces can print a
reading-profile distribution table for BoSY, MoSY and EoSY with completed
counts and percentages. The coordinator's Main page gains a read-only
Analytics tab alongside Assessment, Records, and Assessment Contents, with
school-year/section selection. It uses the existing authorized coordinator
records API and does not provide modification controls.

**Deletion feedback:** Failed automatic background dashboard refreshes no
longer emit unrelated red deletion-like toasts. Explicit manual refresh
errors and actual add/delete failures remain visible.

Regression checks: all existing mandatory `npm run build` gates, including
the scoresheet grid alignment verifier, assessment state tests, Excel export,
offline sync, and security checks, must pass on Vercel preview before
promotion to production. This release updates the parser-level sync
invariant test to recognize an explicit catch argument, preserving its
stop-on-error and mutation-order guarantee.

Files: app/learner/LearnerAssessmentPage.jsx,
app/learner/LearnerInstallButton.jsx,
app/components/OfflineRuntime.jsx,
app/teacher/assessment/AssessmentClient.jsx,
app/teacher/page.jsx, components/AssessmentRecordViews.jsx,
components/CoordinatorConsole.jsx, components/CoordinatorAnalytics.jsx,
app/api/assessment/route.js, app/api/reports/excel/route.js,
lib/offlineExcelExport.js, lib/printAnalytics.js,
scripts/verify-assessment-build.js, docs/CHANGELOG.md.

No database schema migrations or retroactive deletion of stored learner
assessment data. Rollback by reverting this release's Git commits; review any
still-unsynchronized local journals before clearing browser storage.


## CRL-2026-11-11.4 — Last-miscue cutoff floor and unobtrusive assessment synchronization

Date: 11 November 2026, Asia/Manila.

At the 120-second passage limit, the teacher can select the Last Word Read
only at or after the furthest word carrying an actual recorded passage
miscue. For example, if the furthest miscue is word 58, positions 1–57
are disabled and dimmed; positions 58–100 remain selectable. The same
rule applies to any last-miscued word, including either endpoint of a
Reversion pair. Without recorded miscues, words 1–100 are valid.
The teacher-facing selection hint states the earliest permissible word.
Both the word-click callback and finishPassageReading confirm handler
independently enforce the rule so a stale recovered selection cannot
bypass it. This restriction applies only to the time-expired Last Word
Read stage, not ordinary passage miscue marking or earlier reviewing.
The durable purple Last Word Read annotation in final review remains
separate from genuine incorrect-word miscues, protecting CRLA accuracy,
WPM, timer, stop-rule logic, and online/offline scoring evidence.

The teacher dashboard's bottom-right green synchronization prompt
now provides a Minimize button and an accessible compact Expand control.
The minimized pill contains only sync status and count, not learner
details, and does not cover the main teacher workspace.

When the server or the offline runtime successfully acknowledges Final
Save of an assessment, that run's routine background queue progress and
success notifications become silent on the teacher dashboard. The
quiet-run event fires only after confirmation of a successful final
save and is retained within the current tab. Offline replay also derives
the quiet status from the durably completed local host, including after
a page reload. Syncing itself is never stopped, the mutation order is
unchanged, and unrelated edits still show ordinary progress. If the
sync is blocked and teacher action is required, a visible Sync needs
attention warning is deliberately retained so unsynchronized data does
not become stranded. This does not conceal unrelated failed mutations.

Regression coverage: scripts/verify-assessment-build.js exercises
the actual teacher passage word-click handler, the 58th-word example,
reversion bounds, timeout confirmation guards, and unchanged miscue
annotation evidence. scripts/verify-passage-timeout.cjs exercises real
finish callback rules, bounded positions and unchanged offline scoring
payloads. scripts/verify-sync-prompt-scope.cjs tests the full/minimized
responsive prompt, teacher-only scope, completed online/offline sync
silencing, unrelated sync visibility and blocked-action warnings.
Existing build, pairing, scoring, offline, privacy and security gates
remain mandatory. Tablet-to-tablet assessment verification remains
a necessary follow-up in the target school environment.

Files: lib/passageCutoff.mjs,
app/teacher/assessment/AssessmentClient.jsx,
app/components/OfflineRuntime.jsx,
app/components/OfflineSyncPrompt.jsx,
scripts/verify-assessment-build.js,
scripts/verify-passage-timeout.cjs,
scripts/verify-sync-prompt-scope.cjs,
docs/CHANGELOG.md and docs/PROJECT_HANDOFF.md.

No database schema migration, saved assessment rewrite, learner
identification change or sync-payload mutation required.
Rollback: revert this release commit; the assessment outbox and existing
results remain intact.

## CRL-2026-11-11.3 — No reconnect after completion; timed last-word evidence in results

Date: 11 November 2026, Asia/Manila.

Corrected the unsolicited "Reconnect the learner" dialog over the
teacher's final results overlay after a learner finishes the assessment
and automatically returns to their code-entry page. The visibilitychange
listener previously set recoveryNeedsLearner on every hidden teacher tab,
even if the run had already reached teacher_review, terminated, completed
or ended. Online presence pings, local presence checks, pagehide
interruption signals, late acknowledgement callbacks, and the rendered
overlay/inert guard now respect the same terminal-session policy.
The recovery state is cleared on transition to a terminal stage.

This applies to a full BoSY/MoSY/EoSY assessment following learner
experience rating, zero letter-sound score with early stop at Task 1,
and a low Part 1 total triggering a stop before story selection.
The learner's intentional return to the start screen is not an
interruption. Active letter, word, story, passage, comprehension, and
learner-experience stages still require fresh learner presence; actual
disconnections continue to pause the timer and offer recovery.
Do not suppress genuine live-session reconnects.

At a real 120-second Passage Reading cutoff, the confirmed last word
read is now displayed as one purple "Last Word Read" marker alongside
miscue annotations in the teacher's final assessment review, including
the highlighted passage and list, and the marker is included in the
visible annotation count. The same word can independently retain its
genuine reading miscue. The review also displays the exact selected
word/position and prefers the current run's saved timer/word position
over lagging cloud data when available. The marker is derived from the
existing durable timer_seconds and words_read fields, including
offline replay. It is not inserted as an incorrect-word miscue into
the database: CRLA reading accuracy still counts real reading errors,
not an extra fabricated mistake at the cutoff. No marker is shown
before 120 seconds or without a valid selected word.

Regression coverage: scripts/verify-assessment-recovery.cjs executes
the actual teacher presence/visibility callbacks for active runs, final
review, both early-stop cases, completed and ended sessions and checks
that late disconnects cannot cover results. scripts/verify-passage-timeout.cjs
tests cutoff marker formation at valid/invalid positions and unchanged
misread-word scoring journal/outbox. scripts/verify-assessment-build.js
tests the actual final review miscue assembly, mixed observations and
cutoff priority with full preservation of the existing assessment flow.
Release requires successful npm ci, audit:security, regression suite
and Vercel build. Physical tablet-to-tablet checks remain necessary.

Files: lib/assessmentRecovery.mjs, lib/passageCutoff.mjs,
app/teacher/assessment/AssessmentClient.jsx,
scripts/verify-assessment-recovery.cjs,
scripts/verify-passage-timeout.cjs,
scripts/verify-assessment-build.js, docs/CHANGELOG.md,
docs/PROJECT_HANDOFF.md.

No database migration, learner history rewrite, threshold change,
answer-guide exposure or offline queue schema change. Rollback: revert
this release commit. The cutoff marker can be reconstructed from
existing data without retaining a new stored miscue type.

## CRL-2026-11-11.2 — Teacher passage miscue tap/hotkey recovery and final story accuracy

Date: 11 November 2026, Asia/Manila.

Fixed the reported Passage Reading defect where neither a normal word tap
opened the miscue selection dialog nor a hotkey-armed word tap applied
an observation. The memoized passage-word click callback referenced
secondsOverride and wordsOverride, which exist only in the separate
finishPassageReading callback. A ReferenceError occurred before any
word selection or hotkey action. Removed the invalid cross-callback
guard. The existing passage finalization guard is retained, along with
the 120-second last-word workflow, post-timer miscue review, one-click
miscue recording, Substitution input, and Reversion second-word picker.

Fixed the final assessment review's passage annotation source: it now
resolves the exact coordinator-published story text from the selected
assessment's frozen catalogue (preferring the complete assessment
content over a lean story-choice list). Only the two known original
stories use their old hard-coded passage as backward-compatibility
fallback. Custom or MoSY/EoSY stories without saved passage text are
never silently shown as Para the Parrot.
The final review also displays the current run's authoritative local
miscue journal, including an explicitly cleared list, ahead of delayed
server metrics. If the current run has no known local miscue journal,
restored server evidence remains available. This aligns the overlay
with the exact miscue snapshot submitted by Final Save. The live teacher passage
resolves that same source when a current-content packet is temporarily
empty or is a story-choice placeholder.

Automated regression additions exercise the actual passage-word onClick
body, rather than merely checking a string: normal tap opens drawer,
numbered hotkey marks the correct word, Substitution opens its
optional field, Reversion opens its pair picker, existing annotations
are protected, the frozen 120-second review accepts miscues and
last-word selection, and a finalizing click does nothing. The actual
keyboard listener is also executed for arm/toggle and input-field
protection. Further executed checks cover local miscue additions/removals,
old server evidence, and previous-run isolation. Three synthetic
BoSY/MoSY/EoSY edited stories verify the
final results use their exact passage rather than a default. Build
checks also preserve the six comprehension questions, transition to
learner experience rating, the final teacher review, and recorded
question/miscue journals. The existing verification suite continues
to cover persistence, scoring, authentication, and offline failover.

Files: app/teacher/assessment/AssessmentClient.jsx,
scripts/verify-assessment-build.js, docs/CHANGELOG.md,
docs/PROJECT_HANDOFF.md.

No migrations, live learner data changes, answer-guide exposure, scoring
rule changes, timer threshold changes, or background queue changes.
Rollback: revert this release commit; no database rollback required.
The automated gates cannot substitute for a complete, physically
observed two-device assessment on the target tablets and Wi-Fi.

## CRL-2026-11-11.1 — Published story passage continuity across online and offline assessments

Date: 11 November 2026, Asia/Manila.

Fixed a severe teacher-side assessment interruption at Story Choice:
an online-started BoSY assessment could complete Letter Sounds and Word
Reading, but clicking Para the Parrot returned "That story passage is not
available offline." The coordinator's frozen published revision already
contained the complete passage and six comprehension guides. The online
teacher UI inferred a story's availability from its text, whereas the
server's immutable-revision response did not include the optional
"available" field. The IndexedDB mirror retained that response and the
offline fallback mistakenly rejected the passage whenever a transient
request timeout caused locally continued operation.

The server continues to return the exact immutable coordinator revision,
without adding a derived field to its saved story rows. The online teacher
UI and the cached host mirror derive story availability independently from
the actual saved passage text. The shared story resolver
uses the exact published id first, supports the existing one-based
position fallback, rejects missing passages, and never replaces a
coordinator passage with a fabricated default. The offline runtime
accepts a story with nonblank saved text even when an old mirrored run
omits the optional flag or contains a stale false value. New online
runs save a normalized, fully selected run catalogue to IndexedDB, with
letter order, word order, story titles, actual passage text, and stored
comprehension guides unchanged. The learner still receives only
learner-safe content; teacher-only possible answers remain private.

The repair applies to BoSY, MoSY and EoSY, fixed and random selections,
both default stories and coordinator-added/custom stories, and online
sessions that later fall back to the locally retained snapshot. It does
not modify scoring, early-stop thresholds, timer rules, teacher-owned
learner records, published versions, assessment history, offline sync
queue semantics, or existing user data. No database migration needed.


The learner's passage lookup also prefers complete frozen assessment content
over a title-only story-choice payload and falls back only to the confirmed
current passage for the passage stage. Missing text is never fabricated.
The learner's displayed story availability is derived from its actual text.
Teacher-only possible answers remain filtered from learner responses.

Regression: scripts/verify-content-selection.mjs additionally executes
the frozen-revision content getter and offline story-selection branch
with synthetic 100-word passages for each of the three periods. It checks
letter and word identity, the two stories' actual texts, all six
teacher question guides, the missing/stale availability flag, invalid
empty passages, and unchanged frozen source content. The existing
npm run build gate also includes the full assessment regression suite
and live security audit. Hardware tablet-to-tablet connectivity must
still be validated in actual school tests.

Files: lib/assessmentContent.js, app/api/assessment/route.js,
app/components/OfflineRuntime.jsx, scripts/verify-content-selection.mjs,
docs/CHANGELOG.md, docs/PROJECT_HANDOFF.md.

Rollback: revert this release commit, preserving the stored learner and
assessment evidence. No schema or data rollback required.

## CRL-2026-11-10.12 — Coordinator Learner Records dropdowns and accurate empty states

Date: 10 November 2026, Asia/Manila.

Reading Coordinator > Learner Records: the School year and Section
placeholder labels remain visible in the closed dropdown before a choice
but cannot be picked from the opened menu. Choosing a school year with
zero inserted sections immediately explains that no sections have been
assigned; the Section control remains disabled. With available sections,
the page prompts for a section until a real section is chosen.

The selected section now distinguishes the authoritative teacher
assignment from the historical owner of retained learner rows:
- No assigned teacher and no learners: explain that neither exists yet.
- Assigned teacher but no learners: identify the assigned teacher and
  explain that no learners have been enrolled.
- Learners but no assigned teacher: show a clear informational notice
  above the existing searchable, filterable, read-only learner roster.
  The Teacher column shows no active assignment, not a former owner.
- Assigned teacher and learners: retain the complete read-only roster
  and individual BoSY/MoSY/EoSY assessment result overlays.

The coordinator's server-side queries still require an active section
insertion in the chosen year, the authenticated school's ownership, and
completed-only assessment results. The backend uses ClassSection.unassignedAt
as the current assignment signal and does not alter or transfer learner
ownership, existing results, assessment rules, offline sync, or any
teacher-managed actions. Selection changes reset filters to avoid stale
empty tables. No database schema migration is needed.

Validation coverage: expanded scripts/verify-coordinator-learner-records.cjs
to exercise assigned/unassigned sections with and without learner records,
the non-pickable placeholders, year-without-section prompt, and retained
read-only API behavior. All existing build and security gates remain
mandatory before release. Only source and synthetic test fixtures are
changed; no production learner data is queried or modified.

Files: components/CoordinatorLearnerRecords.jsx,
components/Coordinator.module.css, lib/coordinatorAdmin.js,
scripts/verify-coordinator-learner-records.cjs, docs/CHANGELOG.md,
docs/PROJECT_HANDOFF.md.
Rollback: revert this release commit; no data or schema rollback required.

## CRL-2026-11-10.11 — Live schedule editing lock and Coordinator Learner Records

Date: 10 November 2026, Asia/Manila.

Reading Coordinator Assessment: Edit schedule is disabled while the
selected timeline is actually live. Coordinators must press Stop before
editing or clearing the schedule. The server rejects a schedule mutation
for a currently live period with a 409 conflict, guarding against stale
browser tabs or direct requests, while keeping valid saved-but-stopped
and future-armed scheduling behavior. The Clear Schedule secondary
confirmation is now a single sentence: "Are you sure you want to clear
this schedule?" The existing Cancel and Clear Schedule actions remain.

Reading Coordinator Main > Records: replaces the teacher-first "Teacher
records" directory with "Learner Records". School year and section
selectors are visible initially, with a descriptive empty-state container
until both have been chosen. Sections are offered only when they are
inserted in the selected active school year. Once selected, a read-only
list shows all learner enrollments in that section across its
teacher-owned class rows, including unassigned class sections, with
LRN, name, sex, owning teacher, and completed BoSY/MoSY/EoSY indicators.
Search by name or LRN and filter by sex, timeline, assessed status and
sort order. No Add, Import, Delete, Start Assessment or editing controls
are available in this Coordinator interface.

An individual View action opens a read-only per-learner overlay with
BoSY/MoSY/EoSY selection and the actual completed assessment's recorded
letter-sound and word responses, passage miscue type and index,
comprehension result by question index, stored reading metrics, profile,
story title and remarks where present. Missing results remain explicitly
Not assessed. Original question text and exact passage word content are
not fabricated when only their indices are stored in the evidence. All
displayed metrics come directly from recorded session evidence rather
than generated placeholder scores.

New coordinator_learner_records and coordinator_learner_result GET actions
validate the school year, section inclusion, owning school and learner
membership before reading data. They only return completed evidence and
do not expose write actions. The query uses the existing school-scoped
session access and includes a defensive explicit school filter. No
database migration or changes to teacher records or learner ownership.

The build regression suite now validates the Prisma-generated relation
selection, school/year/section scoping, completed-only result filtering,
detail evidence, read-only interface, and live-schedule server guard.
Existing assessment and offline validations remain required by CI.

Files: lib/coordinatorAdmin.js, lib/schoolAssignments.js,
components/CoordinatorConsole.jsx,
components/CoordinatorLearnerRecords.jsx,
components/SchoolAssessmentActivation.jsx,
components/Coordinator.module.css,
scripts/verify-coordinator-learner-records.cjs,
package.json, docs/CHANGELOG.md and docs/PROJECT_HANDOFF.md.
Release via passing GitHub dependency installation, security audit,
full tests, Next.js build and Vercel preview before production merge.

## CRL-2026-11-10.10 — Stop-date first editing and isolated Go live loading

Date: 10 November 2026, Asia/Manila.

When a Reading Coordinator edits a timeline whose start date was already
saved but whose stop date has not been selected, the calendar opens with
Stop date selected, not Start date. A new unsaved timeline still opens
with Start date selected. The start and stop header controls can be
selected independently. In Start date mode, clicking the already selected
start day is disabled and must not automatically switch to Stop date.
A genuinely different eligible start day can be chosen and may then
switch to Stop date. In Stop date mode, the selected start day and all
earlier days are blocked; only a later eligible calendar day can be
chosen. Existing server-side timestamp and school-year validation,
cross-timeline reservations, and saved schedules are unchanged.

On Go live, the button that initiated activation alone displays a
circular loading indicator and "Please wait" while its request is
pending. All other timeline buttons retain their normal labels rather
than simultaneously displaying "Saving…". Existing global prevention
of concurrent conflicting actions remains intact; active timeline state
still comes only from the server. A scoped, semantic loading state is
announced to assistive technology, with reduced-motion styling.

The mandatory assessment regressions test the exact selected-day and
stop-day restrictions, initial field handling, per-period request state,
spinner/reduced-motion CSS and unchanged scheduling rules. Synthetic
responsive browser QA additionally covers a saved start-only calendar
edit, deliberate start changes, and just-one-button activation feedback.
No schema migration, dependency, server validation, scoring, learner
records, teacher assignment, offline recovery or sync changes.

Files: components/TimelineCalendar.jsx,
components/SchoolAssessmentActivation.jsx,
components/Coordinator.module.css, lib/assessmentSchedule.mjs,
scripts/verify-assessment-schedules.cjs,
scripts/verify-timeline-schedule-browser.cjs,
docs/CHANGELOG.md and docs/PROJECT_HANDOFF.md.
Release requires clean GitHub install, security audit, full regressions,
Next.js production build, READY Vercel preview, followed by matching
post-merge production commit and runtime status checks.

## CRL-2026-11-10.9 — Fix adding a stop date to a start-only schedule

Date: 10 November 2026, Asia/Manila.

Production Coordinator > Assessment "Edit start/stop dates" failed with a
generic recovery-safe error when adding a stop date to an existing
start-only BoSY schedule. The Vercel runtime error group reported
PrismaClientUnknownRequestError on coordinator POST requests. A scoped,
ROLLBACK-only Supabase reproduction identified the underlying Postgres
SQLSTATE 23514 in crl_private.sync_assessment_schedule_state():
an exact-time edit sent starts_on=NULL while starts_at was unchanged.
The BEFORE UPDATE trigger interprets that combination as a legacy date
field change, sets starts_at=NULL, then rejects the invalid start.
The failed transaction did not overwrite existing schedule or results.

The service now *omits* startsOn and endsOn from the Prisma update for
exact-time schedules instead of explicitly assigning null. The database
trigger derives both date-only fields from startsAt and endsAt. Legacy
date-only schedule requests still provide startsOn/endsOn exactly as before.

The mandatory assessment regression now covers save start without stop,
edit to add stop, edit the stop date again, and remove the stop while
retaining the original start and paused state. It asserts that exact-time
updates never include the trigger-managed date-only columns. These checks
catch the previous invalid Prisma write shape in CI.

The real database's add/change/remove-stop sequence was also validated
under the application's school-scoped role in one ROLLBACK-only transaction.
All three stages succeeded, and the underlying live BoSY schedule remains
unchanged. No migration, destructive reset, dependency change, assessment
scoring change, teacher assignment change or offline behavior change.

Affected files: lib/schoolAssignments.js,
scripts/verify-assessment-schedules.cjs, docs/CHANGELOG.md and
docs/PROJECT_HANDOFF.md. Release only after GitHub clean install,
security audit, full regression and production build, passing Vercel
preview, and matching production commit with READY domain assignment.
An authenticated live browser save is a separate final check.

## CRL-2026-11-10.8 — Show Edit schedule immediately after saving

Date: 10 November 2026, Asia/Manila.

The Reading Coordinator Assessment tab incorrectly continued to display
Set schedule after saving a timeline unless the timeline had been activated.
The label is now based on saved schedule state instead of live/armed state.
Immediately after saving valid dates, Set schedule changes to Edit schedule,
even before Go live is pressed. It stays Edit schedule after Stop so the
saved dates can be adjusted. Only clearing the schedule returns the
action to Set schedule.

The scheduling dialog title follows the same saved-schedule state, so
already-saved, paused or stopped schedules open Edit start/stop dates.
The Go live/Stop button and all activation, date-reservation, conflict,
school-year and Clear Schedule confirmation logic remain unchanged.

Updated mandatory scheduling assertions and browser QA verify the label
before Go live, while armed, after Stop, and after clearing. No data
migration, API, security, scoring or offline code changes are required.

Files: components/SchoolAssessmentActivation.jsx,
scripts/verify-assessment-schedules.cjs,
scripts/verify-timeline-schedule-browser.cjs,
docs/CHANGELOG.md and docs/PROJECT_HANDOFF.md.
Release is gated on GitHub Node 24 clean install, security audit,
full assessment regressions, production build, and READY Vercel preview,
followed by matching post-merge production commit checks.

## CRL-2026-11-10.7 — Reserved-day timeline defaults and Stop controls

Date: 10 November 2026, Asia/Manila.

The Reading Coordinator assessment calendar previously initialized every
unscheduled timeline to the current Philippine date even when BoSY or MoSY
already reserved that day. New timeline dates are now suggested by
nextTimelineStartDay(): use the later of today and the day after each
earlier scheduled period's inclusive stop date; also respect the start of
any later period. The suggestion is limited to the selected school-year
range. An earlier open-ended period reserves all following days until it
receives a stop date, so no unsafe default is selected. Cross-school-year
rows do not constrain one another.

When BoSY runs November 10–25 in SY 2026–2027, MoSY now defaults to
November 26. If MoSY then runs through December 12, EoSY defaults to
December 13. Start dates, stop dates, and days between are mutually
reserved across the same school year, with existing server-side
overlap and order guards unchanged. The calendar opens on the suggested
month and renders disabled reserved days in pale green (BoSY), pale
yellow (MoSY), or pale purple (EoSY), in both themes.

An armed future timeline or a currently live timeline presents Edit
schedule; after Stop it presents Set schedule. The former Pause action is
labeled Stop and uses a deep, accessible red surface. Saving schedules
and the one-live-per-school safeguard still work as before. The calendar
Clear action is now labeled Clear Schedule. It opens a second explicit
Clear schedule? confirmation with Cancel and Clear Schedule controls.
Cancel does not mutate anything. Clearing preserves the existing
manual-live semantics and completed assessment records.

Exact-time schedule updates clear obsolete legacy starts_on/ends_on values,
preventing stale date-only endpoints from overriding the actual timestamps.
The calendar range helper still recognizes legacy inclusive stop boundaries
from old imported date-only records. There is no database migration or
bulk data modification.

Updated mandatory timeline tests check the Nov 26 and subsequent defaults,
reserved start/end/intermediate days, year boundaries, open-ended periods,
cross-year independence, exact-time versus legacy endpoints, button and
confirmation labels, and pale disabled-range styling. Optional browser
QA was updated to cover the new controls and a reserved-day default.
Preserve assessment content, learner scoring, sync, ownership and recovery.

Affected files: components/SchoolAssessmentActivation.jsx,
components/TimelineCalendar.jsx, components/Coordinator.module.css,
lib/assessmentSchedule.mjs, lib/schoolAssignments.js,
scripts/verify-assessment-schedules.cjs,
scripts/verify-timeline-schedule-browser.cjs,
docs/CHANGELOG.md and docs/PROJECT_HANDOFF.md.

Release only after a passing full GitHub assessment/security/build suite
and a matching Vercel preview. Verify production's commit, ready state,
live aliases and runtime errors. Do not describe a build as proof of a
live authenticated end-to-end click-through.

## CRL-2026-11-10.6 — Fix Prisma validation blocking section removal and teacher assignment

Date: 10 November 2026, Asia/Manila.

Production Vercel error grouping showed the true shared cause of the
Administrator School Years and Sections failures: both remove_section and
assign_section raised PrismaClientValidationError before executing a mutation.
The schoolSection.findFirst() query in assignSchoolSection() incorrectly
requested archivedAt:true inside classes.include. archivedAt is a scalar
column on ClassSection, not a relation, and is already included by Prisma's
default scalar selection. Prisma rejected the entire nested include query.
Since removeSchoolSectionFromYear() delegates to assignSchoolSection(), this
invalid read blocked section removal and teacher assignment/unassignment
even for a school-year inclusion without a teacher or active host.

Remove only the invalid archivedAt:true nested include entry. Keep the valid
schoolYear relation and _count.learners selection, all existing transaction
and security boundaries, school-year inclusion management, active-assessment
protection, and retained class/learner/result evidence. No data rows, schema,
dependencies, API permissions, UI labels, roster propagation, or assessment
scoring are changed.

Strengthen the mandatory school-management regression to validate the actual
schoolSection.findFirst() nested Prisma include/select arguments against the
Prisma-generated DMMF. Verify a scalar in include is rejected by the
regression guard, and require the production query used by Remove and Assign
to pass the same guard. This prevents mocks from silently accepting invalid
Prisma query shapes, which caused the previous regression to pass while the
real app failed.

The production school-section inclusion/assignment state was checked
read-only before the change, without learner names or identifiers. A
rollback-only scoped Supabase trial confirmed creation of a section
assignment, its subsequent unassignment, and removal of the year inclusion
under the application's school role. A follow-up query confirmed that
all synthetic records were rolled back and the original insertion remained. No migration is required.

Affected files: lib/schoolAssignments.js,
scripts/verify-school-management-fixes.cjs, docs/CHANGELOG.md and
docs/PROJECT_HANDOFF.md. Validate with clean npm ci, all-severity dependency
audit, the complete assessment suite and Next.js build; require a passing
Vercel preview before merge and verify the exact production Git SHA and
runtime status after merging. A production deployment does not prove an
authenticated UI session was manually click-tested.

## CRL-2026-11-10.5 — Remove the section menu's rounded square

Date: 10 November 2026, Asia/Manila.

The Administrator School Years and Sections menu still displayed a rounded
square around its three vertical dots. Although .sectionMenuButton specified
a transparent background and no border, the shared .panel button selector
has higher specificity and restored a background, padding, border, minimum
height and rounded corners.

The menu style now uses the narrowly scoped .panel .sectionMenuButton selector
after the shared rule, so only this menu button overrides its border,
background, radius, padding and shadow. Its hover and expanded states stay
transparent, while the three-dot SVG, click behavior, accessible label, menu
popout and visible keyboard focus are retained. No other buttons are changed.

The existing mandatory school-management regression now verifies the stronger
selector, its order after the generic panel-button rule, and transparent
hover/expanded styling. The optional browser QA already checks that the
computed section-menu border is zero and the three dots remain visible.
No database schema, records, endpoints, dependencies, assessment, or offline
functionality is modified.

Affected files: components/Coordinator.module.css,
scripts/verify-school-management-fixes.cjs, docs/CHANGELOG.md and
docs/PROJECT_HANDOFF.md. Release requires a passing GitHub clean install,
all-severity security audit, regression suite, production build, and Vercel
preview and production checks.

## CRL-2026-11-10.4 — School-year management reliability and teacher unassignment

Date: 10 November 2026, Asia/Manila.

The Administrator School Years and Sections screen displayed a boxed horizontal
three-dot menu and a generic "Unable to complete this school request" notice
for failed operations. Production Vercel logs identified a secondary
ReferenceError ("body is not defined") in the /api/access error handler,
which masked the original operation error and turned actionable validation
failures into a generic 503 response.

The POST handler now retains the request action outside the try block and
reports the original bounded validation status/message without leaking private
error details. Unknown internal errors remain sanitized and are logged with a
bounded action, name, code and message for diagnosis.

A distinct teacher Unassign control is restored below an assigned-teacher
selector, with confirmation and a clear retention notice. Unassign sets only
the existing class section's unassigned_at with the established locked host
guard, preserves school-year insertion, and leaves learner/result/host evidence
untouched. Repeated unassign requests are idempotent; invalid role, missing
inclusion or active linked assessment remain protected. Remove from school
year remains a separate operation that hides the year insertion without
deleting historic class records. The resulting audit events distinguish
section.teacher_unassigned from section.removed_from_year.

The section-name menu icon is now three vertically stacked solid dots,
slightly heavier, without a rounded-square border or active/hover fill.
Keyboard focus remains visible. Popout Remove, assignment selection, school
year creation/deletion and recovery controls are retained.

A regression script exercises the separate unassign/remove flows, current
host-session guard, idempotence, preserved inclusion, teacher role denial,
truthful route errors for removal, unassign and school-year deletion, and
menu markup/styles. It is part of the normal npm run build verification.
The optional browser QA was updated to check the unassign/reassign flow,
result retention and new no-square vertical-dot appearance.

Read-only inspection and explicit ROLLBACK-only Supabase trials validated:
removing a school-year insertion plus writing its audit; marking an
empty school-year hierarchy deleted under the scoped DB role; and a
synthetic teacher-unassignment atomic update. Each rollback was confirmed
to leave the original data unchanged. These are scoped SQL checks, not
a claim that every authenticated production scenario was click-tested.

Affected files: app/api/access/route.js, lib/schoolAssignments.js,
components/SchoolYearAssignments.jsx, components/Coordinator.module.css,
scripts/verify-school-management-fixes.cjs,
scripts/verify-reusable-sections-browser.cjs, package.json,
docs/CHANGELOG.md and docs/PROJECT_HANDOFF.md.

No schema migration, dependencies, credentials, assessment scoring, learner
roster transfer or offline-sync modifications. Production release is gated
on zero-vulnerability npm audit, full assessment regression suite, GitHub
build and Vercel preview. If necessary, rollback these scoped application
changes while retaining audit and learner evidence.

## CRL-2026-11-10.3 — Reset stale, inactive timeline start dates

Date: 10 November 2026, Asia/Manila.

The Reading Coordinator Assessment tab could still show the start timestamp
of an old manual BoSY activation even after that assessment was paused and
its schedule was cleared. The affected school/year/BoSY record was verified
in Supabase as inactive with schedule_enabled=false, and its obsolete
starts_at timestamp was reset to null using an exact-row, inactive-only
guard. The update returned the same record with starts_at=null.

The coordinator timeline card now shows "Not set" for inactive, unscheduled
start/end fields, even when a historical manual timestamp still exists.
Opening Set schedule ignores timestamps and date-only fields unless there is
a currently enabled schedule, and defaults to the current Philippine day/time
at overlay opening. Saved schedules still prefill their actual scheduled
instants, and genuinely live manual assessments may still display their
active start. No learner result, score, class roster, or audit record is
modified by the interface fix.

Relevant regression assertions guard the stale-date display, dialog prefill,
and Philippine time default. Existing schedule-first activation, optional
end, single-live, overlap, school-year, offline, and pause logic are retained.
No schema migration or dependency changes are required.

Affected repository files: components/SchoolAssessmentActivation.jsx,
scripts/verify-assessment-schedules.cjs, docs/CHANGELOG.md,
docs/PROJECT_HANDOFF.md. The single Supabase data correction was done
separately with guarded SQL and verified.

Release gate: clean Node 24 install, security audit, all assessment
regressions, Next.js production build, Vercel preview and production status.

## CRL-2026-11-10.2 — Schedule before activating a Reading Coordinator timeline

Date: 10 November 2026, Asia/Manila.

Adviser-requested adjustment to the Reading Coordinator's Main > Assessment
timeline cards. Their action buttons now sit in one horizontal row, with
Set schedule on the left and Go live on the right. Go live is unavailable
until the coordinator has saved a valid schedule. The scheduling dialog
defaults the start day and time to the current Philippine date/time when it
falls inside the selected school year, so a coordinator may save immediately
without choosing a stop date or stop time. The stop-time selector remains
optional and is disabled until a stop date is chosen.

Saving a new schedule records it as inactive rather than automatically
going live. Pressing Go live separately activates a due schedule or arms
a future start for the existing school-scoped clock worker; it must not
make a future assessment available early. Pausing still suspends activation.
When editing an already live/armed schedule, retain its activation state.
A saved schedule can still have an optional stop date/time, and legacy
stop-only API requests retain server fallback for compatibility.
Clearing a running schedule preserves its already-live assessment state,
as before; starting again after a pause requires saving a schedule.

The database trigger already respects schedule_paused, so no schema or
Supabase migration is required. Existing single-live-per-school
protection, conflict and order checks, school-year boundaries, version
checks, teacher permissions and 7-day activity records remain unchanged.

Affected files: components/SchoolAssessmentActivation.jsx,
components/Coordinator.module.css, lib/schoolAssignments.js,
scripts/verify-assessment-schedules.cjs,
scripts/verify-school-flow-refinements.cjs and relevant browser QA,
docs/CHANGELOG.md and docs/PROJECT_HANDOFF.md.

Validation: schedule-first, future arming, current-time default,
optional no-stop saves, old-data compatibility, conflict rejection and
stale-revision scenarios are included in regression checks.
Release is gated on npm ci, live all-severity audit,
the full assessment regression suite, Next production build and
matching GitHub/Vercel production commit. A live device-level user
interface check is not implied by the build. Rollback only this
UI/API flow, not existing assessment rows.

## CRL-2026-11-10.1 — Center administrator Logs and add role categories

Date: 10 November 2026, Asia/Manila. The administrator Logs activity panel
appeared offset left because the shared panel's important zero-margin rule
overrode its normal auto-centering. The activity panel also duplicated the
page-header Refresh action and used an account-selection dropdown.

The activity panel now centers within the available page width with a
Logs-specific margin rule. The extra inner Refresh action and account dropdown
are removed. Three top-row category buttons select General (default), Reading
Coordinators, and Teachers. General combines all available school-scoped
operational events across roles, and the other categories filter by the
activity actor's current role. Every category excludes sign-in events from the
visible feed and detail queries, including administrator sign-ins. Sign-in
records are still saved in the security audit and are not deleted.

The existing header Refresh action, ten-entry cursor pagination, event detail
overlay, actor-name snapshots, seven-day retention and encrypted-detail
allowlist remain. Category filtering is enforced on the server for lists,
details, cursors and any older person-filter calls. Cross-school requests and
invalid categories remain rejected. Historical events from accounts no longer
in the staff directory stay visible under General, without guessing their
former role for the role-specific tabs.

Affected files: components/SystemAdminLogs.jsx,
components/SystemAdmin.module.css, lib/platformLogs.js,
scripts/verify-platform-logs.cjs, docs/CHANGELOG.md and
docs/PROJECT_HANDOFF.md. No schema or data migration, dependency update,
assessment behavior, section/learner change or offline change is needed.

Validation: synthetic regression includes role categories, general/paged
results, old-person compatibility, prohibited details and cursors, cross-school
protection, former-account activity, sign-in exclusion, encrypted detail
allowlist, and the absence of the duplicate UI controls. A production build
with clean Node 24 npm ci and live all-severity audit, plus GitHub and Vercel
deployment checks, is required before release. Browser geometry and a live
authenticated UI click-through are not independently proven by build tests.
Rollback: revert this scoped UI/query change only and leave all audit data
and security policy intact.


## CRL-2026-11-09.14 — Unified administrator activity log

Date: 9 November 2026, Asia/Manila. Administrator Logs previously required
choosing the school card or a separate Administrator access category, leaving
the audit feed empty until a category was selected and mixing routine staff
sign-ins with operational activity.

Administrator Logs now opens one clean activity feed automatically. School,
teacher, Reading Coordinator and administrator events from the authenticated
administrator's own school are shown together. The two category cards and
account-card grid were removed. One compact account filter, Refresh, View and
Load more remain, with responsive spacing and unchanged detail dialogs.

The server continues to enforce the administrator role and current school
boundary on all list, detail, account-filter and cursor requests. Legacy
scope=platform queries no longer select a separate event category and cannot
broaden the school boundary. Reading Coordinator and teacher sign-ins are
excluded from this operational feed and detail requests, but remain stored for
security use. Administrator sign-ins remain visible for accountability.
Existing seven-day audit retention, ten-entry pagination, author snapshots,
encrypted-detail allowlist and registration logging remain unchanged.

Affected files: components/SystemAdminLogs.jsx,
components/SystemAdminDashboard.jsx, components/SystemAdmin.module.css,
lib/platformLogs.js, scripts/verify-platform-logs.cjs, docs/CHANGELOG.md
and docs/PROJECT_HANDOFF.md. No database migration, account mutation, learner
record change or package/dependency update is required.

Validation: expanded synthetic platform-log regression verifies auto-loading UI
markup, school and role restrictions, legacy scope non-escalation, omission
of staff login events, administrator sign-ins, account filters including
administrators, pagination,
retained names and restricted decrypted metadata. Node 24 clean install,
full security audit, assessment regression suite, Next.js build and Vercel
preview/production checks are required before release. Rollback: revert
the UI/query changes while retaining all audit records and existing policies.

## CRL-2026-11-09.13 — Compact Insert Sections checkbox rows

Date: 9 November 2026, Asia/Manila. The administrator Insert Sections dialog
displayed oversized cards with section names above their checkboxes. The shared
dialog's column-label rule overrode the row direction and prevented the intended
left-aligned layout.

The section choices now use explicitly horizontal flex rows, with names
left-aligned, a right-aligned vertically centered checkbox, compact 52px
minimum-height cards and a centered list capped at 392px. Smaller viewports
retain a responsive 100% list width. Clicking the full label and selecting
multiple sections still use the existing insertion workflow.

Affected files: components/Coordinator.module.css,
scripts/verify-reusable-sections-browser.cjs and docs/CHANGELOG.md.
The browser regression covers row direction, width, height, name/checkbox
alignment, two-section insertion, and record retention at 320px, 768px and
1440px. Static review confirmed the styling override is scoped to the Insert
Sections choices. No API, authorization, persistence, schema, dependency or
data changes are necessary.

Validation: stylesheet cascade and selection-handling code reviewed.
Node 24 dependency installation, full security audit, regression suite,
Next.js production build and Vercel deployment are subject to release checks.
If a visual rollback is needed, revert the scoped CSS and browser assertion;
preserve section inclusion data and assessment evidence.

## CRL-2026-11-09.12 — Ignore stale waiting hosts during archival

Date: 9 November 2026, Asia/Manila. School-year deletion then reported `End all
assessments in this section before archiving or deleting.` The affected Jupiter
class in S.Y. 2027-2028 contained one assessment host in the waiting stage that
had never linked to a learner and remained open only as an abandoned creation
shell. It had no completed assessment, session metrics, task results, passage
miscues or comprehension results.

Section archival now treats an assessment as active under the same rule used by
teacher lifecycle checks: it must still be open, linked to a learner, and in a
nonterminal stage. Unlinked waiting shells no longer block archival or deletion.
A genuinely linked in-progress assessment still blocks both operations with the
same protective message.

The abandoned Jupiter host was terminated operationally with `ended=true` and
`stage=terminated`. Its learner, assessment shell and empty evidence remain in
the archive path. The existing tenant, password, section-count, ownership,
active-assessment and transaction checks remain enforced.

Affected files: lib/classWorkspaces.js, scripts/verify-class-workspaces.cjs and
release documentation. No database migration or schema change is required.

Validation: production readback after closure reports one learner, one retained
host and zero open or blocking hosts, with no completed or dependent result
rows. Focused archival tests verify the linked/nonterminal query conditions and
retain protection for genuine active assessments. Clean Node 24 `npm ci`, the
all-severity dependency audit with zero vulnerabilities, all 60 regression
scripts and the optimized Next.js production build passed. Administrator and
reusable-section browser checks passed in light and dark themes.

Rollback: retain the terminated host record and archived learner evidence. Do
not recreate an abandoned waiting shell or delete result evidence to work
around archival checks.

## CRL-2026-11-09.11 — Delete school years containing hidden dormant sections

Date: 9 November 2026, Asia/Manila. Deleting a school year from the
administrator workspace failed with `This class is unavailable for your
account.` when a section had previously been removed from that year. Removal
correctly makes the teacher-owned class dormant so it can be reinserted with its
learner and assessment evidence, but full-year deletion still selected that
hidden class for archival and then passed it through the normal active-class
lookup. The active-only lookup rejected it with a 404 before the transaction
could archive anything.

Full-year deletion now performs a read-only lock that may include dormant
classes while continuing to reject deleted years, deleted definitions and
unavailable classes. The normal class lookup remains active-only. Attempting to
use the dormant path with writable access is also rejected explicitly, so
teacher operations and section edits cannot access hidden classes.

The hidden class, learners and assessment evidence are archived before the
school year and class are soft-deleted. Existing active-section password and
changed-section checks remain unchanged. No database migration or operational
data rewrite is required.

Affected files: lib/classWorkspaces.js, focused class-workspace and
coordinator-maintenance checks, and release documentation.

Validation: a production-state readback confirmed zero active insertions, one
removed insertion and one dormant class for 2027-2028. Focused checks reproduce
that state, verify normal reads still reject the dormant class, reject writable
use of the archival override, and confirm empty-year deletion archives the
hidden section and creates the year archive atomically. Clean Node 24 `npm ci`,
the all-severity dependency audit with zero vulnerabilities, all 60 regression
scripts and the optimized Next.js production build passed. Administrator and
reusable-section browser checks passed in light and dark themes at
320/768/1024/1440px and 320/768/1440px respectively.

Rollback: revert the application lookup only. Retain archived section, learner
and assessment data; do not delete hidden dormant classes to work around a
lookup error.

## CRL-2026-11-09.10 — Section inclusion, reversible removal and staff tab rename

Date: 9 November 2026, Asia/Manila. Assign Sections now has an explicit
school-year section-inclusion layer independent of teacher assignment. The
Insert Sections overlay lists available reusable sections as checkbox rows,
places each checkbox at the right edge, and saves one or multiple selected
sections without requiring a teacher. A selected section appears immediately
with No assigned teacher and can receive a teacher later.

Each inserted section has a hoverable three-dot menu beside its name. Remove
removes that section only from the selected school year. It marks the
teacher-owned class dormant and marks the school-year inclusion removed without
deleting learners, completed assessments or result evidence. Inserting the same
section back into the same year restores the same class, so a later teacher
assignment sees the retained records. The section remains available for
reassignment to its original teacher or transfer to another teacher.

The school-year list now uses singular grammar for zero and one: `0 section`,
`1 section`, then `2 sections`. The administrator navigation tab previously
labeled Coordinators is now Coordinators and Teachers.

Migration 20261109130947_school_year_section_insertions adds the school-scoped,
RLS-protected school_year_section_insertions table and backfills existing active
or dormant class assignments into the new inclusion state. It does not delete or
rewrite learners, classes or assessments. School-year deletion now counts active
inclusions, including sections without a teacher. Companion migration
20261109131429 indexes the section foreign key used by inclusion lookups.
Migration 20261109132132 tightens the new table's school-boundary policy so the
request-scoped school value is evaluated once rather than per candidate row.

The requested production data correction was applied for Jupiter in S.Y.
2027-2028 only. Its teacher assignment was removed and its insertion marked
removed. The class, learner enrollment and empty assessment shell remain
retained; no completed assessment or result evidence existed.

Affected files: prisma/schema.prisma, the new Prisma and Supabase migration set,
lib/schoolAssignments.js, lib/classWorkspaces.js, app/api/access/route.js,
components/SchoolYearAssignments.jsx, components/SystemAdminDashboard.jsx,
components/Coordinator.module.css, focused school-flow, coordinator-maintenance,
administrator and reusable-section browser checks, package.json and release
documentation. The production build now regenerates Prisma Client before its
verification gate so a clean dependency install remains reproducible.

Validation: clean Node 24 `npm ci`, the all-severity dependency audit with zero
vulnerabilities, the full `npm run build` gate with all 60 regression scripts,
offline packaging and the optimized Next.js build passed. Focused browser checks
passed at 320, 768 and 1440px for checkbox position, multiple insertion without
a teacher, hoverable triple-dot menus, removal, reinsertion into the same year,
same-class/result retention, zero-section grammar and the renamed staff tab.
The administrator workspace also passed at 320, 768, 1024 and 1440px in light
and dark themes. Production readback confirmed Jupiter removed from the selected
year while its class remains dormant with one learner, an empty assessment shell
and zero completed or dependent result rows. Supabase's performance advisor no
longer flags the new inclusion policy for per-row request-scope evaluation.

Rollback: retain the inclusion table and migration while rolling back only the
UI if necessary. Never delete dormant teacher-owned classes or learner evidence
to revert section visibility.

## CRL-2026-11-09.9 — Single-commit section assignment

Date: 9 November 2026, Asia/Manila. The remaining unassignment failure occurred
after the API handler had completed, when the outer school-scoped request
transaction committed. Section assignment and unassignment had opened a second
interactive Prisma transaction inside that already-open scoped transaction,
creating two commit boundaries. The section write now runs directly on the
request's existing scoped transaction and uses the outer request commit as its
only commit point.

Unassignment remains one atomic SQL statement that locks the exact class,
rejects a genuinely active linked assessment, updates only `unassigned_at`, and
returns whether exactly one row changed. Its audit insert uses the same
transaction and previous teacher. The class, teacher owner, learners, all
completed assessments and result evidence remain intact.

Outer school-transaction failures now emit a sanitized request-path and error
diagnostic, complementing the existing inner write-action diagnostic, without
exposing learner identifiers. This makes any future pooler, commit or deferred
constraint failure identifiable instead of returning only the generic message.

Affected files: lib/schoolAssignments.js, app/api/access/route.js,
scripts/verify-school-flow.cjs and release documentation. No schema migration
or operational-data rewrite is required.

Validation: the exact atomic unassign statement and audit insert passed
rollback-only production database trials. The complete npm run
verify:assessment suite passed all 60 scripts. Focused school-flow checks verify
the request-scoped write path, completed-assessment tolerance, retained class
identity and learner evidence, same-transaction audit recording, and original
teacher reactivation.

Rollback: retain the additive unassigned-state column and repaired database
trigger. Revert application code only with a compatible dormant-section
visibility path.

## CRL-2026-11-09.8 — Atomic unassignment recovery

Date: 9 November 2026, Asia/Manila. Teacher unassignment no longer uses the
sequence of separate Prisma relation-count, class-update and audit-create calls
that could fall through to the generic request error. It now executes one
PostgreSQL statement inside the existing school-scoped transaction. That
statement locks the exact assignment, checks for an actively linked assessment,
updates only `unassigned_at`, and requires exactly one updated row. A second
parameterized statement records the audit event in the same transaction.

The class, teacher owner, learners, completed assessments and result evidence
remain unchanged. Allowed completed, terminated and teacher-review hosts do not
block unassignment. A genuinely active host still returns its explicit
assessment message, while a changed or already-updated assignment returns a
refresh message instead of the generic retry text. Unexpected server failures
now emit a sanitized action/error diagnostic without learner details.

Affected files: lib/schoolAssignments.js, app/api/access/route.js,
scripts/verify-school-flow.cjs and release documentation. No schema migration
or operational-data rewrite is required.

Validation: a rollback-only production SQL trial used the exact new statement
against the existing assigned section and returned one updated row with no
active assessment. The matching audit insert also succeeded in a rollback-only
production trial, leaving the real assignment and records untouched. The full
npm run verify:assessment suite passed all 60 scripts. Focused school-flow
coverage verifies completed assessments do not block unassignment, the same
class ID and learner evidence are retained, the audit row is written in the same
transaction, and the original teacher can be assigned again.

Rollback: retain the additive `unassigned_at` column and trigger repair. Revert
the application unassignment transaction only after ensuring no dormant class
would become visible as assigned in an older build.

## CRL-2026-11-09.7 — Stable themes and categorized section details

Date: 9 November 2026, Asia/Manila. The administrator rename overlay now places
the section-name label and input directly in the dialog without the additional
rounded row container used by batch creation. Its Rename action replaces the
old Edit label.

Light and dark themes now use identical geometry for the shared coordinator
root. The previous dark-only padding and border radius were removed, so section
containers, filter tools, rows and coordinator panels retain the same position
and size when the theme changes. This applies to both administrator and Reading
Coordinator interfaces that use the shared root styles.

Each Create Sections row now displays both totals in the requested form, such as
`30 learners - 1 school year`, using singular/plural grammar for zero, one and
multiple learners or school years. View is placed next to Rename, immediately
before Delete. View opens an administrator-only section detail overlay with two
horizontal category controls: School Year first and Learners second. Each
category has its own content state and never combines the two records in one
list. School Year shows the year, assigned teacher and learner count; Learners
shows the learner name, LRN, school-year label and teacher assignment.

Affected files: app/api/access/route.js, components/SchoolSections.jsx,
components/Coordinator.module.css, lib/schoolAssignments.js,
scripts/verify-admin-sections-browser.cjs, scripts/verify-school-flow.cjs and
release documentation. No database migration or operational-data rewrite is
required.

Validation: clean npm ci and the all-severity dependency audit completed with
zero vulnerabilities. The full npm run build passed under Node 24 with all 60
verification scripts, offline packaging and the optimized Next.js production
build. Actual administrator browser checks passed at 320, 768, 1024 and 1440px
in light and dark themes for identical container geometry before and after the
theme switch, learner/school-year totals and pluralization, View/Rename/Delete
ordering, horizontal categorized detail tabs, administrator-only section
detail data, the decontainered rename field, responsive overlays, dark surfaces
and no horizontal overflow. Focused server checks cover normalized section
detail data, unassigned-year labeling and preserved same-year assessment
evidence with result-free cross-year reuse.

Rollback: revert the section-detail endpoint and presentation together. Keep
the shared root free of dark-only padding or other theme-specific layout
properties. No database rollback is needed.

## CRL-2026-11-09.6 — Batch section creation and directory controls

Date: 9 November 2026, Asia/Manila. The administrator submenu label is now
exactly Create Sections. Its section directory has a top-right Create + button,
name search, and two shared dropdown controls for sort field and direction.
Sections can be sorted by name ascending or descending, or by creation date
newest or oldest first. Creation dates are shown in each row. The explanatory
Section list and Create overlay sentences requested for removal are gone.

Create Sections now opens a batch overlay with numbered rows. Administrators can
add or remove rows and save the complete draft with one Save action. Names are
checked case-insensitively after whitespace normalization against both active
saved sections and every other nonblank row in the open draft. Duplicate rows are
identified immediately and Save remains disabled until the whole draft is valid.
The existing server action creates 1 to 50 distinct names atomically, so a race
or changed saved list still cannot create duplicates.

Assigned section names are slightly larger for readability. Teacher
unassignment continues to retain the same dormant class, learners, completed
assessments and result evidence in its current school year. Explicit reuse in a
later school year creates a separate enrollment class and copies learner names
and enrollment information only; it does not copy prior assessment results.

Affected files: components/SchoolSections.jsx,
components/SystemAdminDashboard.jsx, components/Coordinator.module.css,
scripts/verify-admin-sections-browser.cjs, scripts/verify-school-flow.cjs,
scripts/verify-reusable-sections-browser.cjs and release documentation. No
database migration or operational-data rewrite is required.

Validation: clean npm ci and the all-severity dependency audit completed with
zero vulnerabilities. The full npm run build passed under Node 24 with all 60
verification scripts, offline packaging and the optimized Next.js production
build. Actual administrator browser checks passed at 320, 768, 1024 and 1440px
in light and dark themes for the exact Create Sections label, Create +
placement, name search, both shared sort controls, Date created ordering,
multi-row add/remove, duplicate names within the draft, duplicates against saved
sections, single Save, responsive row layout and larger assignment names.
Focused school flow checks confirm same-year results retain their class while
cross-year reuse copies the learner identity without assessment evidence.

Rollback: revert the directory and overlay presentation together. Keep the
atomic add_many server validation, dormant unassignment behavior, year-specific
class ownership and result isolation. No database rollback is needed.

## CRL-2026-11-09.5 — Dormant section unassignment and admin-wide dark mode

Date: 9 November 2026, Asia/Manila. Administrators can now unassign a teacher
from a section without deleting its learners or assessment history, regardless
of the number of enrolled learners or the presence of completed assessments.
Only a genuinely active, linked assessment blocks the change; completed,
terminated and teacher-review hosts do not. The original teacher can be
assigned to the dormant section again, restoring the same class, roster and
results.

Assigning a different teacher transfers the existing class, learners,
assessment sessions and host sessions in one transaction. Reassigning later
preserves those records instead of creating a duplicate roster. Unassigned
classes are hidden from teacher catalogs, class authorization, active teacher
counts, platform-log staff counts and coordinator record backups. They remain
visible in the administrator assignment workspace with a blank teacher so the
administrator can explicitly reactivate or transfer them.

The original "Unable to complete this request. Please retry." failure came from
the section-assignment trigger still reading the removed
`school_sections.start_year` column. The repaired trigger validates the target
school year and its teacher through `school_years`. Migration
20261109090620 addition of nullable `class_sections.unassigned_at` is additive;
existing rows are treated as assigned. Migration 20261109090914 replaces the
broken assignment guard. Both migrations are synchronized in
`prisma/migrations` and `supabase/migrations` and were applied to the production
Supabase project.

Administrator dark mode now supplies the shared `--crl-*` surface, background,
line and text variables at the shell boundary. This covers administrator
containers that embed coordinator/profile components, including dialogs, lists,
forms and security panels. The title-adjacent theme toggle and centered sidebar
logo remain unchanged.

The required Node 24 build exposed a runtime-dependent Windows-1252 decoder
difference in story imports. Plain text and WinAnsi PDF paths now use a local,
deterministic byte map for the 0x80-0x9F punctuation range, preserving curly
quotes and other Notepad punctuation consistently in Node and browsers.

Affected files: components/SchoolYearAssignments.jsx,
components/SystemAdmin.module.css, app/api/access/route.js,
lib/schoolAssignments.js, lib/classWorkspaces.js, lib/teacherDirectory.js,
lib/platformLogs.js, lib/coordinatorBackups.js, prisma/schema.prisma, the two
new migration pairs, lib/storyImport.js, and focused school-flow, backup and
browser checks.

Validation: clean npm ci and the all-severity dependency audit completed with
zero vulnerabilities. npm run build passed under the declared Node 24 runtime
with all 60 verification scripts, offline packaging and the optimized Next.js
production build. The
actual administrator component passed at 320, 768 and 1440px, including
Coordinators, Invite Coordinator, Logs, Profile, Create sections, Assign
Sections, Deleted Sections and their dialogs in dark mode with no near-white
large surfaces, no horizontal overflow and no page runtime errors. Focused
section checks cover unassigning a section with learners, completed-assessment
nonblocking semantics, original-teacher reactivation, transfer to another
teacher, and transfer back without duplicated learners. A production-target SQL
trial transferred a synthetic class with a learner and assessment and was
rolled back, so no operational records were changed by the trial. Supabase
advisors reported no new security error after the DDL.

Rollback: do not roll application code back while dormant unassigned classes
exist, because an older build would treat their retained teacher owner as
active. Reassign those classes or deploy a compatible build first. Keep the
nullable `unassigned_at` column and replacement trigger; neither rewrites
learner, class, archive or assessment rows. Restoring dark mode changes only
presentation and does not require a data rollback.

## CRL-2026-11-09.4 — Separate section creation from year assignment

Date: 9 November 2026, Asia/Manila. The administrator theme toggle now sits
beside the active tab title in the main-content top bar. It is removed from the
sidebar, whose CRL-App logo is centered within the sidebar width. Responsive
layout keeps the title, toggle and tools usable without horizontal overflow.

The School Years and Sections submenu now contains Create sections, Assign
Sections and Deleted Sections. Create sections is a separate section-definition
workspace with a Create button at the top right and a section list. Assign
Sections no longer creates definitions or displays every reusable definition for
every year. It lists only sections explicitly inserted into the selected school
year. Its top-right Insert section action opens a dialog for choosing one
unassigned reusable section and its teacher.

The explanatory sentence about reusing a roster is removed from Assign Sections.
Roster reuse behavior is unchanged: inserting the same section in a later year
copies the latest earlier roster without carrying assessment results.

Affected files: components/SystemAdminDashboard.jsx,
components/SystemAdmin.module.css, components/SchoolSections.jsx,
components/SchoolYearAssignments.jsx, focused administrator and reusable-section
browser checks, and release documentation. No schema migration or operational
data rewrite is required.

Validation: focused actual-component browser checks passed at 320, 768 and
1440px. They verify logo centering, theme-toggle placement beside the title,
the three submenu entries, the separate Create section list and dialog, explicit
year insertion, year-scoped assignment rows, absence of the removed explanatory
text, roster reuse without assessment results, and no horizontal overflow.
Clean npm ci, Prisma generation and the full npm run build passed with all 60
regression scripts, optimized Next.js compilation and zero vulnerabilities.

Rollback: revert the presentation and tab separation together. Keep the existing
section schema, year-scoped assignment records, roster reuse isolation,
assessment results, learner ownership and archives.

## CRL-2026-11-09.3 — Administrator school-year and section workspace

Date: 9 November 2026, Asia/Manila. The administrator navigation item Sections
is now School Years and Sections. Hovering or opening it shows Assign Sections
and Deleted Sections. Assign Sections uses the former Reading Coordinator
two-column workspace: school-year search, sort, creation and deletion on the
left, and section-to-teacher assignment on the right.

School-year creation and section assignment now belong to the administrator in
both interface and server authorization. The Reading Coordinator School Year
panel, its navigation item and its write routes are removed or rejected with an
administrator-only notice. Assessment, Records and Assessment Contents remain
available to the coordinator.

Create sections is the top-right action in the assignment container. It opens a
Create sections dialog where one section name can be entered per line. The Add
created sections action validates 1 to 50 distinct names and creates them
atomically. Existing reusable sections remain editable and deletable from their
assignment row. Deleted Sections continues to provide the 30-day restore view.

Assigning the same section in a later school year keeps the existing reuse rule:
the newest earlier non-deleted roster is copied into the new teacher-owned class,
while AssessmentSession rows and all dependent assessment evidence remain
empty in the destination year. Earlier results are not overwritten or reflected
in the reused year.

Affected files: components/SystemAdminDashboard.jsx,
components/SchoolYearAssignments.jsx, components/CoordinatorConsole.jsx,
components/Coordinator.module.css, lib/schoolAssignments.js,
lib/coordinatorAdmin.js, app/api/access/route.js, the school-flow role checks,
portal API fixtures, and focused admin/coordinator browser checks. No schema
migration or operational-data rewrite is required.

Validation: the full npm run verify:assessment suite passed all 60 existing
verification scripts after the role and navigation changes. Focused synthetic
checks cover admin-only year creation and assignment, coordinator route
rejection, atomic multi-section creation, duplicate-name rejection, roster reuse
without assessment results, and unchanged section recovery. Actual browser
components passed at 320, 768 and 1440px: the renamed administrator submenu,
Assign Sections and Deleted Sections labels, two-column workspace, Create
sections overlay, Add created sections action, school-year creation, assignment,
and result-free roster notice. No horizontal overflow or page runtime errors
were observed.

The first GitHub publication also exposed a pre-existing Supabase Preview
history mismatch: production reported 22 migration versions with no local file
and six versions whose local filenames used older reference timestamps. The
production ledger's statements were synchronized into matching
supabase/migrations files, the six content-identical local files were renamed to
the recorded versions, and the already-applied
20261109120000_reusable_sections_and_year_rosters migration was added to the
Supabase ledger. Verification now reports 50 remote and 50 local versions with
no missing or local-only versions. These changes reconcile migration history;
they do not replay DDL against production.

Rollback: restore the coordinator navigation/workspace and its API routes
together. Keep the reusable-section schema, roster reuse, assessment isolation,
learner ownership and archives intact. No database rollback is needed.

## CRL-2026-11-09.2 — Reusable sections and year-specific rosters

Date: 9 November 2026, Asia/Manila. Administrator section creation is no longer
scoped to a school year. A section is now a reusable school-level definition and
the Reading Coordinator chooses the school year only when assigning it to a
teacher. The coordinator always sees the available reusable sections, regardless
of which year originally contained an older section definition.

When a section is assigned in a later school year, the server copies the newest
earlier non-deleted tenant roster for that section into a new teacher-owned class.
It copies learner identity and enrollment fields only. Assessment sessions,
milestones, scores, remarks, host sessions and other result evidence are not
copied, so every reused learner starts that school year unassessed. If there is
no earlier roster, assignment creates the class with an empty roster. Repeating
an identical assignment remains idempotent.

The previous teacher-wide learner LRN/name uniqueness policy is superseded.
The same learner may now be enrolled in different school years. Duplicate checks
remain within the selected school year and the database retains LRN uniqueness
inside one class. This permits a reusable section's repeated roster without
merging attempts or exposing an earlier year's results.

Deleting a reusable section can now cover assignments in several years. The
section stores recovery metadata for every affected class and archive, restores
all original-year assignments together, and rolls the whole operation back if
one year or archive cannot be restored. Archived assignments retain their
archived state after restoration.

Affected files: components/SchoolSections.jsx,
components/SchoolYearAssignments.jsx, lib/schoolAssignments.js,
lib/coordinatorRoster.js, lib/coordinatorEnrollment.mjs, app/teacher/page.jsx,
app/api/assessment/route.js, app/api/teacher/import-learners/route.js,
app/components/OfflineRuntime.jsx, prisma/schema.prisma, the system-admin and
reusable-section browser checks, and the matching focused regression scripts.
Added migration 20261109120000_reusable_sections_and_year_rosters in
prisma/migrations and supabase/migrations. The migration drops the year column
from school_sections, adds multi-assignment recovery metadata, and removes the
teacher-wide learner LRN/name indexes. It does not rewrite existing learners or
assessment rows.

Validation: clean npm ci completed under the registry-remote permission required
by npm 12 for the project's vendored xlsx URL; the live all-dependency install
audit reported zero vulnerabilities. Prisma generation and the complete
npm run build passed all 60 verification scripts, offline packaging and the
optimized Next.js production build. Focused checks cover reusable section
creation without a year, newest-prior-roster copying without assessment data,
same-year versus cross-year learner identity, same-class idempotence, and
multi-year section recovery. Browser checks passed at 320, 768 and 1440 pixels:
Admin Add/Edit/Delete has no School year field, the coordinator can assign the
same section to 2027-2028, and the result-free roster notice reports the copied
count and source year without horizontal overflow.

Production migration was applied on 9 November 2026 through a temporary
production-target Vercel function using the project's private production
database environment. Readback confirmed that school_sections.start_year is
absent, recovery_assignments exists, and both obsolete teacher-wide learner
indexes are absent. The temporary deployment was removed immediately afterwards.
The release was then pushed to GitHub main and Vercel completed the production
deployment for the same git SHA. The production aliases include
crl-app-tau.vercel.app. The temporary migration function is not part of the
released source.

Rollback: application rollback must keep the additive recovery column and may
retain the relaxed learner indexes. Restoring teacher-wide learner uniqueness
requires first reviewing duplicate LRNs across school years; do not delete or
merge learner/assessment records to satisfy the old index. Reverting section
year scope requires restoring a reviewed start_year definition and reconciling
the reusable section identifiers; no automatic historical data rewrite is safe.

## CRL-2026-11-09.1 — Section duplicate validation stays in the dialog

Date: 9 November 2026, Asia/Manila. Administrator Add/Edit Section checks the
loaded active section names immediately as the name changes. It uses the server's
section-name normalization, compares case-insensitively within the selected school
year, and excludes the edited section itself. Duplicate names show the existing
warning only inside the dialog and disable Save before any request. Section form
errors now have separate state from catalog-load errors and clear on close/reopen.
The database's locked duplicate guard still handles concurrent changes.

Affected files: components/SchoolSections.jsx, public/sw.js and the matching
worker-version guard. Worker96 preserves existing local journals. No schema
migration or operational record change is needed. Rollback affects form feedback
only; retain the server duplicate guard, ownership and all assessment protections.

Validation: clean npm ci; complete npm run build with all 60 verification scripts
and a live all-severity audit reporting zero vulnerabilities. Browser checks of
the actual component passed at 320, 768 and 1440px in light/dark themes: immediate
case/whitespace duplicates, school-year scope, self-rename exclusion, blocked Enter
submission, concurrent server-conflict handling, Cancel/Escape/reopen cleanup,
no horizontal overflow and no page runtime errors. Synthetic records only.

Capstone work corrects activity return-path crossings and border clearance,
rebuilds the three Figure 26 physical-ERD layouts with separated cardinality
approaches, and restores a general future-tense delivery-methodology paragraph
under section 3.5. The established figure palette and paragraph/note formatting
are retained. Editable diagram geometry remains separate from application code.

## CRL-2026-11-08.3 — Four-role landing access

Date: 8 November 2026, Asia/Manila. Added Reading Coordinator and Administrator
access cards alongside Teacher and Learner. All four use explicit Go to labels.
Teacher opens /login, Learner /learner, Reading Coordinator /coordinator and
Administrator /admin. Existing middleware sends unsigned staff visitors to the
matching sign-in page; authenticated sessions retain their normal protected route.
The access grid uses two equal columns above 820px and one column below. The new
cards follow the existing landing palette, typography, touch targets and focus
behavior. The teacher download control remains available.

Affected files: app/page.jsx, app/landing.module.css, the optional real-app label
assertion in scripts/verify-downloads-browser.cjs, public/sw.js and its worker
version guard in scripts/verify-assessment-build.js. Worker95 retains journals.
No database migration or operational data change is required for these navigation
links. Authentication, role permissions and assessment behavior remain unchanged.

The native main capstone's account-access figure note and latest release summary
now describe all four landing cards and protected staff navigation. Its existing
activity, use-case and ERD structures/colors remain accurate because roles,
permissions and schema did not change. The exported 116-page PDF's account-access
page was rendered and visually reviewed.

Validation: clean npm ci; complete npm run build with all 60 verification scripts
and a live all-severity security audit reporting zero vulnerabilities. Optimized
Next.js browser checks passed at 320, 390, 768, 1024 and 1440px: four links, correct
destinations, responsive grid, no horizontal overflow, minimum 44px targets and no
page runtime errors. Actual clicks reached Teacher and Learner entry and both
staff sign-in redirects. Mobile/desktop screenshots were visually reviewed.
git diff --check passed. No physical-tablet result is established by these checks.
Rollback is limited to landing presentation and labels; retain authentication,
all records and local journals. No database rollback is needed.

## CRL-2026-11-08.2 — Confirmed clearing, school-wide timelines and deleted-year menus

Date: 8 November 2026, Asia/Manila. Clear opens a second Confirm/Cancel dialog.
Cancel retains the calendar and its draft and sends no mutation. Confirm captures
the row/revision, closes confirmation and calendar immediately, and saves with
Clearing dates progress on the main panel. Success acknowledges Dates cleared;
failed saves show an Okay-only notice outside the calendar and retain stored
settings. The existing pending guard prevents duplicate requests; controls remain
disabled during acknowledgement. Clear preserves the effective live state and
retains actual live start timestamps while removing configured boundaries.

Teacher Overview now reads school-wide display metadata even when the teacher has
no owned school year or assigned section in that year. coordinatorCatalog queries
school-scoped live/scheduled rows without restricting the display to owned years.
It adds schoolAssessmentTimelines with only period, year label, state and dates;
no grant or content revision is exposed through that display list. Existing owned-
year authorities and class/learner authorization remain separate. Offline catalog
merge retains this metadata and honors an authoritative empty list. The existing
15-second/focus refresh updates Overview. Start still requires an assigned class,
learner and live permission; this change grants no enrollment or assessment access.

Deleted school years are now excluded from normal year dropdowns in coordinator
Records, teacher class/Records/Analytics and administrative/destination menus. The
root cause was provision_global_school_year running again on shared-year deletion,
creating fresh active teacher-year rows. Migration 20261108030059 adds an early
return for deleted definitions and pauses that year's timelines on future deletion.
It provisions only active definitions; explicit recreation remains supported.

classCatalog joins the parent definition, omits deleted-parent owned rows/sections,
and returns their identifiers as deletion metadata. Class/year authorization also
rejects deleted parents. School-wide timeline display/grants exclude deleted
shared definitions. Offline menus honor authoritative deleted start-year metadata,
even over pending legacy cached rows; valid server recreation clears stale owned-
identity tombstones. Cached offline reads cannot revive tombstoned entries. The
shared chooser filters deleted rows and resets an invalid selection to its prompt;
coordinator Records reloads its catalog on panel entry. Historical Recovery records
and stored owned identities are retained, with no cleanup/data erasure required.

Only one timeline may be live across all school years in the same school, including
the same period in different years. UI checks all school rows; the serialized API
excludes only the exact target year/period. A new partial unique index on school_id
and the private trigger enforce the same invariant. Both schedulers check school-
wide occupancy and recheck it inside each candidate iteration so simultaneous due
rows leave one live and others waiting. Pausing releases the slot. Other schools
can retain their own live timeline. Calendar reservations/order remain per school
year; manual activation stays independent of labels; past-start validation remains.
This supersedes the earlier one-live-per-school-year policy.

Applied migration 20261108023331, school_wide_live_timeline, is tracked in supabase/
migrations. It updates the three existing invoker functions and adds the stronger
index, retaining the old per-year index for compatibility. Empty search paths,
permissions, locks, revisions, RLS and prior constraints are retained. Production
preflight found no duplicate live school slots, so no operational row needed
reconciliation. Post-application timeline fingerprints and learner counts matched.
The deleted-year migration also changed only its provisioning function; existing
owned rows and historical data were preserved. No current assessment, recorded
start, assignment, learner or journal was reset.

The admin SVG's square intrinsic dimensions were shrinking its wide artwork.
Intrinsic width/height now match its viewBox. Login uses a 200px responsive brand
and automatic image height with the coordinator's spacing, making the mark and
Administrator subtitle legible at comparable scale. Vector paths/colors and login
security remain unchanged. Worker94 preserves caches and journal state.

Affected: activation/calendar UI, TeacherLiveTimelines, coordinatorPolicy, offline
catalog merge, schoolAssignments, shared schedule helpers, portal CSS/admin SVG,
Prisma index note, database migration, worker/build guard and regression checks.
The native main capstone and editable use-case, activation, scheduling and ERD
sources are updated. A Clear confirmation activity continuation includes cancel,
close-before-save, success/failure and retained-live branches. Figures retain the
established white actions, yellow decisions, lane palette and typography; native
captions/notes preserve their section alignment and Times New Roman formatting.

Validation: clean npm ci; full npm run build with all 60 regression scripts,
optimized compilation and all-dependency audit with zero vulnerabilities. Six
actual-component browser cases passed at 320/768/1440 pixels in light/dark themes.
Checks include Clear cancellation, delayed saving with zero open dialogs, failed
background Clear, retained live state, cross-year same/different-period rejection,
unassigned-year/section teacher Overview, responsive logo proportions, plus prior
calendar/time/teacher/admin flows. API/catalog checks preserve scoped grants and
authoritative empty metadata. Isolated temporary-table database trials passed for
cross-year manual/scheduled rejection, tenant separation, both schedulers, multiple
due candidates, pause-to-waiting activation and Clear preserving live. Deleted-year temporary trials also verified skipped provisioning on delete/new
teacher signup, correct explicit recreation, paused deleted-year schedules and
tenant separation. Deleted-parent catalogs, stale cache suppression and restoration
of a recreated identity passed regression checks. All trials
rolled back; production migration/readback and security advisors were checked.
The 116-page native PDF's six changed figure pages and UI screenshots were visually
reviewed, including the new continuation's typography. These software checks do
not establish physical-device performance.

Rollback: keep operational rows and the past-start/calendar/ownership guards.
Revert display/UI changes together if needed. Reverting school-wide exclusivity
requires a reviewed migration restoring only that policy in all three functions
and the stronger index; retain the compatible per-year index and recorded history.
Do not reactivate paused rows or erase ongoing attempts during rollback.

## CRL-2026-11-08.1 — Circular start and stop time drawers

Date: 8 November 2026, Asia/Manila. Start/stop hour and minute dropdown drawers now
scroll continuously in either direction. Hours wrap 12 to 01 and 01 to 12; minutes
wrap 59 to 00 and 00 to 59. Native wheel/touch scrolling crosses repeated visual
bands and recenters by a complete cycle before reaching an endpoint. Popup width,
centered values, valid ranges and caret-only focus remain. Scrolling alone does
not commit a value; selecting any displayed row, including a wrapped copy, chooses
its actual value. Typing, live option previews, Enter/click/blur confirmation and
Escape cancellation retain their behavior. Keyboard boundary navigation wraps too.

Circular mode is opt-in for these four numeric controls. AM/PM, month/year, teacher,
section, admin and other selects retain their ordinary lists. The middle visual
band alone exposes uniquely identified options to assistive technology; repeated
bands are hidden from that tree. Native select values/options are not duplicated.
The circular popup suppresses its finite scrollbar and retains native vertical pan
and contained scrolling. Pointer hover does not recenter the list to a different
copy; keyboard and typed navigation target its canonical option.

Affected: shared Select component/styles, coordinator TimeChoice opt-ins, worker93/
build guard and responsive browser checks. No database or scheduling rule changes
are required. The prior past-start guard, recorded timestamps, period constraints,
manual activation, ownership, journals and assessment state remain unchanged. The
main capstone scheduling note and latest summary describe circular drawers. The
existing activity, ERD and use-case structure/design remains accurate.

Validation: clean npm ci; full npm run build with all 60 regression scripts,
optimized compilation and all-dependency audit with zero vulnerabilities. Browser
checks cover repeated wheel movement across both ends of all four drawers, unique
accessible options, unchanged values while scrolling, selecting wrapped rows,
keyboard boundary wrap, typing and existing calendar/teacher/admin behavior. The
native 115-page capstone export's scheduling page was rendered and visually checked.
All six width/theme combinations passed at 320, 768 and 1440 pixels in light/dark
themes; an additional 320px visual run passed after waiting for popup animation. Software checks do not establish physical-tablet results.

Rollback: revert circular mode and its opt-ins together, advancing the worker guard
as needed. No migration rollback or operational-data rewrite is required.

## CRL-2026-11-07.10 — No past start dates, caret-only time focus and admin branding

Date: 7 November 2026, Asia/Manila. Newly chosen schedule starts cannot be before
the current Philippine calendar day. The calendar disables earlier days, past
months and fully past years while choosing Start. Previous-month navigation is
blocked at that floor; switching from a future year to the current year normalizes
a now-past month to the current month. January in a future year remains eligible.
School-year bounds, reserved period colors, disabled occupied dates, chronological
order and the single-live policy remain in force. Stop-before-start is still
blocked. Existing recorded starts remain visible and unchanged for stop edits,
pause/resume, clearing and scheduler reconciliation. The floor concerns calendar
days; it does not forbid an earlier time on today's date.

The dialog and server share startDateIssue, and the database trigger independently
rejects inserted or changed scheduled starts before today. An unchanged recorded
start is permitted so historical timestamps are never rewritten to satisfy the
new rule. Manual Go live remains independent of the year label, recording the
actual event time. The migration replaces only the existing private SECURITY
INVOKER trigger function and retains its empty search path, access restrictions,
locks, revision checks and prior validation. Applied migration 20261107155451,
reject_past_assessment_starts, is tracked in supabase/migrations. No operational
row is migrated or reset; production timestamp fingerprints and learner counts
were unchanged after application.

Numeric time controls now collapse selection to a blinking caret on click/focus,
instead of automatically selecting their number in blue. Typing still previews
options without closing the drawer; Enter/click/blur commits a valid number. Keep
01–12 hours, 00–59 minutes, centered text, AM/PM, and deliberate user text selection.
The administrator login logo container grows from 210 to at most 260 pixels, with
a responsive maximum and a 136-pixel image box; the gap before Hello! drops from
18 to 12 pixels. Other portal branding and authentication behavior stay intact.

Affected: TimelineCalendar, SchoolAssessmentActivation, shared Select, Portal CSS,
assessmentSchedule/schoolAssignments, database migration, worker92/build guard,
schedule/API and responsive browser checks. The native capstone notes, release
summary and validation account now describe the date floor and retained history,
caret behavior and admin logo. Scheduling activity and school-flow ERD sources
(drawio/SVG/PNG) retain their established palette, typography and format. Existing
use-case actors and permissions remain accurate.

Validation: clean npm ci; full npm run build, all 60 regression scripts, optimized
compilation and all-dependency audit with zero vulnerabilities. Responsive actual-
component checks passed at 320, 768 and 1440 pixels in both themes, covering past
start restrictions, year/month transitions, time caret/typing and admin logo/gap,
plus the retained school/teacher/admin flows. The added access fixture uses its
own synthetic school response and does not override other fixtures. Rollback-only
database trials verified rejected new/changed past starts, retained-start stop
edits, pause/clear, today's starts and manual activation; all trial rows were rolled
back. Production migration/readback and security advisors were checked. The
115-page native PDF export's updated activity and ERD pages were rendered and
visually reviewed, along with the mobile admin login. No physical-tablet result
is established by these software checks.

Rollback: revert the presentation and shared/server validator together; if removing
the date floor, restore only the prior trigger definition through a reviewed
migration. Keep manual activation, calendar bounds/order/exclusion, ownership,
recorded timestamps, assessment attempts, local journals and all operational data.

## CRL-2026-11-07.9 — Live date labels, current-month calendar and year hover

Date: 7 November 2026, Asia/Manila. Timeline cards and their date dialogs now say
Edit start/stop dates only while the timeline is live. Pause restores Set start/stop
dates even when a saved schedule remains. Scheduled, ended and other non-live rows
also use Set; clearing a schedule while live retains Edit. Label changes do not
clear timestamps, alter scheduled activation or reset an assessment.

The calendar opens in the current Philippine month, preserving November when the
selected school-year pair requires another year. Its opening year is clamped to
that pair without replacing the month with January or December. An eligible current
day number is highlighted as a visual preset when neither boundary is set; opening
the calendar does not fill or save a date. Leap days are clamped to the displayed
month length. Saved boundaries remain intact and can be revisited through their
date controls. Existing year, order, reserved-day colors, overlap and stop-before-
start restrictions remain authoritative.

School-year directory rows now use the Records teacher-list hover surface and
border on devices with a fine pointer and hover support. Keyboard focus retains
a visible border; reduced-motion preferences disable the transition. The effect
adds no layout movement or sticky touch hover.

Affected: timeline activation/calendar components, scoped coordinator styles,
worker91/build guard, responsive browser checks and editable activation/scheduling
activity figures. The native main capstone notes and both figures reflect the live/
paused labels and current-month preset, retaining white actions, yellow decisions
and the established lane colors and typography. ERD entities/relationships and
use-case actors/permissions remain accurate; no new entity or permission is added.

Production database readback confirmed school-year schedule and non-overlap
constraints plus the active scheduler. No migration or operational-data rewrite
is required for these presentation changes. Manual activation remains independent
of the year label; configured schedules retain their calendar restrictions. No
learner, assignment, assessment, journal or existing schedule was reset.

Validation: clean npm ci; full npm run build with all 60 regression scripts,
optimized compilation and an all-dependency audit with zero vulnerabilities. Browser
checks passed at 320, 768 and 1440 pixels in both light/dark themes, including live/
paused labels, saved-boundary retention, future-year November/day preset, explicit
save requirement and year-row hover. The fixture now waits for completed tab
navigation before choosing a year; production navigation behavior is unchanged.
The 115-page native capstone export was checked with both changed figure pages
rendered and visually reviewed. No physical-tablet evaluation is implied.

Rollback: revert presentation/assets together and advance the worker build guard
as needed. Retain database constraints, manual-activation policy and all records.

## CRL-2026-11-07.8 — Confirmed assignments, ownership notices and panel alignment

Date: 7 November 2026, Asia/Manila. Choosing a different teacher now opens a second
Assign teacher? dialog with the actual teacher and section names plus Confirm and
Cancel. The selection remains a draft until Confirm; Cancel/Escape keeps the existing
assignment and sends no mutation. Confirmation captures the selected school year,
section and teacher rather than relying on later UI state. Pending requests retain
the existing duplicate-submission guard and disable confirmation/cancellation until
acknowledgement. Selecting the already-assigned teacher remains a no-op.

Assignment and unassignment errors, including the learner-ownership restriction,
now use the existing Okay-only NoticeDialog. They no longer reserve error space in
the right panel. Server rejection retains the current teacher. A post-save refresh
failure is reported as a saved assignment with an unsuccessful list refresh. Year
create/delete form errors retain their existing treatment. Unassign is a soft red
button aligned left below its dropdown, with matching dark-theme colors. The school
year heading is centered in the right assignment container.

Affected: SchoolYearAssignments, scoped coordinator CSS, worker90/build guard,
responsive checks and maintenance notes. Native capstone prose and the assignment
activity diagram now include the confirmation, cancellation and Okay-only rejection
paths. Editable drawio/SVG/PNG retain white actions, yellow decisions, the established
lane colors and typography. ERD entities/relationships and use-case permissions
remain accurate; this presentation change adds no stored entity or permission.

The existing server's transactional school/teacher checks, learner and assessment
ownership guards and atomic audit remain unchanged. Production readback confirms
unique active section assignments and school RLS. No schema migration or operational
record rewrite is required; assignment/learner counts remain intact. Do not bypass
the guard or move learners to implement a dialog.

Validation: clean npm ci; full npm run build with all 60 regression scripts,
optimized compilation and an all-dependency audit with zero reported vulnerabilities.
Actual-component checks passed at 320/768/1440 in light/dark themes, including named
confirmation, cancel-without-write, confirmed save, blocked reassignment/unassignment,
a single Okay button with no inline ownership error, retained teacher, centered year
heading and left-aligned red action geometry. Existing calendar, manual activation,
teacher/admin and prompt checks also passed. The updated native 115-page PDF was
exported; its activity page and justified note were visually checked together.
These software checks do not establish physical-device results.

Rollback restores presentation only; retain server guards, assignments, timestamps,
learner/assessment records and device journals. Never clear operational records as
part of a UI rollback.

## CRL-2026-11-07.7 — Display-only dropdown prompts and restored manual Go live

Date: 7 November 2026, Asia/Manila. Teacher assignment controls now show the title
Assigned Teacher above the field. Empty sections display No assigned teacher; it
is not a menu choice. The first actual teacher is first in the menu. Assignment
names remain visible after save, with a separate Unassign action preserving the
existing guarded removal path. Learner ownership and transfer restrictions remain.

Shared Select keeps hidden native options for their closed-control display and
required-field validity, but excludes them from popup items and keyboard/typeahead
navigation. Explicit hidden prompts cover coordinator year/teacher selection,
teacher class/year/section selection, relevant recovery destinations, administrator
year/school selection and registration. Administrator Section List now starts with
Choose school year and a selection message instead of choosing the first year;
refresh retains an existing valid choice. Meaningful empty-valued All filters,
backup-year defaults and recreate/create-or-match restore actions stay selectable.
No placeholder is silently converted into an actual assignment or selection.

Manual Go live is available independently of the selected school-year label. The
Outside school year card/badge/button behavior and manual API/database year gate
from .6 are superseded. Actual server start is recorded and shown as a manual event;
it does not prefill an out-of-range calendar schedule. Configured calendar dates
still enforce the year pair, chronological boundaries, reserved days and period
order. Future or ended enabled schedules retain their timing rules; Clear removes
automation without pausing live state. One live timeline per school/year, stale
revisions, school scope, published contents and teacher authority remain enforced.
Manual authorities retain valid bounded leases even for past-labelled years;
school-year-end expiry clamping applies to configured schedules.

The manual_activation_independent_year migration is applied as 20261107115735.
It changes the serialized trigger and scoped/private schedulers so unscheduled
manual live rows are neither rejected nor paused because today's year differs.
No existing row is reactivated, reset, deleted or relabelled. Timestamp fingerprints,
learner counts and section-assignment counts matched before/after. Scheduling year,
day exclusion and period-order constraints remain. The prior .6 migration remains
immutable and is superseded only for its manual year policy.

Affected: shared Select, SchoolYearAssignments, scoped CSS, teacher/admin/coordinator
prompt callers, assessmentSchedule, schoolAssignments, migration, worker89/build
guard, policy/browser checks and maintenance notes. Native capstone prose, assignment
and activation activity diagrams and school-flow ERD notes were updated in place.
Editable drawio/SVG/PNG retain the established palette, typography and lanes.
Use-case actors and permissions remain accurate without structural changes.

Validation: clean npm ci; full npm run build with all 60 regression scripts and
optimized compilation; all-dependency audit reported zero vulnerabilities. Actual
component checks passed at 320/768/1440 in light/dark themes, covering empty and
assigned teacher displays, first real menu choice, keyboard confirmation, assignment
and unassignment acknowledgement, year/section/admin prompts, manual live/pause for
a future-labelled year, and retained scheduling/numeric-time/teacher/admin layouts.
Database rollback-only trials verified manual activation survives reconciliation,
a second simultaneous live timeline is rejected, and scheduled year/reserved-day
violations remain rejected. Trials retained no operational changes. The native
115-page PDF's two activity pages and ERD page were rendered and visually checked,
with justified notes on the same pages. No physical-device result is claimed.

Rollback must retain the database's manual/scheduled distinction and all records;
restore compatible code or roll forward. Never reset assignments or reactivate
paused rows as part of a UI rollback. Keep device journals.

## CRL-2026-11-07.6 — School-year eligibility, reserved days and live time drawers

Date: 7 November 2026, Asia/Manila. The screenshot's 2026 start was an existing
manual activation of a 2027–2028 timeline. Earlier releases bounded only new calendar
choices and retained that timestamp in the editor. Calendar, API and database now
agree: eligible dates are January 1 of the first school year through December 31 of
the second, in Philippine time. A stop must follow its start instant. Stop days
before Start cannot be pressed; moving Start past a draft Stop clears that Stop.
Out-of-year historical starts do not prefill the editor or appear as new schedules.
Blank-start/server-now and Go live are allowed only inside the selected year pair.
Future years require an explicit future start; Set/Edit remains available.

BoSY, MoSY and EoSY dates follow that order, with distinct reserved calendar days.
The selected stop day remains reserved even for a midnight stop; exact stopping
still uses the chosen instant. Existing legacy inclusive-end dates stay readable.
Reservations use green/yellow/purple for their own period in every calendar and are
disabled, including days before an earlier period finishes or after a later period
starts. Open-ended schedules reserve the rest of their school year until edited.
These rules reject endpoint overlap, bridging, same-day separate-time bypasses and
reversed period order. Current single-live and school ownership rules remain.

Hours are now 01–12 with AM/PM; 00 is absent and is rejected when typed. This
supersedes .5's 00–11 presentation. Minutes remain 00–59. Numeric typing keeps the
popup open, scrolls/highlights the exact matching option immediately (3 then 5
selects 35 minutes), and Enter commits it. Clicking an option or leaving the field
also commits a valid draft; Escape discards it. Invalid characters/out-of-range
input cannot overwrite the committed value. Time values remain centered. Calendar
controls remove the blue ring while keyboard focus retains a darker border.

The assessment_calendar_eligibility migration is applied as 20261107104609. It adds
school-year bounds and calendar-day exclusion, extends the serialized trigger with
period order, and makes the private/scoped schedulers respect year boundaries.
The pre-existing out-of-year live activation is paused; its recorded timestamp,
all timeline rows, learner records and attempts are retained. Stored timestamp
fingerprints matched before/after. Existing signed authorities retain their bounded
revocation semantics; new authority expiry is also clamped to school-year end.

Affected: assessmentSchedule, schoolAssignments, TimelineCalendar,
SchoolAssessmentActivation, opt-in Select controls/styles, migration, worker88,
policy/browser regressions and maintenance notes. The native capstone text,
scheduling activity and school-flow ERD reflect the new rules. Editable drawio,
SVG and PNG keep the established colors, typography and lanes; use-case actors and
permissions remain unchanged. Figure notes stay justified with their diagrams.

Validation: clean npm ci; complete npm run build with all 60 regression scripts,
optimized compilation and all-dependency audit reporting zero vulnerabilities.
Actual-component browser checks passed at 320/768/1440 in light/dark themes,
including invalid historical prefills, future year bounds, reserved color/disabled
states, period order, reversed stop blocking, numeric drawer previews/Enter commits,
01–12 hours, zero rejection and existing teacher/admin layouts. Database rollback
trials rejected out-of-year manual activation/start/stop, same-day reservations and
reversed periods; accepted separate ordered dates; and checked the midnight stop
projection. No trial changes were retained. The scheduler is active with a successful
recent run; advisors add no new findings. The native 115-page PDF's scheduling and
ERD pages were rendered and visually checked. No physical-device result is claimed.

Rollback must retain the year/day constraints, timestamps and preserved records;
restore a compatible application or roll forward. Do not reactivate an out-of-year
row, rewrite historical starts or clear journals to undo a presentation change.

## CRL-2026-11-07.5 — Clickable calendar dates and editable numeric time

Date: 7 November 2026, Asia/Manila. Start and Stop date boxes are buttons again:
choose a boundary and then its calendar day. Manual month/day/year fields are
removed, superseding .4's direct date entry. Calendar navigation remains within the
selected school-year pair, with today's visible month clamped into that range.
Saved timestamps, current-clock defaults and vertical Start/Stop time rows remain.

Hour and minute dropdowns now also accept numeric typing. Hours are 00–11 with a
separate AM/PM choice; 00 represents the twelve o'clock boundary in that half-day.
Minutes are 00–59. Digits that cannot begin a two-digit value finish immediately:
6 becomes 06 minutes and another appended digit is ignored. Two-digit entry,
select-all replacement and dropdown selection remain available. Letters, signs,
exponents and out-of-range pasted values are rejected. Backspace/Delete resets
the field to 00. Values and time-menu labels are centered, with enough phone width
for full AM/PM text. Numeric mode and centered alignment are opt-in Select props;
normal year, section and other dropdowns retain their behavior and keyboard menus.

Affected: TimelineCalendar, SchoolAssessmentActivation, Select and scoped CSS,
worker87/build guard, responsive browser coverage and maintenance notes. The native
capstone text, scheduling activity continuation and editable drawio/SVG/PNG sources
now describe calendar selection and bounded typed times. White actions, yellow
decisions, swimlane colors and figure formatting retain the established design.
Existing ERD/use-case entities, relationships and permissions remain accurate.

Database readback confirms timestamp columns, valid ranges, one-live enforcement
and an active minute scheduler with a successful recent run. This interface-only
release requires no schema migration or operational-data rewrite. Scheduling,
authorization, scoring, attempts and local journals remain unchanged.

Validation: clean npm ci; full npm run build, including all 60 regression scripts,
optimized compilation and all-dependency audit with zero reported vulnerabilities.
Actual-component browser checks passed at 320/768/1440 in both themes, including
numeric limits, repeated digits, invalid paste, centered non-clipped AM/PM values,
clickable calendar boundaries, exact saved payloads, Clear retaining live state,
keyboard dismissal and existing teacher/admin/year layouts. The updated native
115-page document was exported and its scheduling page visually checked, with the
justified note on the same page. These checks do not establish physical-device
results. Rollback changes presentation only; retain timestamps, constraints,
scheduler and records. Do not clear device storage.

## CRL-2026-11-07.4 — Direct calendar date fields and vertical time controls

Date: 7 November 2026, Asia/Manila. The scheduling overlay removes the bottom
Philippine-time/blank-start helper sentence. Start time is above Stop time at all
widths. New configurations use the current Philippine clock when the overlay opens,
using the server clock offset; existing configured times are retained. The period
and school-year context is larger and semibold in both themes.

Start and Stop date boxes now contain a month selector, typed day and year selector,
synchronized with the custom calendar. New year choices are the selected school
year's two years. When today lies outside that range, the visible calendar month
is clamped into the range, avoiding the earlier all-disabled opening month. An
existing saved timestamp outside those choices stays visible as a disabled saved-
year option and is preserved until a date is explicitly changed. Invalid/incomplete
typed days disable saving, including numeric exponent input. Month/year changes
clamp an existing day to the month's real last day. Blank date semantics remain.

This supersedes .3's unrestricted calendar navigation for new UI choices. Exact
timestamp storage, server scheduling, tenant authorization, one-live/overlap rules,
manual start recording and Pause/Clear behavior remain unchanged. No database
migration or operational-data write is required: production readback confirms its
existing timestamp columns, live activation, learner records and healthy scheduler.
Worker86 refreshes assets while retaining device journals.

Affected: TimelineCalendar, SchoolAssessmentActivation, scoped coordinator CSS,
worker/build guard, responsive checks and maintenance notes. The native capstone
text and scheduling activity continuation describe direct entry and selected-year
controls; editable drawio/SVG/PNG retain established colors, lanes and typography.
The ERD and use-case relationships/permissions remain accurate without structural
changes. Figure notes remain justified and with their diagrams.

Validation: clean npm ci; full npm run build including all 60 regression scripts,
optimized compilation and an all-dependency audit with zero reported vulnerabilities.
Actual-component responsive checks passed at 320/768/1440 in both themes, including
780px phone height, typed month/day/year changes, invalid-day blocking, year choices,
current-time defaults, vertical time controls, heading typography, helper removal,
calendar geometry and a usable month for a distant school year. The native document
was read, updated and exported; the 115-page PDF's changed activity page was rendered
and visually checked. These software checks do not establish physical-device results.

Rollback restores the preceding presentation only; retain timestamp columns, grants,
constraints, scheduler and existing records. Do not clear local storage or rewrite
activation times as part of a UI rollback.

## CRL-2026-11-07.3 — Selectable calendar days and exact Philippine schedule times

Date: 7 November 2026, Asia/Manila. The old calendar opened on today but blocked
all dates outside the school-year label's calendar bounds. Those restrictions are
removed; scheduling dates are separate from the assessment's school-year grouping.
Set start/stop dates remains editable before activation. A 12-hour hour/minute/AM-PM
control configures each boundary. Future ranges auto-start when due; an omitted
start with a stop uses server time. Go live without automation records its actual
server start. Start-only ranges are allowed; stop must be strictly after start.

Before year selection, Assessment shows only “Select school years first. Timelines
should show up here.” Each card adds its period's meaning and stacked Start/End
rows. Teacher Overview stacks the period above SY on the left, with Start above End
on the right. Layouts, colors and time menus adapt to narrow screens; year popup
alignment stays matched. Escape closes an expanded dropdown before its parent
ClassDialog. Existing manual start seconds survive unchanged when adding a stop.

The preserving assessment_timeline_clock migration adds starts_at/ends_at as
TIMESTAMPTZ and keeps legacy date projections for older clients. Date-only schedules
convert to midnight Philippine start and midnight after the final day, preserving
prior inclusive-end behavior. Existing unscheduled live rows use their last stored
state timestamp as a migration fallback; new activations record exact server time.
Timestamp range exclusion replaces the old calendar-day restriction. Adjacent time
ranges may share a day but cannot overlap. One live timeline per school/year, RLS,
serialized mutations, stale revisions, Pause/Clear and retained attempts remain.
The private minute job and request reconciliation check exact instants. Offline
lease expiry is clamped to the chosen stop instant, with existing revocation limits.

Affected: assessmentSchedule, schoolAssignments, coordinatorPolicy, Prisma,
SchoolAssessmentActivation, TimelineCalendar, TeacherLiveTimelines, ClassDialog,
scoped styles, worker85 and focused policy/browser checks. Native capstone prose,
scheduling activity continuation and school-flow ERD include timestamps and stacked
layout. Editable SVG/drawio/PNG sources retain established palettes and typography;
use-case actors/goals remain accurate. No scoring or learner record rewrite.

Validation: clean npm ci completed; full assessment regression suite passed. Policy
checks cover future-to-live and exact stop boundaries, AM/PM conversion, adjacent
ranges, stop-only server start, stale edits, manual start recording, exclusive live
activation and preserved signed authority. Responsive actual-component checks cover
320/768/1440 in both themes, selectable days before Go live, time payloads, Clear,
subtitles, placeholder and stacked teacher/card geometry. Updated native activity
and ERD pages were exported and visually verified with their notes on the same page.
The final full npm run build passed all 60 scripts and optimized compilation; the
dependency audit reported zero vulnerabilities. The preserving timestamp migration
was applied as 20261107063336 after confirmation. Database rollback trials verified
future/due/ended states, one-live conflict rejection, Clear retaining live/inactive
state, manual start recording, adjacent ranges, persistent Pause and a due schedule
waiting for the current live slot before activation. Existing records and the real
BoSY activation were retained. GitHub/Vercel publication follows those checks.
Physical-device and exact scheduler wakeup latency measurements were not performed.

Rollback: keep compatible timestamp columns, constraints and authority expiry. Do
not revert to date-only backend decisions or remove legacy fields while older
clients remain. No account, class, learner, assessment or journal reset is needed.

## CRL-2026-11-07.2 — Compact year controls and clear scheduling feedback

Date: 7 November 2026, Asia/Manila. School Year removes the assigned-section
sort. Search, Newest/Oldest year first and Create school year share one horizontal
row; search is wider, with equal sort/button widths. The panel gap is 14px and
the assignment panel gains that space. Narrow screens retain contained scrolling.
Calendar overlays open on today's Philippine month/year, including when editing;
saved dates remain visible in the date fields. Set changes to Edit after saving
and returns to Set after Clear. The year field and popup now share their width
and alignment. Navigation includes intervening years when the selected school year
is distant from today. BoSY uses green, MoSY yellow and EoSY purple selected dates.

Clear removes optional dates without pausing a live assessment or activating an
inactive one. The applied preserving trigger migration and the application agree
on that state. Date mutations return the committed assessment row and server time;
the card updates without waiting for a second full setup request. Administrator
section/invitation forms, coordinator assignment/year/backup forms and teacher
record imports finish their saving state after acknowledgement while lists refresh
separately. Errors remain visible; server validation, locks and transactions stay.
This removes avoidable UI waiting, not network or database latency guarantees.

Teacher catalog now includes school-scoped timeline display metadata separately
from signed start authority, including future dates. Overview shows current live
periods and end dates, or the next upcoming schedule when none is live. A saved
future schedule is labelled Scheduled and never grants an early start. Paused and
future timelines issue no start grant. Offline catalog merging retains the display
metadata and accepts authoritative empty lists. Worker84 supersedes83 without
clearing journals. One-live, overlap, stop-date and school-isolation rules remain.

Affected: SchoolYearAssignments, SchoolAssessmentActivation, TimelineCalendar,
TeacherLiveTimelines, shared coordinator CSS, coordinator/admin save forms,
ClassRecordImport, OfflineRuntime, coordinatorPolicy, schoolAssignments, worker,
focused regression/browser checks and clear_schedule_preserves_live.sql. The main
capstone text and scheduling activity continuation reflect Clear and upcoming
status. Editable drawio/SVG/PNG sources preserve the established white actions,
yellow decisions and blue/purple/green lanes. Existing ERD/use-case relationships
remain accurate; no new entities or actor permissions are introduced.

Validation: clean npm ci completed; full npm run build passed all 60 regression
scripts, the optimized production build and the all-dependency audit (zero reported
vulnerabilities). Actual policy checks cover live/inactive Clear, acknowledged
mutation rows, future/live/paused catalog serialization and offline metadata merge.
Responsive actual-component browser checks passed at 320/768/1440 in both themes,
covering menu alignment, today/default month, three date colors, Set/Edit/Clear,
save without a second setup load, upcoming Overview, compact controls and existing
selection/notice/navigation flows. Production migration history and trigger readback
confirm the applied Clear policy and active minute scheduler; the real future BoSY
schedule is preserved. Native document readback and PDF review verify updated text
and diagram layout. Physical tablet and network-speed measurements were not run.

Rollback: keep the compatible Clear trigger and one-live/date constraints. Reverting
the new backend can reintroduce Clear/Pause disagreement; do not change records,
remove schedules, weaken tenant policies or clear device storage to roll back UI.

## CRL-2026-11-07.1 — Single live timeline, scheduling overlay and stable roster controls

Date: 7 November 2026, Asia/Manila. Completes the preceding unreleased Overview
and schedule redesign together with the user's added navigation/selection fixes.
Teacher Overview uses a white, thin-bordered live card with shared typography,
16px corners and only the parent grid gap before statistics. Date editing opens
Set start/stop dates in a compact ClassDialog; cards no longer expand. The two
explanatory paragraphs and calendar hint are removed. Save dates, Cancel and Clear
dates and pause preserve existing policies. A Select menuMinWidth option gives the
calendar year a readable 132px popup without changing other dropdown defaults.

Coordinator Assessment starts at Choose school year. Teacher Conduct, Records and
Analytics also require explicit year selection on opening; data hydration does not
choose the newest year. Explicit choices survive ordinary refreshes. Direct learner
View navigation retains its intentional class context. Conduct keeps search/filters
first and Add learner, Import, Select all, Deselect all, Delete selected on the right
of one sticky, horizontally contained toolbar. Selection changes do not move it.
Shared profile image validation uses a compact notice with one Okay button, covering
teacher and coordinator/admin profiles. Competing activations use the same notice.

A preserving migration adds partial unique index
`one_live_assessment_per_school_year` and serializes direct trigger writes with the
shared-library advisory lock. Manual and immediate scheduled activation reject a
second live period in the same school/year. Separate schools/years remain independent.
Non-overlapping future schedules remain configurable. If a manual timeline is still
live when a future schedule becomes due, the schedule shows Waiting; it cannot
activate until the current timeline is paused. The owner-only minute job closes ended
periods first and then activates eligible waiting periods. A restricted SECURITY
INVOKER function reconciles only the authenticated school under RLS during catalogs
and authoritative starts, avoiding minute-boundary lag. Catalogs require stored live
state as well as date eligibility. The existing cron routine is not granted to the
application role. Existing grants/attempt capture and their offline limits remain.

Affected: teacher page and live-card CSS; coordinator schedule/calendar/Select;
shared NoticeDialog/ProfilePhotoEditor; school assignment and activation policy;
Prisma index documentation; `single_live_assessment_timeline.sql`; existing policy
and responsive checks. Worker83 refreshes assets and preserves local journals.
The main native capstone text, schedule activity continuation and school-flow ERD
reflect the overlay and one-live constraint. SVG/drawio/PNG sources keep the established
white actions, yellow decisions, blue/purple/green lanes and ERD theme. Use-case goals
and actors remain accurate. Expansion and multiple simultaneous activations are
superseded by this release.

Validation: clean npm ci completed. Actual server/helper tests cover bounded dates,
one-live rejection, Pause/Resume and stale versions. Supabase rollback trials rejected
both manual and automatic second activation, retained a due waiting schedule, and
activated it through the restricted school function after pausing the current period.
Tests left no synthetic records; real learners and current activation were preserved.
Responsive browser checks passed at 320/768/1440 in light and dark themes, including
year-number wrapping, dialog Save/Cancel/Escape, notices, tab defaults, 60-row sticky
selection, Overview spacing and existing navigation. The final full npm run build
passed, including all regression gates and a zero-vulnerability audit across all
dependency types. The updated 115-page native document export was rendered and
changed activity/ERD pages were visually verified.

Deployment/rollback: migration is applied before release. Keep the partial unique
index and compatible stored-live/date checks when rolling back UI changes. Reverting
to an older backend that infers live solely from dates can misrepresent Waiting
schedules. Do not reset records, remove schedules or relax RLS as a rollback shortcut.

## CRL-2026-11-06.7 — Balanced school-year panel and control widths

Date: 6 November 2026, Asia/Manila. The coordinator School Year directory now
uses a moderate 1.2:1 desktop width ratio against its assignment panel, replacing
.6's wider split. The Create school year button uses a centered, bounded width;
search is wider than either horizontal sort dropdown. Narrow layouts retain a
contained horizontal control row and stacked panels. The empty assignment state
now reads “No sections for this school year yet.” Worker82 refreshes UI assets
without clearing saved journals.

Affected: `SchoolYearAssignments.jsx`, scoped coordinator CSS, worker cache gate,
existing responsive browser checks and these maintenance notes. The main capstone
school-year description, Figure 15 note and release summary reflect the layout.
Activity/use-case/ERD relationships and established diagram colors are unchanged.
No schema or record mutation is required for this presentation-only change. The
live database was checked: records remained intact and the timeline job succeeded.

Validation: clean `npm ci` and full `npm run build` passed, including the complete
regression suite. The security audit reported zero vulnerabilities across all
dependency types. Browser geometry checks passed at 320, 768 and 1440 pixels in
light/dark themes for relative panel widths, centered button, unequal search/filter
widths, exact empty state and contained narrow layouts. The updated capstone figure
page was rendered and visually verified.
Rollback restores the preceding CSS and text; no database rollback is needed.

## CRL-2026-11-06.6 — Optional timeline schedules and wider school-year navigation

Date: 6 November 2026, Asia/Manila. Coordinator School Year gives the directory
more horizontal space, keeps search and both sort controls in one row, and uses
shorter rows with small rounded section counts. Each row has its own accessible
trash icon and deletion target. The detail header no longer contains deletion.
The narrower detail panel retains direct teacher assignment dropdowns.

Assessment cards remove the repeated year label and expand inline for custom
month/year calendars. Start and end days are inclusive in Asia/Manila: activation
begins at midnight on the first day and closes at midnight after the final day.
Scheduling is optional and recommended. Enabled schedules cannot share a day in
one school/year, enforced by both the serialized application mutation and a
Postgres exclusion constraint. Dates belong to the two calendar years of the
selected school year. Saving enables the schedule and clears an explicit pause.
Pause persists until resumed/resaved. Go live outside an enabled date window is
rejected; removing a schedule pauses the timeline and restores manual control.

A private pg_cron job refreshes stored activation every minute with the browser
closed. API catalogs and authoritative new starts independently evaluate the actual
Philippine date, avoiding scheduler lag at boundaries. Newly issued signed offline
leases expire at the earlier of 24 hours or the scheduled closing boundary. Existing
captured attempts retain immutable contents and replay rules. A disconnected device
cannot immediately learn a later pause or a shortened deadline; reconnect refreshes
its policy. Teacher Overview shows live periods and configured end dates, or
“Not set by your coordinator”. Main-menu and Conduct catalogs refresh on focus and
at 15-second intervals while visible.

Admin Sections opens on hover or click, retains pointer access across its flyout,
and uses an arrowhead plus Section List / Deleted Sections labels. Mobile placement
opens below the trigger to avoid covering it. Deleted Sections centers and enlarges
its empty state. Worker81 refreshes assets without clearing journals.

Affected: coordinator/admin components and scoped CSS, teacher Overview and live
notice component, school assessment policy/helpers, Prisma schema, preserving
`docs/migrations/assessment_timeline_schedules.sql`, regression/browser checks and
native editable diagrams. Main capstone updates include role/navigation text,
Figure 7, the Figure 15 scheduling continuation and Figure 26c scheduling fields;
activities retain white actions, yellow decisions and the existing lane palette.

Validation: clean `npm ci`; audit reported zero vulnerabilities including dev,
optional and peer dependencies. Schedule regression covers Philippine midnight,
whole end day, leap dates, overlapping/adjacent windows, stale revisions, schedule
removal/manual activation, Pause/Resume and deadline-bounded authority. Actual
Supabase rollback trials confirmed exclusion/check constraints, live/pause/ended
state, revision increments and private job execution. Existing records were retained;
synthetic test years were rolled back. Native document export was rendered and its
changed figure pages visually checked. Responsive browser checks passed at 320/768/1440 in both themes for the new
calendars, blocked dates, saved ranges, row trash targets, teacher notices, sustained
hover/click flyouts and centered empty state. Earlier school-flow checks passed
at 320/390/768/1024/1440 in both themes. The full production build passed.

Deployment/rollback: apply the preserving migration before this client/server code.
Existing timelines default to manual mode. Do not remove date columns or reset live
records during rollback. Review/disable enabled schedules before reverting to a
manual-only application and explicitly stop the new scheduler if reverting policy.
The older three-card manual activation remains supported when scheduling is off.

## CRL-2026-11-06.5 — School navigation, immediate start feedback and section recycle bin

Date: 6 November 2026, Asia/Manila. Coordinator School Year uses a separate
searchable year directory and assignment detail panel. Independent year and
assigned-section sorts retain the selected year; improved teacher dropdowns save
assignments directly. Assessment shows three timeline cards, with blue Go live
and light-red Pause. Go live creates or updates the trigger atomically against
its current revision and published contents. Teacher records cards align identity
and section counts left, with the arrow right.

Admin navigation labels its school staff view Coordinators. Revoked coordinator
invitations remain in Invite Coordinator, labelled Revoked with Copy disabled.
Sections opens a sliding sidebar flyout with Section list and Deleted Sections.
Deleted definitions retain a 30-day expiry, original class and archive references.
Restore retains the original teacher destination, rejects expired/conflicting
records and rolls back if archive recovery fails. A private, scheduler-only job
runs each minute to remove expired definitions and detach their historical class
links. Existing archive deadlines continue to govern retained encrypted records.
No manual permanent-delete shortcut, roster reset or account recreation was added.

Teacher Start opens immediately with a checking skeleton and enables confirmation
only after live eligibility is known. The selected timeline notice replaces generic
prerequisite instructions. Cancellation ignores late replies; authoritative server
start checks remain. Conduct actions share the horizontal filter row, and Records
reuses the class-record import overlay. Refresh buttons expose pending feedback and
refreshed views show skeletons. Teacher profiles permit validated unique usernames;
the assigned school remains fixed. Picture and hover layers share a circular shape.
Worker80 refreshes interface assets while preserving device journals.

Affected: school assignment helpers and API, teacher profile API and page, coordinator
and administrator components/styles, Prisma SchoolSection, section_recycle_bin.sql,
regression/browser checks, and matching editable activity/use-case/ERD figures.
Native capstone prose and figure continuations were updated in place. PDF review
confirmed 114 pages with revised figure notes kept beside their diagrams.

Validation: clean npm ci; full audit reports zero vulnerabilities; 59 verification
gates and optimized compilation passed. Synthetic browser checks cover 320, 390,
768, 1024 and 1440px with light/dark themes, year search/sorts, direct assignment,
three cards and live/pause actions, countdown/restore dialog, circular picture hover,
start notice and admin navigation. Database rollback testing confirmed expiry and
historical-link detachment, one retained learner, no temporary year, an active
cron job and no application-role permission to invoke cleanup. Security advisors
reported no warning/error. Physical tablet transport remains a device check.

Rollback: keep the additive expiry columns and existing recovery references; do not
run account provisioning or erase journals. Restoring the old UI does not require
removing the expiry job. The trigger also supplies expiry dates to legacy deletes.

## CRL-2026-11-06.4 — School section assignments and coordinator-controlled timelines

Date: 6 November 2026, Asia/Manila. Each school now has one administrator. The
existing administrator belongs to Amihan; the other two school administrators were
provisioned on explicit instruction. Required user school IDs, a partial unique
admin index, restricted request transactions and school policies prevent cross-school
access. Public admin signup, new-school creation from a school admin session and
admin invitations are retired. Admins retain same-school staff access controls and
coordinator invitations, with a new Sections menu for school-year section settings.
No passwords or account hashes are included in source.

Coordinators create school years, assign administrator-created sections to a teacher
in the same school, and create school-year BoSY/MoSY/EoSY assessments as drafts.
Go live and Pause control future starts. Main contains School Year, Assessment,
Records and Assessment Contents; Classes and coordinator roster mutations are removed.
Records reuses Teacher Scoresheet, Class Summary and Class Record with Print/Export
and no score or remark editing. Occupied sections cannot move to another teacher.
Teacher Conduct restores multi-row learner entry, class-record/SF1 import and protected
learner deletion for the assigned class. Duplicate LRN/name checks are class-specific,
permitting enrollment in another school year. Year menus show newest active years
first. Normal and transactional start checks require a live eligible timeline.

SchoolSection and SchoolAssessment are new school-scoped entities. Preserving
migrations add composite constraints, lookup indexes, assignment validation and the
one-admin rule. Existing Jupiter ownership and the single learner entry were retained;
no assessment, archive, backup or journal reset was performed. Nested mutation callbacks
use real savepoints to avoid partially committing handled validation errors. Signed
offline timeline authorities last 24 hours. A fully disconnected device cannot receive
a pause immediately; its last synced lease bounds new starts. Already-conducted valid
offline captures replay their immutable version. Pre-cutover signed journal entries
retain compatibility; unsigned catalog-only offline starts are rejected. Worker79
updates assets without erasing device work.

Affected: access/auth/assessment/import APIs; teacher Conduct and OfflineRuntime;
CoordinatorConsole plus SchoolYearAssignments/SchoolAssessmentActivation; admin
SchoolSections/SchoolStaff; school context, policy and assignment helpers; Prisma;
four docs/migrations scripts; regression fixtures; worker and editable diagrams.
The main native capstone now matches these roles and activation rules. Thirteen
activity/use-case/ERD placements include two new continuations and retain consistent
palettes and shapes. Native PDF QA: 114 pages, 61 named destinations, revised figure
notes kept with their figures and the full release baseline on one page.

Validation: clean npm ci; zero vulnerabilities from the full dependency audit; all
58 verification gates; offline packaging and optimized production build. Responsive
real-component browser checks at 320/390/768/1024/1440 px cover assignment, draft/live
activation, read-only reports, admin drawer, staff, invitations, logs and section
add/edit/delete dialogs. Rolled-back database checks reject duplicate assignment,
a second same-school admin and foreign-school access/writes. DB readback retains one
active admin per school, one learner and no temporary 2099 year. Security advisors
report no warning/error, only the pre-existing closed assessment_windows INFO.
Physical device installation and peer Wi-Fi transport remain device checks.

Rollback: these are additive preserving schema changes; retain the new tables/columns
and assigned admin school IDs. Do not restore global admin access or replay account
provisioning. Deactivating a trigger pauses future online starts; synchronize devices
before judging offline revocation. Credentials are delivered privately in the reply.

## CRL-2026-11-06.3 — Administrator school staff and scoped activity review

Date: 6 November 2026, Asia/Manila. Admin login uses the supplied administrator
SVG (artwork preserved, empty viewport trimmed), centered logo/Hello and a white
card on sky blue. School creation stays in the directory. A selected school has
an arrow back control, centered name and separate staff categories with pictures,
independent search/name sorts and teacher learner-count sorts. Dark avatar hover
retains a visible ring. Coordinator teacher cards add a section shortcut beside
Class Record, reuse the protected section form with school-year selection, and
show “0 section”. Main worker78 refreshes assets without erasing device journals.

Platform Logs requires one school or the separate Administrator access category;
there is no combined all-school feed. Ten-entry pages, scoped cursor/detail/staff
checks and an explicit detail allowlist protect account and learner data. New
signup logs the claimed invitation, redeemer name and role in the same transaction.
Portal sign-in, school registration and coordinator/admin invitation changes are
recorded. Additive platform_log_scope migration adds nullable routing/name
snapshots and a composite page index; an invoker trigger captures names/schools.
All 63 prior log entries were retained and scoped. Existing RLS remains intact;
seven-day activity retention remains separate from recovery/backup retention.
No accounts, learner records, assessments, archives or backups were reset.

Affected areas: PortalAccess, SystemAdminDashboard/Logs/SchoolStaff, coordinator
class UI, access API, registration, platformLogs, Prisma, worker and tests.
Clean npm ci, zero-vulnerability all-dependency audit, 57 regression scripts and
optimized build passed. Real-component browser checks passed at 320/390/768/1024/
1440px, including staff switching/search, log/redemption detail and the actual
section shortcut save payload. Database trigger/RLS insertion was verified in a
rolled-back transaction; no synthetic activity persisted. Native capstone prose,
data dictionary and Figures 7/19/26 continued were updated and exported to PDF for
visual verification with the established diagram palette/typography. Rollback can
restore presentation/API source while retaining the harmless additive columns;
never remove log records or replay the earlier school cleanup.

## CRL-2026-11-06.2 — Consistent headers, theme controls and invitation rows

Date: 6 November 2026, Asia/Manila. Admin/coordinator theme controls match the
Teacher 62px target, 56×28px track and 24px thumb; logos become white in dark mode.
Coordinator switch and sign-out share one right-aligned action group. Teacher
main-menu DOM order is switch then Logout, preserving keyboard and visual order.
Dark selected coordinator tabs are white with black text and keep their selected
appearance on hover. Admin content is white with its sky-blue sidebar retained.
Only the sidebar picture opens Profile; name/username remain non-interactive.
Coordinator invitation creation no longer adds a duplicate dismiss card. Each
active invitation has a separated school label, code/Copy group and Revoke action;
clipboard failure provides an accessible manual-copy message. No invitation,
account, assessment, offline journal or schema mutation is part of this UI change.
Validation: clean npm ci, zero reported audit vulnerabilities, all 56
regression scripts and optimized build passed. Responsive admin/coordinator
checks passed at 320–1440px; Teacher header checks passed at nine widths in both
themes. Copy uses the actual displayed code; selected dark navigation was checked
after transitions settled. Capstone implementation prose is updated; diagram scope,
relationships and established palette are unchanged. Main worker77 refreshes assets
without erasing device data. Rollback is presentation-only.


## CRL-2026-11-06.1 — Administrator school directory and responsive sidebar

Date: 6 November 2026, Asia/Manila. Platform administration uses a sky-blue
sidebar, accessible mobile drawer with outside/Escape dismissal, profile identity
entry, bottom red sign-out, combined school/coordinator/teacher directory and
school-bound coordinator invitations. Admin roles remain invitation-only.
The explicitly authorized Tuyan school, its legacy coordinators, teacher and
linked records were permanently removed in a scoped transaction; the existing
platform.admin was already the sole administrator. Other schools were preserved.
Coordinator themes, actual lock icons, profile picture frame cleanup, aligned wider
Logs directory and bounded atomic generation of 1–50 teacher codes are included.
Generating a batch retains other valid codes; reset remains explicit. Teacher
filter wrappers have no extra underline. No assessment scoring changes. Mobile theme icons retain their visible knob even
where the coordinator header hides other small-screen subtitle spans.
Clean npm ci and all-severity audit passed with zero vulnerabilities. The 55
existing regression scripts and new batch-invitation regression passed; browser
checks at 320/390/768/1024/1440px covered the actual admin drawer, staff lists,
invitation dialog and theme. Production compilation gates deployment. Native capstone prose
reflects school management, batch invitations and removal of obsolete test entries.
Destructive cleanup is not automatically replayed by builds or migrations.


## CRL-2026-11-05.5 — Automatic coordinator verification and consistent school workspace

Date: 5 November 2026, Asia/Manila. Coordinator sign-in automatically requests
configured 2FA after valid credentials on an unrecognized browser. Five-minute,
single-use random challenges store only SHA-256 tokens, reserve at most five code
attempts atomically and recheck role, account status, school and session version.
Signed HttpOnly browser recognition lasts 30 days and is bound to the account,
role, browser agent and security version; cleared cookies require verification.
Password/security changes revoke recognition. There is no optional authenticator
login disclosure. Eye icons and sliding Sign In / Sign Up selectors are shared in
appearance with Teacher access, with reduced-motion support.

Main opens School Year first. Year deletion keeps password, concurrency, archive,
transaction and ownership checks but no longer asks for a synchronized-device
checkbox. Classes lists all school teachers without paging, using bordered hover
cards, circular avatars, a section pill beside the name and blue Class Record.
Logs replaces Audit Log; assigned-class counts use one filtered relation selection
in Classes and Logs, instead of obsolete teacher.section text. Repeated tab titles
are visually hidden while preserving page headings for assistive technology.
Codes retains Teachers/Active invites only and removes the second teacher list.
New invitation redemptions retain the teacher's name as well as their account FK;
older used codes lacking a redeemer remain explicitly unavailable, never inferred.
Coordinator profile panels have explicit borders and spacing independent of broad
admin button styles. Teacher Conduct filters occupy one compact row with local
scrolling on narrow screens; scoresheet cells keep visible grid lines.

Applied additive migrations 20261105144134 (closed-RLS login challenges) and
20261105144648 (nullable invitation redeemer name). No accounts, assessment evidence,
offline journals or previous backups were reset. Main capstone and editable
Figures 13/26 describe automatic verification and actual account relationships.
Validation: clean npm ci; full regression suite including single-use/attempt/expiry,
role/version/lock and browser-recognition tests; responsive real-component browser
checks at 320–1440px. The all-dependency audit reported zero vulnerabilities; all 55 verification
scripts and the optimized production build passed. Live deployment is verified
against its GitHub commit before handoff. Rollback must preserve the new nullable columns and challenge table;
never bypass enabled 2FA or infer legacy invitation users.


## CRL-2026-11-05.4 — Correct installer startup registration export

Date: 5 November 2026, Asia/Manila. Final live verification of .3 caught a learner
installer startup failure: InstallRuntime imported a registration function that was
still local to LearnerPwaShell. Next reported the unresolved named import as a build
warning while completing compilation. The live browser check correctly blocked handoff.

Move the existing registration function into lib/learnerWorker.js and import that
same exported function in both consumers. Registration retains the Teacher worker,
removes only an obsolete root-scoped Learner worker, and uses /learner scope. No DB,
credential, learner evidence or offline journal changes. New regression checks invoke
the exported registration with real module loading and mount the actual InstallRuntime
in browser QA so an unresolved import cannot hide behind server-only HTML checks.
The build wrapper now treats Next's unresolved-export warning as a failure, even if
Next exits zero; its regression verifies maintenance never runs after that failure.
Clean install, zero-vulnerability audit, 54 regression scripts, optimized build and
responsive runtime checks are required before the deployed-browser check. This supersedes .3's installer startup, with its other
approved changes retained.

## CRL-2026-11-05.3 — Separate app installation, staff signup and school workspace polish

Date: 5 November 2026, Asia/Manila. Request: correct iPhone learner/teacher identity,
provide clear Android installation, simplify coordinator navigation and teacher-row
Records, refine profiles/security, replace native dropdowns, and move legal agreement
to registration. The supplied crl-app-ra.svg is used for coordinator access.

Root metadata is neutral. Teacher/login, learner and dedicated /install/teacher and
/install/learner pages serve one role manifest and matching Apple title/icon. Stable
manifest IDs remain /teacher and /learner; distinct labeled PNG icons reinforce the
role. Install events are accepted only for a matching current route plus one manifest.
No cookie-consent redirect can send a learner install to Teacher/landing metadata.
Android help offers browser install or Home-screen shortcut without clearing journals.
Native WebAPK installation and icon placement remain under browser/OS control.

Coordinator Main replaces Coordination and comes first; Codes replaces Overview.
Teacher cards show section counts and their own Records button. The separate Records
tab is retired; report components, ownership and print/export behavior are retained.
Coordinator profiles use Edit and an animated Security & Privacy section for password
and local TOTP setup. Password/2FA changes revoke stale sessions, require password and
current TOTP where applicable, and use actor/version-bound ten-minute setup tokens.
Teacher Edit name exposes structured name fields only, and its profile install panel
is removed. Both role QR setup views generate locally; no authenticator key is sent
to an external QR service. A shared accessible Select supplies animated menus,
keyboard/typeahead controls, bounded popovers and reduced-motion support across pages.

Detailed Terms/Privacy overlays are linked beside unchecked signup agreement controls.
UI and registerAccount reject missing/false/stale acceptance for new registrations.
Applied additive migration 20261105104955 records policy version/server acceptance time;
legacy accounts remain null. Staff agreement does not substitute for learner/guardian
consent or the school's lawful basis. Original records and device journals are retained.

Validation: clean dependency install and all-severity audit (zero vulnerabilities),
53 verification scripts and optimized build; actual public HTML verifies one matching
manifest/Apple identity on six routes. Browser QA at 320/390/768/1024/1440px checks terms,
required agreement, custom-select pointer/keyboard/closing, teacher-row Records/counts,
and profile/security overlays with no page errors or horizontal overflow. New server
security tests cover TOTP tampering, wrong actor/version, bad code, enable/replay,
password plus TOTP, disable and session rotation, plus profile school/role allowlisting.
The local Prisma binary download was blocked by environment network policy, so local
compile/unit checks used Prisma's no-engine generation; production must regenerate
its normal engine and pass deployed API checks. No dependency versions changed.

Capstone implications: Figures 13/14/16/26 and editable sources use the established
palette/typography and now reflect agreement, profiles/security, per-teacher Records
and acceptance fields. Main document prose is updated to the same behavior. Physical
iPhone/Android Home-screen creation and physical offline pairing are not proven by
browser emulation. Rollback may retain the nullable acceptance columns; never infer
legacy consent, change stable installed app IDs, or erase unsynchronized device data.

## CRL-2026-11-05.2 — Complete the approved preserving school-role release

Date: 5 November 2026, Asia/Manila. Request: finish the approved multi-school role
separation, demo accounts, live database, deployment and capstone updates.

PR #17's role architecture is deployed. The exact approved preserving migration
20261104160712 applied successfully, retaining all 27 table count/content invariants.
Existing records and local journals remain. Three new schools, five coordinators,
ten teachers and one separate platform administrator are live; all demo 2FA is off.
Old coordinator shared passwords were individually rotated. The original teacher
credentials and 2FA setting were retained. No destructive reset was performed.

Final fix: app/api/coordinator/route.js serializes the actor through adminProfileSelect,
excluding passwordHash/twoFactorSecret; scripts/verify-admin-security.cjs asserts this.
The applied SQL is recorded in supabase/migrations; migration/handoff/README and main
capstone documentation now distinguish this live release from the superseded blocked
reset. Editable diagrams retain the consistent existing palette, type and geometry.

Validation: clean npm ci; npm run build including the all-severity dependency audit
(zero vulnerabilities), 52 verification suites and optimized compilation passed.
Earlier live school-RLS checks and responsive role portals (320–1440px) passed.
No credentials or data exports are committed. Physical Android installation and
physical offline pairing are outside what browser verification can demonstrate.
Rollback: retain the expanded schema and records; do not revert to the former
unscoped admin APIs or reset local journals. Coordinate any schema reversal separately.

## CRL-2026-11-04.11 — Data-preserving school-role cutover (prepared; exact approval pending)

Date: 4 November 2026, Asia/Manila. Follow-up fad98cec-2a71-4150-8f35-514ce3be538c.

Replaces .10's reset-dependent migration with a preserving upgrade. The proposed
`preserve_records_school_role_separation` migration maps the existing single school,
converts former administrator accounts into that school's Reading Coordinators,
retains user/teacher/class/learner/assessment/archive/backup IDs and content, and
adds school composite keys, constraints, triggers and restricted-role RLS. No
TRUNCATE, DELETE or operational reset is present. It refuses a live assessment,
uses a bounded lock timeout, and compares row counts and normalized content digests
for all 27 existing tables before commit. Only role/session/school metadata and
new school columns are excluded from those content comparisons. Identity, evidence,
enrollments and encrypted archives/backups are retained byte-for-byte.

Removed the candidate client data-epoch boundary: this rollout must not clear local
offline stores or pending journals. Existing teachers may sign in again online to
refresh versioned authorization; their saved work is retained. Fixed offline-session
bootstrap to authenticate the current teacher, check account status/session version,
and mint app-scoped versioned bearer tokens for subsequent synchronization. Teacher
password changes now increment session version; teacher sign-out/2FA no longer clears
the separate platform-admin cookie.

Validation: clean npm ci; live all-severity audit with zero vulnerabilities; full
npm run build and all 52 gates passed. Expanded school-role tests exercise the real
offline-token bootstrap, bearer acceptance, disabled-account rejection, no client
reset boundary, and absence of entry deletion in the preserving SQL. Independent
PostgreSQL rehearsal verifies all 27 preservation checks, original account/class/
learner retention, legacy coordinator mapping and cross-school denial. The three
new demo schools, 5 demo coordinators, 10 demo teachers and separate new platform
administrator remain privately prepared, not created live. Two existing coordinator
accounts will retain IDs/history and receive unique replacement passwords at the
approved rollout; no account is deleted. Existing-school workspace is additional to
the three demo schools. Existing 2FA settings are preserved; demo 2FA remains off.

PRODUCTION BLOCK: automatic approval review rejected this second, non-destructive
migration because exact approval of the production DDL/RLS/trigger/role-conversion
cutover and table-lock blast radius was not explicit. No schema, backfill, role
conversion, password rotation, account seed or production deployment ran. Preflight
readback still showed 3 accounts, 33 learners, 4 assessments, 1 archive, 4 recovery
items and 8 audit events; no live host and no pending roster purge. These counts are
validation evidence only, not a promise that ordinary concurrent activity stops.
The only earlier applied change remains additive role-enum migration 20261104142646.

PR #17 contains the concrete migration and reviewable source. Do not split, disguise
or indirectly execute the rejected action. Obtain explicit approval for migration
`preserve_records_school_role_separation`, including table locks, backfill, role
conversions, triggers and RLS, before applying it. The requested production rollout
and working demo credentials remain outstanding. No secrets or learner records are
committed. The native capstone distinguishes this preserving candidate from .9's
production baseline; role/ERD figures are still the intended schema design.

## CRL-2026-11-04.10 — School roles and account enrollment (candidate; cutover blocked)

Date: 4 November 2026, Asia/Manila. Request a651a953-5802-4541-967e-4fb2c7f29065.

The candidate separates `/coordinator` from the platform `/admin` console.
Coordinators share their assigned school's assessment workspace; schools are
isolated through an AsyncLocalStorage-scoped PostgreSQL transaction, restricted
role and RLS. Years and library heads use school composite keys. Teacher ownership
and saved assessment versions remain. Administrator-issued coordinator/admin
invitations and coordinator-issued teacher invitations bind role, school, issuer,
expiry and single redemption. Registered schools replace free-text teacher school
entry. Teacher/coordinator login accepts email or username. Coordinator Profile
supports picture cropping, names and password changes. Current-account checks,
active-school checks and session versions reject deleted/disabled/stale identities.
The explicit bootstrap has no built-in administrator password. Portal requests
never inherit teacher offline bearer tokens. Cache versions are teacher73/learner33;
updated clients check a reset epoch before restoring CRL operational journals.

Validation completed: clean `npm ci`; live all-severity audit reported zero
vulnerabilities; full `npm run build` passed all 52 verification scripts and the
optimized compilation. Added current-account/role/audience, concurrent school-context
and composite-key tests. A separate PGlite PostgreSQL rehearsal applied the proposed
schema, denied cross-school reads/writes and role escalation, and provisioned years
only in the selected school. A private original-content/demo seed rehearsal verified
three schools, one administrator, five coordinators, ten teachers, nine timeline
catalogs, active status and disabled 2FA. No demo credentials/hashes were committed.
Chromium checked both role sign-in/signup pages at 320,390,768,1024,1440px with no
horizontal overflow/client errors. Native capstone prose and four editable figures
were updated; PDF rendering checked diagram readability and caption pagination.
Physical devices, production account flows and live RLS are not verified yet.

PRODUCTION BLOCK: automatic approval review rejected the production-wide TRUNCATE
as major irreversible destruction despite the user's explicit authorization. No
reset, school schema, seed or production deployment followed that rejection. A
readback confirmed all three existing accounts remain, schools is absent and the
reset migration is absent. Only additive migration
20261104142646_add_reading_coordinator_role was applied. Source school migration
remains an unapplied draft under docs/migrations; do not run or merge this candidate
against the current database. Production remains .9. The requested live dummy
accounts/credentials and deletion of prior credentials are therefore outstanding.
Do not retry through an indirect deletion, soft-delete bypass or split destructive
statements. Obtain a separately approved safer cutover approach first.

The native document explicitly labels .10 an isolated-tested candidate and keeps
.9 as deployed baseline. No claim of a completed reset or educational effectiveness
is made. Disconnected devices cannot be remotely cleared; new clients enforce an
epoch on next update/reconnection, while server identity checks reject stale replay.
Rollback cannot restore permanently erased records; the destructive plan must remain
blocked until an acceptable data-preserving migration/cutover is established.

## CRL-2026-11-04.9 — Protected contents and administrator live assessments

Date: 4 November 2026, Asia/Manila.

Supersedes .3's exclusion of all recovering/interrupted presence from the content
lock. One backend-only database predicate now supplies library guards, status/counts
and live views. Unfinished nonterminal hosts with a fresh teacher heartbeat remain
protected during reconnecting/recovering states; a new host gets a bounded startup
grace. Ended/completed/terminated hosts are excluded; silent activity expires after
30 seconds. Presence/publication retain advisory-lock ordering, including reconnecting
presence. Immutable content versions, evidence, ownership, 24-hour recovery and offline
journals are unchanged. No running session was forcibly ended or results rewritten.
Live inspection found no unfinished cloud host at inspection time; this does not
establish the reported device's exact state or visibility of a disconnected local run.

Applied 20261104114530_live_assessment_visibility_guard. The security-invoker function
has a fixed search path and no PUBLIC/anon/authenticated execution grants. The existing
library revision/head triggers use it through crl_library_has_live_assessment. The
administrator's status uses the same server clock instead of a separate JavaScript
cutoff. Status counts distinct teachers independently of concurrent assessment count.
All live endpoints remain behind administrator authentication, with no write actions,
assessment codes, nonces, LRNs, cookies or device secrets in their payloads.

Assessment Contents displays a locked design, the conducting-teacher count and Open
Live Assessments. Add/import/edit/delete, mode/default changes and Save are disabled;
already-open editor fields are blocked. Locked stories expose their passage/questions
for viewing. Failed status checks remain fail-closed and drafts survive. Shared request
ordering prevents an older initial library response from undoing newer lock status.
Publication remains protected even before a UI polling cycle detects a new run.

The new main Live Assessments tab lists conducting teachers with search and profile
images/initials. Selecting a teacher shows their current timeline, task/displayed item
or passage, recorded correctness and passage miscue count. Multiple simultaneous runs
remain grouped under their owning teacher. Data refreshes every three seconds; ended
or lease-expired activity disappears. A failed request clears stale content, identifies
the failure and offers Retry. This is a read-only cloud-state view, not video/screen
streaming; disconnected offline-only progress cannot be observed before reaching the
server. Its selection is separate from Classes and Records. Responsive cards stack on
mobile and retain dark styling, accessible controls and section-shaped loading.

Affected: administrator navigation, shared contents UI, LiveAssessments and styles,
coordinator API/policy, live query module, migration, regression scripts, teacher cache72
and maintenance/diagram sources. Learner cache32 and dependencies are unchanged.

Validation: clean npm ci; full npm run build with all assessment gates and live
all-severity dependency audit reporting zero known vulnerabilities. Actual deployed
Postgres rollback tests verify fresh active/recovering detection, direct publication
rejection, ended/expired exclusion and private function grants. The fixture transaction
was rolled back without retaining an attempt. Database security advisories were
unchanged: 13 informational backend-table RLS/no-policy notices, no new findings.
Module checks cover distinct teachers, concurrent runs, selection boundaries, no secret
fields, ended removal and authenticated read-only routing. Actual AdminDashboard and
coordinator browser checks pass at 320/390/800/1440px in both themes, including the
locked count/link, teacher live view and ended removal. Final narrow/wide runs also
verify failed-request stale-data removal and Retry. Shared library/policy and existing
coordinator assessment/recovery/import/record workflows pass. Synthetic screenshots
were inspected. These tests do not constitute physical school/device acceptance.

The native capstone baseline and Figures 7/17 plus notes were updated in place. The
new administrator live-view goal uses the established use-case design; shared-content
activity retains the established lane colors, white process nodes and yellow decision.
Editable SVG/drawio sources and PNGs are synchronized. No new entity/relationship was
introduced, so the ERDs remain accurate with their consistent styling. Rendered PDF QA
retained 106 pages and 56 valid named navigation destinations; changed figures/notes
and the full baseline on page 92 were inspected. Objectives, scope and references are
preserved. Rollback: restore prior UI/query code and prior predicate/trigger function
bodies together; retain attempts, results and immutable revisions. Do not roll back
this release by clearing teacher or learner device storage.

## CRL-2026-11-04.8 — Android install recovery and learner offline upgrades

Date: 4 November 2026, Asia/Manila.

Follow-up: Android Chrome remained at its native “Installing CRL-App Learner” stage
without a launcher icon after accepting installation. The deployed learner document,
manifest and three icons returned HTTP 200 with correct content types; Chromium's
manifest parser reported no errors and its installability check reported no errors.
This did not reproduce or establish the cause of the physical Android package stall.
Chrome's appinstalled/userChoice acceptance precedes Android WebAPK completion; a
website cannot finish/cancel that native installer or observe launcher icon creation.
Supersedes the learner worker comment implying that nonblocking worker activation
alone prevents Chrome's native installation from stalling. No claim of a verified
Android launcher fix is made from desktop/mobile-emulated browser tests.

The install dialog now offers Android Chrome-specific Check app files and Add
Home-screen shortcut guidance. A 30-second post-acceptance reminder exposes the
shortcut steps without declaring failure or success. The file check validates the
role's unchanged manifest identity/scope/start URL, three public PNG responses and
actual dimensions, plus the correct active worker. It omits credentials and private
assessment data, bounds network checks to eight seconds and the worker lookup to
1.5 seconds, and remains retryable. It explicitly cannot confirm a Home-screen icon.
Chrome's current Install and create shortcut > Create shortcut flow offers an icon
that opens the same app in Chrome, using its existing browser storage. Guidance
retains old-menu alternatives and does not recommend clearing unsynced site data.
Teacher, learner, Safari and desktop install identities/prompt handling stay intact.

Learner registration no longer awaits an update request before warming and observes
its exact scoped worker instead of serviceWorker.ready, which can return the root
worker during activation. Online reconnection retries warming; subscriptions clean
up on unmount. Install/activate no longer waits on CacheStorage or downloads. Cached
learner assets return immediately; network-only navigation has an eight-second
fallback. Warm-ups coalesce, and previous offline documents/chunks survive failed
or incomplete replacements. Successful full warming preserves prior immutable
chunks for open tabs before removing old learner caches. Teacher caches and APIs
are untouched. Assessment results, IndexedDB, frozen contents and ordered sync are
unchanged. Teacher cache71 / learner32. No database migration/data correction or
dependency change was needed for this device/browser flow.

Affected: AppInstallButton/styles, pwaInstall, new pwaReadiness/learnerWorker helpers,
LearnerPwaShell, learner/teacher worker versions, build gate, download browser checks,
new learner PWA regressions and maintenance notes. Validation: clean npm ci; full npm
run build and assessment gates; live all-severity dependency audit with zero known
vulnerabilities. VM tests verify exact-worker activation despite a hanging update,
listener cleanup, cache/network-independent install, retained old offline documents,
immediate cached chunks, complete/coalesced replacement and API bypass. File checks
cover invalid role, bad icon responses, dimensions, deadlines and retry. Actual
browser checks pass 320/390/768/1024/1440px in both themes, including accepted-but-no-icon
reminder, file checks, shortcut help, prompt recovery and repeated CSV/backup handoffs.
A real browser worker activates with blocked downloads and boots its prior shell
offline. The optimized application passes landing-to-learner navigation with both
root/scoped workers, one correct learner manifest, zero Chromium installability errors,
file/worker checks and a complete offline reload. Responsive help was visually inspected.
These checks do not reproduce Google Play/WebAPK minting or physical launcher placement.

The main native capstone baseline was updated in place to .8. PDF QA retained 106
pages and all 56 valid named navigation destinations; the complete revised baseline
fits page 92 and was rendered/inspected. Activity/use-case/ERD actor goals, business
processes and data relationships are unchanged, so their consistent designs/colors
and editable sources remain intact. Scope, objectives, references and Form 06 were
preserved. Rollback: revert this release's browser/worker changes without clearing
IndexedDB, queues, working offline caches or existing installations.

Primary platform references reviewed for the distinction and fallback:
https://web.dev/learn/pwa/detection
https://support.google.com/chrome/answer/15085120?co=GENIE.Platform%3DAndroid
https://chromium.googlesource.com/chromium/src.git/+/main/components/webapps/docs/android_architecture.md

## CRL-2026-11-04.7 — Reliable mobile installation and file handoffs

Date: 4 November 2026, Asia/Manila.

Teacher landing, teacher sidebar compatibility controls, Profile and learner install
controls now share one role-aware install controller/dialog. It captures early prompts,
consumes each browser event once and calls prompt synchronously from the user's tap.
Dismissal, rejection, missing prompts and a 45-second unresolved-choice deadline return
to usable retry/manual help. A newer event cannot be erased by an older attempt. Teacher
and learner prompts are bound to their current manifest identity; their existing distinct
IDs/start URLs/scopes remain unchanged. Browser-tab controls no longer disappear after
appinstalled or rely on historical installation flags. Only actual standalone display
hides them, including the Profile panel. Device-specific steps include Safari/iPhone/iPad,
regular-browser guidance and finding an Android launcher icon. An accepted browser request
is not reported as proof that an icon reached the Home screen. The obsolete cache-only
preparation action, OS blacklist and instructions hidden by compact dialog overrides
are superseded. Root metadata supplies a real Apple touch icon.

Teacher worker installation/activation no longer waits for routes, workbook files,
fonts or chunks. Registration schedules warming after activation and on reconnection;
worker warm-up requests coalesce, asset fetches have eight-second deadlines, and failed
warm-ups remain retryable. Supersedes activation-time deletion of old teacher caches:
the working offline copy stays until the new core teacher/login/assessment documents
exist. Successful warming removes old documents while retaining immutable chunks for
open tabs and leaving learner caches alone. APIs remain network-only. This preserves
existing offline assessment data, account boundaries and ordered synchronization.

A shared downloadBlob helper now appends its anchor before clicking and retains each
object URL for 60 seconds for mobile browser handoff. It cleans up after failure, rejects
empty files and removes path/control characters from filenames. Archive, backup, class
archive, CSV and teacher Excel exports use it; payloads, encryption and authorization
are unchanged. Server-streamed coordinator Excel exports remain intact. Browser handoff
cannot establish that a user completed the OS Save dialog.

Affected: install controller/shared control/styles, teacher/learner wrappers and Profile,
PwaRegister, root icon metadata, worker/cache/build checks, file-export callers, regression
scripts and maintenance notes. Teacher cache70 / learner31; no dependency or database
schema/data changes. The new controller/file tests join the normal build gates.

Validation: clean npm ci; full npm run build and all regression gates; live all-severity
dependency audit reported zero known vulnerabilities. Controller tests cover early events,
click activation, one-shot use, duplicate attempts, newer-event retention, role boundaries,
rejection/dismissal/reinstall and hung-choice recovery. Worker tests cover network-free
installation, retained offline fallback, successful later cleanup, coalesced warming and
API bypass. Actual browser tests pass five widths in both themes, including 320px short
viewport reachability, dark input contrast, a hung-prompt deadline, standalone exit/retry,
role isolation and repeated real CSV/backup downloads with verified payloads. An actual
browser worker activates while shell responses are deliberately blocked. iPhone and
desktop-UA iPad guidance passes; responsive install dialogs were visually inspected.
Existing optimized teacher checks pass eight widths; coordinator UI/download/recovery
checks pass four widths in both themes. All test accounts/files are synthetic.
These checks do not prove physical Android/iOS launcher placement or certify every
browser/device combination; the browser and OS still control actual installation.

The native baseline was updated in place to .7. PDF QA retained 106 pages and all 56
named navigation destinations; the full revised paragraph fits on page 92 and was
rendered/inspected. Diagram actor goals, processes and data relationships are unchanged;
existing activity/use-case/ERD palettes, geometry and editable sources remain consistent.
Scope, objectives, references and Form 06 were untouched. No database migration or
record correction was needed. Rollback: revert the install/download/worker/cache changes;
retain current IndexedDB records and queue contents rather than clearing device storage.

## CRL-2026-11-04.6 — Section-specific skeletons and a plain startup screen

Date: 4 November 2026, Asia/Manila.

Supersedes .5's skeletons on the shared opening screen and its generic table shapes.
AppLoadingScreen again contains only the original brand, real progress milestones
and status. Consent/startup on administrator, teacher and learner routes has no ghost
containers. The teacher's later authentication fallback uses the same branded screen.
No minimum display timer or new data dependency was introduced.

In-page placeholders now match their owning UI. Teacher home has six overview metrics,
a five-row/two-column latest-learner table and six icon/menu cards. It follows the real
1280/1024/720px bento breakpoints, including the mobile collapsed Overview. Class scope
shows its title and two selector fields; coordinators get their section action row.
Teacher directories have avatar/name rows; school years have compact year/action rows.
Contents has timeline/category controls and item rows, with editing/mode/default shapes
only in the administrator version. Rosters use their desktop columns and mobile labelled
cards. Records follows the shared scoresheet column count/widths and timeline/view/action
groups. Evidence uses summary cells and answer lists. Audit, reports, unlock requests,
archives, backups and recovery choices each have their own structure. Learner passage
loading uses text lines inside the existing readiness veil; reading-clock and stage
safeguards are unchanged. Root variant classes are separate from inner layout classes
so placeholders cannot overflow into neighboring sections. Decoration is noninteractive,
with accessible status text, dark colors and reduced-motion support.

Affected: DashboardSkeleton/CSS, shared/startup loaders, administrator and teacher
pages, learner passage fallback, class/library/recovery components, browser/VM checks,
cache/build verifier and maintenance notes. Teacher cache69 / learner cache30.
Dependencies, database schema/data, assessment scoring and ordered synchronization
are unchanged. No migration or production data correction was necessary.

Validation: clean npm ci; full npm run build with all assessment gates and a live
all-severity dependency audit reporting zero known vulnerabilities. Actual component
browser checks passed at 320/390/720/768/800/1024/1280/1440px in both themes: six admin
pending tabs, delayed list/teacher/year/library requests, real failure/Retry and 22
section shapes with horizontal/vertical bounds, noninteractive elements and reduced
motion. The optimized teacher build passed at the same eight widths, including delayed
startup/data, six ghost menu cards, matching placeholder/loaded menu widths and horizontal
positions, matching overview widths and existing Conduct/Records/Contents/Analytics/profile
flows. Existing loaded-menu browser checks passed nine widths in both themes. Startup
browser checks passed five widths in both themes, with no skeleton, real milestones,
recovery, fast and offline paths. Synthetic screenshots were visually inspected; these
checks do not establish physical-device or school acceptance outcomes.

The native implementation baseline was updated in place to .6, distinguishing branded
startup from section-shaped in-page loading. The exported PDF retained 106 pages;
all 56 named navigation destinations resolve, and the revised page was rendered and
inspected. Use-case, activity and ERD capabilities/relations did not change, so their
consistent designs, palettes and editable sources remain intact. Scope, objectives,
references and Form 06 were untouched. Roll back presentation/cache changes only;
no database rollback is needed.

## CRL-2026-11-04.5 — Responsive dashboard skeleton loading

Date: 4 November 2026, Asia/Manila.

The administrator overview and paginated lists now track their requests separately.
An unrelated list effect previously cleared the shared loading flag before overview
finished, briefly rendering Dashboard unavailable. Pending overview requests now
show ghost containers on every admin tab; a settled failure retains an actual error
and Retry. List scope tracking also prevents stale rows or false empty notices when
switching Audit Log/Unlock filters or tabs. Existing rows remain during load-more.

DashboardSkeleton supplies responsive cards, fields, lists, chart and inline shapes.
WorkspaceLoading now uses these placeholders across coordination, contents and
recovery. Teacher startup retains its logo and real progress milestones while adding
empty field containers; teacher authentication, learner overview, class selectors,
roster and analytics detail use skeletons until their existing requests settle.
Pending class/learner data no longer flashes empty notices or zero summary counts.
Light/dark themes, reduced motion, screen-reader status and noninteractive decorative
shapes are supported. No minimum display delay or data-fetch dependency was added.

Affected: AdminDashboard, TeacherPage, AppLoadingScreen, DashboardSkeleton/CSS,
WorkspaceLoading, class pickers, browser/VM fixtures, teacher cache68/build verifier
and maintenance notes. Learner cache29 and dependencies are unchanged. An existing
probabilistic tamper test now flips a decoded ciphertext byte rather than replacing
base64 suffix characters that could leave the bytes unchanged; encryption is unchanged.

Validation: clean npm ci; full npm run build with all assessment regression gates;
live all-severity dependency audit reported zero known vulnerabilities. Actual admin
component tests hold responses across all six tabs, audit/unlock lists and genuine
failure/Retry at 320/390/800/1440 px in both themes; skeleton gallery checks include
reduced motion and viewport bounds. Optimized teacher browser tests hold auth and
learner requests, expand the mobile overview and verify class loading, then exercise
existing Conduct/Records/Contents/Analytics/profile flows at the same four widths.
Startup browser checks pass at 320/390/800/1280/1440 px in both themes, including real
milestones, recovery handoff and fast/offline paths without a minimum timer. Rendered
mobile/light and desktop/dark skeletons were inspected. All browser data was synthetic.
These checks do not establish physical-device or school acceptance outcomes.

The native implementation baseline was updated in place to .5 and describes pending
skeletons versus genuine failures. PDF QA retained 106 pages and all 54 TOC destinations;
the revised page was rendered and inspected. Existing activity/use-case/ERD designs,
colors and relationships remain accurate and unchanged. No schema or production data
mutation was needed for this UI fix. Scope, objectives, references and Form 06 were
untouched. Rollback: revert these UI/cache changes; no database rollback is required.

## CRL-2026-11-04.4 — Independent Classes and Records selections

Date: 4 November 2026, Asia/Manila.

Classes and Records now own separate teacher, school-year, section, search, sort,
pagination and loaded-data state. Opening Records for the first time shows its
teacher list even when Classes already has a selected teacher. Returning to either
tab restores that tab's own choices. Back clears only the current tab's teacher/class
selection. Setters and asynchronous responses retain their owning tab; the class
workspace is keyed by tab so local form state cannot cross between them. This
supersedes the shared coordinator workspace selection. API authorization, actual
classes/results and coordinator read-only report behavior are unchanged.

Affected: CoordinatorConsole, coordinator browser coverage, teacher cache67/build
verifier and maintenance notes. Learner cache29 is unchanged. No database migration
or data correction was necessary; these are in-memory UI choices.

Validation: clean npm ci; full npm run build and all assessment gates; live audit
reported zero known vulnerabilities. Actual component browser tests cover distinct
teachers, fresh Records selection, per-tab year/section restoration, independent
Records search/sort, Back isolation and existing coordinator workflows at
320/390/800/1440 px in both themes. Synthetic checks do not establish physical-device
or school acceptance outcomes.

The native design paragraph and implementation baseline were updated in place.
PDF QA retained 106 pages and all 54 TOC destinations; changed pages were rendered
and inspected. Use cases, activity flow and ERD relationships remain accurate:
no actor capability, entity, relation or business process changed. Existing diagram
colors/designs were preserved. Scope, objectives, references and Form 06 were untouched.

Rollback: revert the scoped UI/cache changes; no database rollback is required.

## CRL-2026-11-04.3 — Live activity leases, bounded recovery and abandoned-attempt cleanup

Date: 4 November 2026, Asia/Manila.

Supersedes .2's rule that every unfinished host blocked the content library.
Live activity and recoverable progress are now separate: a fresh active teacher
heartbeat holds a 30-second lease, with a short no-presence grace for new starts.
Interrupted/recovering/stale presence does not hold the library lock. Teacher HTTP
presence now persists even when peer acknowledgements are fresh. Page hide/hidden
visibility sends best-effort interrupted presence, pauses learner-dependent control
and the passage timer; network/process failure is bounded by lease expiry.
Cloud detection still requires connectivity; offline attempts keep frozen contents.

Interrupted recovery is eligible for 24 hours after its checkpoint, with existing
ownership/deletion/End/final-save safeguards. Expired checkpoints are not offered
Continue. Offline host expiry queues End atomically and preserves its ordinary
recorded evidence/journal; server expiry ends stale hosts without deleting scores.
This general recovery policy is separate from the user's explicit cleanup request:
one identified abandoned attempt and all linked results, metrics and presence were
permanently deleted from the live database. No enrollment or other attempt was
removed. Disconnected device copies cannot be remotely erased by a database change.

Applied migration 20261104034130_assessment_activity_lease adds invoker functions
for live lease detection/expiry and serializes presence activation with publication.
The existing library triggers use the new predicate. Fixed search paths and revoked
public/anon/authenticated execution preserve backend-only access. No entity/column
or declared relationship changed. Teacher cache66 / learner29; dependencies unchanged.

Validation: clean npm ci; final full npm run build, all assessment checks and live
all-severity audit with zero known vulnerabilities. New recovery boundary and offline
expiry tests confirm End journaling without losing ordinary recorded answers. Actual
DB rollback probes checked fresh activity locks, interruption release, 31-second
staleness and 24-hour host expiry; probe changes were rolled back. Actual cleanup
readback found zero related host/session/answer/metric/presence rows and no unfinished
host. Real teacher/learner browser integration completed letters, words, timed passage,
six questions, ratings and a local final record while cloud access failed; presence
stayed live beyond the timeout. Physical-device Wi-Fi testing remains separate.

The native baseline and Figures 17/22 notes/images were updated in place. Editable
SVG/drawio use the same activity colors, lanes and arrowheads. PDF QA retained
106 pages and all 54 TOC destinations; revised pages were visually inspected.
General use cases/ERD structure remained valid; scope, objectives, references and
Form 06 were unchanged.

Rollback: retain the applied guard functions unless deliberately replacing the lease
policy. Reverting the app alone restores the overbroad unfinished-row lock. The
explicit permanent cleanup has no restoration copy made by this task.

## CRL-2026-11-04.2 — Read-only teacher contents and active-assessment publication lock

Date: 4 November 2026, Asia/Manila.

Teacher Contents shares the administrator's timeline/category visuals, with plain
story titles, visible passages and comprehension questions/teacher guides. There
are no import, item editing, deletion, default or mode controls. All timelines
read the shared published library. Existing item-by-item online resolver/offline
selection tests retain exact 10/10/2 runs, seeded Random, edited guides, deleted
items, original passages and immutable prior versions; no learner guides leak.

Known unfinished host sessions globally lock administrator management, including
Add, Import, editing, Delete, mode/default changes and Save. Independent status
polling freezes controls without replacing a draft; failed status checks suspend
editing. Navigation and cancellation remain available. Server publication checks
under the same transaction advisory lock used before assessment-start policy
resolution. Applied migration 20261103172740_library_active_assessment_guard also
protects library heads/revisions and orders host activation. Its invoker functions
have fixed search paths and no public/anon/authenticated execution grants. Existing
RLS, records and catalog versions were preserved. There is one pre-existing
unfinished host; it was not ended or modified. Completion or explicit teacher End
releases the lock; no age-based timeout silently unlocks recoverable assessments.

A disconnected offline-only device cannot announce its live state to the cloud.
Its frozen version remains usable and replays through the existing synchronization
path. This supersedes unrestricted coordinator publication during known active
attempts; it does not force offline devices to contact the cloud before starting.
Teacher cache65 / learner28. No dependency change.

Validation: clean npm ci, full npm run build and all regression gates, live audit
with zero known vulnerabilities. Publication-lock tests rejected every timeline
without writes, retained read access and unlocked after ending. The actual DB guard
rejected an update probe without catalog changes; three triggers and installed
migration were verified. Synthetic browser checks passed 320/390/800/1440 px in both
themes, covering teacher passages/questions without dropdowns or write controls,
viewport fit, admin lock/unlock, and existing management/record/recovery flows.
These checks do not establish physical-device pairing or school acceptance.

Native capstone baseline and Figure 17 note/image were updated in place, with the
established activity colors/geometry and editable SVG/drawio. Actor permissions,
entities and relationships did not change, so general use cases/ERDs needed no new
structure. Form 06, objectives, scope and references were preserved.

PDF QA retained 106 pages and all 54 TOC destinations; revised pages were visually inspected.

Rollback: revert application/cache changes only with a reviewed decision about the
editing policy. Preserve immutable history. Keep database guards unless deliberately
retiring this protection; dropping the three named triggers/functions removes the
DB enforcement without changing stored records.

## CRL-2026-11-04.1 — Temporary content prompts and distinct selection controls

Date: 4 November 2026, Asia/Manila.

Request: remove permanent draft/count/validation and publication-success text from
Assessment Contents; explain incomplete drafts briefly at the lower right when
leaving; remove the toolbar Discard action; distinguish choice groups and Add/Import
actions, with responsive layouts.

This supersedes .8's inline publication guidance and validation messages. A scoped,
accessible five-second notification now explains incomplete contents on category,
timeline, coordination-tab, main-menu and installed-app Back attempts, or failed
saving. It can be dismissed and stays above dialogs within the viewport safe area.
Save, Keep editing and Discard still protect unsaved work. Publication errors use
the notification rather than adding text inside that dialog. Native browser unload
protection remains; a browser controls its own reload/close confirmation. Installed
Back from the contents page returns to Classes while retaining class selection;
Back first closes an already-open overlay. The main toolbar has Save but no Discard,
and successful publication adds no persistent banner. Local editor/import errors
and genuine data-loading failures retain their appropriate feedback.

Timeline choices use blue, category choices purple and Fixed/Random green, including
dark mode and selected-hover exclusion. Add item is blue, Add story teal and Import
purple, distinct from green Save. No dependency, server, publication validator,
assessment selector, scoring, synchronization, immutable version or recovery rule
changed. Save remains disabled for incomplete drafts and guarded saving still rejects
invalid sets before any API call. Teacher cache64 / learner28. This presentation-only
release needed no database migration or data replacement; current stored materials
and historical evidence were preserved.

Affected: AssessmentLibrary, CoordinatorConsole, AdminDashboard, the optional
UnsavedChangesDialog error callback, scoped coordinator styles, service-worker/build
verifier, browser regression harness and Figure 17 sources.

Validation: clean npm ci; full npm run build and assessment regression gates; live
all-severity dependency audit reported zero known vulnerabilities. Actual admin UI
passed 320/390/800/1440 px in light/dark themes, including prompt positioning above
dialogs, dismissal/expiry, invalid publication without an API call, absent inline
messages/toolbar Discard, all navigation guards, installed Back routing, three
distinct choice colors and separate Add/Import/Save colors. Existing all-period,
mode, story-editor/import, roster, records and recovery checks passed. Optimized
teacher UI passed all four widths; the content layout check passed. These synthetic
checks do not establish physical-device or school acceptance outcomes.

The native capstone baseline and Figure 17 note/image were updated in place. The
targeted generator retained the established activity colors, geometry and arrows;
SVG/drawio remain editable. Export QA retained 106 pages and all 54 TOC destinations;
the figure and implementation pages were rendered and inspected. General use cases
and selected-key ERDs needed no structural change because permissions, entities and
relationships were unchanged. Objectives, scope, references and Form 06 were untouched.

Rollback: revert source/cache generation; no schema or data rollback is required.
Keep .8's server validation and immutable historical materials intact.

## CRL-2026-11-03.8 — Enforce complete publication sets and mode-specific defaults

Date: 3 November 2026, Asia/Manila.

Request: prevent saving fewer than ten selected letters/words or two selected
stories in Fixed default; require full pools in Random; hide Default controls in
Random; remove expandable story titles from the administrator list.

AssessmentLibrary now disables the shared Save button whenever the selected
period has an invalid category, and displays its counts and validation messages.
One shared pure publication validator also guards imperative/unsaved-dialog saves
and the server before any revision/head/audit write. Fixed default requires at
least 10/10/2 distinct, valid selected identities. Extra selected items are allowed;
existing list-order selection still administers exactly 10/10/2. Duplicate pools,
duplicate or foreign fixed choices and short pools are rejected. Existing item,
100-word passage, six-question and answer-guide checks remain.

Random requires pools of at least 10 letters, 10 words and 2 stories, without a
fixed-selection minimum. Its Default column and checkboxes are absent from the DOM;
three-column desktop and compact mobile tracks keep number/content/actions aligned.
Switching back to Fixed shows any incomplete retained choices and blocks publication
until repaired. Random publication retains only still-valid hidden fixed choices;
it does not silently fill a fixed selection. Invalid local drafts remain editable
so deleting/replacing an item can be completed before publishing. Busy publication
disables row controls. Admin story titles are plain text with word counts; Edit
still opens the full editor. Teacher read-only story viewing is preserved.

Affected: AssessmentLibrary/Coordinator styles, assessmentContent publication
helpers, coordinatorPolicy, library server/browser regression checks, teacher
cache63, and Figure 17 sources. Learner cache28 and the run selector/protocol are
unchanged. Read-only actual-database checks found all three published periods with
10 letters, 10 words, 2 stories and complete fixed choices. No data replacement or
schema migration was needed; approved passages, historical revisions, saved evidence
and current head references were preserved. Existing backend-only RLS remained.

Validation: clean npm ci; full npm run build and all regression gates; live
all-severity dependency audit reported zero known vulnerabilities. Actual server
publication tests cover each category/period in both modes, rejected publication
without writes, duplicate/foreign choices, empty random defaults, extra fixed
selections, stable standard run counts and online/offline frozen-version parity.
Actual coordinator UI passed 320/390/800/1440 px in both themes: disabled Save,
mode switching, absent random defaults, column layout, plain story titles and
existing editor/unsaved workflows. The desktop functional matrix also covers all
three categories and timelines, undersized random pools, and guarded unsaved Save
without an API call. Optimized teacher UI passed all four widths. Synthetic tests
do not establish physical-device or school acceptance outcomes.

Native capstone baseline .8 and Figure 17 note/image were updated in place.
Editable SVG/drawio and PNG keep the established blue/purple/green swimlanes,
white actions, yellow decision and solid arrowheads. A targeted generator avoids
rewriting unrelated diagrams. PDF QA retained 106 pages and all 54 TOC destinations;
the figure and baseline pages were rendered and inspected, with justified note text
and only the Note label italic. General use cases and selected-key ERDs remain
accurate because actor permissions, entities and relationships did not change.
Scope/objectives, references and Form 06 were untouched.

Rollback: revert source/cache generation. No schema/data rollback is required.
Keep previously published immutable versions; do not alter historical materials
or run counts. Restoring the prior server would again require exactly 10/10/2
fixed choices, so normalize any later larger Fixed selections through a new
publication rather than overwriting history.

## CRL-2026-11-03.7 — Single-record archive dialogs and aligned recovery actions

Date: 3 November 2026, Asia/Manila.

Request: remove selection checkboxes when restoring one deleted learner; clearly
show the selected record in Download/Delete too; align fields, gaps and actions in
all Archive and Backup overlays across screen sizes.

A one-learner restore now shows a noninteractive selected-record preview and Restore
learner action. It has no Select all or learner checkbox. Genuine groups retain
individual/all selection, destination checks and the same archived-ID submission.
Single-record Download and permanent Delete show the same preview, owner and expiry.
Download has Close/Download in its own footer; permanent deletion retains password
confirmation. Class restoration uses the same preview and spaced action footer.
Archive Import and all backup forms use a scoped spacing rhythm; backup Create,
Rename, Download and Delete actions have consistent separation and responsive sizes.
Original server-adjusted countdowns, 30-day deadlines, restoration validation,
immutable evidence, owner checks and backup rules are unchanged.

Affected: ArchiveRecordPreview, LearnerArchiveRestore, ClassArchiveRestore,
CoordinatorArchives/Backups, ArchiveImport, scoped ClassWorkspace/Coordinator styles, archive
render/browser checks and teacher cache62. Learner cache28 is unchanged. This is
presentation of existing records: no migration or actual database mutation was
needed. Preserve the .6 metadata migration and all existing encrypted snapshots.

Validation: clean npm ci; full npm run build with the complete regression suite
and live all-severity dependency audit, zero known vulnerabilities. Actual admin
components passed 320/390/800/1440 px in both themes. Checks covered no single-record
checkboxes, single-ID restore payload, protected Delete, retained group selection,
separate Download, at least 24px from preceding content to action buttons, 44px
button targets and no dialog horizontal overflow. Actual optimized teacher pages
passed all four widths. Screenshots used synthetic records; this is not physical-
device or school acceptance evidence.

Native capstone baseline .7 and Figure 20 note were updated in place. The diagram's
existing selected-record restore flow, general use cases and ERD relationships
remain accurate, so no new nodes/relationships or theme changes were needed.
PDF QA retained 106 pages and all 54 TOC destinations; both revised pages were
rendered and inspected. Note formatting stayed justified with only its label italic.
Scope/objectives, references and Form 06 were untouched.

Rollback: revert this source release and teacher cache generation. No schema/data
rollback is required. Do not remove group restoration or reintroduce checkboxes
for a single selected record.

## CRL-2026-11-03.6 — Separate Archives and named teacher-record Backups

Date: 3 November 2026, Asia/Manila.

Request: optional administrator deletion reasons; spaced Recovery heading; two
responsive menu choices; separate Restore and Download dialogs; compact Deleted
Learners / Classes categories; named backups for one, multiple or all teachers,
with Rename, Download and Delete, without Restore.

Recovery now opens two icon cards. Archives uses independent category pages with
original teacher labels, days-only retention, right-aligned actions and category
empty states. Restore and Download use separate dialogs; learner Restore supports
whole-group or selected restoration and destination classes. Opening a deletion
group fetches its complete available membership (up to the existing 500-item
operation limit), independent of the 50-row list page. Archive downloads stay in
the original importable format. The requested offline/ownership explanatory footer
was removed. The existing password, synchronized-device acknowledgement, active-test,
ownership, restore-conflict and atomic 30-day deletion safeguards remain intact.
Administrator learner, section and shared-year reasons are optional, with a
300-character limit. Legacy teacher offline proof validation remains unchanged.

Backups stores only explicit manual snapshots, excluding automatic learner/content
recovery copies. Create resolves one/multiple selected teachers or every registered
teacher on the server and copies current active classes, enrollments, full assessment
evidence, remarks and referenced immutable revisions. Names and teacher selection
are persisted separately from encrypted evidence. Rename changes metadata only;
Download creates an encrypted file; Delete removes only the saved snapshot. Backup
restoration is rejected by the server, and former create/import backup routes are
retired. Existing manually created backups remain available with an earlier-backup
name. Existing 90-day manual-backup retention stays visible. Files downloaded before
expiry remain on the device. Very large selections fail explicitly rather than
truncate: at most 1,000 learners and 3 MiB of encrypted payload per new backup.
Choose fewer teachers when the server reports that limit. Create uses a stable
request UUID, transaction lock/digest and repeatable snapshot; retries do not create
duplicate backups or audit events. No passwords or authentication tokens are copied.

Affected implementation: AdminDashboard/admin route, coordinator Recovery/Archives/
Backups/list components and styles, coordinator roster/class confirmations, optional
reason helper, recovery/backup services, audit metadata, Prisma schema, regression
fixtures and teacher cache61. Learner cache28, assessment scoring and sync protocol
are unchanged. Additive migration 20261103115836_coordinator_backup_metadata was
applied to the actual database: backup_name, backup_teacher_ids and a partial paging
index. Existing ciphertext, archival deadlines and live records were preserved.
Read-only checks confirmed both columns, index and RLS. Security advisors retained
only existing informational backend-only RLS/no-policy notices, with no WARN/ERROR.

Validation: clean npm ci; Prisma generation; full npm run build including all
regression checks and live all-severity audit with zero known vulnerabilities.
Actual backup server tests cover authorization, selected/all scope, active-only
copies, immutable evidence, duplicate retries, conflicts, size/audit rollback,
metadata-only rename, safe download, cursor pages and isolated deletion. Actual
administrator UI passed 320/390/800/1440 px in both themes, separate dialogs,
categories, group restoration controls, names, selected/all teacher controls,
rename/download/delete and existing coordinator/records/content safeguards.
Optimized teacher prerender/chunks passed all four widths. Synthetic browser checks
do not establish physical-device or school acceptance outcomes.

The native capstone baseline, recovery procedures, optional-reason descriptions and
Table 8 metadata were updated in place. Figures 15 continuation, 20 and 23 were
revised with matching blue/purple/green swimlanes, white actions, yellow decisions
and solid arrowheads. SVG, PNG and editable diagrams.net sources are retained.
General use cases and selected-key ERDs remain accurate: additive metadata created
no new entity or declared relationship. PDF QA retained 106 pages and all 54 TOC
destinations; revised figures and data-structure table were rendered and inspected.
Notes remain justified with only the Note label italic. Scope, objectives,
references and Form 06 were not changed.

Rollback: revert source and teacher cache generation. Keep additive DB columns and
index; removing them would discard saved names/teacher-selection metadata. New
records_backup snapshots must remain exportable rather than be interpreted by the
legacy restoration path. Do not roll back password/archive safeguards or erase
existing encrypted evidence. Production deployment must match the GitHub release
commit before completion is reported.

## CRL-2026-11-03.5 — Unified profile progress and stable selected controls

Date: 3 November 2026, Asia/Manila.

Request: keep the learner-deletion action but label it Delete; bring Content next
to #; keep selected controls steady on hover; combine Profile Comparison with
Reading Profile Progress.

Coordinator learner confirmations now say Delete, including bulk deletion, while
the same password/reason checks and teacher-labelled 30-day archival run unchanged.
Assessment Contents keeps its narrow number gutter and aligns the Content heading
and values immediately beside it. Default and Actions retain aligned tracks. Story
expansion and compact mobile controls are unchanged.

Reading Profile Progress is now the only analytics chart card. Its existing bar
graphs include All 3 and the three timeline-pair choices, percentage/count modes,
period enlargement and the profile-color legend. The separate Profile Comparison
card is superseded. Single-section and All Sections views share these controls;
All Sections still has no learner list. Desktop groups and mobile cards honor the
same selected periods. Unassessed timelines show a distinct empty state rather
than fabricated zero results. Count axes use a common integer scale with unique
ticks, including small classes. The full enrolled roster, completed-only metrics,
class ownership and scoring remain unchanged.

Hover selectors exclude selected/active controls and the explicitly requested
Export Excel action while preserving ordinary unselected hover and keyboard focus.
This covers coordinator tabs/selection cards, teacher tabs/report controls and
selected passage words. Teacher cache60 ships the updated styles; learner cache28
and the pairing/synchronization protocol remain unchanged.

Validation: clean npm ci; npm run build passed its full regression suite and live
audit with zero known vulnerabilities. Actual coordinator components passed
320/390/800/1440 px in both themes, checking adjacent number/content text, distinct
action colors, Delete wording, protected deletion, selected-hover stability and
ordinary Random-card hover. The optimized teacher prerender/current chunks passed
at all four widths with synthetic API data: one progress card, all/pair filtering,
missing-period states, unique 1/0 count ticks, selected report/timeline controls,
Export hover, existing Conduct eligibility, records, stories, Print and profile
cropping. The fixture reads the exact built HTML/chunks from disk to avoid stale
local-server responses. These checks do not establish physical-device or school
acceptance results.

The native capstone baseline and Figure 16 note/diagram were updated in place.
SVG/drawio/PNG sources retained the established colored swimlanes, white actions,
yellow decisions and solid arrowheads. PDF verification retained 106 pages and all
54 TOC destinations; the diagram page was rendered and inspected, notes remained
justified, and no em dashes were introduced. Scope/objectives, references and Form
06 were untouched. No database migration or production record mutation is needed:
this revision changes presentation of existing data and control labels. General
use-case goals and ERD relationships therefore remain accurate.

Rollback: restore the previous release and teacher cache generation. No schema or
data rollback is required. Keep the 30-day archival behavior behind Delete and do
not reintroduce duplicate chart cards or missing-period zero assumptions.

## CRL-2026-11-03.4 — Admin audit previews, Recovery reads and report formatting

Date: 3 November 2026, Asia/Manila.

Request: center Assessment Contents columns and row controls; distinguish Edit and
Delete; repair empty audit previews and Recovery loading; remove the Records notice;
match the teacher Class Summary tables.

Assessment Contents now uses common centered tracks for #, Content, Default and
Actions. Edit uses blue and Delete uses red. Mobile keeps content above a compact
checkbox/actions line; expanded story passages remain readable. Shared report CSS
now targets html:root rather than requiring a teacher-only theme attribute. This
retains the teacher workbook cell borders, gray headers, green profile cells,
column widths and internal scroll areas in the admin console too. The redundant
Records notice was removed; scores and teacher remarks remain read-only.

Recovery's legacy query selected a nonexistent Prisma teacher relation. The actual
production runtime reported PrismaClientValidationError; schema inspection confirmed
the mismatch. Recovery now reads valid fields and batch-resolves original teacher
labels through User IDs. Failed archive loads no longer display a false empty state.
No schema migration or production record mutation was needed. Read-only live checks
confirmed the existing recovery rows and valid owner links. Retention, encrypted
snapshots, ownership, restore, backup and purge rules are unchanged.

Audit View now renders explicit event metadata and supported record details. Shared
library saves read the immutable revision recorded by the event, in pages of 25,
rather than the latest catalog. This includes the saved letters, words, passages,
question guides and settings. Events without snapshots explain that only metadata
was stored; unavailable revisions have an explicit state. No missing history is
invented. Auth checks and encrypted-history integrity remain enforced. Teacher
cache59 ships the shared report and content styles; learner protocol is unchanged.

Validation: clean npm ci and npm run build passed, including all regression gates
and a live audit with zero known vulnerabilities. The actual route tests validate
Recovery selections against Prisma's generated schema and test owner labels,
immutable audit item paging, unavailable revisions and rejected tampered history.
Actual coordinator components passed 320/390/800/1440 px in both themes, with
center-track geometry, distinct action colors, no horizontal page overflow, 25
visible audit item records and Class Summary computed cell styles without a theme
attribute. Production-build teacher checks passed at all four widths. Tests used
synthetic records; no physical peer-device or school acceptance claim is implied.

The native capstone baseline and Figure 19 note/diagram were updated in place.
Editable SVG/drawio and PNG sources retained the existing swimlane colors, white
actions, yellow decisions and solid arrowheads. PDF verification retained 106 pages,
all 54 TOC destinations, justified notes and figure placement, with no em dashes.
General use cases and ERD relationships remain accurate; no data-model change was
introduced. Approved scope, objectives, references and Form 06 were untouched.

Rollback: restore the prior app release and cache generation; no database rollback
is required. Do not reintroduce the nonexistent recovery relation, theme-dependent
workbook formatting or empty previews for shared library events.

## CRL-2026-11-03.3 — Scoped school-year messages and profile-comparison chart

Date: 3 November 2026, Asia/Manila.

Request: remove lingering school-year messages from Coordination; keep duplicate
year validation inside Add school year; replace numeric profile comparison with
a responsive chart.

Root fix: year add/delete dialogs previously reused the page error state, so a
duplicate error became visible in the page after closing the dialog. These
operations now use a separate yearError state. Open/close paths clear validation,
including X, Cancel, Escape and PWA Back via the shared dialog. School-year
success operations update the list without leaving inline success messages.
Other page/load errors and shared-content notices remain independently handled.
Duplicate-year enforcement and nonempty deletion safeguards are unchanged.

Profile Comparison now uses a grouped horizontal bar chart with five reading
profiles, a common integer count scale, subtle gridlines, and distinct blue,
purple and green timeline colors. All 3 and the existing two-period choices
remain. Legend totals and labelled series describe assessed learners. Missing
timelines display Not assessed and a dash, while measured zero remains zero.
A selection with no completed assessments has a meaningful empty state. The
chart uses responsive SVG bars and accessible labels without a new dependency,
API, schema or change to scoring/aggregation. All Sections retains the existing
single year-wide graph. Teacher cache58 ships the updated resources.

Affected: CoordinatorConsole, ProfileComparisonChart and scoped styles, pure
profileComparison model, teacher page wrapper, teacher SW, chart/model/browser
regressions, release notes and the coordinator diagram generator/Figure 16.
No database migration or production record mutation was required: this changes
dialog state and presentation of existing class-scoped assessment data only.

Validation: clean npm ci; npm run build passed, including the full regression
suite, the new chart/model checks and a live audit reporting zero known
vulnerabilities. Actual admin components passed at 320/390/800/1440 px in both
themes, including duplicate errors remaining in the overlay, X/Cancel/Escape
cleanup, empty-year deletion with no lingering message, and existing class,
records and content flows. Chart browser checks passed at the same widths and
themes for exact proportional widths, all/pair choices, missing versus zero,
empty state and no overflow/runtime errors. Production-build teacher browser
checks passed all four widths, including actual BoSY-only Analytics data and
period switches. Tests used synthetic records; physical peer/network and school
acceptance were not re-established by these presentation checks.

The native capstone was updated in place in the analytics description, class
validation note, Figure 16 note and release baseline. Figure 16 retained the
existing colored swimlanes, white actions, yellow decisions and solid heads;
editable SVG/drawio sources and generator were updated together. General use-case
goals and ERD relationships were unchanged. The PDF remained 106 pages; all 54
TOC references matched, the revised diagram page was rendered and inspected,
figure indents and justified notes were retained, and no em dashes were added.
Approved objectives/scope, references and Form 06 were untouched.

Rollback: restore the previous app release and teacher cache generation; no data
or schema rollback is needed. Do not reintroduce missing-period zero/delta
assumptions or reuse page errors for modal-only validation.


## CRL-2026-11-03.2 — Coordinator Records and batch enrollment

Date: 3 November 2026, Asia/Manila.

Request: right-align section controls; separate named-section creation from import;
make section deletion reasons optional; add a read-only coordinator Records tab;
restore horizontal multi-learner entry, immediate duplicate-LRN prompts and SF1
import beside Add learner.

Coordination now has School Year, Classes, Records and Assessment Contents. Both
Classes and Records use the searchable/sorted teacher directory and top owned
year/section dropdowns. Classes keeps section controls at the right. Add new
section contains one name input and no import/destination selector. Nonempty
section deletion permits a blank reason while retaining account-password and
synchronization confirmation, active-assessment checks, atomic archives and the
30-day deadline. Nonempty year and learner deletion reasons remain required.

Add learner opens responsive batch rows (up to 100) with LRN, last/first name,
optional middle name/initial and suffix, and sex. A debounced owner-scoped lookup
warns immediately about existing LRNs across that teacher's school years and
sections; duplicate rows are blocked. The server validates all names/LRNs under
owner/class locks and saves the entire batch and encrypted audit together. The
existing audit group-key receipt prevents duplicate creation on lost replies
within audit retention; after receipt expiry, identity constraints still prevent
recreating an existing learner. Changed payloads cannot reuse a saved receipt.
Import next to Add learner reuses the existing XLS/XLSX/CSV and SF1 parser, file
limits, required-field extraction and atomic duplicate/ownership protections.

Records uses the same AssessmentRecordViews renderer, workbook column widths,
colors, summary calculations and enrolled-only rows as teacher Records. All three
views and BoSY/MoSY/EoSY are available, with bounded inner scrolling, zoom, Print
and official workbook Export. Coordinator remark controls/inputs are absent,
including if edit mode is supplied accidentally. Targeted exports require the
separate verified coordinator session; ordinary teachers remain owner-scoped.
No coordinator Start or teacher enrollment-write permission was added.

Affected: CoordinatorConsole/ClassWorkspace/Roster, new learner/records views,
shared record rendering/model/styles, coordinator roster/identity/report API,
class lifecycle validation, protected Excel export, importer button accessibility,
regressions, teacher SW cache57, and editable diagrams. No dependencies changed.
Live schema inspection confirmed teacher-wide name/LRN unique indexes and the
existing audit group-key unique index. No migration or production learner-data
mutation was needed; ERD entities/relations and general use-case goals are valid.

Validation: clean npm ci; npm run build passed, including audit with zero known
vulnerabilities, full assessment/offline/archive suite, workbook-grid parity and
new actual-handler tests for batch rollback, identity conflicts, changed-payload
retries, roles, class scope, reset version, read-only views and export authorization.
Actual admin components passed synthetic browser QA at 320/390/800/1440 px in
light/dark themes, including batch checks/save, Import, three report views across
all periods, and no page overflow/runtime errors. The production-build teacher
regression passed at the same four widths. These checks did not use production
learner records and do not claim physical two-device or classroom acceptance.

The native main capstone was edited in place: relevant Chapter 1 significance,
Chapter 3 design/procedures, role explanation, validation and delivery baseline.
Figures 15, 15 continuation, 16 and 23 retained their established colors, white
actions, yellow decisions, solid heads and editable SVG/drawio sources. Notes
remained justified and left indents aligned. Exported PDF retained 106 pages;
all 54 TOC page references matched and changed diagram pages were rendered for
inspection. Approved objectives/scope, references and Form 06 were untouched.

Rollback: restore the previous app commit if required; no schema downgrade or
record deletion is necessary. Shared teacher report rendering is intentionally
reused, so preserve the grid/model tests when changing it. Deployment must be
verified against this release's GitHub SHA before completion is reported.



## CRL-2026-11-03.1 — Class workspaces, Recovery, dialogs and cropping

Date: 3 November 2026, Asia/Manila.

Request: repair global-year deletion and empty-year notices; simplify coordinator
class selection and roster; combine Add section/import; centralize teacher-labelled
archives in Recovery; improve loading, item selection, scrolling and profile images.

Coordinator Classes now uses top school-year/section dropdowns and teacher-style
roster columns with search, sex/status and name/LRN filters. Add section supports
optional XLSX/XLS/CSV upload or import into an existing section. Creation/import
is atomic and owner/version locked, duplicate safe and idempotent on retry.
No coordinator assessment Start or editable result evidence was added. Manual
archive/Archives/import controls are absent from Classes; Recovery contains class,
year and learner archives across teachers, labelled with original owner. Restore,
group/selective learner restore, download, archive-file import, password-confirmed
permanent removal and 30-day expiry remain. Older backup/history tools and manual
archives remain available. Year totals exclude unavailable child archives.

Root fixes: coordinator advisory locks now cast PostgreSQL void results to text,
which Prisma can decode. Global-year deletion reuses an unpurged year backup
without replacing encrypted evidence, starts expiry only for indefinite manual
archives and never extends an existing deadline. Applied migration
20261102171106_coordinator_recovery_indexes was read back and mirrored locally;
it indexes Recovery and excludes purged year archives from the uniqueness key.
Archive tables remain server-only. No production learner/year was deleted for QA.

Dialogs use solid fixed headers and independent scroll bodies. Story/question
spacing is tighter; redundant introduction is removed. Full-width Fixed default
and Random cards include explanations. Loading is centered with a larger spinner
and no Retry until an actual error. Empty-year notices replace Choose your class;
unassessed results are explicit. Conduct puts green Start before blue View.
Teachers select their avatar to browse/crop an image with drag, keyboard and zoom.
Cancel preserves the prior photo; authenticated server normalization remains 256px
metadata-free JPEG. Refresh updates the coordinator directory picture/initial.
No dependency was added; PWA teacher cache v56, learner v28.

Native capstone updates persisted across workspace resets and were read back at
this baseline. Figures 14, 15 and 23 with continuations have editable SVG/drawio
sources using the established palette and geometry. General use cases and ERD
relationships remain valid; only partial indexes changed. Approved objectives,
scope, scoring, canonical stories and Form 06 were untouched. Native PDF checks
before reconstruction retained 106 pages, all 53 TOC locations, aligned captions,
justified notes and no em dashes or 'will'. This is not school evaluation evidence.

Validation: actual-code regression tests cover empty/nonempty year deletion,
password/owner checks, active-test rollback, retained prior encrypted year backup,
Prisma-safe lock projections, Recovery keyset pages/labels/expiry/private metadata,
atomic combined section/import failure, duplicate retry and existing CSV/XLS/XLSX
parsers. Admin browser checks cover 320/390/800/1440px in both themes, dropdowns,
combined import, no Start, no-result notices, filters, unsaved choices, story
header scrolling and labelled Recovery. Clean npm ci and the full assessment verification/optimized build passed; the live
all-severity npm audit reported zero known vulnerabilities. Teacher production
browser checks passed all four widths, including crop/zoom/keyboard/upload,
square image bytes, normalized photo reflection, result scrolling, empty-year
notices and actual printing. The final build includes all preserved report metrics.
Physical device/hotspot and school acceptance require separate recorded testing.

Rollback: retain additive indexes, encrypted archives, original ownership,
immutable content versions, journals and receipts. Do not restore bare-void lock
queries or the old purged-year uniqueness rule. Publish only the verified commit
and confirm Vercel production uses that exact SHA.

## CRL-2026-11-02.1 — Canonical shared assessment library and coordination polish

Date: 2 November 2026, Asia/Manila.

Request: restore the actual original passages for all timelines; verify that
admin materials and saved changes drive assessments; clean library editors,
unsaved choices, imports, teacher cards, coordinator tabs, and audit pagination
and retention. Remove class selection from teacher Assessment Contents. Apply
the actual database changes and update the main capstone and editable diagrams.

Behavior: BoSY, MoSY and EoSY each use the original 100-word Para the Parrot and
A Day in the Fields with six question/possible-answer pairs per passage. The
source is the existing canonical assessmentContent/storyComprehension/answer
GUIDES, not generated replacement prose. Four locally authored period stories
remain historical source only, superseded as default materials by this request.
New saved coordinator publications apply to every teacher's new attempts.
Running/historical hosts and prepared offline attempts retain their immutable
version. Scoring, teacher ownership, prerequisites, checkpoint and ordered
journal behavior are unchanged. Incomplete older downloads cannot start a new
run; the prompt directs teachers to synchronize or contact the coordinator.

Coordination now has School Year, Classes, and Assessment Contents. Shared years
are listed with Add and protected Delete; Classes starts with paginated actual
teacher cards, horizontal search/sort, and a picture or initial. A selected
teacher opens year cards, then sections, enrollment and read-only results.
Deleting a shared year atomically archives affected teacher-owned classes with
the existing 30-day policy; active tests/conflicts roll back the whole operation.
Empty years need secondary confirmation; nonempty years need coordinator password,
reason and synchronization acknowledgement. Re-adding a deleted shared year
provisions fresh containers and does not revive deleted enrollments.

Teacher Assessment Contents is shared/read-only with no class selector. Editors
use consistent portable dialogs, plain text/word blocks, six manual question and
answer pairs, and drag/drop or browse imports. Fixed default and Random are
horizontal choices. Local item edits remain drafts until Save; Save, Keep editing,
and Discard have green, blue and red buttons, including parent-tab navigation.
Optional teacher photos are authenticated own-account updates, decoded/resized to
256px JPEG and stripped of metadata; absent photos use initials. No new dependency.

Audit Log uses stable event-time/ID keyset pages of ten, including when an anchor
was removed between loads. Seven elapsed days is the retention boundary, enforced
on reads and by a private minute cron job. This replaces the earlier 180-day
audit policy only; class archives and backups keep their separate retention.

Database: actual Supabase migration 20261102135718_library_integrity_and_coordination,
mirrored under Prisma. Adds users.profile_photo and global_school_years.deleted_at,
updates security-invoker provisioning, and creates audit index/retention job.
The initial centralization had copied incomplete legacy teacher rows: BoSY had
17/15-word placeholders and MoSY/EoSY lacked stories. The repair creates new
complete immutable version-2 revisions (25 rows each), including settings and
questions; old rows and host bindings remain intact. It aborts instead of
replacing a concurrently published later revision. Readback confirmed both
100-word passages and two guide sets in all three heads, no expired logs, active
separate retention jobs, no missing year assignments and no browser table grants.
A rolled-back synthetic DB trial checked provisioning, deleted-year exclusion
and reactivation without retaining test accounts or records. Security advisors
reported only existing INFO notices for intentionally server-only RLS tables
without browser policies.

Documentation: 16 scoped native paragraph changes and four diagram replacements
align Chapters 1–3 with the current baseline, canonical passage reuse, navigation,
three unsaved choices, audit retention and optional photo/deletion fields.
Figures 12, 15, 19 and 26 continuation retain the established diagram theme and
editable SVG/diagrams.net sources. The 106-page native PDF retained TOC pagination,
figure/caption/note alignment and justified notes, with no em dashes or 'will'.
Approved objectives/scope and Form 06 remain unchanged. Repeating passages does
not establish alternate-form equivalence or independent reading-growth evidence.

Affected areas: CoordinatorConsole, AssessmentLibrary and reusable story/photo/
unsaved components; teacher/AdminDashboard pages; shared defaults; global-year,
audit, profile and coordinator APIs/helpers; Prisma and mirrored migration;
cache versions teacher55/learner28; regression/browser scripts and diagram sources.

Validation: clean npm ci, zero known vulnerabilities in the live all-severity
npm audit, full assessment regressions and optimized production build. Targeted
actual-code tests covered all-period edits/deletion/defaults/random selection,
online/offline item parity, immutable prior versions and answer-free learner
payloads; 10+10+5 audit paging and expiry; global-year rollback/idempotence and
password scope; image normalization and authentication. Actual AdminDashboard
and coordinator components passed 320/390/800/1440px in light/dark themes with
parent styles, horizontal tools, initials, protected deletion, three-way Save,
all-period original stories, word blocks and import. Actual teacher production
browser checks passed those widths including no class controls in Contents.
Native PDF pages and readback were inspected. Physical device/hotspot acceptance
was not performed; synthetic checks do not establish school evaluation findings.

Rollback: retain additive fields, archived evidence, new and prior immutable
revisions, current journals and retention jobs. Do not roll back to corrupted
first-generation shared heads or teacher-management/activation clients. GitHub
and Vercel production must match the verified release SHA.

## CRL-2026-11-01.3 — Coordinator enrollment and shared school years

Date: 1 November 2026, Asia/Manila.

Request: repair and close learner results, place class selection above teacher
workspaces, move enrollment and Archives to the coordinator, share school years,
remove activation and review tabs, unify coordinator class reports, and revise
the native capstone and editable diagrams.

Behavior: teacher Conduct, Records, Contents and Analytics use a horizontal class
selector above their content, with padded empty notices and responsive controls.
Conduct results use a wider, scroll-locked, keyboard-accessible dialog with X.
Teachers search/filter learners, conduct eligible assessments, view shared
contents/results, edit permitted remarks, print and export. Teacher Add, Import,
selection, learner deletion and Archives are removed; server and offline handlers
also reject new teacher management writes. The coordinator Classes area begins
with shared years and a searchable, paginated teacher list with ascending or
descending name order. Selecting a teacher opens sections, enrollment, import,
bulk selection, password-confirmed deletion, Archives and read-only score/remark
reports together. Deleted learners retain independent 30-day archives. Password
checks precede archival transactions so failed-attempt counters survive rollback.

Assessment periods require no activation. Teachers explicitly choose an eligible
BoSY/MoSY/EoSY timeline. Prerequisites, completed-period guards, immutable content
versions, scoring and ordered offline journals remain. Shared contents retain
100-word story and six question/answer validation; aligned category/timeline
controls and compact rows work in light/dark themes. Save applies the version to
all teachers while running attempts keep their original version. The separate
Assessment periods, Assessment reports and Pending changes panels are retired.

Database: applied additive Supabase migration 20261101140448_shared_school_years,
mirrored under Prisma. GlobalSchoolYear defines each start year; a foreign key
links existing owned SchoolYear rows without changing their IDs. Security-invoker
triggers provision years for existing/future teachers. A database transaction
with synthetic account/year inserts verified both triggers and was rolled back.
Readback found no missing teacher-year assignments and no public/browser grants.
RLS remains enabled; advisory INFO notices for server-only tables without public
policies are intentional. No real learner or assessment was deleted for testing.

Compatibility: retained window/request tables and old signed grants are not
required for current activation or review. Current offline starts carry the
teacher-selected timeline and saved library version. Old class drafts reconcile
only to existing assigned containers; encrypted original proposals are retained.
Old enrollment journals reconcile only to a matching coordinator-enrolled learner
and never grant creation rights. Missing assignments keep dependent work queued
with a coordinator-action explanation. Do not clear local data or resurrect
removed Saved offline items. Teacher-side archived metadata may remain stored for
compatibility but is not exposed by the teacher read API or controls.

Documentation: 35 scoped native paragraph revisions and ten diagram replacements
aligned Chapters 1–3 with these roles, the global-year relation, and timeline
choice. The 106-page PDF retained the existing TOC page numbers, figure/caption
indents and justified notes. Editable SVG/diagrams.net/PNG sources are in
`docs/diagrams/class-workspaces`. Approved objectives, scope, scoring, and Form 06
were not changed. Protocol text does not invent classroom or physical-device
acceptance results.

Affected areas: teacher page and OfflineRuntime; CoordinatorConsole/Roster,
AssessmentLibrary, shared dialogs/class controls; coordinator policy/admin/roster,
assessment/admin/import routes, class archival and audit helpers; Prisma/schema
and mirrored migration; cache versions v54/v27; regression/browser scripts and
repository handoff.

Validation: clean npm ci; live all-severity dependency audit reported zero
vulnerabilities; full assessment regression suite and optimized production build.
Actual teacher production-build browser checks passed at 320/390/800/1440 with
representative 10-letter/10-word/six-question results, X-close, eligible timeline
choice, forbidden enrollment controls, class dropdowns, and isolated Print.
Actual coordinator components passed at the same widths in light and dark themes,
covering year duplicates, roster add/delete confirmation, Import, unified reports,
and shared contents. Targeted tests checked owner scope, global-year triggers,
password attempts outside archive rollback, offline management denial, and existing
archive evidence/version preservation. Native PDF/readback checks retained TOC
pages, justified notes, and zero future wording or em dashes. No destructive
production UI tests or real learner deletions occurred. Physical tablet-to-tablet
hotspot acceptance was not performed.
Rollback: retain additive schema, all immutable versions, existing queues and
archives. Do not roll back to activation-gated or teacher-write clients. GitHub
and Vercel production must match the final verified release SHA.

## CRL-2026-11-01.2 — Reading Coordinator governance

Date: 1 November 2026, Asia/Manila.

Request: centralize class/content management and assessment activation, simplify
teacher navigation, move individual results to Conduct, add Print, and revise the
main capstone. The user chose per-teacher class ownership, activation shared by
school-year start, and one shared assessment library.

Behavior: administrator is the Reading Coordinator. Only its separately scoped,
verified account manages years/sections, with explicit duplicate prompts. Teacher
class navigation uses responsive in-page dropdowns. Teacher contents are read-only;
coordinator publication validates items, defaults, 100-word stories and six manual
question/possible-answer pairs. New attempts bind immutable content revisions and
the coordinator-active period, retaining prerequisites and completion guards.
Teacher Conduct has View results, including unassessed learners. Records supports
Print alongside Excel export and existing class-record import. Coordinator reports
are read-only by teacher/year/section, with scores, metrics, remarks and export.

Persistence: additive assessment_windows, assessment_library_revisions,
assessment_library_heads, coordinator_change_requests and host catalog revision FK.
Migration was applied as Supabase 20261101095746 and mirrored under Prisma and
Supabase migrations. Existing classes, sessions and legacy teacher catalogs were
retained. Initial shared versions copied the existing catalog internally in SQL.
No timeline was autoactivated. New tables use RLS with browser/public grants
revoked; the application retains custom Prisma/JWT authorization.

Offline: cached signed teacher/year/period/version grants and immutable copies
permit previously authorized replay after later coordinator changes. Ongoing
assessment snapshots and ordered journals remain intact. A disconnected device
uses its last synchronized policy. Legacy queued management changes require
coordinator review, retain encrypted proposals, and block dependent replay while
unresolved. Explicit approval may map old provisional year/section IDs to existing
owned containers. Section mapping updates journal, roster and host references
without deleting unrelated work. Declined requests can be reconsidered. Passwords
and unrelated fields are excluded from proposals. Teacher archive restoration
cannot create new class containers; an existing assigned section is required.
Only the coordinator recreates school-year containers. Learner deletion and
30-day retention rules remain unchanged.

Documentation: native main capstone Chapters 1–3 were revised for these roles and
flows. General use cases separate Teacher and Reading Coordinator; Learner has
only View assessment. Future statements became past-tense implementation/protocol
descriptions without invented participant results. Objectives and scope remain.
Revised colored activities, use cases and ERD continuations have editable SVG and
diagrams.net files under docs/diagrams/class-workspaces; notes are justified and
TOC numbers were PDF-verified. Form 06 was untouched.

Validation: clean npm ci; Prisma schema generation/validation; full assessment
regression suite and production build, gated by live npm audit at every severity.
Archive restoration also retained original host/content-version metadata. Reports
resolved the exact archived story and guide from the frozen full version, so a
new restoration code did not redraw random materials. New tests cover pre-DB teacher denials, signed authority tampering/ownership,
old-version replay, stale publication, immutable content, guide/default validation
and section-ID reconciliation. Actual production-build teacher browser checks were repeated at
320/390/800/1440, including dropdowns, learner results, completed-period blocking,
class-record import, an isolated report Print handler and page overflow. Coordinator
controls passed at 390/800/1440 before restoration; permission and replay logic
were checked again after restoration. Native document
readback found no will/shall/proposed/would wording and no unjustified figure
notes. No destructive production QA or real learner deletion was performed.
Physical Huawei/tablet-to-tablet pairing and school acceptance are not claimed.

Operations: activate a period explicitly in Coordination > Assessment periods
before new assessments. Main/learner service workers are v53/v26. Do not roll back
to teacher-write clients, drop new tables, clear IndexedDB, or discard queued work.
The transient workspace reset on resumption; intermediate source checkpoints are
Git objects only and were not assigned to production. Final release identity is
verified against GitHub and Vercel before reporting deployment.

This is the maintained release history starting on 17 October 2026. Dates use
Asia/Manila. Older entries were reconstructed from the repository's commit
history and the working context available when this file was introduced.
They are not a claim that all earlier releases were independently re-tested.

Use `git log --oneline --all` for the authoritative commit sequence. To find a
dated release, use `git log --all --grep='CRL-2026-10-17.1'`. Each future change
must have an entry here, including small UI fixes. See `../AGENTS.md`.

## CRL-2026-11-01.1 | Thirty-day retention for deletion archives

- **Policy/UI:** Supersedes indefinite retention for archives created by deleting
  learners, nonempty sections or school years. Every deleted enrollment has its
  own days-only countdown, beginning at 30 and changing after each elapsed day.
  Lists and counts update without reload and refresh on focus/visibility. Deletion
  confirmations and Archives explain the deadline, Restore/Download and permanent
  removal. Manually archived completed records remain outside automatic expiry.
  Offline pending deletions receive a full 30-day window after cloud archival;
  no local journal is erased merely because connectivity was delayed.
- **Removal/recovery:** Current-account password confirmation protects permanent
  removal, including selected members of a learner group. Ownership, roster and
  batch checks run before any erase; failure rolls back the batch. A school-year
  removal also removes its linked section backups. Erasure clears encrypted
  snapshots and display names, removes matching administrative recovery copies,
  and retains only minimal identifier/restore receipts to prevent stale retries.
  It does not remove records that were already restored. Downloaded files stay
  under the teacher's control and can be explicitly imported with original owner,
  integrity, roster and one-time restore checks. No password enters an outbox.
- **Storage design:** ClassArchive adds deletedAt, expiresAt, purgedAt and
  memberArchiveIds. School-year headers reference separately retained section
  archives rather than embedding extra recoverable copies; downloads assemble
  the same portable version-1 file format. A removed section is therefore absent
  from later year downloads. Learner administrative recovery uses a matching
  per-enrollment ID and deadline; deletion audit retains IDs/counts rather than a
  second full assessment snapshot. Existing manual archive behavior, scoring,
  eligibility, global identity checks and ordered offline assessment sync remain.
- **Database:** Additive migration deleted_archive_retention applied to the actual
  database after schema/RLS inspection. No archives existed at rollout. Private
  SECURITY INVOKER functions and compatibility triggers enforce deadlines without
  Data API grants. pg_cron runs bounded, skip-locked erasure every minute; endpoint
  checks deny expired reads/restores immediately, independent of cleanup timing.
  Scheduler runs were verified successful. Rollback-only synthetic SQL verified
  deadline calculation, expiry/content erasure, administrative-copy removal,
  protection of future/manual archives and revoked public function execution.
  Existing informational no-policy notices are intentional for server-only tables
  whose public/anon/authenticated privileges remain revoked.
- **Validation:** Clean npm ci, production build/full regression suite and live
  all-dependency audit passed with zero reported vulnerabilities. Extended archive
  tests cover 30/29/zero-day boundaries, expiry/ownership/password denial, atomic
  batch failure, receipt/idempotency protection, independent downloaded files,
  direct restoration and member-removal races. Actual component browser QA passed
  light/dark at 320/390/800/1440: per-item counters, day changes/expiry without
  reload, pending/manual preservation, direct restore and wrong-password retry
  before group purge. Screenshots use synthetic data. No real learner was deleted
  for QA. Physical tablet/hotspot validation remains separate; transport unchanged.
- **Documentation/release:** Main Chapter 3 now explains retention, expiry,
  restoration, independent downloads and password-confirmed permanent removal.
  Figure 23 has a matching-theme continuation; Figure 24 shows retention fields
  and references, using the existing native ERD colors/crow's feet. Editable SVG
  and drawio sources are committed. Figure numbering, approved objectives/scope
  and scoring are retained; notes remain justified and the TOC is updated for
  changed pagination. Main cache v52, learner cache v25. No dependency added.
  Preserve migration, receipts, local records and journals on rollback. Older
  servers cannot safely interpret reference-only year headers; do not downgrade
  archive handling or disable expiry without reviewing this storage change.

## CRL-2026-10-31.1 | Account-password confirmation for deletions

- **Request/result:** Single and selected learner deletions now ask for the
  teacher's account password instead of a first-name or bulk phrase. Nonempty
  school-year and section deletions use the same password requirement. Existing
  reasons, synchronization acknowledgement, ownership checks, active-session
  guards and atomic encrypted archive-before-delete remain. Empty years/sections
  retain simple Cancel/Delete confirmation, with server-locked emptiness checks.
  Manual Archive confirmation is unchanged. Failed confirmation keeps the dialog
  open, clears its password and performs no deletion; bulk closes only on success.
- **Server/offline authorization:** Current-password checks use the existing
  persistent seven-failure account lock. Signed learner-deletion approvals bind
  the owning account, exact record ID/LRN pairs, action, reason, roster version
  and nonce. Verification occurs inside the archive/delete transaction. Online
  sign-in or explicit password confirmation prepares a P-256 key, encrypted with
  PBKDF2-SHA256 (600,000 iterations) and AES-GCM. Its separate-purpose server
  certificate expires in 30 days and cannot act as a login token or bypass 2FA.
  Passwords and plaintext private keys never enter the outbox, archives or audit.
  The queue rejects password fields. Cloud checks the current account lock and
  password stamp again; changed passwords or expired approvals cannot authorize
  a replay. Offline counters remain device-local, as with offline sign-in.
- **Pending-work compatibility:** Older phrase-only pending deletions stay queued
  until Confirm deletion in the main-menu sync prompt obtains a password. Proof
  replacement preserves sequence, canonical IDs and unrelated work, and cannot
  recreate an acknowledged entry. Offline provisional-ID remapping also requires
  fresh confirmation after synchronization. This prevents an old approval from
  deleting a newly enrolled learner that reuses an LRN. Existing app installations
  must update and sign in online once to prepare offline password confirmation.
  Pending work must never be cleared to install this release.
- **Validation:** Clean npm ci, full production build and assessment regression
  suite passed, including the live all-dependency audit with zero vulnerabilities.
  Real bcrypt/WebCrypto tests cover encrypted preparation, online/offline proof,
  seven-attempt locks, expiry, password changes, account/action/record/reason/nonce
  tampering and authoritative rejection. Actual dialog browser QA passed light
  and dark themes at widths 320/390/800/1440, online/offline single/bulk deletion,
  nonempty year/section wrong-password retry, empty confirmation, real IndexedDB
  pending reauthorization, queue secret rejection and acknowledgement races.
  Business/archive rollback fixtures retain explicit auth doubles; crypto tests
  exercise actual checks separately. No production learner was deleted for QA.
  Physical tablet/hotspot and native WebRTC behavior is not established by this
  synthetic browser test; assessment transport/scoring is unchanged.
- **Documentation/files:** Main capstone Chapter 3 deletion, synchronization,
  evaluation and orientation wording updated. Figures 11, 15 and 23 now show
  password authorization, preserve the current colored swimlanes/solid heads,
  and have matching editable SVG/drawio sources. Export remains 104 pages with
  unchanged figure pages, left indents and justified notes; no TOC update needed.
  No objective, scope, scoring, ERD/entity or database migration is required.
  Affected code includes deletion dialogs, authentication preparation, class
  lifecycle, archive transaction, offline journal/prompt and verifiers. Main cache
  v51 and learner cache v24. No new dependency. Roll back clients and server
  together only after reviewing the security regression to phrase checks. Preserve
  encrypted keys, local records and journals; never clear site data as rollback.

## CRL-2026-10-30.1 | Explicit assessment timeline and atomic offline saves

- **Request/start gate:** A prepared teacher/learner link must not choose or
  start a learner's timeline. The existing roster action already opened a
  confirmation, but it preselected a period and enabled Start immediately.
  The chooser now opens with no selection, shows the learner and all three
  periods, and requires an explicit eligible BoSY/MoSY/EoSY choice. Pairing is
  transport preparation only. This removes implicit timeline selection in both
  online and offline flows; it is not a claim of reproducing a physical tap
  bypass. Completed periods and missing prerequisites remain disabled.
- **Start safety/retry:** The dashboard requires its open confirmation to match
  the learner, rechecks current eligibility, and retains its synchronous pending
  guard. The chooser stays mounted while startup is pending, blocks repeated
  submission and cancellation, and remains available after a failed start.
  Escape/PWA Back use the same pending guard. It closes after successful creation
  and transition. Reachable cloud requests remain primary, and an existing
  paired window remains alive for later connection loss.
- **Persistence finding/fix:** OfflineRuntime formerly saved the host checkpoint
  separately from enqueueing its replay. The final record was also projected
  before its journal write. Starts, answers and queued stage changes now commit
  the host and ordered replay in the existing IndexedDB transaction. Final review
  commits its completed host, class-record snapshot and replay together, inside
  the existing serialized snapshot writer. A failed journal write cannot leave
  an advanced checkpoint or a falsely completed record. The allocator checks the
  owning teacher/code, including offline_code for host_start; invalid final
  projections are rejected. Storage format, DB version and replay payloads remain
  compatible. Read-only presence handling and cloud acknowledgement rules remain.
- **Validation:** Clean npm ci, full build/regression suite, and live audit of all
  dependency groups passed with zero vulnerabilities. Actual chooser/dashboard
  callbacks cover all eligible periods online/offline, paired/unpaired routing,
  repeated or cancelled starts, changing eligibility and failure/retry. Runtime
  fault injection covers start, answer and final-save failures; staged transaction
  tests verify rollback of host/record/journal and ownership guards. Full local
  flows retain distinct BoSY/MoSY/EoSY records and replay entries. Existing failover
  and replay checks pass for dead Wi-Fi, lost internet, failed authentication,
  concurrent edits and retained pending work. Actual-component browser QA passed
  chooser geometry/cancel/reopen at 390/800/1440 widths, followed by the final
  letter, all ten words, timed passage, six questions, rating, learner return and
  final local record save, using real IndexedDB/BroadcastChannel with cloud HTTP
  unavailable and live presence beyond timeout. Browser QA does not prove native
  WebRTC/physical hotspot acceptance; quota failures were injected test conditions.
- **Files/docs/rollback:** Teacher dashboard, AssessmentStartConfirmation,
  OfflineRuntime, teacherOfflineDb, new startup verifier plus existing control,
  connectivity, flow, failover, sync and browser verifiers; main cache v50 and
  learner cache v23. No dependency/schema migration. Fresh main-capstone read
  already requires choosing an eligible period and ordered acknowledged offline
  replay; no approved objective/scope/workflow/diagram revision is needed. Roll
  back implementation together if necessary, preserving offline answers, records,
  checkpoints and journals. Do not clear site data to update the application.

## CRL-2026-10-29.1 | Coherent offline item positions across task transitions

- **Reproduced defect:** Offline record_letter moved the durable host from the
  last letter to Word 1 but retained item_index/itemIndex = 9. A subsequent
  authoritative reply could overwrite the teacher's optimistic index 0. The
  learner then treated the real next word (index 1) as older than index 9 and
  rejected it. A production-handler regression failed with 9 instead of 0; a
  real-component browser reproduction showed teacher jump while learner clap.
  Prior peer fixtures used current_item_index, which is not the production
  protocol field; the tests now use both actual position aliases.
- **Fix:** Offline letter/word advances set both aliases together, resetting
  position at the next task boundary. Reads, recovery and mutation projections
  reconcile metadata against the session's own administered items. Learner
  reconciliation normalizes incoming and cached offline positions before stale
  guards, allowing older inconsistent snapshots to recover without clearing
  answers, checkpoints or pending work. Genuine backward states stay rejected.
- **Integrity:** Valid explicit positions for repeated items are retained. An
  unknown/absent pool or ambiguous position is not guessed from default content.
  Read repair changes derived response metadata, without enqueueing answers or
  recomputing their correctness. Late persist_only writes retain the current
  stage/item. Existing teacher ownership, deletion guards, score/stop rules,
  ordered sync, fresh-nonce presence and passage timing gates are unchanged.
  The learner imports the helper from the safe item-position module; it does not
  gain a new dependency on teacher-only story content or possible-answer guides.
- **Validation:** Clean npm ci, full build/regressions and live all-dependency
  audit passed with zero vulnerabilities. Offline flow tests cover the boundary,
  legacy reads, delayed writes, repeated/unknown content, all 20 answers, passage,
  comprehension, rating and final records. Independent peer/RTC-double fixtures
  cover fixed/random runs, malformed legacy Word 1, a malformed cached current
  item, stale polls/sequences and connection reuse. Optional real-component
  browser integration passed with both UIs, real IndexedDB and BroadcastChannel
  while all cloud HTTP failed: final letter, all ten words, story selection,
  timed reading, six questions, rating and automatic learner code-entry return.
  It retained all task/question/rating data and pending outbox work, with live
  nonce presence beyond the 15-second interruption timeout and no page errors.
  This environment supplies no usable native RTC ICE candidate, so browser UI
  tests are not physical hotspot/tablet-to-tablet or native WebRTC acceptance.
- **Files/docs/rollback:** OfflineRuntime, learner reconciliation, shared item
  helper/re-export, regression scripts, main cache v49, learner cache v22 and
  maintenance notes. No dependency/schema change. A fresh read of the main
  capstone's existing sequence, connectivity, recovery and matching-item checks
  already covers this invariant; no objective/scope/workflow/diagram edit needed.
  Roll back code as one unit if required; retain saved answers, journals and
  checkpoints. Do not clear offline data to address a display-position defect.

## CRL-2026-10-28.10 | Toolbar gaps, chooser sizing and overlay/header alignment

- **Roster actions:** Add 12px top padding between the filter-toolbar border and
  the mobile Select All/Deselect All/Delete Selected group. The padding stays
  inside the existing native sticky slot, so fast swipes do not need JavaScript
  positioning and the sticky top/selection/delete guards remain unchanged.
- **Class chooser:** Assessment Records school-year and section chooser actions
  use equal-width grid tracks and stretch to the tallest wrapped label. Mobile
  targets have a 60px minimum height, preserving readable labels and equal sizes
  without fixing a height that could clip enlarged text. Only chooser actions
  are scoped; dialog actions and the selected-class toolbar retain their layout.
  Section menus/dialog titles now say Rename in both Conduct and Records;
  internal edit operations, validation and archived-section restrictions remain.
- **Reports:** Put What would you like to do in the existing top toolbar beside
  Close instead of below a separate mostly empty toolbar. Keep its original
  accessible title ID, existing choice/form navigation, drafts and send behavior.
- **Mobile menu header:** Use a shared centered grid row, 48px brand/action slots
  and aligned 44px logo/logout/theme-switch controls. Keep the original logo asset,
  theme handlers and desktop layout; no image regeneration or cropping is needed.
- **Validation:** Clean npm ci, full regression/build and live all-dependency
  security audit passed with zero reported vulnerabilities. Actual menu JSX/CSS
  browser tests passed at nine widths in light/dark, including decoded-logo,
  Logout and theme-track center alignment and viewport bounds. Actual chooser
  and reports components passed five widths in both themes: three equal button
  sizes, Rename for both modes, original section value, heading placement,
  Back/Close and draft retention. Native sticky scrolling/gap checks passed at
  five widths in both themes, including rapid swipes, resize and selection changes. Browser QA uses synthetic data and does not prove physical-device behavior.
- **Files/docs/rollback:** Teacher dashboard, ClassWorkspace, TeacherReports and
  their styles, roster action styles, existing browser verifiers, main cache v48
  and maintenance notes. No dependency, database, assessment, sync or authorization
  change; no capstone workflow/ERD revision needed. Roll back presentation only,
  preserving shared scroll locks, native sticky flow and current archive guards.

## CRL-2026-10-28.9 | Overview spacing and centered content controls

- **Overview table:** Center Name/Assessment Status headings and cells, with
  14px outer cell padding and 10px inner padding. Completed-period labels center
  and wrap together. Names no longer touch the left border; the two-column
  fixed-layout preview still fits narrow screens without horizontal scrolling.
- **Mobile main menu:** Increase the full-width Overview disclosure target from
  48px to 64px vertically. Keep its borderless chevron, keyboard/tap behavior and
  smooth native grid expansion. Menu labels and Overview title now use Arial
  medium weight 500 instead of 800, retaining their existing sizes and icons.
- **Assessment Contents:** Center category and period selector groups together
  on wide screens, replacing the opposing-edge layout from 28.7. On phones at
  640px and below, period controls appear above the category controls. Remove the
  redundant visible period pill beside Item selection; the radiogroup still has
  its period/category accessible name. Rename Import file to Import and put it
  directly before Add Story in the same action group, followed by Save. Narrow
  Stories uses one full-width action row below its heading, superseding 28.7's
  title/Import first row. Existing Save guards and import/add callbacks stay intact.
- **Validation:** Clean npm ci; actual JSX control/callback checks and responsive
  browser runs for content controls at seven widths and main menu at nine widths
  passed in light/dark themes. Checks cover centered groups/cells, outer padding,
  mobile order, adjacent Import/Add/Save, 64px header, lighter font, navigation and
  no horizontal overflow. Renders were visually inspected. Full build/regressions
  passed; the live all-dependency npm audit found zero vulnerabilities. Screenshots
  use synthetic data only.
- **Files/docs/rollback:** Teacher dashboard, existing layout/menu verification,
  main cache v47 and maintenance notes. No dependency, database, assessment,
  synchronization or authorization changes. No approved scope/workflow/diagram
  revisions needed. Roll back presentation only, preserving drafts, selected
  periods/categories, default item validation and full-roster statistics.
  Browser tests do not establish physical-device acceptance.

## CRL-2026-10-28.8 | Compact Overview and polished main menu

- **Overview disclosure:** The mobile Home card is now Overview. Its full-width,
  borderless header is one button, including its plain chevron without a shaft.
  The chevron rotates and a CSS grid row smoothly extends/collapses the existing
  content, with no measured-height timer or scroll handler. Keyboard activation,
  focus visibility, aria-expanded/controls and reduced-motion support are kept.
  Above 720px the overview remains visible regardless of mobile disclosure state.
- **Latest Learner Update:** Replaces Latest Learner Overview. The read-only
  table now has only Name and Assessment Status. Completed BoSY/MoSY/EoSY periods
  appear as green checkmarked labels, wrapping as needed; no completed period
  means Not assessed. LRN, sex and Latest Profile are omitted from this preview.
  Long names wrap instead of requiring horizontal scrolling. The existing five
  most recently added learners limit and full-roster statistics are unchanged.
- **Menu choices:** Six matching stroke SVG icons replace font-dependent glyphs.
  Icons are more prominent; Arial labels are larger/bolder with multiword labels
  on two lines. Accessible full names, original IDs and all navigation/report
  overlay callbacks remain unchanged. Dark-mode completion labels use a lighter
  green for contrast. No external icon package or dependency was added.
- **Validation:** Clean npm ci. Actual JSX render/callback tests cover the two
  columns, completed-only states, no-result and empty states, full-roster totals,
  recent-five selection and all six menu callbacks. Optional browser mode uses
  actual dashboard JSX/CSS and synthetic state at 320/390/600/720/768/800/1024/
  1280/1440px, light/dark, checking intermediate expansion height, arrow/header/
  keyboard toggles, text bounds, no horizontal scrolling and reduced motion.
  All 18 browser width/theme cases and the reduced-motion check passed; renders
  were visually inspected. Full build/regressions and the live all-dependency
  security audit passed with zero reported vulnerabilities.
- **Files/docs/rollback:** Teacher dashboard, TeacherMenuIcon, verify-main-menu
  in the build verification chain, main cache v46 and maintenance notes. No
  database, authentication, assessment, persistence or sync changes. No approved
  scope, workflow or ERD changes, so no capstone diagram revision is needed.
  Roll back presentation only; retain the full-roster calculations and the
  existing authorization, offline and recovery guards. Browser fixtures do not
  establish physical phone/tablet or authenticated production-account acceptance.

## CRL-2026-10-28.7 | Assessment Contents labels and responsive controls

- **Labels:** The activities menu and expanded-tab title now read Assessment
  Contents. The repeated Assessment Content heading inside the main panel is
  removed. The unsaved-content confirmation uses the same terminology. Internal
  activities IDs, storage keys, API routes and ownership scopes remain unchanged.
- **Selectors:** Content categories and BoSY/MoSY/EoSY now share one aligned
  horizontal toolbar on tablet/desktop widths above 640px, using consistent
  44-pixel buttons and grouped borders. Phones stack the two three-button groups
  with equal-width columns. Pressed states are exposed to assistive technology.
- **List headings/actions:** Letters, Words and Stories use consistent, larger
  Arial h2 headings in a grid with their action controls. Add and Save remain
  adjacent and at least 44px high at every width. On narrow Stories screens, the
  import button aligns with the title and Add Story/Save share the next row;
  the extra control no longer forces cramped or overflowing content. Existing
  item rows, default checkboxes, edit/delete and save/import behavior are retained.
- **Validation:** Clean npm ci; real JSX render/callback checks verify all three
  categories, period/category switching, Add, story Import, successful Save and
  disabled-save guards. Optional browser mode uses the actual control JSX and
  full dashboard CSS with synthetic state at 320/390/600/768/800/1280/1440px,
  light/dark: selector row alignment, mobile wrapping, heading/action centers,
  viewport bounds, touch sizes and the callbacks all pass. Mobile and desktop
  renders were visually inspected. Full build/regression passed, and the live
  all-dependency npm audit reported zero vulnerabilities. These are controlled browser checks, not physical
  Huawei/phone acceptance or authenticated production-account tests.
- **Files/database/docs:** Teacher dashboard, new verification script and npm
  verification chain, main worker cache v45 and maintenance notes. No dependency,
  database/schema, assessment rule or synchronization change. Fresh readback of
  the main capstone document found no exact legacy Manage Assessment menu label;
  its assessment-content workflow and relationships remain accurate, so no native
  document/diagram revision was needed. Approved objectives/scope are preserved.
  Roll back presentation only, keeping data/route keys, dirty drafts, default
  selection rules, six-question stories and save validation intact.

## CRL-2026-10-28.6 | Visible teacher startup before consent resolution

- **Final live check:** The 28.5 loader correctly covered recovery, but the root
  PolicyConsentGate still returned a blank placeholder in the initial teacher
  HTML. This prevented the branded screen from appearing before hydration.
- **Fix:** While teacher-route consent is pending, the gate now renders the same
  public logo/loading screen at zero completed recovery checks, with Checking your
  privacy preferences. No protected child is rendered until the original consent
  check allows it. Missing consent still redirects to the landing page immediately.
  The gate then hands off to the existing real-work recovery loader without a
  timer or second independent overlay. Static-text selection/logo dragging stay
  disabled even before the app-wide guard mounts. Login/learner placeholders are
  unchanged.
- **Validation:** Actual compiled consent-boundary tests verify branded server
  markup, withheld protected children, denied-consent redirects, allowed handoff
  and nested teacher routes. Existing real-work progress, recovery, offline logo,
  expiry/deletion guards and browser visual tests remain applicable. Clean npm ci,
  full build/regression and live zero-vulnerability audit passed. Built teacher
  HTML was inspected for the logo and privacy-phase loader. Physical installed-device acceptance remains separate.
- **Files/rollback:** PolicyConsentGate, loader text/drag styling, startup verification, main cache v44 and
  these notes. No consent policy, storage keys, authorization, database or scoring
  changes. Keep the pending view public and preserve the original decision gate;
  never expose the workspace to make the splash visible earlier. No capstone/ERD
  revision is needed for this presentation correction.

## CRL-2026-10-28.5 | Branded startup tied to actual recovery checks

- **UI:** The plain Checking assessment progress message is replaced with one
  centered, full-screen CRL-App startup screen using /crl-app-logo.png, a slim
  loading bar and the current check's message after consent resolution (the earlier
  initial-HTML claim is corrected by 28.6). It has responsive Arial text, safe-area
  spacing, saved dark-theme support and
  reduced-motion styling. The original logo stays legible on a quiet light plate
  in dark mode. Screen-reader progress exposes completed startup checks, not an
  invented network/download percentage.
- **Actual progress:** The bar advances after saved sign-in is read, account
  verification completes, local recovery eligibility is checked, and the latest
  cloud/local assessment state is resolved. It holds at the current completed
  milestone while work is pending. Not-applicable branches finish immediately.
  The existing finally/checked handoff removes it as soon as checks resolve;
  there is no minimum display duration, countdown, progress interval or completion
  hold. Return-to-workspace navigation uses an indeterminate bar until the existing
  pathname handoff completes. CSS animation/transition never delays dismissal.
- **Preserved:** Original six-second network deadlines, verified-account/valid
  offline-session fallback, signed-out/expired-session rejection, owner scope,
  deleted/final-saved/cloud-ended guards, recovery merge, paused timer and learner
  acknowledgement requirements. No startup mutation or recovery decision changes.
  The old independent window-load spinner/160ms removal timer is superseded;
  TeacherAssessmentRecovery now owns the one visible startup screen. The logo is
  explicitly precached for offline startup. Main service-worker cache is v43.
- **Validation:** Clean npm ci, full assessment regression suite and production
  build passed; live all-dependency npm audit reported zero vulnerabilities. New
  actual-effect tests hold/release storage/auth/host promises, verify immediate
  fast handoff, offline fallback, invalid/deleted/cloud-ended paths and cancellation.
  Actual service-worker tests serve the precached logo without internet. New
  optional browser test compiles the real recovery/loader components with controlled
  synthetic IO: Chromium checks pass at 320/390/800/1280/1440px, light/dark, including
  image decode, viewport fit, pending phase stability, reduced motion and immediate
  ready/recovery handoff. The rendered mobile screen was visually inspected.
  Browser fixtures are not a physical installed-device or production-account test.
- **Files/rollback:** AppLoadingScreen, teacher layout/recovery progress wiring,
  startup and optional browser tests, offline-shell test, verification chain/cache
  and these maintenance notes. No dependency, database, assessment/scoring or
  capstone/ERD change. Keep recovery decisions and bounded offline fallback intact
  when reverting presentation; do not restore independent competing splash timers.

## CRL-2026-10-28.4 | Stable native mobile selection actions

- **Issue/evidence:** The supplied seven-second phone video shows the selection
  card separating from its toolbar slot and moving inconsistently during quick
  swipes. The 28.3 implementation positioned a body portal from bounding rectangles
  on scroll animation frames. Its synchronous geometry tests did not establish
  compositor/momentum-scroll behavior on a phone.
- **Fix:** Mobile selection actions now remain in normal document flow as a direct
  child of the long Conduct learner panel, after the filters. The browser handles
  position:sticky with a safe-area top inset while selection exists. There are no
  scroll listeners, animation-frame measurements, fixed coordinates, placeholders
  or body portal for the mobile bar. This explicitly supersedes the 28.3 tracking
  design. Conduct-only mobile overflow overrides let sticky reach the actual page
  scroller; the wide table retains its own horizontal scrolling. The header keeps
  rounded top corners. Desktop uses the same action group in its original inline
  toolbar target via a breakpoint-only portal, without duplicating buttons.
- **Preserved:** Select All/Deselect All and typed-confirmation deletion callbacks,
  learner selection/counts, 44-pixel controls, dark theme, static-text/code policy,
  assessment suspension, scoring, persistence and sync. The bar returns naturally
  to its original position when scrolling to the top. Deselecting/suspending turns
  sticky off; leaving the view removes its single media-query listener.
- **Validation:** Clean npm ci, native-component/breakpoint tests, existing roster
  render, scroll-lock and full assessment regression gates. New optional
  scripts/verify-roster-sticky-browser.cjs compiles the real action component and
  dashboard CSS into an isolated synthetic fixture. Chromium checks pass at
  320/390/768/1024/1440px, light/dark: large alternating scroll jumps, 8,000px/s touch
  gestures with per-frame position sampling, viewport bounds/no page overflow,
  exactly one action group, selection/clearing, the deletion callback, breakpoint
  changes and suspension. The mobile screenshot uses synthetic
  learners only. This is browser-fixture QA, not a physical phone/MatePad test or
  an authenticated production assessment. No production fixture records created.
- **Files/release:** Teacher dashboard, selection component/styles, component and
  optional browser tests, these notes and main service-worker cache v42. The full
  production build and live all-dependency audit passed with zero vulnerabilities. No dependency, database, assessment rule or capstone/ERD changes.
  Roll back application presentation only; retain the nontracking mobile design
  when addressing future layout changes rather than restoring 28.3 coordinates.

## CRL-2026-10-28.3 | Quiet roster rows, reachable mobile selection and text-selection policy

- **Conduct roster:** Hover no longer changes the row/cell background. Selected
  rows retain the same subtle theme-surface background both with and without
  hover; individual Start/Delete button feedback is preserved. Only the enrolled
  learner roster is targeted, not report grids or other tables.
- **Mobile selection:** Select All, Deselect All and Delete Selected share one
  action group. With selected learners at widths up to 768px, it follows its
  toolbar slot until the viewport top, then remains accessible while scrolling.
  Scrolling up carries it continuously back to its original location. A measured
  placeholder prevents layout jumps; one body portal avoids clipped/transformed
  dashboard ancestors. Resize/visual-viewport changes and inner scrolling update
  its bounds through a coalesced animation frame. Deselecting, leaving the class
  or opening an assessment removes the floating presentation/listeners. Desktop
  flow, filtered selection and the existing deletion confirmation stay intact.
  The bar has safe-area spacing, theme colors and 44-pixel controls, with two
  columns and a full-width deletion action on narrow screens.
- **Text policy:** Teacher routes and learner browser/PWA routes suppress static
  text highlighting and ordinary clipboard copying. Assessment-code displays
  and offline connection/response code fields explicitly remain selectable and
  copyable, including keyboard copy. Editable inputs, textareas and editable
  content retain native editing, selection, cut, copy and paste. Read-only view
  text has no general exemption. Mixed code/view-text selections cannot be copied.
  Shared guard ownership prevents duplicate listeners or premature cleanup across
  route transitions. File drops, paste, clicks, passage miscue hotkeys and the
  existing right-click disarm handler are not intercepted by the shared policy.
  This supersedes the old installed-only learner clipboard scope. The legacy
  strict helper option remains available for explicit code-only consumers.
- **Validation:** Clean npm ci, targeted shared-guard events and actual action-bar
  lifecycle/geometry tests (scroll down/up, resize, desktop, deselect, suspension,
  cleanup), existing real roster/header renders and full assessment regression
  suite and production build passed. The live all-dependency npm audit reported
  zero vulnerabilities. Browser visual and physical-device
  acceptance are separate and not claimed. Main cache v41; learner cache v21.
- **Files/rollback:** Teacher dashboard/layout and assessment-code marker, shared
  selection-action and text-guard components, learner guard wrapper, clipboard
  helper, verification chain, caches and maintenance notes. No schema, assessment
  rules, ownership, sync ordering or learner-data changes. Keep clipboard edits
  and code exceptions when reverting presentation. No capstone/ERD change needed.

## CRL-2026-10-28.2 | Restore Start-dialog scrolling and align the Conduct roster

- **Scroll fix:** The Start confirmation and dashboard transition previously
  saved/restored body overflow independently. A layout-effect cleanup followed
  by the dialog passive cleanup could restore stale hidden overflow, preventing
  scrolling after Cancel or Back. ClassDialog and dashboard busy/analytics
  overlays now share a document-scoped, reference-counted scroll lock. Only the
  final owner restores original inline styles, priorities and scroll position.
  Releasing twice is safe. ClassDialog owns its confirmation lock; dashboard
  does not acquire a duplicate confirmation lock. Focus returns without moving
  the restored page. Keep focus trapping, Escape, PWA Back and period eligibility.
- **Conduct UI:** One compact three-column header places Back at left, the
  centered school-year/section/Enrolled Learners text in the middle, and Refresh
  at right. The previous separate back row and its empty vertical space are
  removed. Symmetric 44-pixel controls keep the heading centered. Tablet/desktop
  roster headings, cells and action groups share center alignment; phones retain
  labelled rows and readable 44-pixel Start/Delete controls. Wrapping is retained
  for narrow screens and long section names. Theme colors remain inherited.
- **Files:** app/teacher/page.jsx, components/ClassDialog.jsx, new shared
  lib/pageScrollLock.mjs, scroll lifecycle and roster render verification scripts,
  package verification chain, service-worker cache and these maintenance notes.
- **Validation:** Clean npm ci; regression tests execute the actual ClassDialog
  effects and dashboard layout effect for Cancel, Escape, PWA Back, repeated
  opening, busy handover and overlapping analytics in both cleanup orders.
  Actual roster/header rendering verifies the controls and optional name cells.
  Full assessment verification and production build passed with the live dependency
  audit reporting zero vulnerabilities. Browser visual and physical tablet
  testing are separate and not claimed.
  Service-worker cache advances to v40.
- **Database/documentation/rollback:** Presentation/lifecycle only, with no schema,
  ownership, scoring, persistence, sync or learner-data changes. No database
  migration or capstone/diagram revision is necessary because the documented
  workflows and relationships are unchanged. The shared-lock cleanup supersedes
  independent snapshots for ClassDialog and dashboard transitions. Keep both
  consumers on the shared helper on rollback; do not restore the stale-overflow
  race. Release only after the full build and zero-vulnerability audit pass.

## CRL-2026-10-28.1 | Container navigation, readable roster and missing-period comparisons

- **Navigation:** Conduct, Records and Analytics now have labelled, arrow-only
  44-pixel Back controls inside their main containers. They return from a class
  to its section chooser and from sections to years. At the year chooser, the
  top-left app Back returns to the main menu. Existing classBack/PWA navigation,
  scope clearing and unsaved-remarks confirmation are retained.
- **Roster:** Selected school year and section context and Enrolled Learners are
  larger. The roster retains selection, then LRN, Last Name, First Name, Middle
  Initial, optional Suffix, Sex, Status and Actions. Initials are derived for
  display; full stored middle names are preserved. Missing/legacy placeholder
  middle values and missing suffixes display a dash. Actions have full borders,
  readable type and at least 44-pixel touch heights, overriding the old text-link
  rules. Updated phone card labels match all nine cells; tablet/desktop keep a
  scrollable aligned table. Counts, selection, period eligibility and deletion
  confirmation are unchanged.
- **Analytics:** Periods without completed assessments display Not assessed/dashes,
  with no signed delta. Compare counts only when both adjacent selected periods
  contain assessed data. A measured profile count of zero is still comparable;
  an absent period is never interpreted as zero or a decline. Existing section
  scope and All Sections graph-only behavior remain.
- **Database/docs:** Live inspection confirms middle_name and suffix already
  accept null. Both importers already support Middle Initial headers, and store
  supplied initials without inventing names. No migration, data rewrite or ERD
  redraw is needed. Teacher-wide uniqueness and existing keys remain intact.
  Updated three scoped sentences in Chapter 3 for container arrows, optional
  names/initials/suffixes and current teacher-wide identity. Approved objectives,
  scope, figures, references and paragraph formatting are preserved. Native
  readback and PDF QA retain 104 pages, with updated paragraphs visually checked.
- **Validation:** Clean npm ci with documented telemetry opt-outs; full regression
  suite and production build with live all-dependency npm audit reporting zero
  vulnerabilities. Added actual roster/comparison render tests, optional/full/
  initial-only name tests and CSV/XLSX/XLS importer cases with missing or initial-
  only middle columns. Existing navigation, ownership, offline replay, security,
  reports and scoring checks remain. Browser/device visual testing is separate;
  no physical Huawei/tablet or LAN acceptance is claimed. Cache advances to v39.
- **Rollback:** Application-only change; preserve all data and existing indexes.
  Restore the previous presentation only if necessary, keeping the rule that
  missing assessment periods cannot produce a measured decline.

## CRL-2026-10-26.2 | Compact Records header and account-wide learner identity

- **UI:** Records now has one Import control in its class header, using the same
  ClassRecordImport as Conduct for learner/class-record files. The duplicate
  report-toolbar control is removed. Section backup import remains available in
  the selected section's options menu; chooser-level year/section backups remain
  separate. Selected class headings put School Year above Section: name. Header
  padding and the gap before reports are reduced, and its trailing header margin
  is removed so the bottom is balanced. Shared styles retain phone/dark-theme
  behavior and Arial labels. Conduct's context follows the stacked naming.
- **Identity:** A teacher account can no longer enroll a duplicate LRN or normalized
  full learner name across any school year or section, including archived classes.
  Normalization folds case, compatibility characters and whitespace, retaining
  complete middle names and suffixes. Names displayed as initials do not define
  identity. Other teacher accounts stay independent. Manual saves, online/offline
  imports and local additions check the full account roster; imports skip matching
  names/LRNs and accurately report skips. Database unique indexes enforce every
  write path, concurrent insertion and archive restoration. Conflicting restores
  fail atomically rather than overwrite or duplicate an enrollment. This explicitly
  supersedes the earlier per-section LRN uniqueness rule. A source enrollment
  still retained in an archived class must be removed before it can be restored
  as another enrollment; encrypted backups remain untouched.
- **Database:** Applied 20261026143944_teacher_wide_learner_identity with matching
  Prisma/Supabase migrations, teacher/LRN uniqueness and a normalized full-name
  expression index. A read-only aggregate preflight found zero duplicate groups;
  no learner, assessment or archive was edited/deleted. Both live indexes are
  valid and unique. Existing ownership/RLS protections remain unchanged. The
  Prisma declaration also records teacher/LRN uniqueness; the expression index
  remains in SQL because Prisma cannot express it. No dependency changes.
- **Validation:** Clean npm ci with telemetry disabled, full regression suite,
  live npm audit with zero vulnerabilities and production build. Expanded actual
  importer/manual-entry tests reject existing names with different LRNs and LRNs
  in another class. Actual rendered controls verify stacked headings, the single
  import slot and compact class scope. Existing offline failover, sync, grading,
  recovery, archives and report tests remain required. Browser visual and physical
  device testing are not claimed. Service-worker cache advances to v38.
- **Documentation/rollback:** Capstone implementation notes should describe account-
  wide identity uniqueness rather than per-enrollment duplicates. Native documents
  and diagrams were not edited in this system UI request. Keep the indexes on an
  application rollback; removing them would weaken the requested uniqueness rule.

## CRL-2026-10-26.1 | Assessment completion, quiet synchronization and archive restoration

- **Assessment:** The sync prompt is visible only in the teacher dashboard and
  suppressed on assessment routes and embedded offline assessments. Background
  persistence and ordered synchronization continue unchanged. Final review has
  a blue question-mark help button with mouse hover and keyboard focus, and
  highlights each miscue with the same palette as the passage controls. The
  results dialog traps focus, blocks dismissal and locks background scrolling.
  Timeout confirmation is visibly disabled and cannot advance until a passage
  word has been selected; the handler also rejects missing or zero selection.
- **Completion:** Three effort-based messages distinguish the letter-sound stop,
  the letters/words stop and full completion. All transports use one guarded
  three-second timer at termination or teacher review, before final teacher save.
  Frequent polling previously restarted this timer indefinitely. A terminal
  learner view clears recovery and returns to code entry without ending the
  teacher's independent review or discarding its journal.
- **Rating integrity:** The previous stage guard rejected already-saved ratings
  before its duplicate branch. A short owned-host transaction now serializes
  rating writes with final review. Identical ratings in review/completed sessions
  are acknowledged without rewriting older answer, miscue or timer snapshots.
  Conflicting ratings, wrong accounts/learners and premature stages stay rejected;
  failures roll back the entire write. Metrics calculation stays outside the
  transaction. Existing blocked retries can drain normally after deployment.
- **Archives:** School-year import belongs to the school-year chooser; section
  import belongs to the section chooser. The responsive Arial dialogs support
  single/multiple JSON files through drop or browse, per-file results and safe
  retries. Each file commits separately and successful files are not resubmitted.
  School-year imports can create their missing year; section imports create or
  reuse an empty matching section in the selected active year. Existing evidence
  is never overwritten. Archived/occupied targets remain guarded.
- **Learner restoration:** New multi-learner deletions retain a common group ID
  while keeping an independent encrypted backup per learner. Archives separates
  years, sections, individual learners and groups. A teacher may select one,
  several or all available group members and choose an active destination year
  and section, including when source containers were deleted. Restoration may
  append to an occupied class but rejects duplicate LRNs. Per-archive receipts
  make retries idempotent and preserve newer records. The complete selection
  commits atomically; owner, roster-reset, tamper and read-only checks remain.
  Older archives without a group ID remain individually available; no historical
  group membership is guessed and no automatic deleted-learner recovery returns.
- **Database/files:** Applied additive migration
  `20261026124644_learner_archive_restore_receipts` adds nullable deletion-group
  and restore-receipt metadata, checks and an index. Private RLS and revoked
  public privileges are verified. No production records were rewritten or test
  learners created. Changed assessment clients/API, offline prompt/runtime,
  class workspace/import/restore dialogs, archive helpers, Prisma schema,
  regression scripts and service-worker cache v37. No dependency/version change.
- **Validation:** Clean npm ci with Prisma's documented telemetry opt-out, live
  all-dependency npm audit (zero vulnerabilities), full assessment verification,
  Prisma generation and optimized Next production build passed. Added executable
  tests for actual completion handlers across all transports, repeated terminal
  updates, concurrent/finalized rating retries, rollback and conflicts; chooser
  imports, selective/group restoration, evidence, receipts and destination
  collisions; actual component rendering, file controls and theme/responsive
  rules. Browser installation returned truncated downloads, so browser visual QA
  and physical tablet-to-tablet acceptance are not claimed. Existing full offline
  failover/outbox, scoring, enrollment, security and export tests pass.
- **Documentation/rollback:** These changes refine completion and explicit archive
  restoration within the existing approved scope; maintain capstone descriptions
  of background sync, effort-based learner closure and selective recovery. No
  native capstone document or diagram was edited in this system-only request.
  Keep additive metadata and encrypted backups when rolling back application code;
  do not replay old journals over completed assessments or resurrect tombstones.

## CRL-2026-10-25.5 | School-year archives and class-record import in Records

- **Request/result:** A teacher can archive an entire school year from its
  Assessment Records row menu. Archives now distinguishes School Year, Section
  and Learner entries. A year entry retains an encrypted bundle of its remaining
  section backups, section/learner totals and retained source year identity.
  Section and individual learner downloads remain available. Empty years can
  also be archived. This supersedes year operations appearing only as separate
  Section entries. Existing archived years without a bundle can use Archive once
  more to create that entry from their retained section snapshots.
- **Restore/safety:** The original year backup restores its separate sections,
  learners, assessment evidence and remarks into an empty active year owned by
  the same teacher. A restoration marker makes retries idempotent. Wrong-owner,
  reset-era, tampered, archived/deleted or occupied destinations are rejected.
  Year archive creation and source lifecycle changes commit in one transaction;
  active assessments or backup failure prevent partial removal. Source deletion
  retains backups. Empty-container deletion still uses secondary confirmation
  only and creates no empty deletion backup. Nonempty deletion retains its
  phrase, reason and synchronization acknowledgement. Offline pending work must
  finish syncing before archive/import. A year bundle is bounded to 3 MiB of
  sealed data for the hosting request limit; oversized operations fail without
  removing data and direct the teacher to retain individual section backups.
- **Records import:** Inside an active section, Records uses the SAME
  ClassRecordImport component and selected class identity as Conduct. Importing
  adds enrollments to their shared roster and blank unassessed report rows;
  it does not fabricate scores or move learners across classes. Archived classes
  remain read-only. Testing also found existing separate-name column detection
  and XLSX legacy-stream iteration defects. Both online/offline parsers now
  prefer distinct first/last-name columns; combined-name workbooks remain valid.
  The online ZIP entry stream is wrapped in Node's Readable before async
  iteration, retaining entry/expanded-size limits.
- **Database/affected:** Applied additive migration
  20261025134013_school_year_archive_bundles, with matching Prisma/Supabase
  files. Source section is nullable for year entries; retained source year,
  section count and a year restore marker are added. Kind checks and a partial
  unique index protect the new shape. Private RLS/revoked public privileges
  remain. No existing learner, score or archive payload was rewritten. Other
  files: class workspace helper/UI, teacher Records toolbar, import route and
  offline parser, mandatory regression scripts, service-worker cache v36 and
  maintenance notes. No runtime dependency or npm package version change.
- **Documentation:** Updated Chapter 3 directly in the main Google Doc, including
  school-year bundle/import behavior, the shared roster import, evaluation tasks
  and implementation baseline. Figure 8 now uses the established solid blue,
  purple and green swimlanes, white actions and yellow decisions. Figures 6, 16,
  23 and 24 reflect the new archive/import behavior and selected schema fields.
  Editable diagrams.net/SVG sources and the generator are in this repository.
  Figure numbering, justified notes, heading hierarchy and approved objectives/
  scope are preserved. No external claim or reference was added.
- **Validation:** Clean npm ci and full production build passed; live npm audit
  reported zero vulnerabilities across all dependencies/severities. Executed
  encrypted year/section restoration, owner/reset/tamper/occupied-target and
  active-assessment rollback checks. Actual PostgreSQL migration QA preserves a
  legacy backup, enforces kind/source/count/unique-year constraints and retains
  private access. Actual CSV/XLSX/XLS server and offline parsers pass separate/
  combined/middle-name, duplicate, ownership and archived-class checks. Browser
  checks passed at 1440/768/390/320px, light/dark, using isolated synthetic
  storage, actual built pages and the actual server import/class helpers. They
  confirm shared roster visibility, blank report rows, year archive labels and
  archived import rejection. Native readback preserves Figures 1-26 and justified
  notes. PDF QA confirms 105 pages, changed figures/notes together, and unchanged
  page positions for all 55 headings. No TOC page edits are needed. These checks
  do not claim physical-device testing or production test-data creation.
- **Rollback:** Keep the additive columns and retained backups when reverting
  code. Do not restore an older restrictive kind constraint or erase year
  archives. Do not resurrect deleted enrollments during synchronization.

## CRL-2026-10-25.4 | Coordinate teacher joins and resilient live presence

- **Problem/evidence:** A cloud learner could successfully claim its invitation
  and display the first item while the teacher still read the mirrored waiting
  host. OfflineRuntime aborted all assessment GETs at 1.8 seconds, shorter than
  realistic host reads; the teacher then reused the stale local waiting copy.
  The learner's existing 15-second crash detector also depended entirely on
  realtime/direct presence, so blocked WebSockets could produce an interruption
  overlay even while both apps were open. A future-dated cached waiting copy
  could additionally reject the real first claim through its clock comparison.
- **Teacher reads:** host_get has a 15-second bounded deadline, still aborting
  immediately on the browser's offline event. lean=1 now reads exactly one owned
  host row and omits evidence, metrics and the content catalogue, preserving the
  teacher's journal and previously hydrated pool. A proven first connected claim
  may advance a cached waiting view despite clock skew and resets the version
  baseline to that authoritative snapshot. Stage/item regression guards remain.
  Poll errors consult the live session ref instead of a stale captured state.
- **Live presence:** Existing fresh-nonce realtime and direct peer messages stay
  primary. After five seconds without fresh proof, both screens use a bounded
  HTTP challenge/acknowledgement fallback. Only an authenticated owning teacher
  can publish; a learner can read and acknowledge only a live claimed code.
  Short-lived challenges are consumed atomically once; late overlapping ACKs
  are permitted, while stale/replayed/foreign proofs do not release recovery.
  /api/assessment/presence accepts only these operations, strips learner-side
  credentials and rejects caller commands/replay flags. Public learner presence
  bypasses teacher IndexedDB. Successful live HTTP responses restore reachability
  without surrendering pending local write authority. The fallback never answers
  from saved hosts, caches or the outbox, and never queues presence for replay.
- **Database:** Applied assessment_presence_relay to the live project as
  20261025070254. Matching Supabase and Prisma migration files use that applied
  version (the initially CLI-created draft was renamed to match the actual
  migration ledger). assessment_presence is a one-to-one, cascade-deleted support
  table for HostSession, carrying only transient challenges/status/ACK timestamps.
  RLS is enabled and anon/authenticated table privileges are revoked. Backend SQL
  is parameterized and checks code ownership, claimed/assigned/live state and
  expiry. No learner, answer, timer, assessment stage or HostSession.updated_at
  was rewritten. Existing unfinished attempts remain available to their owners.
- **Affected:** assessment API/presence wrapper, independent server/client relay
  helpers, OfflineRuntime, both assessment clients, Prisma model/migrations,
  regression scripts, cache v35 and these maintenance notes. No runtime
  dependency upgrade. PGlite 0.5.11 is used only for isolated SQL QA, outside the
  application dependencies; verify-presence-postgres.mjs documents its module path.
- **Validation:** Clean npm ci and the full npm run build passed. The live
  all-dependency/all-severity npm audit reported zero vulnerabilities. Actual
  PostgreSQL tests cover the migration, owner
  isolation, live/claimed-only proof, overlapping/concurrent one-use ACKs, expiry,
  interruption, parameterization, unchanged progress timestamps, RLS/revoked
  access and FK cleanup. Source-executing API/client/runtime tests cover auth,
  narrow reads, skewed cached waiting state, credential/action stripping and
  never caching/queueing presence. The failover regression delays a teacher read
  beyond 1.8 seconds, observes the other device's claim, marks offline and syncs
  that answer exactly once. Rendered QR and typed-code trials block realtime,
  delay host reads to 3.2 seconds and include a failed initial read/future-dated
  local mirror; both screens advance, marking propagates, false interruption
  stays absent, and actual teacher closure still triggers learner recovery.
  A final rendered paired-link fixture keeps both apps active without cloud
  requests, saves a marked letter locally and reconnects/synchronizes it exactly
  once with an empty outbox. This fixture emulates the already-confirmed peer
  transport and does not claim native ICE negotiation.
  Native WebRTC ICE could not obtain a LAN candidate in this execution runtime;
  physical device/hotspot acceptance must not be claimed from these trials.
- **Documentation/rollback:** This strengthens existing connection/recovery
  behavior and preserves approved objectives, scope, CRLA criteria and reports.
  An implementation ERD appendix may show HostSession's optional one-to-one
  presence support relation; no new user actor or assessment task is introduced.
  Deploy the additive table before the app. Rolling code back can leave this
  private support table in place; do not erase assessment data or recovery
  checkpoints as a rollback step.

## CRL-2026-10-25.3 | Restore desktop content placement and compact mobile defaults

- **Request/result:** Desktop Manage Assessment content is left-aligned beside
  the number column again. The Default column heading is visible, while each
  desktop checkbox remains free of repeated label text. Action placement stays
  consistent with the preceding release.
- **Mobile:** Every checkbox has a visible Default label. Number, content,
  default selection and Edit/Delete share one compact horizontal list row,
  including at 320px. This explicitly supersedes 25.2's two-row phone layout.
  Long titles/words use visual ellipsis in narrow content cells with their full
  original text retained in the DOM, title and existing edit overlay. Checkbox
  accessible names, selection limits, fixed/random modes, drafts and saving are
  unchanged. The shared Save/Add group and item heading styles now apply at all
  widths, retaining their gap and theme contrast on desktop as well as phones.
- **Affected:** app/teacher/page.jsx, service-worker cache v34 and its build
  assertion, CHANGELOG.md and PROJECT_HANDOFF.md. No dependency, API, database,
  scoring, roster, persistence or synchronization behavior changes.
- **Validation:** Clean npm ci and full npm run build passed; the live
  all-dependency/all-severity audit reported zero vulnerabilities. Real Chromium
  viewport checks passed at 1440, 1024, 768, 760, 390 and 320px, in light/dark
  themes, using isolated synthetic API/store fixtures. They verify desktop
  content/header positioning, absence of repeated desktop Default text, mobile
  Default labels, single-line center alignment of every row's content/checkbox/
  actions, compact row height, no overlap/overflow, full retained title text,
  keyboard toggling, actual Save/selection requests, fixed/random switching and
  adjacent Save/Add controls. A general 15px table-cell padding override was
  explicitly reset for mobile item rows to keep their height compact. Existing
  assessment, archive, authentication and offline gates passed. No production
  records were used or modified; physical-device acceptance remains separate.
- **Documentation/rollback:** This is presentation-only, with no change to
  approved objectives, scope, workflow diagrams or data relations. No migration
  is needed; reverting this release restores the 25.2 layout.

## CRL-2026-10-25.2 | Compact content controls, class context and mobile analytics

- **Request/result:** Conduct Assessment now displays the selected school year
  and section together directly above Enrolled Learners, using wrapping context
  text rather than restoring the old class-management toolbar.
- **Manage Assessment:** Save moves beside Add Item, and beside Import file and
  Add Story for passages. Removed saved/used counts, the redundant fixed-default
  count/instruction block and visible Default table/checkbox labels. Checkboxes
  retain descriptive accessible names, focus indicators and larger hit targets.
  Desktop content and actions are centered within their columns. Mobile item
  rows use a single aligned grid for index, content, checkbox and Edit/Delete,
  replacing detached absolute-position controls. A scoped width override keeps
  item toolbar buttons adjacent despite the general full-width mobile rule.
  Add and Save are grouped so Import can wrap above them at 320px without
  separating Save from Add Story. Item headings use the theme's readable color,
  and long story titles wrap within their own cell instead of crossing controls.
  At 430px and below, content spans the top of each card; the checkbox and actions
  share a second aligned row so titles stay readable even on a 320px screen.
  Existing fixed/random choices, selection limits, period drafts, validation,
  Save requests and teacher-only story guides remain unchanged.
- **Analytics:** All Sections uses the same vertical BoSY/MoSY/EoSY period-card
  layout as an individual section on phones, including each card's enlarge
  action. Desktop retains the grouped chart. This explicitly supersedes the
  24.5 decision to force the desktop horizontal canvas on small screens. The
  year view remains graph-only, with no learner list or comparison/results panel;
  no aggregation, enrollment ownership or year-isolation logic changes.
- **Affected:** app/teacher/page.jsx, service-worker cache v33, updated analytics
  rendering checks/cache assertion, and PROJECT_HANDOFF.md. No dependency,
  database, API, migration, scoring, persistence or synchronization changes.
- **Validation:** Clean npm ci and full npm run build passed, including the live
  all-dependency/all-severity audit with zero vulnerabilities and existing
  scoring, content-selection, recovery, archive and offline regression checks.
  Real Chromium checks used isolated API/store fixtures and synthetic learners
  at 1440, 820, 768, 390 and 320px, in light/dark themes. All ten combinations
  passed: class context above the roster; no redundant labels/counts; Save beside
  Add in all content tabs; checkbox/action center alignment; long-title bounds;
  actual Save plus selection requests; all three mobile period charts inside
  the viewport; enlarge/close; identical mobile chart dimensions for All Sections
  and a single section; no individual results in the combined view. No production
  learner records were used or mutated. Physical-device acceptance is separate.
- **Documentation/rollback:** Presentation-only changes introduce no new actor,
  data relation or assessment activity, so no capstone workflow/ERD change is
  needed. Reverting this release restores the prior UI without a database
  rollback; retain the newer online-entry/recovery fixes from 25.1.

## CRL-2026-10-25.1 | Online entry, centered recovery, safe bulk confirmation and bounded records

- **Supersedes the incomplete 24.6 join fix:** Normal learner entry now posts to
  the credential-free /api/assessment/join route, which shares the main route's
  atomic single-use claim. OfflineRuntime sends this public request directly to
  the cloud before reading teacher IndexedDB, cached bearer tokens or local host
  projections; it uses a 15-second entry deadline instead of the teacher mutation
  deadline. A transport error triggers a fresh reachability check. A reachable
  server failure stays an inline online error, not automatic Offline Mode Settings.
  Known offline and genuinely unreachable Wi-Fi retain existing offline setup,
  supplied offers and confirmed device-link reuse. No assessment data is erased
  to install this release; prepared clients receive service worker v32.
- **Server/teacher consistency:** Join reads a small host/learner/period selection,
  prepares current learner-safe content before consuming the invitation, and
  atomically replaces waiting text with the configured first letter. The response
  and teacher's next host read use the same item. A genuine in-progress item is
  retained. Removing the second deep host read avoids unnecessary evidence/teacher
  loading. Content-read failure leaves the invitation unconsumed. A final live
  aggregate check found older joined letter placeholders. Ten legacy active host
  shells had neither a learner nor an assessment reference and were explicitly
  retired in the live database without deleting rows or touching actual records.
  Owned teacher host
  reads repair those only when an atomic predicate proves no letter answers,
  completion, ending or newer item exists; valid/scored progress is untouched. Single-use,
  ended/completed-session and rate controls remain enforced. The public wrapper
  strips cookies, bearer headers, replay flags and caller-supplied action changes.
  Teacher-only question answers remain excluded. No schema change is required.
- **Recovery:** The compiled styled-jsx selectors did not match the dialog's
  classes, leaving it without fixed centering. AssessmentRecoveryDialog now uses
  a dedicated CSS module and a body portal, avoiding ancestor positioning effects.
  Centering, constrained phone size, light/dark contrast, focus trapping, scroll
  lock and the explicit Continue/End choice remain; Escape/backdrop do not dismiss.
- **Bulk deletion:** A React click event had been interpreted as skipConfirm.
  Delete Selected now calls an explicit opener; only literal true from the typed
  confirmation enters deletion. Opening or canceling sends no delete request and
  shows no deletion progress. Server phrase/reason validation and one encrypted
  archive per deleted learner remain unchanged.
- **Records:** Scoresheet and Class Record have bounded 65vh/65dvh viewports capped
  at 640px, with internal two-axis scrolling, keyboard focus, touch panning and
  native scrollbar access. This intentionally supersedes the old page-only scroll
  invariant. Class Summary retains page flow; exports and the full roster are not
  truncated. No score, remarks, class isolation or report-content rules change.
- **Validation:** Clean npm ci and full npm run build passed. Live all-dependency,
  all-severity npm audit reported zero vulnerabilities. New source-executing tests
  cover canonical/legacy atomic claims, actual configured items, private guides,
  concurrent/expired/rate-limited entry, unconsumed invitations after content
  failure, the bulk click handler and bypass of teacher storage for public entry.
  Existing scoring, recovery, archive, authentication and ordered offline gates
  also passed. Local real-browser trials used isolated API/store fixtures and 80
  synthetic enrollments: teacher-generated QR decoded through a virtual camera,
  a 6.2-second online join, no offline overlay, and the same configured first item
  on both interfaces. Recovery portal geometry and both table axes passed at
  1280x900, 768x1024 and 375x812, in light and dark modes. Bulk Cancel sent no request.
  Physical tablets/cameras and production-data acceptance were not exercised.
- **Database/test limits:** Production approval review rejected a proposed
  multi-record test-data setup as not explicitly authorized. Verification used
  isolated local fixtures instead. The one temporary setup account was removed;
  no synthetic learner/class/session records were created in production, and no
  real learner record was modified by the test setup. The guarded legacy
  placeholder initialization runs on an owned teacher read after deployment,
  without changing scores. The only live data repair retires the ten already
  orphaned invitation shells; verification found no dangling active invitations.
  RLS/grants/schema are unchanged.
- **Documentation:** Chapter 3 clarifies direct online entry, verified fallback,
  centered recovery, confirmation and bounded tables. Approved objectives/scope
  and Chapters 1-2 are preserved. Figures 8, 15, 16 and 22 already depict the same
  human-level actions; their editable geometry needs no structural change. The
  exported document remains 104 pages; all 54 TOC headings retain their body
  pages, Figures 1-26 remain sequential and Chapter 3 notes remain grouped.
- **Rollback:** Revert public route/client/runtime handling together with the cache
  gate; preserve the server invitation safeguards and keep orphan shells retired.
  Revert viewport and CSS-module
  changes together if needed. No database rollback or learner cleanup is needed.

## CRL-2026-10-24.6 | Direct online learner assessment QR and code entry

- **Cause:** Learner join treated any embedded pairing offer as an instruction
  to open Offline Mode Settings, even when cloud service was reachable. A stale
  failed reachability probe also diverted a normal typed/scanned code into that
  branch before attempting the assessment join.
- **Fix:** QR scans, invitation URLs and the normal six-character field now use
  the existing host_join endpoint when the browser has a network route. A
  successful response loads/persists the current task, closes connection settings,
  clears the pending-offer UI and marks online reachability for normal updates.
  An offer is retained only for actual network failure. Known browser-offline
  devices keep immediate offline setup; dead Wi-Fi still uses the bounded request
  failure/fallback. An offline:true reply from the existing local runtime remains
  marked offline, retaining its offer rather than masquerading as cloud success.
  Reusing a teacher-confirmed local assessment remains unchanged.
- **Error and concurrency safeguards:** Invalid, used and rate-limited codes stay
  errors rather than being converted by stale offline status into pairing. A
  per-code in-flight guard avoids duplicate single-use claims. Existing stale
  response isolation, installed-app-only offline setup, confirmed device reuse,
  pairing mismatch checks and server claim/ownership/period rules remain intact.
- **Scope/database:** No API or schema changes, production data rewrite, learner
  removal, scoring changes, period-rule changes or authentication changes. Existing
  direct links, recovery, local persistence and ordered synchronization remain.
  Service worker advances to v31 to deliver the updated learner bundle.
- **Affected files:** LearnerAssessmentPage join callback/ref, actual-callback
  connectivity regression checks, explicit offline pairing fixture, service-worker
  cache gate, maintenance notes and Figure 8 learner-entry label/source exports.
- **Validation:** Clean npm ci and full npm run build passed. Live npm audit over
  development, optional and peer dependencies at all severities reported zero
  vulnerabilities. Tests execute actual QR and join callbacks for online/offline,
  installed/browser, embedded offer, stale probe, first-task persistence, cloud
  errors and simultaneous submission. Existing offline RTC/codec/hub, assessment,
  recovery, archive, authorization and synchronization gates passed. No physical
  camera/device session was exercised; these are automated callback/API/transport
  tests, not a claim of tablet acceptance.
- **Documentation:** Native Chapter 3 entry/connectivity/evaluation prose and the
  delivery baseline are updated. Figure 8 now names QR/code entry, with its same
  editable source, colors, connectors and geometry; no figure renumbering or ERD
  change is needed. Exported PDF remains 104 pages; all 54 TOC headings retain
  their pages and Figures 1-26 retain order and grouped notes. Figure 8 was visually
  reviewed; captions/images/notes retain the 36pt indent and notes are justified.
  Approved objectives/scope and Chapters 1-2 are unchanged.
- **Rollback:** Revert the learner callback/ref and cache/gate together. No database
  rollback or data deletion is required. Do not restore offer-forces-offline logic.

## CRL-2026-10-24.5 | Sequential Analytics navigation and year-wide graph

- **Request and superseded UI:** Replaces the paired Analytics dropdowns from
  24.4 with school-year-first, section-second vertical lists using the same
  ClassWorkspace styles as Conduct and Records. The selected year heads Choose
  Section. The shared top-left/PWA Back returns from results to sections, then
  school years, then the main menu. No extra navigation buttons or class mutation
  controls are added. Loading/empty notices and chronological ordering remain.
- **All Sections:** An explicit option inside the chosen year displays one
  combined Reading Profile Progress graph for that year's owned, nondeleted
  sections, including retained read-only archived classes. It has no comparison
  table, learner list or individual results beneath it. On narrow screens the
  same canvas scrolls horizontally rather than becoming separate period cards.
  Count/percentage modes and period enlargement remain available. A specific
  section retains its charts, comparison and learner evidence.
- **Isolation and compatibility:** Scope uses section and enrollment IDs within
  the selected year, never names/LRNs. Foreign, deleted and orphaned data remain
  excluded. Empty/invalid selection never means all classes. The explicit all
  option requires at least one valid section. Existing class detail API/offline
  boundaries and scope-change dialog/request cancellation are preserved. Conduct,
  Records, Manage Assessment, scoring, authentication and sync writes are unchanged.
- **Database:** No migration, production data rewrite, enrollment removal or
  credentials change is necessary. Existing year/section ownership relationships
  support this read-only aggregation. Service worker advances to v30.
- **Affected files:** AnalyticsClassPicker now reuses ClassWorkspace.module.css;
  obsolete picker CSS is removed. Analytics scope, teacher Back/render bindings,
  chart-only mobile rendering, service worker cache check, scope/navigation/view
  regression tests, Figure 16 sources/SVG/PNG and diagram README are updated.
- **Validation:** Clean npm ci and full npm run build passed. Live all-dependency,
  all-severity npm audit reported zero vulnerabilities. Actual chooser callbacks,
  Back transitions, class-vs-year rendering and single-canvas markup passed.
  Year/class boundaries, repeated LRNs, foreign/deleted/orphan rejection, empty
  selection, archived history, existing API and offline evidence checks passed.
  Existing assessment, recovery, archive, offline-sync and authentication gates
  passed. A browser viewport run could not start because the runtime browser was
  absent and its download failed; do not claim physical/mobile browser testing.
- **Documentation:** Native Chapter 3 prose, evaluation/orientation and Figure 16
  now distinguish a class view from the explicit graph-only year view. Approved
  objectives/scope and other chapters are unchanged. The exported PDF remains
  104 pages; all 54 native TOC headings retain their body pages, Figures 1-26 are
  sequential, and each Chapter 3 figure retains its note on the image page.
  Figure 16 was visually reviewed, with colored swimlanes, white processes,
  yellow decisions, separated branches and notes justified at the existing indent.
- **Rollback:** Revert this release's UI/helper/cache changes together. Existing
  API, database and stored records remain compatible; no data rollback is needed.

## CRL-2026-10-24.4 | Compact class selection for Analytics only

- **Confirmed scope:** The user corrected Manage Assessment to Analytics before
  implementation. Manage Assessment content, controls and persistence remain
  unchanged. No per-class assessment-material feature or new database table is
  introduced by this release.
- **UI:** Analytics has a compact pair of native School year / Section selectors,
  with Arial typography, 44px touch targets, separated focus outlines, stacked
  mobile layout and useful loading/empty notices. Years remain chronological;
  sections sort by name. There are no add, edit, delete, archive or class-management
  actions in this chooser. Existing archived classes may be selected for read-only
  analysis. Archives remain accessible only in Assessment Records.
- **Data isolation:** Analytics requires a valid selected year and section before
  displaying charts or learner results. Its own selection is independent of the
  last class opened in Conduct or Records. Charts, profile comparison, learner
  directory, selected periods and detailed evidence use only matching enrollment
  IDs from that class, including when names or LRNs repeat in another class/year.
  Missing, foreign, orphaned or tombstoned rows cannot fall back to combined totals.
  Changing class clears search, learner selection and chart/mobile result dialogs;
  the existing cancelled-request guard rejects late evidence responses.
- **API/offline:** The optional class_section_id on get_assessment_detail checks
  owned class availability and constrains the database relation. The offline read
  applies the same enrollment boundary. Older owned requests without this optional
  parameter remain compatible. No scoring, remarks, content-editing, live pairing
  or synchronization-write behavior is changed. Service worker cache advances to
  v29 so prepared clients receive the updated Analytics controls.
- **Database:** Existing school_years, class_sections and enrollment ownership
  relations already support this read-only feature. No schema migration or data
  rewrite is necessary. Do not create or modify teacher material sets for this
  request. No existing learners, results, archives or authentication settings are
  deleted or changed by this release.
- **Affected files:** AnalyticsClassPicker JSX/CSS, analyticsClassScope.mjs,
  teacher Analytics bindings, assessment detail query, offline detail reads,
  service worker, regression gate and class-scope tests. Existing Manage Assessment
  editor JSX was compared with the prior release and is byte-for-byte identical.
- **Validation:** Clean npm ci completed with the locked dependencies. Full build
  and live npm audit passed with zero reported vulnerabilities. Behavior checks
  passed separate years/classes with repeated LRNs, foreign/orphan/tombstone
  rejection, archived read-only selection, no-selection empty results, native
  selection-only markup, empty notices, the actual API detail handler and offline
  evidence boundaries. Actual database integrity inspection found no invalid
  class/year/teacher links and retained the existing enrollment count; no data was
  rewritten. Chapter 3 PDF QA verified all 54 TOC entries against body pages,
  sequential Figures 1-26 and image/caption/note grouping. Revised notes remain
  justified at the matching left indent. Approved objectives and scope were
  compared unchanged. GitHub/Vercel delivery must match the release commit.
  Physical mobile/tablet interaction is not claimed as tested.
- **Documentation:** Chapter 3 describes selection-only Analytics, independent
  class context and scoped descriptive statistics. Figures 6 and 16 are updated
  with matching editable diagrams.net, SVG and PNG sources. Figure 16 retains the
  Records remarks/export path and a separate read-only Analytics path. Approved
  objectives, scope, assessment criteria and Manage Assessment remain unchanged.

## CRL-2026-10-24.3 | Empty-container confirmation and individual learner archives

- **Request/behavior:** Deleting a school year with no remaining sections, or a
  section with no enrolled learners, now opens only Cancel/Delete confirmation.
  No phrase, reason or synchronization checkbox appears for these empty targets.
  The server counts records under the existing owner/class locks; a target that
  became nonempty rejects the lightweight request and asks for the stronger
  confirmation. Years with any section still require their exact phrase/reason,
  even if that section has no learners. Nonempty sections and all explicit
  learner deletions retain the existing phrase/reason safeguards. Empty deletion
  creates no empty backup and never removes existing archives.
- **Learner archives:** Single and bulk learner deletion creates one separate
  encrypted teacher archive per learner, with assessment evidence, metrics,
  remarks and passage title. Each entry is labeled Learner and names its source
  school year/section. Existing class archives are labeled Section. Teacher
  archive creation, the existing grouped private admin recovery/audit and source
  deletion commit together. Any failure rolls the whole batch back. Serializable
  isolation, owner/class locks and active-assessment checks protect the snapshot;
  concurrent conflicts return a safe retry response. Lost acknowledgements do
  not duplicate archives. This intentionally adds the requested downloadable
  learner archives; the obsolete Saved offline items and automatic deleted-
  learner recovery features remain removed. Old permanent deletions are not
  recreated or backfilled. Explicit backup import remains teacher-owned and
  requires an empty active section, with no automatic restoration by sync.
- **Offline:** A local learner deletion retains its ordered journal and shows a
  separate pending Learner archive label in Assessment Records. Only metadata is
  cached in that list, not a duplicate plaintext assessment snapshot. The server
  acknowledgement replaces the pending label before confirmed deletion cleanup.
  Offline-created learner IDs remap before archive reconciliation. Failed work
  remains queued; other classes and teacher accounts are retained. Confirmed
  unavailable learners remove only their obsolete pending metadata. Account roster
  resets clear old cached archive metadata as well as obsolete learner work.
  Container deletion remains online-only for authoritative emptiness checks.
- **Database:** Additive migration 20261024071118_learner_archives adds kind,
  retained source_learner_id and learner_name to class_archives. Existing rows
  default to Section. A check constrains learner entries to one learner with
  identifying metadata. Retained source IDs intentionally have no deletion FK.
  RLS remains enabled and public/anon/authenticated Data API grants are revoked;
  teacher-scoped authenticated server routes remain the access path. No roster
  purge or legacy learner restoration is requested by this release. Apply before
  deployment; prefer forward fixes while learner archive rows exist.
- **Affected files:** ClassWorkspace and DeleteLearnersDialog, shared class
  lifecycle and private-history helpers, assessment endpoint, teacher API wrapper,
  OfflineRuntime/deletion cleanup, Prisma schema and mirrored SQL migrations,
  service worker v28, regression scripts and diagram sources.
- **Validation:** Clean npm ci installed 109 locked packages. Live audit and full
  production build passed with zero reported vulnerabilities. Regressions passed
  authoritative empty deletion, race-to-nonempty rejection, retained safeguards,
  separate learner archive evidence, rollback, pending/acknowledged offline archive
  metadata, direct online deletion, class/account isolation and roster resets.
  Actual database migration applied; security advisors retained only seven
  informational notices for intentionally private server tables, with no warning
  or error findings. Production smoke checks passed empty-year/section
  confirmation without phrase/reason, nonempty safeguards, single/bulk learner
  archives, idempotent deletion replay, authenticated download, repeated import
  without duplicates, exact score/remarks preservation, and cross-account denial.
  SQL verification confirmed that letter evidence and passage title survived the
  learner backup round trip. Empty source-section deletion preserved all three
  individual learner archives. Both synthetic accounts and all dependent test
  data were removed after verification; the existing learner count was retained.
  The tested code is commit 72a0f7b. Final delivery adds only this verification
  record, a passage-title regression assertion and long-label wrapping in dialogs.
  The matching final GitHub/Vercel SHA is identified by the release commit.
  Chapter 3 PDF review verified all 54 TOC entries, sequential Figures 1-26 and
  caption/image/note page grouping. Notes remain justified at the matching left
  indent; approved objectives and scope text are unchanged. Physical mobile/tablet and local Wi-Fi
  interaction are not claimed as verified by these automated checks.
- **Documentation:** Update Chapter 3's deletion rules, archive types, offline
  pending state, data model, evaluation and orientation tasks. Figures 6, 15, 23
  and 24 have matching editable diagrams.net, SVG and PNG sources. Figure 15
  separates incoming decision arrows from outgoing No branches. Approved project
  objectives, scope, assessment scoring and period prerequisites are unchanged.

## CRL-2026-10-24.2 | Refine class menus and protect class lifecycle changes

- **Request/UI:** Use Arial throughout the new controls, separate field labels
  from focus rings, and make the whole row respond to pointer hover. School years
  and sections are vertical lists with empty states. Years sort by ascending
  start year, including after offline edits. Titles are Choose School Year, then
  the selected S.Y. heading above Choose Section. The shared top-left Back moves
  from roster/records to sections, then school years, then the main menu, while
  preserving the existing unsaved-remarks guard. Removed the extra Change class
  and School years buttons. The selected-class toolbar is hidden in Conduct;
  archives, archive actions and backup import are available in Assessment Records.
- **Menus:** Both year and section rows have a vertical-ellipsis menu. Edit is
  available for active containers; Delete requires an exact scope-specific phrase,
  a reason and confirmation that devices have synchronized. Current records are
  encrypted into independent section archives before the source enrollments are
  removed. A failed snapshot or active assessment rolls the operation back. Year
  operations cover all its remaining sections. Empty sections can be archived;
  empty years have no section data to back up. Repeated deletion requests do not
  create duplicate snapshots. Archived containers remain read-only in Records.
- **Account fields:** Teacher registration and profile editing no longer ask for
  section, and neither endpoint requires it. New teachers store no account-level
  section. Existing nullable legacy values remain for compatibility with old
  offline snapshots; class ownership and reporting use ClassSection exclusively.
- **Offline integrity:** Teacher-owned deleted-year/section tombstones block stale
  queued additions and edits from recreating a removed class. Reconciliation
  removes only the affected class's obsolete learner work, retains other classes
  and accounts, and rejects delayed reads for deleted classes. Concurrent creation
  of the same year returns a canonical year alias and remaps queued sections.
  Archive/delete/import requires online service and an acknowledged local queue;
  disconnected devices cannot be remotely checked, so explicit synchronization
  confirmation remains necessary. A sealed archive is capped at 3 MiB to remain
  within deployment request/response limits; oversize operations remove nothing.
- **Database rollout:** 20261024034858_class_menu_lifecycle adds nullable lifecycle
  timestamps, partial active-name/year unique indexes, and a compatibility trigger
  that rejects enrollment in archived or deleted containers. Existing full unique
  constraints are retained during rolling deployment. Apply
  20261024035116_class_menu_active_uniqueness only after the new application is
  READY, explicitly creating and validating the active unique indexes in the same
  migration before removing those old full constraints, so an active container may reuse
  a deleted name or year without reusing its identifier. Prisma cannot describe
  partial uniqueness, so preserve these explicit SQL indexes in future migrations.
  Existing classes and learner data are not deleted by these migrations. No new
  account-level roster purge is authorized or flagged by this release.
- **Diagnostics:** Server error logs include only sanitized error codes and class
  names, never ORM arguments, submitted values or provider messages.
- **Build privacy:** The cross-platform runtime build wrapper disables optional
  Prisma checkpoint and Next.js usage telemetry. Live npm audit and all regression
  gates remain required; failures stop compilation/deployment.
- **Validation:** Clean npm ci --offline installed all 109 cached packages. Live
  npm run audit:security reported zero vulnerabilities. Full npm run build passed,
  including the assessment/offline/recovery/auth suite, class lifecycle and archive
  tests, registration without section, ordered sync, tombstone isolation, year
  alias remapping, hub packaging, Prisma generation and production compilation.
  An isolated synthetic responsive fixture was prepared, but Vercel preview
  sign-in prevented browser inspection. It and its preview-only embedding rule
  were removed before production. Narrow-screen CSS was reviewed; physical
  mobile/tablet interaction is not claimed as verified. Deployment and
  API smoke checks on the deployed application verified profile
  fields without a teacher section, chronological years, actual year changes in
  both directions, section rename, owned enrollment, typed archive-before-delete,
  reuse of a deleted name, whole-year cleanup and empty-section backups. An
  initial year-edit smoke request returned a generic error; after the validated
  uniqueness rollout and fresh build, repeated edits succeeded with no runtime
  errors. Sanitized diagnostic types are retained to investigate recurrence.
  Live checks also passed encrypted archive download/import, idempotent import
  retry, archived-year write rejection and cross-account archive/year access
  rejection. Temporary synthetic accounts and their dependent data were removed;
  the existing non-test learner count remained unchanged. Chapter 3's updated
  figures were visually checked in PDF export, figure numbering remained 1-26,
  image/caption/note grouping was retained, and TOC page numbers were refreshed.
  Approved objectives and scope text remained unchanged.
  Final deployment evidence must identify the matching GitHub/Vercel SHA.
  Physical tablet pairing and school acceptance remain separate from these checks.
- **Documentation:** Update Chapter 3's class navigation, lifecycle, data model
  and validation procedures; replace Figures 15, 23 and 24 using the accompanying
  editable sources. Preserve approved objectives, scope and scoring conditions.
- **Rollback:** Prefer a forward fix. After deleted names are reused, the former
  full unique constraints cannot be recreated without resolving those historical
  duplicates. Retain tombstone IDs and independent archives. Do not reintroduce
  teacher Saved offline items or silently restore deleted enrollments.

## CRL-2026-10-24.1 | School-year classes, safer learner actions and retained archives

- **Request:** Organize Conduct Assessment and Assessment Records by school year
  and section; use one Start action with sequential period choices; protect
  deletion; permit only remarks edits; show all enrolled learners in reports;
  retain manually archived section backups and align the capstone diagrams.
- **Behavior:** Teachers choose/add school years, add/rename sections and select
  their class before opening its roster or records. One learner Action opens a
  single-selection BoSY/MoSY/EoSY dialog. MoSY requires completed BoSY and EoSY
  requires completed MoSY, checked in the UI, API and offline runtime. Completed
  periods cannot be started again through this action. Scoresheet Edit Remarks
  accepts only remarks; stored scores, dates and evidence remain authoritative.
  Scoresheets and class records include unassessed enrollments with blank result
  cells, while assessment statistics exclude these placeholders.
- **Deletion:** One enrollment requires its exact first name, bulk deletion
  requires DELETE N LEARNERS, and both require a reason. Ownership and active
  assessment checks remain on the server. Identical LRNs in different classes
  must never delete or merge one another's enrollments.
- **Archives:** Teachers explicitly confirm a completed class and type its
  archive phrase. An authenticated encrypted snapshot survives source learner
  deletion and can be downloaded later. The same teacher may import an original
  backup into an empty active class; retries do not duplicate records. Tampered
  and foreign backups are rejected. These actions require cloud reachability and
  cleared pending local work; they are not silently queued offline. A permanent
  account roster reset invalidates archives made before that reset.
- **Database:** Applied additive migration 20261023155504_class_workspaces.
  SchoolYear/ClassSection/ClassArchive are server-only with RLS and revoked
  public Data API grants. Composite ownership foreign keys protect class
  membership. Learner uniqueness is now class + LRN. Existing enrollments were
  backfilled into S.Y. 2026-2027, preserving their original sections. Legacy
  unscoped cached/queued enrollment work is assigned only to its uniquely
  matching backfilled class. Already scoped work is never moved automatically.
- **Authorized maintenance:** A private production-build worker processes only
  explicitly flagged teacher accounts after all release checks and compilation.
  It atomically removes their learners/results/hosts/section archives and learner
  copies in application recovery/backup history, preserving other accounts and
  assessment content. Delayed pre-reset roster/result reads are rejected in
  normal loading, background warming and sync preflight. It creates no new backup. A monotonic roster version
  prevents stale device queues from recreating deleted enrollments. Login,
  authenticator and account protections are preserved. This is irreversible;
  do not re-flag accounts without a new explicit user instruction. Existing
  disconnected devices receive the reset after reconnecting with the new app.
- **Files:** Teacher workspace/dialogs, assessment/import/export routes, offline
  runtime, reporting helpers, schema and matching migrations, maintenance worker,
  service-worker shell versions, regression scripts and editable Chapter 3
  diagrams under docs/diagrams/class-workspaces.
- **Validation:** Fresh npm ci passed. Full assessment regression suite passed,
  including class ownership, prerequisite periods, typed deletion, remarks-only
  rejection, repeated-LRN isolation, archive authentication/retry/restore and
  permanent-reset cleanup scope/rollback. Next.js production compilation and
  Prisma validation/generation passed. Rolled-back live SQL fixtures verified
  cross-year LRN reuse, same-class duplicate rejection and cross-owner FK
  rejection. Security advisor reports only the seven informational no-policy
  notices for intentionally server-only tables. Local live npm audit is blocked
  by the environment's registry 403; it is not a clean audit. The unchanged full audited Vercel preview build passed for candidate a7aae3a,
  reporting zero vulnerabilities. Deployed synthetic API checks verified class
  creation/rename, repeated-LRN isolation, prerequisite rejection, typed intent,
  score-edit rejection, Start/cancel, encrypted archival, download after source
  deletion and idempotent import. The final production build must repeat this
  gate. Keep its exact GitHub SHA and Vercel deployment in delivery evidence.
  Automated checks do not prove physical tablet-to-tablet pairing or user
  acceptance. No new dependency versions or audit suppressions are introduced.
- **Documentation:** Added editable SVG/diagrams.net sources for class selection,
  assessment, records, synchronization, archives, administrator unlock-review
  goals and affected ER views. Chapter
  3 must place the new archive activity in 3.3.3, renumber ER figures 24-26,
  preserve matching caption/image/note left indents, justify notes and describe
  class-scoped enrollments and remarks-only editing. Approved objectives and
  assessment scoring rules remain unchanged.
- **Rollback:** Do not drop class columns or restore the old global LRN unique
  index after separate enrollments exist. The legacy insert trigger supports
  pre-upgrade clients but rejects stale unscoped additions after a roster reset.
  Prefer a forward fix. A source rollback cannot undo permanent data removal.

## CRL-2026-10-20.2 | Patch Next.js and Sharp, require clean release audits

- **Request:** Fix the two reported npm vulnerabilities and require clean audits
  for subsequent fixes and features.
- **Dependencies:** Upgrade Next.js from 15.5.24 to 15.5.28 and Sharp from
  0.35.4 to 0.35.5, including matching SWC and native image libraries in the
  lockfile. Next.js 15.5.28 explicitly supports Sharp ^0.35.5. The Sharp override
  prevents dependency resolution from falling back to its vulnerable 0.34 line.
  Keep existing PostCSS/deepmerge fixes and the vendor-patched SheetJS build.
  No forced major framework update or npm package version bump was performed.
- **Advisories:** [Next.js cache poisoning](https://github.com/advisories/GHSA-4jqv-mc3x-m676),
  [Next.js SSG/ISR substitution](https://github.com/advisories/GHSA-mcj8-r9mp-w47p)
  and [Sharp/librsvg](https://github.com/advisories/GHSA-wq5f-xc86-pv6w).
- **Release gate:** `npm run audit:security` audits development, optional and peer
  dependencies and fails on any low or higher vulnerability. Every production
  build runs it first, including Vercel. Registry errors also block the build.
  The GitHub validation workflow now uses Node 24 and reproducible `npm ci`,
  checks main pull requests as well as pushes, and has read-only contents access.
  AGENTS.md requires a fresh install, zero findings and appropriate regressions
  for every future fix or feature. Do not omit dependency groups or suppress
  findings to release.
- **Files:** Package manifest/lockfile, dependency security version checks,
  deployment validation workflow, AGENTS.md and project handoff/change notes.
- **Validation before release:** Fresh `npm ci --offline` from the package cache
  passed. Online plain `npm audit` and the full `npm run audit:security` both
  reported zero vulnerabilities. Native Sharp 0.35.5 reports librsvg 2.63.2;
  synthetic SVG resize/conversion to PNG, JPEG and WebP and application-logo
  conversion passed. A simulated unreachable registry stopped `npm run build`
  before regression, packaging or compilation steps, confirming audit failures
  do not silently continue. Full `npm run build` passed, including the complete
  assessment/offline/sync/recovery/auth regression suite, offline hub packaging
  and trusted-certificate checks, Prisma generation and Next.js production
  compilation, type checks and page generation. Local production HTTP smoke
  checks passed for the landing, teacher/admin login pages, unauthenticated admin
  API rejection and the Next.js image optimizer returning a 256px WebP logo.
  `git diff --check` passed.
- **Migration / limits / rollback:** No database or browser-storage migration,
  assessment rule or application feature change. Known advisory data can change
  after an audit; this gate cannot prove that all application vulnerabilities
  are absent. Physical classroom devices were not re-tested for this dependency
  patch. A rollback to the previous dependencies restores the reported findings;
  preserve patched dependencies and audit enforcement when reverting other code.

## CRL-2026-10-20.1 | Account login lockouts and teacher unlock requests

- **Request:** Seven wrong-password attempts lock a teacher for 30 minutes or
  an administrator for five minutes. Only teachers can request early unlocking.
- **Behavior:** Persist failure counts and lock deadlines in the account row.
  Serialize password checks and unlocks with a parameterized row lock, shared
  across devices and deployments. The seventh failed password starts the lock;
  further attempts cannot extend it, and a correct password cannot bypass it.
  Expiry starts a fresh set of tries. A successful password check resets failures.
  The existing IP budget and separate authenticator-code limiter remain active;
  the old fixed account request bucket no longer delays an expired admin lock.
- **Unlock workflow:** A locked teacher can send one request per lock episode.
  A short-lived, purpose-bound receipt uses a derived signing key distinct from
  session/2FA keys. It authorizes request submission only. The admin dashboard’s
  Unlock requests tab shows requests, refreshes while open, and offers confirmed
  Unlock or Dismiss. Approval clears only the matching current teacher lock,
  records the reviewing administrator and writes an audit event atomically.
  Old, duplicate, expired, forged or already reviewed approvals cannot unlock a
  later lock. Admin accounts cannot submit unlock requests.
- **Identity and integrity:** Requests are explicitly unverified. Administrators
  must confirm teacher identity through a trusted school contact before approval.
  No password is stored in requests; unlocking does not reset a password, bypass
  2FA, revoke a current assessment session or change assessment records. Pending
  2FA challenges are checked against the current account lock before completion.
  Both login pages show an accessible, responsive lock overlay and retry timer.
- **Offline:** Server security rejections no longer fall back to cached passwords.
  Only unreachable/502/503/504 service conditions can use prepared offline login.
  A local mirror retains observed locks; offline password attempts have their own
  seven-failure limit. A wholly disconnected device cannot learn a new lock or
  early unlock on another device until it reconnects. Local browser state is not
  a tamper-proof global security authority. Existing offline assessments, recovery,
  saved work and synchronization are retained.
- **SQL protection:** New input uses Prisma filters or tagged parameterized SQL.
  Login throttling addresses password guessing; it is not a substitute for SQL
  parameterization. No unsafe raw-query interpolation was introduced.
- **Files:** Login pages/dialog, authentication compatibility bridge, auth/admin
  API routes, `lib/loginSecurity.js`, `lib/offlineLoginSecurity.js`, offline auth,
  shared rate limiter, Prisma schema, matching Supabase/Prisma migrations,
  `scripts/verify-login-lockout.cjs`, build verification command and these notes.
- **Validation before release:** Full `npm run build` passed with the existing
  assessment/offline/security regression suite and optimized Next.js build.
  Focused synthetic tests cover exact thresholds/durations, concurrency, expiry,
  password resets of counters, duplicate requests, stale/tampered receipts,
  session-key isolation, admin-only listing/resolution, rollback on audit failure,
  dismissal, pending-2FA rejection and durable local counters. Applied the additive
  migration and verified constraints with a rolled-back synthetic SQL transaction.
  Verified new-table RLS and denied anon/authenticated table grants. Security
  Advisor reports only informational no-policy notices on server-only tables,
  including this deliberately inaccessible request table. No classroom/device
  testing or perfect resistance to every attack is claimed.
- **Migration / rollback:** Add three default-safe user fields and the server-only
  `account_unlock_requests` table. Apply the SQL before deploying the generated
  Prisma client. No credential, learner-data, scoring, dependency or npm version
  change. A code rollback can leave the additive fields/table intact; do not drop
  requests or reset existing accounts as part of rollback.

## CRL-2026-10-18.1 | Resume assessments after app closure

- **Request:** Recover an assessment after an unexpected teacher or learner app
  closure, ask the teacher whether to continue, and detect the absent device.
- **Recovery:** Add a synchronous, teacher-scoped local checkpoint alongside the
  existing IndexedDB answer journals. Save stage/item position, administered
  content, answers, miscues, passage elapsed time, last-word review and unsaved
  final-review inputs during normal use, without depending on an unload event.
  Reopening the teacher workspace asks Continue assessment or End assessment.
  Reuse the same attempt/code/period; never create a second assessment to resume.
- **Timer and connection:** Freeze recovered passage time at its checkpoint.
  Require a fresh learner acknowledgement before reopening recovered controls;
  the teacher explicitly resumes reading. Lightweight presence packets run on
  the existing direct, same-device and realtime transports. Missing presence
  after 15 seconds causes a waiting/reconnect prompt; the teacher pauses passage
  reading when the learner stops responding. Page closure sends a best-effort
  immediate interruption notice. Network-mode changes do not close presence.
  Reopened learner apps restore their current attempt and wait for the teacher.
  A destroyed WebRTC connection requires a fresh QR/response exchange offline;
  saved connection flags cannot establish a live connection.
- **Integrity and access:** Recovery remains within authenticated teacher and
  learner ownership. The recovery API changes controller position/timer only,
  with compare-and-set protection; it does not calculate scores or finalize an
  assessment. Restore the host projection and its ordered replay entry in one
  IndexedDB transaction to prevent a reconnect race. Preserve local answer
  evidence while rejecting older cloud positions. Exclude saved final reviews,
  explicit End actions and deleted learners. Minimal resolved markers block late
  callbacks from recreating a closed/deleted recovery. Offline-created learner
  IDs remain supported. Storage failures show an explicit checkpoint warning.
- **UI:** Minimal non-dismissable recovery dialogs, keyboard focus containment,
  inactive background controls, mobile/tablet sizing and saved dark-theme colors.
  Ending during reconnect requires confirmation. No Saved offline items feature
  or deleted-learner recovery is reintroduced.
- **Files:** Teacher layout/controller, learner controller, assessment API and
  offline runtime; `components/TeacherAssessmentRecovery.jsx`,
  `components/AssessmentRecoveryDialog.jsx`, `lib/assessmentRecovery.mjs`,
  `lib/teacherOfflineDb.js`, assessment channel/peer transports, recovery and
  existing regression scripts, `package.json`, and these handoff/release notes.
- **Validation:** Focused synthetic runtime-loss, owner/deletion/late-write,
  timer-freeze, API authentication/idempotency, presence/acknowledgement and atomic
  replay tests passed. A fresh teacher JS realm also re-paired the same assessment
  with the surviving learner using RTC browser doubles and no cloud. Full
  `npm run build` passed, including the existing assessment verification suite,
  offline setup packaging checks, Prisma generation and optimized Next.js build.
  No real learner records were used in tests.
- **Migration / limits / rollback:** No database migration, dependency update,
  scoring-rule change or npm version bump. Applies to assessments checkpointed
  by this release; old unscoped session pointers are intentionally not revived.
  Both devices need the new app code. Browser storage clearing or device damage
  cannot be recovered by a local checkpoint; up to the last timer tick may be
  rounded to a whole second. Physical Huawei tablet force-stop/re-pairing tests
  remain necessary. Browser automation was unavailable in this environment
  because its Chromium download failed; no visual or physical-device success is
  claimed. Revert the release commit to roll back; journals/outboxes are retained.

## CRL-2026-10-17.5 | Repair failed ICE and show connection-check progress

- **Request:** Remove sticky dark button hovers on touch devices, soften desktop
  hovers, and make Check connection visibly check and repair a paired link after
  a device disconnects and rejoins its network.
- **Cause addressed:** The earlier Check connection action only queued a ping
  and returned cached status immediately. A terminal ICE failure needs fresh
  offer/answer negotiation; waiting or sending more pings cannot perform it.
- **Connection check:** Display a disabled Checking connection control with a
  spinner, await fresh peer activity or a bounded timeout, then show the result.
  A reset invalidates an old check's UI callback. Background wake probes remain
  lightweight and separate from a user-requested check.
- **Recovery:** Established peers can exchange fresh ICE descriptions through
  the existing realtime service when internet is available again. The teacher
  coordinates offers in either original pairing order to prevent offer glare.
  Retries reuse a pending exchange, preserve peer/run identity and replay the
  latest assessment state after actual channel recovery. SDP acknowledgement
  alone never declares connection success. Pure offline initial QR/code pairing
  and direct assessment traffic still work without this optional relay.
- **Signalling privacy:** Derive separate room and AES-GCM keys from the original
  pairing exchange. Relay only encrypted connection metadata, with a random IV,
  role and sequence validation, replay protection, bounded inputs and pinned
  remote DTLS fingerprints. Assessment content and learner data are excluded.
  Dispose of the signalling channel when the pairing is retired. No new database
  table, authentication policy, public data access or service credential is added.
- **Buttons:** Apply hover styles only with a fine pointer and actual hover
  support. Secondary controls keep a light/theme-aware background; primary and
  danger hovers brighten slightly. Remove touch tap overlays without blurring
  buttons or removing keyboard focus indication. Cover settings footer controls.
- **Files:** `lib/assessmentPeer.js`, `lib/assessmentPeerRecovery.js`,
  `components/LocalAssessmentPairing.jsx`, `components/TeacherOfflineSettings.jsx`,
  `scripts/verify-offline-pairing.cjs`, `docs/CHANGELOG.md`,
  `docs/PROJECT_HANDOFF.md`.
- **Validation:** `npm run build` passed with all 109 reported checks and the
  optimized production build. Focused tests pass using RTC doubles
  whose failed channels require an ICE offer/answer exchange, covering both
  initial pairing orders, unilateral failure, latest-state replay, unchanged
  peers, invalid/replayed/wrong-identity signals, timeout without a LAN path and
  visible check progress on both apps. A live two-client Supabase check passed:
  an encrypted synthetic frame was acknowledged and decrypted by the second
  client. No learner data or database records were used in that live check.
- **Limits and rollback:** Both apps must run this release to use encrypted ICE
  recovery. Automatic signalling requires both devices to regain internet; the
  direct link still needs a reachable LAN route. With no signalling path after
  terminal ICE failure, fresh QR/code exchange remains the recovery option.
  Physical tablet Wi-Fi recovery is not claimed as verified. Reverting restores
  .4's probe-only check and manual re-pairing. No data migration is involved.

## CRL-2026-10-17.4 | Bound link recovery and identify paired devices

- **Request:** Stop Offline Mode Settings staying in recovery after connectivity
  returns, keep pairing usable on Wi-Fi without internet and across internet
  changes, and show useful device names on both teacher and learner devices.
- **Cause addressed:** Recovery previously depended on an RTC connection-state
  event or a matching scheduled heartbeat. There was no silence detection,
  explicit wake check or recovery deadline. Failed ICE can retain an open-looking
  data channel even when it cannot carry packets. A generic client-hints platform
  could also overwrite a more useful device model.
- **Recovery behavior:** Probe the existing transport on online/offline, focus,
  pageshow, network-change and visible-document events, as well as heartbeats and
  ICE state changes. Internet availability alone never declares the LAN link
  connected. Authenticated peer traffic or a matched reply confirms recovery;
  replay the latest teacher state without allocating replacement peers or
  repeating the learner join callback. Detect silent loss after nine seconds.
  After 30 seconds of unsuccessful recovery, stop the spinner and show Check
  connection / Reconnect device. Continue listening and probing so a later
  recovery can still reuse the same link. Reconnection remains confirmed and
  saved assessment/sync work is preserved.
- **Initial setup:** Offline settings remains independent of internet heuristics.
  After a route/setup error, Retry setup is available; returning to the app or a
  network event retries an empty failed invitation without replacing a valid one.
- **Device names:** Show this device's current name with an inline editor on both
  apps. Store the chosen name under a dedicated local preference key and send it
  to the paired peer immediately and after recovery. Prefer real model hints
  over reduced Android placeholders. Generic platform hints never overwrite a
  chosen name. Browsers do not expose a desktop's configured hostname; enter that
  exact name in the editor rather than claiming the OS label is an exact name.
- **Files:** `lib/assessmentPeer.js`, `components/LocalAssessmentPairing.jsx`,
  `scripts/verify-offline-pairing.cjs`, `docs/CHANGELOG.md`,
  `docs/PROJECT_HANDOFF.md`.
- **Validation:** `npm run build` passed with all 106 reported checks and the
  optimized production build. Regression covers both pairing orders without
  cloud requests, failed and silent channels, one-sided wake, visibility recovery,
  the bounded recovery UI, return after its deadline, initial setup retry while
  online remains true, state replay, and device-name persistence/live updates.
  Browser/live-network limits remain as described below.
- **Limitations:** Automatic recovery needs a usable local network path and a
  transport the browser can resume. A terminal ICE failure or changed LAN route
  may require exchanging fresh codes; restoring internet alone cannot repair
  that path. This supersedes .2's indefinite retained-link loading state.
  No physical tablet/network verification is claimed. References:
  https://www.w3.org/TR/webrtc/ and
  https://developer.chrome.com/docs/privacy-security/user-agent-client-hints.
- **Data/rollback:** No migration or change to scoring, authorization, results
  persistence or ordered synchronization. Device labels are a separate local
  preference. Reverting restores the earlier recovery UI and name detection.

## CRL-2026-10-17.3 | Confirm Back before resetting pending pairing

- **Request:** On both teacher and learner devices, Back after entering a
  connection code must ask a short question below the button, then reset the
  pending connection only if confirmed.
- **Behavior:** Back opens an inline, theme-aware “Reset connection?” panel with
  Cancel and Confirm. Cancel or Escape keeps the invitation and response intact;
  Escape does not close the settings overlay. Confirm retires pending peers,
  clears entry/response/QR state, rotates the setup identity and prepares a fresh
  invitation. Old responses cannot complete the reset attempt. The panel fits
  narrow screens with wrapping controls and 44-pixel minimum button heights.
- **Connection safeguard:** Confirm checks current transport state immediately
  before resetting. If the peer connects while the panel is open, retain that
  established link. Explicit disconnection still uses its existing confirmation.
- **Superseded:** Release .2's non-destructive Back shortcut is replaced by this
  explicitly confirmed reset. Cancel retains the previous progress.
- **Files:** `components/LocalAssessmentPairing.jsx`,
  `scripts/verify-offline-pairing.cjs`, `docs/CHANGELOG.md`,
  `docs/PROJECT_HANDOFF.md`.
- **Validation:** `npm run build` passed, including all 103 reported regression
  checks and the optimized production build. The pairing suite also passed after
  adding the final automatic-preparation assertion. Actual component-handler
  regression covers both roles, Cancel/Escape, fresh invitations, expired response rejection,
  new pairing after reset, and successful connection racing with confirmation.
  A completion guard also prevents an unresolved asynchronous test from exiting
  early with a success status.
- **Data and limitations:** No database migration, scoring, persistence or sync
  change. No claim of physical tablet/network verification. Reverting this
  release restores the previous Back behavior.

## CRL-2026-10-17.2 | Retain offline pairing through internet loss

- **Request:** Keep an established teacher/learner link when internet access
  drops, show the full Finish Connection response automatically after accepting
  an invitation, and rename the incoming field to connection or response code.
- **Cause addressed:** An RTC `failed` event immediately closed the peer, while
  settings could switch to the old setup identity and prepare a new invitation
  during a transient reconnect. Recovery could also repeat a learner-join
  callback. These paths are now guarded using the retained established channel.
- **Behavior:** Internet status alone does not determine local-link status.
  Retain an established open channel through transient disconnected/failed states,
  preserve its assessment transport code after handoff, and prevent setup effects
  from replacing it. A matched heartbeat or RTC connected event confirms recovery.
  Replay the latest teacher state after recovery. Genuine channel closure and
  confirmed disconnection still end the link; recovery never erases local work.
- **Pairing UI:** After an invitation is accepted, hide the own-invitation button
  and incoming field, and display Finish Connection with response QR, code and
  copy control already visible. The separate Show response button is removed.
  Back permits correcting an exchange or entering a crossed response without
  losing the original invitation. Initial fields read Enter teacher/learner
  connection or response code, as appropriate to the device.
- **Files:** `lib/assessmentPeer.js`, `components/LocalAssessmentPairing.jsx`,
  `scripts/verify-offline-pairing.cjs`, `docs/CHANGELOG.md`,
  `docs/PROJECT_HANDOFF.md`.
- **Validation:** `npm run build` passed, including all 102 reported regression
  checks and the production build. The new regression uses mounted settings effects in independent device contexts and simulated RTC
  channels, covering both pairing orders, internet loss before/during assessment,
  transient RTC states, heartbeat recovery, state replay and return online.
- **Limitations:** Devices still need a shared local Wi-Fi/hotspot path. Disabling
  Wi-Fi entirely or changing network routes is different from losing internet
  access. No claim of physical tablet or all-network-condition verification.
  WebRTC references: https://www.w3.org/TR/webrtc/ and
  https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine.
- **Data and rollback:** No database migration or scoring change. Reverting the
  release restores the previous transport/UI behavior without a data migration.
- **Capstone implication:** Document internet-off/local-network-on testing
  separately from local-network loss. Retained pairing and confirmed live
  connectivity are distinct states, and simulation is not a field evaluation.

## CRL-2026-10-17.1 | Teacher dashboard overview and maintenance notes

- **Request:** Add space before the LRN column, show only the latest five
  learners, remove overview row hover effects, and use green checks for
  completed BoSY/MoSY/EoSY assessments. Maintain notes for future agents and
  capstone documentation.
- **Behavior:** Latest means most recently added, ordered by learner creation
  timestamp descending, with descending numeric ID as a tie-breaker. Missing
  or invalid dates sort last. The preview supports locally created learners.
  Full roster data, completion counts and reading-profile totals stay intact.
  The first and last columns have 14 px inset padding. Overview rows retain
  their background on hover in both themes. Completed periods show an
  accessible green check; incomplete periods keep a neutral dash.
- **Files:** `app/teacher/page.jsx`, `scripts/verify-teacher-controls.cjs`,
  `AGENTS.md`, `docs/CHANGELOG.md`, `docs/PROJECT_HANDOFF.md`.
- **Validation:** The focused teacher-controls check passed, including recency,
  five-row limit, missing dates, offline IDs, original roster order and
  full-roster totals. The production build and all 101 reported regression checks
  passed. Post-deployment inspection confirmed five rows, 14 px LRN padding,
  green checks, unchanged hovered backgrounds, full-roster totals and both themes.
  Released in `5dbd9bc`.
- **Data and rollback:** No database migration, deletion, API filtering or
  scoring change. Revert the release commit to restore the previous UI; this
  does not require restoring learner data.
- **Release target:** GitHub `AkuSayangKamuJudaSayang/crl-app`, branch `main`;
  Vercel project `crl-app`, production alias `crl-app-tau.vercel.app`.
- **Capstone implication:** The home overview is a recent-registration preview,
  while the statistics describe the whole authorized class. Checkmarks indicate
  completed assessment periods, not pass/fail or reading classification.

## Verified earlier commit history

| Date | Commit | Change and current relevance |
| --- | --- | --- |
| 2026-10-16 | `efa62e3` | Clean offline settings: invitation and response QR/text in separate overlays, visible role-specific incoming code entry, and confirmed device disconnection followed by fresh pairing credentials. Reset preserves assessment and sync stores. |
| 2026-10-16 | `b633f1d` | Keep return-response instructions during local ICE checking; local network checking alone does not mean a response was accepted by the other device. |
| 2026-10-16 | `14863a2` | Compact pairing feedback and a green success notice inside settings only after the data channel opens. Delayed and disconnected channels must not announce success. |
| 2026-10-16 | `3c08b63` | Preserve each device's own invitation separately from a response to the other device. Support either pairing order and crossed invitations without replacing teacher/learner identity. |
| 2026-10-16 | `5961a00` | Permanently clear obsolete deleted-learner offline work and remove Saved offline items/recovery UI. Late callbacks cannot restore deleted work. This supersedes the recovery approach below. |
| 2026-10-16 | `8a67e46`, `1f1f947` | Historical deleted-learner recovery/quarantine work and overlay styling. **Superseded by `5961a00`; do not reintroduce recovery, export or restore controls.** |
| 2026-10-15 | `3717aae` | Scope sync prompts to the teacher workspace and safely replay cancellations; no teacher sync notice on the public landing page. |
| 2026-10-15 | `4c8d424` | Improve story word-count contrast in dark mode. |
| 2026-10-15 | `bf9449b` | Protect unsaved passage drafts with save/discard confirmation, prevent backdrop dismissal, improve responsive overlays and the Save Story action. |
| 2026-10-15 | `73833f8` | Show item-specific offline sync progress, including learner/content identity, and preserve edits made while an earlier version is syncing. |
| 2026-10-15 | `dc644bd` | Preserve pre-paired assessments across internet loss, prioritize the available online path, keep local results for reconnect sync, and correct dark-theme controls. |
| 2026-10-15 | `e9f8fc5` | Add/edit stories with exactly six teacher-entered question/answer-guide pairs; persist guides through offline and results flows, exclude guides from learner payloads, and publish original period stories as shared defaults through an idempotent migration. |
| 2026-10-15 | `1b7876e` | Prepare two original 100-word Grade 3 stories each for MoSY and EoSY, route six questions per story, and display possible-answer subtitles to teachers. These are original content, not official DepEd passages. |
| 2026-10-15 | `19e76a2` | Preserve report-menu focus before disabling the background for its overlay. |
| 2026-10-15 | `cf84d16` | Report and Feedback menu opens a choice overlay, followed by the relevant form, with back/close navigation. |
| 2026-10-14 | `a0587d9` | Refine compact admin confirmation overlays and teacher directories; separate reporting forms. The reporting presentation was later refined by `cf84d16`. |
| 2026-10-14 | `96fe15b` | Align the new-device login authenticator overlay with the minimal dialog design. |
| 2026-10-14 | `85e552c` | Earliest commit available in this checkout: admin overview/audit directory changes and teacher reporting. Much of the existing assessment application is already present here; its earlier development dates cannot be reconstructed from this git history. |

## Earlier context without a verified release commit

Earlier discussions included fixing Save Learner, retaining middle names while
displaying middle initials, and improving teacher dashboard sizing. These are
historical requests, not evidence of an independently identified July release.
Inspect the current implementation and tests before documenting them as
completed work. Do not fabricate commit IDs, deployment dates or test results.

Additional handoff, architecture, verification limitations and capstone writing
guidance are maintained in `PROJECT_HANDOFF.md`.
