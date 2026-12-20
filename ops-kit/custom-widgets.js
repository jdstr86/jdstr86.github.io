/* ============================================================
   OPS KIT · AI 확장 위젯 (custom-widgets.js)
   ------------------------------------------------------------
   이 파일은 대시보드 본체(index.html)를 건드리지 않고
   '카드 한 장'을 레고처럼 끼워 넣는 슬롯입니다.

   ■ 비개발자분께
   - 아래 예시 카드(📦 이번 주 재고·발주 체크)를 그대로 두어도 좋고,
     지워도 대시보드 본체는 아무 문제 없이 작동합니다.
   - 새 카드를 추가하고 싶으면 ai-prompts.md에 있는 프롬프트 3종을
     ChatGPT·클로드에 복사해 붙여넣고, 받은 코드를 이 파일 맨 아래에
     붙여넣은 뒤 저장하면 됩니다.
   - 데이터를 바꾸고 싶으면 config.json의 "widgets": { "inventory": [...] }
     값을 고치세요. 비워 두면 이 파일 안의 DEFAULT_INVENTORY가 쓰입니다.

   ■ AI·개발자용 규칙
   1) window.OPS_WIDGETS 배열에 { id, icon, title, render(el, ctx) } 객체를 push.
   2) render(el, ctx)는 el 안에 HTML 문자열을 반환하거나 DOM 노드를 append.
      async 함수도 가능합니다(본체가 Promise를 기다려 줍니다).
   3) ctx 로 받을 수 있는 것:
        ctx.config      : config.json 전체 (mode, brand, goal, links ...)
        ctx.data        : { finance:{days}, todos, calendar, links }
        ctx.isDemo      : 데모 모드 여부 (boolean)
        ctx.fmtWon(n)   : "₩12,000" 형태 문자열
        ctx.escapeHtml  : HTML 이스케이프 함수 (외부 데이터는 꼭 통과시키세요)
        ctx.storage.get(key, fallback) / ctx.storage.set(key, value)
                          → localStorage에 'opskit:' 접두사로 저장
        ctx.toast(msg)  : 화면 하단 토스트 한 줄
   4) 스타일은 index.html이 이미 가진 CSS 변수와 클래스를 재사용하세요:
        클래스: card, card-head, card-title, pill, badge, num, empty,
                w-list, w-row, w-check(.box), w-name, w-qty, w-badge(low|mid|ok),
                w-summary, card-foot
        변수: --surface, --surface-2, --ink, --muted, --faint, --line,
              --line-strong, --accent, --accent-soft, --good, --good-soft,
              --danger, --danger-soft, --warn, --warn-soft
      → 라이트/다크 테마가 자동으로 따라옵니다. 외부 라이브러리는 쓰지 마세요.
   5) 키·토큰·개인정보를 코드에 넣지 마세요. 예외가 나면 본체가 그 카드만
      오류 박스로 바꿔 주지만, render 안에서 try/catch를 쓰면 더 안전합니다.

   ■ 새 카드 예시 (복사해서 아래에 붙여넣기)
   window.OPS_WIDGETS.push({
     id: 'my-widget',
     icon: '🧾',
     title: '내가 만든 카드',
     render: function (el, ctx) {
       return '<p class="empty">여기에 내용을 그려요.</p>';
     }
   });
   ============================================================ */
(function () {
  'use strict';

  window.OPS_WIDGETS = Array.isArray(window.OPS_WIDGETS) ? window.OPS_WIDGETS : [];

  /* 샘플 위젯이 config.json에 widgets.inventory가 없을 때 쓰는 기본 데이터 */
  var DEFAULT_INVENTORY = [
    { name: '드라이플라워 리필', qty: 2, par: 5, unit: '박스' },
    { name: '포장 박스 (중)', qty: 22, par: 20, unit: '개' },
    { name: '리본·태그 세트', qty: 24, par: 15, unit: '세트' },
    { name: '화분 받침 (소)', qty: 4, par: 6, unit: '개' },
    { name: '케이터링 테이블 천', qty: 9, par: 6, unit: '장' }
  ];

  var CHECK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';

  window.OPS_WIDGETS.push({
    id: 'weekly-inventory',
    icon: '📦',
    title: '이번 주 재고·발주 체크',
    render: function (el, ctx) {
      var esc = ctx.escapeHtml;
      var STORE_KEY = 'widget:inventory:v1'; // → localStorage 'opskit:widget:inventory:v1'

      var items = [];
      var cfgItems = ctx.config && ctx.config.widgets && ctx.config.widgets.inventory;
      if (Array.isArray(cfgItems) && cfgItems.length) {
        items = cfgItems.map(function (it, i) {
          return {
            id: String((it && it.id) ? it.id : ('inv-' + i)),
            name: String(it && it.name != null ? it.name : ('품목 ' + (i + 1))),
            qty: Number(it && it.qty) || 0,
            par: Number(it && it.par) || 0,
            unit: String((it && it.unit) || '개')
          };
        });
      } else {
        items = DEFAULT_INVENTORY.map(function (it, i) {
          return { id: 'inv-' + i, name: it.name, qty: it.qty, par: it.par, unit: it.unit };
        });
      }

      function statusOf(it) {
        if (it.par <= 0) return { key: 'ok', label: '충분', cls: 'ok' };
        var ratio = it.qty / it.par;
        if (ratio < 1) return { key: 'low', label: '부족', cls: 'low' };
        if (ratio < 1.5) return { key: 'mid', label: '주의', cls: 'mid' };
        return { key: 'ok', label: '충분', cls: 'ok' };
      }

      // 부족한 품목이 위로 오도록 정렬 (부족 → 주의 → 충분)
      var orderKey = { low: 0, mid: 1, ok: 2 };
      items.sort(function (a, b) {
        var d = orderKey[statusOf(a).key] - orderKey[statusOf(b).key];
        if (d !== 0) return d;
        return (a.qty / Math.max(a.par, 1)) - (b.qty / Math.max(b.par, 1));
      });

      function draw() {
        var state = ctx.storage.get(STORE_KEY, {});
        if (!state || typeof state !== 'object') state = {};

        var counts = { low: 0, mid: 0, ok: 0, ordered: 0 };
        var rows = items.map(function (it) {
          var st = statusOf(it);
          counts[st.key]++;
          var ordered = !!state[it.id];
          if (ordered) counts.ordered++;
          return '<li class="w-row' + (ordered ? ' done' : '') + '">' +
            '<button type="button" class="w-check" role="checkbox" aria-checked="' + (ordered ? 'true' : 'false') +
            '" aria-label="' + esc(it.name) + ' 발주 완료 체크" data-id="' + esc(it.id) + '">' +
            '<span class="box">' + CHECK_SVG + '</span></button>' +
            '<span class="w-name">' + esc(it.name) + '</span>' +
            '<span class="w-qty num">' + it.qty + ' / ' + it.par + esc(it.unit) + '</span>' +
            '<span class="w-badge ' + st.cls + '">' + st.label + '</span>' +
            '</li>';
        }).join('');

        var need = counts.low + counts.mid;
        var summaryText;
        if (!need) {
          summaryText = '<span style="color:var(--good);font-weight:700">발주가 필요한 품목이 없어요</span>';
        } else {
          var parts = [];
          if (counts.low) parts.push('<strong>' + counts.low + '건 부족</strong>');
          if (counts.mid) parts.push('주의 ' + counts.mid + '건');
          summaryText = '확인 필요 ' + parts.join(' · ');
        }
        el.innerHTML =
          '<div class="w-summary">' +
            '<span>' + summaryText + '</span>' +
            '<span>발주 완료 ' + counts.ordered + ' / ' + items.length + '</span>' +
          '</div>' +
          '<ul class="w-list">' + rows + '</ul>' +
          '<p class="card-foot">체크하면 “발주 완료”로 이 브라우저에 저장돼요. 품목·수량은 config.json의 widgets.inventory에서 바꿀 수 있어요.</p>';
      }

      el.addEventListener('click', function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest('.w-check') : null;
        if (!btn) return;
        var id = btn.getAttribute('data-id');
        var state = ctx.storage.get(STORE_KEY, {});
        if (!state || typeof state !== 'object') state = {};
        state[id] = !state[id];
        ctx.storage.set(STORE_KEY, state);
        draw();
      });

      draw();
    }
  });
})();
