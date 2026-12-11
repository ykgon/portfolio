// updated: 2026-12-11
(() => {
  if (location.origin !== "https://ykgon.github.io" ||
      !["/portfolio/", "/portfolio/index.html"].includes(location.pathname)) return;

  const id = "G-B8D0KBF1SC";
  const key = "portfolio.analytics";
  const notice = document.getElementById("analytics-notice");
  const settings = document.getElementById("analytics-settings");
  const no = document.getElementById("analytics-no");
  const yes = document.getElementById("analytics-yes");
  let loaded = false;

  function start() {
    window["ga-disable-" + id] = false;
    if (loaded) return;
    loaded = true;

    // 配布用に決めた値だけを渡し、自由入力されたクエリやページ内リンクは含めない。
    const page = new URL("/portfolio/", location.origin);
    const params = new URLSearchParams(location.search);
    const allowed = {
      utm_source: ["application_form", "application", "linkedin", "portfolio_test"],
      utm_medium: ["referral", "email", "social", "test"],
      utm_campaign: ["job_search", "measurement_test"],
    };
    for (const [name, values] of Object.entries(allowed)) {
      if (values.includes(params.get(name))) page.searchParams.set(name, params.get(name));
    }
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag("consent", "default", {
      analytics_storage: "granted", ad_storage: "denied",
      ad_user_data: "denied", ad_personalization: "denied",
    });
    // このストリームはタグ読み込み時に自動でページ表示を送るため、先に送信内容を設定する。
    gtag("set", {
      page_title: "ポートフォリオ",
      page_location: page.href,
      page_referrer: /^https?:/.test(document.referrer) ? new URL(document.referrer).origin : "",
      cookie_prefix: "portfolio", cookie_path: "/portfolio/", cookie_domain: "none",
      allow_google_signals: false, allow_ad_personalization_signals: false,
      ...(page.searchParams.get("utm_campaign") === "measurement_test" && { debug_mode: true }),
    });
    gtag("js", new Date());
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    document.head.append(tag);
  }

  function apply(choice) {
    notice.hidden = choice === "yes" || choice === "no";
    settings.textContent = "アクセス解析の設定" + (notice.hidden ? (choice === "yes" ? "（許可中）" : "（停止中）") : "");
    if (choice === "yes") return start();
    window["ga-disable-" + id] = true;
    for (const item of document.cookie.split("; ")) {
      const name = item.split("=")[0];
      if (name.startsWith("portfolio_ga")) document.cookie = name + "=; Max-Age=0; Path=/portfolio/; Secure";
    }
  }

  function choose(choice) {
    try { localStorage.setItem(key, choice); } catch { /* 保存不可の場合はこのページだけに適用 */ }
    apply(choice);
  }

  settings.hidden = false;
  settings.addEventListener("click", () => { notice.hidden = false; no.focus(); });
  no.addEventListener("click", () => choose("no"));
  yes.addEventListener("click", () => choose("yes"));
  window.addEventListener("storage", e => { if (e.key === key || e.key === null) apply(e.newValue); });
  let saved;
  try { saved = localStorage.getItem(key); } catch { /* 保存済みの同意を確認できない場合は計測しない */ }
  apply(saved);
})();
