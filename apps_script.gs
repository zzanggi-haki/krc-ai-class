/** @OnlyCurrentDoc */
// 사전 설문 응답 → 구글 시트에 한 줄씩 쌓는 Apps Script
// 설문 페이지가 { sheet: "탭 이름", rows: {"01. 이름": "...", ...}, submittedAt: "ISO 시각" } 을 POST 한다.
// 이 설문 전용 시트의 '응답' 탭에 쌓는다. 탭이 없으면 새로 만든다.
// 열 이름(1행)은 처음 받은 응답 기준으로 만들고, 새 문항이 생기면 오른쪽에 열을 덧붙인다.

const SHEET_NAME = "응답";
const ALLOWED_SHEETS = ["응답", "스터디신청"];  // 이 목록에 있는 이름만 받는다

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents);
    const rows = data.rows || {};
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const name = ALLOWED_SHEETS.indexOf(data.sheet) !== -1 ? data.sheet : SHEET_NAME;
    const sheet = ss.getSheetByName(name) || ss.insertSheet(name);

    let headers = sheet.getLastRow() > 0
      ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]
      : [];
    if (headers.length === 0) {
      headers = ["제출 시각"].concat(Object.keys(rows).sort());
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold");
      sheet.setFrozenRows(1);
    } else {
      const missing = Object.keys(rows).filter(k => headers.indexOf(k) === -1).sort();
      if (missing.length) {
        sheet.getRange(1, headers.length + 1, 1, missing.length).setValues([missing]).setFontWeight("bold");
        headers = headers.concat(missing);
      }
    }

    const when = data.submittedAt ? new Date(data.submittedAt) : new Date();
    const line = headers.map(h => h === "제출 시각" ? when : (rows[h] !== undefined ? asText(rows[h]) : ""));
    sheet.appendRow(line);

    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

// 응답이 =, +, -, @ 로 시작하면 시트가 수식으로 실행하므로 글자로만 저장한다
function asText(v) {
  const t = String(v);
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}

// 배포 전 편집기에서 실행해 보는 용도: '응답' 탭에 테스트 한 줄이 생기면 정상 (확인 후 그 줄은 지우기)
function testPost() {
  doPost({ postData: { contents: JSON.stringify({
    sheet: "응답",
    rows: { "01. 이름": "테스트", "02. 참여 목적": "테스트" },
    submittedAt: new Date().toISOString()
  }) } });
}
