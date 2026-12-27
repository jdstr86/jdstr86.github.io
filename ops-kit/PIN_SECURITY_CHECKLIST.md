# Ops Kit · PIN 보안 체크리스트 (v1.0 · 패키지 A·B·무료판 공통)

> "내 대시보드의 잠금(PIN)"과 "공개 파일에 들어가면 안 되는 것"을 한 장으로 정리했어요.
> 설치 후 5분만 투자해서 하나씩 확인해 보세요.

## 0. 30초 요약

- **PIN은 ‘편의 잠금’**입니다 — `config.json`의 `pinHash`(SHA-256 해시)를 **브라우저에서 대조**하는 방식이에요. 옆에서 잠깐 보는 사람을 막는 정도이고 진짜 비밀번호가 아닙니다. **공개 URL은 누구나 열 수 있고, `config.json`을 볼 수 있는 사람은 잠금을 우회합니다.**
- **공개 URL + 편의 잠금 구조이므로 고객 개인정보·민감 수치 금지** — 고객 전화번호·주소·계좌번호·주민번호·원가·개인 비밀번호는 대시보드·`config.json`·‘웹에 게시’ 시트 어디에도 넣지 마세요.
- **`config.json`은 공개 파일**입니다 — 내 사이트 주소를 아는 사람이면 누구나 볼 수 있어요. 비밀번호·비밀 키 금지.
- **Supabase는 anon(publishable) 키만** — `sb_secret_…` / `service_role` 키는 절대 `config.json`에 넣지 않아요.
- **`service_role` 키는 서버·GitHub Secrets·SQL Editor 안에서만** 씁니다.
- **'웹에 게시'한 구글 시트는 링크를 아는 사람이 봅니다** — 민감정보 금지.

---

## 1. PIN 설정 체크리스트

- [ ] PIN을 숫자 **4~8자리**로 정했어요
- [ ] `setup.html` 2단계에서 PIN을 넣고 `config.json`을 새로 받았어요
- [ ] `config.json`의 `"pinHash"`에 64자리 해시가 들어갔는지 확인했어요 (PIN 원문이 아니에요)
- [ ] 내 Netlify 주소를 열면 잠금 화면이 뜨고, PIN을 넣으면 열려요
- [ ] 데모 모드(`"mode": "demo"`)에서는 잠금이 걸리지 않는다는 걸 알아요
- [ ] PIN은 생일·전화번호 뒤 4자리처럼 쉬운 숫자를 피했어요
- [ ] PIN을 다른 사이트의 비밀번호와 똑같이 쓰지 않았어요

## 2. PIN을 잊었을 때 — 해제 순서

1. 내 PC의 `ops-kit` 폴더에서 `config.json`을 메모장으로 열어요.
2. `"pinHash": "여러 글자…"` 부분을 `"pinHash": ""`로 고치고 저장해요.
3. Netlify에 다시 올려요 (Netlify의 해당 사이트 → Production deploys에 `ops-kit` 폴더를 다시 끌어다 놓기).
4. 대시보드를 새로고침해요 (윈도우 `Ctrl+Shift+R`, 맥 `⌘+Shift+R`). 잠금 화면이 사라집니다.
5. 새 PIN을 걸려면 `setup.html`을 다시 열어 PIN을 입력하고 새 `config.json`을 받아 덮어쓰면 돼요.

> 💡 PIN은 `config.json`을 보는 사람이면 풀 수 있는 **편의용 잠금**이에요. 중요한 정보는 애초에 `config.json`에 넣지 않는 것이 정답입니다.

## 3. `config.json` 공개 파일 체크리스트

`config.json`은 내 사이트에 그대로 올라가는 파일이에요. 주소를 아는 사람이면 누구나 볼 수 있어요. 아래는 **절대 넣지 마세요**.

- [ ] 은행·포털·카카오·이메일 비밀번호
- [ ] 주민등록번호·운전면허번호·여권번호
- [ ] 고객의 전화번호·주소·계좌번호
- [ ] API 비밀 키 (`sb_secret_…`, `service_role`, `sk-…`, GitHub 토큰 등)
- [ ] 카드번호·CVC
- [ ] 공개하고 싶지 않은 사업자 정보

**들어가도 되는 것**: 상호명, 한 줄 소개, 목표 금액, 디자인 프리셋, 구글 시트 '웹에 게시' CSV 주소, Supabase URL과 **anon(publishable)** 키, `pinHash`(해시).

## 4. Supabase 키 사용 규칙

| 키 | 어디에서 보나 | 어디에 쓰나 | `config.json`에? |
| --- | --- | --- | --- |
| **anon / publishable** (`sb_publishable_…`, `eyJ…`) | Project Settings → API | 대시보드의 읽기(select) | ✅ 넣어요 |
| **service_role** (`sb_secret_…`) | Project Settings → API | SQL Editor · 서버 · GitHub Actions Secrets | ❌ 절대 금지 |

- [ ] `config.json`의 `supabase.anonKey`에 `sb_secret_` / `service_role`이 없는지 확인했어요 (대시보드가 알아서 막지만, 먼저 확인해 주세요)
- [ ] RLS가 켜져 있는지 확인 — SQL Editor에서 실행:

```sql
select relname, relrowsecurity
from pg_class
where relname in ('ops_kit', 'ledger_entries', 'work_logs', 'alerts');
```

→ 4줄 모두 `relrowsecurity = true` 여야 해요.

- [ ] 공개 정책이 SELECT만 있는지 확인 — SQL Editor에서 실행:

```sql
select policyname, cmd
from pg_policies
where schemaname = 'public';
```

→ `SELECT` 정책만 보여야 해요. `INSERT`·`UPDATE`·`DELETE` 정책이 보이면 점검하세요.

- [ ] 공개(anon) 키로는 쓰기가 막히는지 확인 — 브라우저 주소창 대신 SQL Editor에서 아래를 실행하면 오류가 나야 정상이에요. (SQL Editor는 관리자 권한이라 통과하니, 꼭 `set role anon;`을 먼저 넣어 주세요)

```sql
begin;
set local role anon;
insert into public.ops_kit (section, payload) values ('todos', '[]'::jsonb);
rollback;  -- 권한 오류가 나면 정상!
```

- [ ] GitHub Actions Secrets에 넣은 `SUPABASE_SERVICE_KEY`는 저장소를 **Private**으로 두고 쓰고 있어요
- [ ] `service_role` 키를 화면·메신저·메일·프롬프트에 붙여넣은 적이 없어요

## 5. 구글 시트 '웹에 게시' 체크리스트

- [ ] '웹에 게시'한 시트에는 매출·비용 숫자처럼 대시보드에 보여 줄 내용만 있어요
- [ ] 고객 전화번호·계좌번호·주민번호는 다른 시트(비공개)에 따로 보관해요
- [ ] 공개가 끝났으면 '웹에 게시'를 중지해요 — 시트 → `파일` → `공유` → `웹에 게시` → `게시 중지`

## 6. 오류 진단 복사(`🩺 오류 진단 복사`)가 가려 주는 것

JWT, Supabase 키(`sb_secret_`·`sb_publishable_`), 각종 API 키(`sk_`·`gh_`·`xox`·`AIza`), `Authorization` 헤더, URL 속 토큰·PIN, Supabase 프로젝트 주소, 긴 임의 문자열, 주민등록번호·휴대폰 형태는 자동으로 가려집니다.

그래도 진단 내용을 AI·메일에 붙여넣기 전에 한 번 눈으로 훑어보는 습관을 들여요.

## 7. 공용 PC·휴대폰에서 쓸 때

- 체크 상태·테마·글씨 크기·프리셋은 **그 브라우저(localStorage)**에만 저장돼요.
- 공용 PC에서는 쓰고 나서 브라우저 데이터를 지우거나, 꼭 필요하면 PIN을 걸어요 (편의 잠금이라는 점 다시 한 번).
- 대시보드·설치 마법사 페이지에는 외부 추적 스크립트(광고·분석)가 들어 있지 않아요.

## 8. 혹시 키가 새었다고 느껴지면 — 5분 대응

1. Supabase → **Project Settings → API** → anon 키·service_role 키를 새로 발급(재발급)하고, 새 값으로 `config.json`·GitHub Secrets를 갱신해요.
2. Netlify → 계정 비밀번호를 바꾸고, 로그인한 기기·세션을 확인해요.
3. 구글 시트 → `파일` → `공유` → `웹에 게시` → 게시 중지.
4. GitHub → `.github/workflows/ops-kit-cron.yml`의 Secrets 값을 다시 등록해요.
5. Supabase → **Logs**·**Reports**에서 최근 요청을 확인해요.

## 9. 설치 후 최종 체크리스트

- [ ] PIN 설정(또는 안 쓰기로 결정)
- [ ] `config.json`에 비밀 값 0개
- [ ] Supabase RLS 4개 테이블 모두 `true`
- [ ] `pg_policies`에 `SELECT` 정책만 있음
- [ ] '웹에 게시' 시트에 민감정보 0개
- [ ] GitHub 저장소 Private · `service_role` 키는 Secrets에만
- [ ] `🩺 오류 진단 복사` 내용을 AI·메일에 붙이기 전 한 번 읽기

## 10. 2026H2 — AI 도구 연결(최소 권한·샌드박스·MCP) 체크

- [ ] AI·봇·자동화에 그 일에 필요한 **최소 권한**만 줬어요 (대시보드·화면에는 읽기 전용 `anon(publishable)` 키만)
- [ ] `service_role`·`sb_secret_…` 키와 **디스코드 웹훅 주소**는 GitHub Secrets에만 있고, `config.json`·화면·프롬프트·채팅에는 없어요
- [ ] AI가 만든 코드·SQL·설정은 본체에 넣기 전에 **샌드박스**(별도 폴더·`custom-widgets.js` 슬롯·미리보기)에서 먼저 시험했어요
- [ ] 받은 SQL은 실행 전에 읽어 `delete`·`drop`·`truncate`가 없는지 확인했어요
- [ ] 게시·결제·삭제·권한 변경처럼 되돌리기 어려운 작업은 **사람의 승인**을 거쳐요
- [ ] **MCP** 도구를 연결했다면 읽기 전용으로 시작했고, OAuth 승인 범위(scope)를 읽어 필요한 것만 허용했으며, 연결 목록을 주 1회 점검해요

> ⚠️ 공유 전 확인: 이 내용에 비밀 키·토큰·고객 개인정보가 없는지, 이 AI·도구에 그 일에 필요한 최소 권한만 줬는지 확인했습니다.

---

`Ops Kit v1.0` · 2026-12-27 보강판 (패키지 A·B·무료판 공통)
