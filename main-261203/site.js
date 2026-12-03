// JP이노베이션 메인 261203 — 메뉴, 첫 화면 영상, 선택 탭, 장면 단위 스크롤(이 파일 한 곳에서만 스크롤 제어)
(function () {
  var html = document.documentElement;
  // 세부페이지: 로컬=개발 서버, 공유 링크=내부 공유 사이트. ?base= 로 변경 가능
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var BASE = (new URLSearchParams(location.search).get("base") || (LOCAL ? "http://127.0.0.1:3210/concept-a/" : "https://plastere3125.github.io/jpinno-internal-ru9mm/concept-a/")).replace(/\/?$/, "/");
  var to = function (p) { return BASE + p; };
  var MENU = [
    ["회사소개", "company/overview/", [["회사개요", "company/overview/"], ["CEO 인사말", "company/ceo/"], ["비전", "company/vision/"], ["연혁·조직", "company/history/"], ["주요 고객사", "company/clients/"], ["오시는 길", "company/location/"]]],
    ["사업분야", "business/epc-engineering/", [["EPC 엔지니어링", "business/epc-engineering/"], ["이차전지", "business/secondary-battery/"], ["화장품", "business/cosmetics/"], ["제약·바이오", "business/pharma-bio/"], ["전자소재", "business/electronic-materials/"], ["석유화학", "business/petrochemical/"], ["건설산업", "business/construction/"]]],
    ["제품소개", "products/reactor/", [["반응기", "products/reactor/"], ["여과기", "products/filter/"], ["건조기", "products/dryer/"], ["믹서", "products/mixer/"], ["밀링·리파이너", "products/milling/"]]],
    ["기술·실적", "tech/certifications/", [["인증 및 특허", "tech/certifications/"], ["주요 수행실적", "tech/projects/"]]],
    ["홍보센터", "news/", [["홍보센터", "news/"]]],
    ["고객지원", "support/inquiry/", [["사업·제품 문의", "support/inquiry/"], ["담당 연락처", "support/contact/"]]]
  ];
  [].forEach.call(document.querySelectorAll("[data-to]"), function (a) { a.href = to(a.getAttribute("data-to")); });

  // ── 메뉴(기존 구조 그대로)
  var header = document.querySelector(".site-header");
  var gnb = header.querySelector(".gnb"), cols = header.querySelector(".mega .cols"), drawer = document.querySelector(".drawer");
  var btn = header.querySelector(".menu-btn");
  MENU.forEach(function (m) {
    var li = document.createElement("li");
    li.innerHTML = '<a href="' + to(m[1]) + '">' + m[0] + "</a>"; gnb.appendChild(li);
    var ul = document.createElement("ul");
    ul.innerHTML = m[2].map(function (c) { return '<li><a href="' + to(c[1]) + '">' + c[0] + "</a></li>"; }).join("");
    cols.appendChild(ul);
    var d = document.createElement("details");
    d.innerHTML = "<summary>" + m[0] + "</summary><div>" + m[2].map(function (c) { return '<a href="' + to(c[1]) + '">' + c[0] + "</a>"; }).join("") + "</div>";
    drawer.appendChild(d);
  });
  var align = function () {
    var items = gnb.children, base = cols.getBoundingClientRect().left;
    [].forEach.call(cols.children, function (ul, i) { var r = items[i].getBoundingClientRect(); ul.style.left = r.left - base + "px"; ul.style.width = r.width + "px"; });
  };
  var openMega = function () { align(); header.classList.add("open"); }, closeMega = function () { header.classList.remove("open"); };
  gnb.addEventListener("mouseenter", openMega);
  header.addEventListener("mouseleave", closeMega);
  header.addEventListener("focusin", function (e) { if (e.target.closest(".gnb, .mega")) openMega(); else closeMega(); });
  var setDrawer = function (o) {
    drawer.classList.toggle("open", o); btn.setAttribute("aria-expanded", o);
    html.classList.toggle("menu-open", o); headerState();
  };
  btn.addEventListener("click", function () { setDrawer(!drawer.classList.contains("open")); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeMega(); if (drawer.classList.contains("open")) { setDrawer(false); btn.focus(); } } });
  addEventListener("resize", function () { if (header.classList.contains("open")) align(); if (innerWidth > 1080 && drawer.classList.contains("open")) setDrawer(false); });
  var headerState = function () { header.classList.toggle("solid", scrollY > 10 || drawer.classList.contains("open")); };
  addEventListener("scroll", headerState, { passive: true }); headerState();

  // ── 첫 화면 영상: 저속·데이터 절약 연결이면 포스터만, 자동재생 실패 시에도 포스터가 그대로 보임
  var reduceMQ = matchMedia("(prefers-reduced-motion: reduce)");
  var v = document.querySelector(".hero-video"), vt = document.querySelector(".video-toggle");
  var conn = navigator.connection || {};
  var slow = conn.saveData || /(^|-)(2g|3g)$/.test(conn.effectiveType || "");
  var sync = function () { var p = v.paused; vt.querySelector("use").setAttribute("href", p ? "#i-play" : "#i-pause"); vt.setAttribute("aria-label", p ? "배경 영상 재생" : "배경 영상 일시정지"); };
  var mob = matchMedia("(max-width: 767px)").matches;
  if (mob) v.poster = "assets/hero/poster-m-261203.jpg";
  var loadVideo = function () { if (!v.getAttribute("src")) { v.src = mob ? "assets/hero/hero-m-261203.mp4" : "assets/hero/hero-261203.mp4"; v.preload = "auto"; } };
  if (!slow && !reduceMQ.matches) { loadVideo(); var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
  vt.addEventListener("click", function () { if (v.paused) { loadVideo(); var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); });
  v.addEventListener("play", sync); v.addEventListener("pause", sync); sync();

  // ── 선택 탭(사업분야·제품·수행실적): 클릭·키보드(화살표/Home/End)·터치. 세로 스크롤과는 무관
  [].forEach.call(document.querySelectorAll('[role="tablist"]'), function (list) {
    var tabs = [].slice.call(list.querySelectorAll('[role="tab"]'));
    var select = function (t, focus) {
      tabs.forEach(function (x) {
        var on = x === t, p = document.getElementById(x.getAttribute("aria-controls"));
        x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1;
        p.hidden = !on; p.classList.toggle("on", on);
      });
      if (focus) t.focus();
      var lead = list.getAttribute("data-lead-to");               // 제품: 선택 분야 소개문을 왼쪽 문단에 표시
      if (lead && t.getAttribute("data-lead")) document.getElementById(lead).textContent = t.getAttribute("data-lead");
      // 가로로 밀리는 탭 줄(모바일)에서 선택한 탭이 보이게
      if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: t.offsetLeft - 20, behavior: reduceMQ.matches ? "auto" : "smooth" });
    };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t); });
      t.addEventListener("keydown", function (e) {
        var k = e.key, n = null;
        if (k === "ArrowRight" || k === "ArrowDown") n = tabs[(i + 1) % tabs.length];
        else if (k === "ArrowLeft" || k === "ArrowUp") n = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (k === "Home") n = tabs[0]; else if (k === "End") n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); e.stopPropagation(); select(n, true); }
      });
    });
  });

  // ── 제품 카드 슬라이더(원익IPS 실측: 3초 자동·순환·좌우 버튼·막대 표시). 3초 간격은 IPS 그대로
  // 멈춤: 마우스 올림·키보드 포커스·일시정지 버튼·움직임 줄이기 설정·장면이 화면 밖·다른 분야 선택 시
  [].forEach.call(document.querySelectorAll(".pcard.multi"), function (card) {
    var slides = [].slice.call(card.querySelectorAll(".pslide")), dots = [].slice.call(card.querySelectorAll(".pdots button"));
    var n = slides.length, i = 0, hold = false, inView = false, paused = reduceMQ.matches, playBtn = card.querySelector(".pplay");
    var show = function (k, dir) {
      k = (k + n) % n; if (k === i) return;
      var a = slides[i], b = slides[k];
      if (!reduceMQ.matches) {
        a.style.transform = "translateX(" + (dir > 0 ? -40 : 40) + "px)";
        b.style.transition = "none"; b.style.transform = "translateX(" + (dir > 0 ? 40 : -40) + "px)";
        void b.offsetWidth; b.style.transition = ""; b.style.transform = "";
      }
      a.classList.remove("on"); b.classList.add("on");
      dots[i].removeAttribute("aria-current"); dots[k].setAttribute("aria-current", "true");
      i = k;
    };
    var syncPlay = function () { playBtn.querySelector("use").setAttribute("href", paused ? "#i-play" : "#i-pause"); playBtn.setAttribute("aria-label", paused ? "자동 넘김 재생" : "자동 넘김 일시정지"); };
    card.querySelector(".prev").addEventListener("click", function () { show(i - 1, -1); });
    card.querySelector(".next").addEventListener("click", function () { show(i + 1, 1); });
    dots.forEach(function (d, k) { d.addEventListener("click", function () { show(k, k > i ? 1 : -1); }); });
    playBtn.addEventListener("click", function () { paused = !paused; syncPlay(); });
    card.addEventListener("mouseenter", function () { hold = true; }); card.addEventListener("mouseleave", function () { hold = false; });
    card.addEventListener("focusin", function () { hold = true; }); card.addEventListener("focusout", function () { hold = false; });
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { inView = es[0].isIntersecting; }, { threshold: .6 }).observe(card);
    var sx = null;                                                   // 카드 위 가로 스와이프 = 이전/다음 (세로는 장면 이동에 양보)
    card.addEventListener("touchstart", function (e) { var p = e.touches[0]; sx = e.touches.length === 1 ? { x: p.clientX, y: p.clientY } : null; }, { passive: true });
    card.addEventListener("touchend", function (e) {
      if (!sx) return; var p = e.changedTouches[0], dx = p.clientX - sx.x, dy = p.clientY - sx.y; sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) show(dx < 0 ? i + 1 : i - 1, dx < 0 ? 1 : -1);
    });
    setInterval(function () { if (!paused && !hold && inView && !document.hidden && !card.closest("[hidden]")) show(i + 1, 1); }, 3000);
    syncPlay();
  });

  // ════════ 장면 단위 스크롤 ════════
  // 원칙: 문서는 그대로 두고(JS 실패 시 일반 스크롤), 입력(휠·트랙패드·터치·키)을 '장면 1개 이동'으로 바꿈.
  // 장면이 화면보다 길면(짧은 화면·확대) 장면 안을 끝까지 읽은 뒤, 새 입력부터 다음 장면으로 이동.
  var scenes = [].slice.call(document.querySelectorAll(".scene"));
  if (!scenes.length || !window.requestAnimationFrame) return;
  html.classList.add("paged");
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  var DUR = 820, QUIET = 170, WHEEL_MIN = 22, TOUCH_MIN = 48;
  var cur = 0, busy = false, animId = 0, innerTarget = null, innerRaf = 0, lastEnd = 0;
  var navList = document.querySelector(".scene-nav ol"), navBtns = [];
  var dur = function () { return reduceMQ.matches ? 0 : DUR; };
  var vh = function () { return innerHeight; };
  var maxY = function () { return Math.max(0, html.scrollHeight - vh()); };
  var topOf = function (el) { return Math.round(el.getBoundingClientRect().top + scrollY); };
  // 장면 i가 머물 수 있는 범위 [시작, 끝]. 마지막 장면은 푸터까지 포함
  var range = function (i) {
    var a = Math.min(topOf(scenes[i]), maxY());
    var b = i === scenes.length - 1 ? maxY() : Math.min(topOf(scenes[i + 1]) - vh(), maxY());
    return [a, Math.max(a, b)];
  };
  var indexAt = function (y) { var i = 0; for (var k = 0; k < scenes.length; k++) if (range(k)[0] <= y + 2) i = k; return i; };
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var enabled = function () {
    return !html.classList.contains("menu-open") && !header.classList.contains("open") &&
      !(window.visualViewport && visualViewport.scale > 1.01); // 핀치 확대 중에는 기본 스크롤
  };

  // 상태 표시: 현재 장면 버튼, 헤더/버튼 색, 주소(#장면), 등장 효과
  var mark = function (i) {
    cur = i;
    navBtns.forEach(function (b, k) { if (k === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    html.setAttribute("data-theme", scenes[i].getAttribute("data-theme") || "light");
    scenes[i].classList.add("seen");
    var hash = i === 0 ? location.pathname + location.search : "#" + scenes[i].id;
    if ((i === 0 ? "" : "#" + scenes[i].id) !== location.hash) history.replaceState(null, "", hash);
  };

  var stopInner = function () { cancelAnimationFrame(innerRaf); innerTarget = null; };
  // 장면 이동(한 번에 하나). end=true면 그 장면의 끝(긴 장면을 위로 거슬러 올라올 때)
  var go = function (i, opt) {
    opt = opt || {};
    i = clamp(i, 0, scenes.length - 1);
    var r = range(i), y1 = opt.y != null ? clamp(opt.y, r[0], r[1]) : (opt.end ? r[1] : r[0]);
    var y0 = scrollY, d = opt.dur != null ? opt.dur : dur(), id = ++animId;
    stopInner(); mark(i);
    if (Math.abs(y1 - y0) < 1 || d === 0) { scrollTo(0, y1); busy = false; lastEnd = performance.now(); return; }
    busy = true;
    var t0 = performance.now();
    (function step(now) {
      if (id !== animId) return;
      var t = Math.min(1, (now - t0) / d);
      scrollTo(0, y0 + (y1 - y0) * ease(t));
      if (t < 1) requestAnimationFrame(step); else { busy = false; lastEnd = performance.now(); }
    })(t0);
  };
  // 긴 장면 안에서 읽기 스크롤(부드럽게 따라감). 장면 범위를 벗어나지 않음 → 끝에서 멈춤
  var innerBy = function (dy) {
    var r = range(cur);
    if (innerTarget == null) innerTarget = scrollY;
    innerTarget = clamp(innerTarget + dy, r[0], r[1]);
    if (reduceMQ.matches) { scrollTo(0, innerTarget); innerTarget = null; return; }
    cancelAnimationFrame(innerRaf);
    (function step() {
      if (innerTarget == null) return;
      var y = scrollY, diff = innerTarget - y;
      if (Math.abs(diff) < .6) { scrollTo(0, innerTarget); innerTarget = null; return; }
      scrollTo(0, y + diff * .2); innerRaf = requestAnimationFrame(step);
    })();
  };
  // 방향 dir로 움직일 때: 장면 안에 더 읽을 내용이 있으면 'inner', 끝이면 'page'
  var modeFor = function (dir) {
    var r = range(cur), y = innerTarget != null ? innerTarget : scrollY;
    return (dir > 0 ? y < r[1] - 1 : y > r[0] + 1) ? "inner" : "page";
  };
  var page = function (dir) {
    if (dir > 0 && cur < scenes.length - 1) go(cur + 1);
    else if (dir < 0 && cur > 0) go(cur - 1, { end: true });
  };

  // 장면 이동 버튼
  scenes.forEach(function (s, i) {
    var li = document.createElement("li"), b = document.createElement("button");
    var no = String(i + 1).padStart(2, "0"), label = s.getAttribute("data-label");
    b.type = "button"; b.setAttribute("aria-label", no + " " + label + " 화면으로 이동");
    b.innerHTML = '<span class="t" aria-hidden="true">' + label + '</span><span class="n" aria-hidden="true"></span>';
    b.addEventListener("click", function () { go(i); });
    li.appendChild(b); navList.appendChild(li); navBtns.push(b);
  });

  // ── 휠·트랙패드: 한 제스처(이벤트 사이 간격 < QUIET, 같은 방향) = 한 번의 동작.
  // 트랙패드 관성은 같은 제스처로 묶여 무시. 관성 꼬리 중에 값이 다시 커지면 새 제스처로 판단.
  var g = { t: 0, dir: 0, acc: 0, mode: null, low: 0 };
  addEventListener("wheel", function (e) {
    if (e.ctrlKey || e.metaKey) return;                               // 확대(Ctrl/⌘+휠)는 가로채지 않음
    if (header.classList.contains("open")) { e.preventDefault(); return; } // PC 드롭다운 메뉴가 열린 동안 배경 정지
    if (!enabled()) return;                                           // 모바일 메뉴(자체 스크롤)·핀치 확대 중
    var unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? vh() : 1;
    var dy = e.deltaY * unit, dx = e.deltaX * unit;
    if (Math.abs(dx) > Math.abs(dy)) return;                          // 가로 스와이프는 그대로(가로 탭 줄 등)
    e.preventDefault();
    var now = performance.now(), dir = dy > 0 ? 1 : dy < 0 ? -1 : 0, ad = Math.abs(dy);
    if (!dir) return;
    // 관성은 값이 줄어들기만 함 → 관성 중 최저값보다 뚜렷이 커지면 새로 민 것(새 제스처)
    var fresh = now - g.t > QUIET || dir !== g.dir ||
      (g.mode === "done" && !busy && now - lastEnd > 240 && ad >= g.low + 14 && ad >= g.low * 2.5);
    g.t = now;
    if (fresh) g = { t: now, dir: dir, acc: 0, mode: null, low: ad };
    else if (g.mode === "done") g.low = Math.min(g.low, ad);
    if (busy || g.mode === "done") return;
    if (!g.mode) {
      g.acc += dy;
      if (Math.abs(g.acc) < WHEEL_MIN) return;                        // 아주 작은 흔들림 무시
      cur = indexAt(scrollY);
      g.mode = modeFor(dir);
      if (g.mode === "page") { g.mode = "done"; page(dir); return; }
      innerBy(g.acc); return;
    }
    innerBy(dy);                                                      // 긴 장면 안 읽기(끝에서 멈춤, 새 제스처로 넘어감)
  }, { passive: false });

  // ── 터치(모바일): 세로로 한 번 밀면 한 장면. 가로 움직임이 먼저면 가로 탭 줄에 양보
  var tch = null;
  addEventListener("touchstart", function (e) {
    if (!enabled() || e.touches.length !== 1) { tch = null; return; }
    var p = e.touches[0];
    tch = { x: p.clientX, y: p.clientY, y0: scrollY, lock: null, mode: null, ly: p.clientY, lt: performance.now(), v: 0 };
    stopInner();
  }, { passive: true });
  addEventListener("touchmove", function (e) {
    if (!tch) return;
    if (e.touches.length !== 1 || !enabled()) { tch = null; return; }
    var p = e.touches[0], dx = p.clientX - tch.x, dy = p.clientY - tch.y;
    if (!tch.lock) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      tch.lock = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (tch.lock === "y") { cur = indexAt(scrollY); tch.mode = busy ? "busy" : modeFor(dy < 0 ? 1 : -1); }
    }
    if (tch.lock === "x") return;
    e.preventDefault();
    if (tch.mode === "inner") {
      var r = range(cur), now = performance.now();
      scrollTo(0, clamp(tch.y0 - dy, r[0], r[1]));
      tch.v = (tch.ly - p.clientY) / Math.max(1, now - tch.lt); tch.ly = p.clientY; tch.lt = now;
    }
  }, { passive: false });
  addEventListener("touchend", function (e) {
    if (!tch || tch.lock !== "y") { tch = null; return; }
    var dy = (e.changedTouches[0] || {}).clientY - tch.y, m = tch.mode;
    if (m === "page" && Math.abs(dy) >= TOUCH_MIN && !busy) page(dy < 0 ? 1 : -1);
    else if (m === "inner" && Math.abs(tch.v) > .15) innerBy(tch.v * 260);   // 손을 뗀 뒤 짧은 관성(장면 범위 안에서만)
    tch = null;
  });
  addEventListener("touchcancel", function () { tch = null; });

  // ── 키보드: PageDown/PageUp, Space/Shift+Space, ↓/↑, Home/End. 입력·편집 영역과 버튼 위의 Space는 건드리지 않음
  var editable = function (el) { return el && el.closest && el.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"], .drawer'); };
  document.addEventListener("keydown", function (e) {
    if (e.defaultPrevented || !enabled() || e.altKey || e.ctrlKey || e.metaKey || editable(e.target)) return;
    var k = e.key, dir = 0, step = 0;
    if (k === "PageDown" || (k === " " && !e.shiftKey)) { dir = 1; step = vh() * .85; }
    else if (k === "PageUp" || (k === " " && e.shiftKey)) { dir = -1; step = vh() * .85; }
    else if (k === "ArrowDown") { dir = 1; step = 80; } else if (k === "ArrowUp") { dir = -1; step = 80; }
    else if (k === "Home") { e.preventDefault(); go(0); return; }
    else if (k === "End") { e.preventDefault(); go(scenes.length - 1, { end: true }); return; }
    else return;
    if (k === " " && e.target.closest && e.target.closest("button, summary, [role=button]")) return;
    e.preventDefault();
    if (busy) return;
    cur = indexAt(scrollY);
    if (modeFor(dir) === "inner") innerBy(dir * step); else page(dir);
  });

  // ── Tab 이동: 다른 장면의 요소로 초점이 가면 그 장면으로 이동(긴 장면은 요소가 보이는 위치로)
  document.addEventListener("focusin", function (e) {
    var s = e.target.closest && e.target.closest(".scene");
    if (!s) { if (e.target.closest && e.target.closest(".site-footer")) s = scenes[scenes.length - 1]; else return; }
    var i = scenes.indexOf(s), r = range(i);
    if (r[1] - r[0] < 2) { if (i !== cur || Math.abs(scrollY - r[0]) > 1) go(i, { dur: Math.min(dur(), 450) }); return; }
    // 긴 장면: 요소가 화면 안에 들어오는 가장 가까운 위치
    var b = e.target.getBoundingClientRect(), head = header.offsetHeight, y = scrollY;
    if (b.top < head + 8) y += b.top - head - 24; else if (b.bottom > vh() - 8) y += b.bottom - vh() + 24;
    go(i, { y: y, dur: Math.min(dur(), 300) });
  });

  // ── 페이지 안 링크(#장면): 해당 장면으로 이동
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute("href").slice(1), s = id ? document.getElementById(id) : null;
    if (!s || scenes.indexOf(s) < 0) return;
    e.preventDefault(); go(scenes.indexOf(s));
  });
  addEventListener("hashchange", function () { var s = document.getElementById(location.hash.slice(1)); if (s && scenes.indexOf(s) >= 0) go(scenes.indexOf(s)); });

  // ── 스크롤바 끌기·찾기 등 기본 스크롤로 장면 사이에 멈추면 가까운 장면 경계로 정착
  var settleT = 0;
  addEventListener("scroll", function () {
    if (busy || innerTarget != null || tch) return;
    clearTimeout(settleT);
    settleT = setTimeout(function () {
      if (busy || innerTarget != null || tch || !enabled()) return;
      var y = scrollY, i = indexAt(y), r = range(i);
      if (y >= r[0] - 1 && y <= r[1] + 1) { if (i !== cur) mark(i); return; }
      var nx = i + 1 < scenes.length ? range(i + 1)[0] : r[1];
      if (y - r[1] < nx - y) go(i, { end: true, dur: 300 }); else go(i + 1, { dur: 300 });
    }, 180);
  }, { passive: true });

  // ── 크기 변화(리사이즈·회전·모바일 주소창·확대): 현재 장면 기준으로 다시 맞춤
  var rzT = 0, lastW = innerWidth, lastH = innerHeight;
  var relayout = function () {
    clearTimeout(rzT);
    rzT = setTimeout(function () {
      if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 2) return;
      lastW = innerWidth; lastH = innerHeight;
      if (busy || !enabled()) return;
      var r = range(cur);
      if (scrollY < r[0] - 1 || scrollY > r[1] + 1) go(cur, { dur: 0 });
    }, 160);
  };
  addEventListener("resize", relayout);
  addEventListener("orientationchange", relayout);
  if (window.visualViewport) visualViewport.addEventListener("resize", relayout);

  // ── 시작 위치: 주소의 #장면(새로고침·장면 링크) 또는 첫 장면
  var start = function () {
    var s = location.hash && document.getElementById(location.hash.slice(1));
    var i = s && scenes.indexOf(s) >= 0 ? scenes.indexOf(s) : 0;
    go(i, { dur: 0 });
  };
  start();
  // 웹폰트·이미지로 높이가 바뀐 뒤 한 번 더 맞춤
  addEventListener("load", function () { if (!busy) go(cur, { y: cur ? range(cur)[0] : 0, dur: 0 }); });
  // 뒤로가기로 돌아온 경우(bfcache)
  addEventListener("pageshow", function (e) { if (e.persisted) { busy = false; tch = null; stopInner(); start(); } });
})();
