# jdstr86.github.io

플랫앤퓨어 링크 허브 — 토스 특가 · 건강식품 호구방지 판독기 · 부엌 계산기 · AI 실전노트 · SNS를 한 화면에 모은 페이지입니다.

- 링크 허브: https://jdstr86.github.io/
- 소상공인 운영 키트(Ops Kit): https://jdstr86.github.io/ops-kit/
- 네모동글 부엌: https://jdstr86.github.io/nemodong-kitchen/

## ⚠️ 비개발자분께 — 이 저장소를 볼 때 꼭 알아 두세요

- 이 저장소는 **정적 GitHub Pages 사이트**입니다. 서버·회원가입·데이터베이스가 없고, 방문자의 개인정보를 모으지 않습니다. (체크 상태·테마 같은 입력은 방문자 브라우저의 `localStorage`에만 저장됩니다.)
- **키·토큰·비밀번호·`.env`는 저장소에 넣지 않습니다.** 비밀 값이 필요한 자동화는 GitHub Actions Secrets에만 넣고, `.gitignore`로 `.env`·`*.key`를 막아 둡니다.
- `ops-kit/`의 화면 잠금(PIN)은 `config.json`의 `pinHash`를 브라우저에서 대조하는 **편의 잠금**입니다. 공개 URL + 편의 잠금 구조이므로 고객 개인정보·민감 수치는 넣지 않습니다.
- 공개 페이지에 들어 있는 Supabase 키는 **읽기 전용 `anon(publishable)` 키**뿐이며, 쓰기 권한은 RLS로 막혀 있습니다. `service_role`·`sb_secret_…` 키는 공개 파일에 절대 넣지 않습니다.
- 자세한 보안 안내와 2026H2 체크리스트(최소 권한·샌드박스·MCP): [`SECURITY.md`](SECURITY.md)

## 보안 문제 제보

공개 이슈 대신 GitHub **Security → Report a vulnerability**(비공개 제보)로 알려 주세요. 사이트 문의는 [`contact.html`](contact.html)을 봐 주세요.
