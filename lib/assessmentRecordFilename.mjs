function filenameSegment(value,fallback) {
  const label = String(value ?? '').normalize('NFKC').replace(/\p{Cs}/gu,'')
    .replace(/[<>:"/\\|?*\x00-\x1f\x7f]/g,' ')
    .trim().replace(/\s+/g,'_').replace(/^\.+|\.+$/g,'');
  return Array.from(label).slice(0,64).join('') || fallback;
}

export function assessmentRecordFilename({schoolYear,section,period,learnerName}) {
  const scope = [filenameSegment(schoolYear,'School_Year'),filenameSegment(section,'Section'),filenameSegment(period,'Assessment')];
  if (learnerName) scope.push(filenameSegment(learnerName,'Learner'),'Individual_Summary');
  return `CRLA_${scope.join('_')}.xlsx`;
}

export function assessmentRecordDisposition(filename) {
  const ascii = filename.normalize('NFKD').replace(/\p{M}/gu,'').replace(/[^\x20-\x7e]/g,'_');
  const utf8 = encodeURIComponent(filename).replace(/[!'()*]/g,char => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
  return `attachment; filename="${ascii}"; filename*=UTF-8''${utf8}`;
}
