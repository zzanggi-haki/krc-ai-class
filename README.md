# AI 클래스 사전 설문

한 화면에 한 문항씩 답하는 8문항 사전 설문 페이지입니다.

- `index.html`: 설문 페이지
- `apps_script.gs`: 응답을 구글 시트 '응답' 탭에 한 줄씩 쌓는 Apps Script

문항: 이름, 참여 목적, 써 본 AI, 사용 빈도, 많이 한 작업, 어려웠던 점, 해 보고 싶은 것, 번거로운 업무(선택)

배포: https://zzanggi-haki.github.io/krc-ai-class/

## 스터디 1기 신청 설문

- `study/index.html`: 클로드 코드 4주 스터디 1기 신청 설문 (6문항)
- 응답은 같은 구글 시트의 '스터디신청' 탭에 쌓입니다 (`apps_script.gs`의 `ALLOWED_SHEETS`).

배포: https://zzanggi-haki.github.io/krc-ai-class/study/
