// 메인 새 컨셉 261130: 메뉴(기존 국문 메뉴 구조 유지), 헤더 상태, 첫 화면 영상, 등장 효과
(function () {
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

  var header = document.querySelector(".site-header");
  var gnb = header.querySelector(".gnb"), cols = header.querySelector(".mega .cols"), drawer = document.querySelector(".drawer");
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
  // 드롭다운 각 열을 위 메뉴 항목 아래에 정렬
  var align = function () {
    var items = gnb.children, base = cols.getBoundingClientRect().left;
    [].forEach.call(cols.children, function (ul, i) { var r = items[i].getBoundingClientRect(); ul.style.left = r.left - base + "px"; ul.style.width = r.width + "px"; });
  };
  var open = function () { align(); header.classList.add("open"); }, close = function () { header.classList.remove("open"); };
  gnb.addEventListener("mouseenter", open);
  header.addEventListener("mouseleave", close);
  header.addEventListener("focusin", function (e) { if (e.target.closest(".gnb, .mega")) open(); else close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { close(); drawer.classList.remove("open"); btn.setAttribute("aria-expanded", false); } });
  addEventListener("resize", function () { if (header.classList.contains("open")) align(); });
  var btn = header.querySelector(".menu-btn");
  btn.addEventListener("click", function () { var o = drawer.classList.toggle("open"); btn.setAttribute("aria-expanded", o); onScroll(); });
  var onScroll = function () { header.classList.toggle("solid", scrollY > 10 || drawer.classList.contains("open")); };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // 첫 화면 영상: 폭에 맞는 파일, 동작 줄이기 설정이면 정지 상태(포스터)로 시작, 정지/재생 버튼
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var v = document.querySelector(".hero-video"), vt = document.querySelector(".video-toggle");
  v.src = matchMedia("(max-width: 767px)").matches ? "assets/hero/hero-m.mp4" : "assets/hero/hero.mp4";
  // src를 스크립트로 넣으면 autoplay 속성만으로는 재생이 안 되는 브라우저가 있어 직접 재생
  if (reduce) { v.removeAttribute("autoplay"); v.pause(); } else { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
  var sync = function () { var p = v.paused; vt.querySelector("use").setAttribute("href", p ? "#i-play" : "#i-pause"); vt.setAttribute("aria-label", p ? "배경 영상 재생" : "배경 영상 일시정지"); };
  vt.addEventListener("click", function () { if (v.paused) v.play(); else v.pause(); });
  v.addEventListener("play", sync); v.addEventListener("pause", sync); sync();

  // 사업분야 패널: 마우스를 올리거나 키보드로 이동하면 그 패널이 펼쳐짐(PC). 모바일은 CSS로 세로 목록
  var acc = [].slice.call(document.querySelectorAll(".acc li"));
  acc.forEach(function (li) {
    var on = function () { acc.forEach(function (x) { x.classList.toggle("on", x === li); }); };
    li.addEventListener("mouseenter", on); li.addEventListener("focusin", on);
  });

  // 파트너 로고: 끊김 없이 흐르도록 같은 목록을 한 번 더 붙임(보조기기에는 숨김)
  var mq = document.querySelector(".marquee ul");
  [].forEach.call(mq.querySelectorAll("li"), function (li) { var c = li.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.querySelector("img").alt = ""; mq.appendChild(c); });

  // 등장 효과: 한 번만 살짝 올라오며 나타남
  var els = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) { [].forEach.call(els, function (e) { e.classList.add("in"); }); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
  [].forEach.call(els, function (e) { io.observe(e); });
})();
