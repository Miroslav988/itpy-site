import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";

// Runs against the production build (`npm test` builds first) served by `next start`.
const root = fileURLToPath(new URL("..", import.meta.url));
const port = 4100 + Math.floor(Math.random() * 800);
const origin = `http://127.0.0.1:${port}`;
let server;

before(async () => {
  const nextBin = fileURLToPath(new URL("../node_modules/next/dist/bin/next", import.meta.url));
  // BLOG_SYNC=off: the tests must not fetch the channel or write to content/blog.
  server = spawn(process.execPath, [nextBin, "start", "-p", String(port)], { cwd: root, stdio: "ignore", env: { ...process.env, BLOG_SYNC: "off" } });
  for (let attempt = 0; attempt < 150; attempt++) {
    try {
      await fetch(origin);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }
  throw new Error("next start did not respond");
});

after(() => server?.kill());

function request(path, headers = {}) {
  return fetch(`${origin}${path}`, { headers: { accept: "text/html", ...headers }, redirect: "manual" });
}

test("server-renders the home page with every section", async () => {
  const response = await request("/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<html lang="ru"/);
  assert.match(html, /<title>Подготовка к ЕГЭ по информатике — Илья Андрианов · ITPY<\/title>/);
  for (const id of ["formats", "route", "reviews", "about", "environment", "trial", "faq", "contacts"]) {
    assert.match(html, new RegExp(`id="${id}"`), `missing #${id}`);
  }
  assert.match(html, /href="https:\/\/planerka\.app\/ilandroxy\/first-lesson"/);
});

test("home page follows the spec's content rules", async () => {
  const html = await (await request("/")).text();
  assert.doesNotMatch(html, /ОГЭ/, "ОГЭ is out of the main offer");
  assert.doesNotMatch(html, />\s*999\s*</, "no placeholder figures");
  // The FAQ is Ilia's approved text («90+ … возможно, но балл зависит от ученика»); elsewhere no such claim.
  const outsideFaq = html.replace(/<script[^>]*>.*?<\/script>/gs, "").replace(/id="faq".*?id="trial"/s, "");
  assert.doesNotMatch(outsideFaq, /90\+/, "no unconfirmed 90+ claim");
  assert.equal((html.match(/class="faq-question"/g) ?? []).length, 30, "all 30 FAQ answers are in the HTML");
  assert.doesNotMatch(html, /[Нн]абор (на [^<]* )?открыт/, "no permanent «набор открыт»");
  assert.match(html, /Парные занятия/);
  assert.match(html, /Вебинары/);
  assert.match(html, /2 000 ₽/);
  // Platforms are named generically: «видеосвязь», «канал», «видеоблог».
  assert.doesNotMatch(html.replace(/https?:\/\/\S+?"/g, '"'), /Zoom|Telegram|Телеграм|YouTube/i, "no platform names");
});

test("server-renders the course catalog with Stepik links", async () => {
  const response = await request("/courses");
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /<title>Курсы по Python и ЕГЭ на Stepik — ITPY<\/title>/);
  assert.match(html, /Каталог на Stepik/);
  assert.match(html, /скоро на Stepik/, "paid cards say where they will be sold");
  // Courses not on Stepik yet are shown with «Позже» instead of a link.
  const soon = html.match(/<article[^>]*aria-labelledby="task-27-title"[\s\S]*?<\/article>/)?.[0] ?? "";
  assert.match(soon, /Курс по заданию 27/);
  assert.match(soon, /aria-disabled="true">Позже</);
  assert.doesNotMatch(soon, /href="https:\/\/stepik/);
  // Within a category the cards go from the cheapest to the dearest.
  const order = (titles) => titles.map((title) => html.indexOf(`>${title}</h3>`));
  for (const titles of [["Курс по заданию 23", "Курс по заданию 24", "Вторая часть ЕГЭ"], ["Старт в ЕГЭ", "Первая часть ЕГЭ", "Полный курс ЕГЭ"]]) {
    const positions = order(titles);
    assert.ok(positions.every((position, i) => position > 0 && (i === 0 || position > positions[i - 1])), titles.join(" < "));
  }
  for (const courseId of [203477, 122969, 282248]) {
    assert.match(html, new RegExp(`https://stepik\\.org/course/${courseId}/info`));
  }
});

test("renders the blog index and every imported article", async () => {
  const index = await request("/blog");
  assert.equal(index.status, 200);
  const html = await index.text();
  assert.match(html, /<title>Блог о ЕГЭ по информатике — ITPY<\/title>/);
  assert.match(html, /<a[^>]*aria-current="page"[^>]*><span class="nav-label">Блог</);

  const blogDir = new URL("../content/blog/posts/", import.meta.url);
  for (const file of (await readdir(blogDir)).filter((name) => name.endsWith(".json"))) {
    const post = JSON.parse(await readFile(new URL(file, blogDir), "utf8"));
    const page = await request(`/blog/${post.slug}`);
    // Reposts and videos have no page: video cards open the video itself.
    if (post.hidden || post.rubric === "video") {
      assert.equal(page.status, 404, `no page for ${post.slug}`);
      continue;
    }
    assert.equal(page.status, 200, post.slug);
    const article = await page.text();
    assert.match(article, /<h1 id="post-title">/, post.slug);
    assert.doesNotMatch(article, /[Тт]елеграм|Telegram|подписывайтесь/, `channel promo in ${post.slug}`);
  }

  assert.equal((await request("/blog/no-such-article")).status, 404);
});

test("shows each channel rubric with its own cards and serves post pictures", async () => {
  for (const [rubric, cardClass] of [["breakdown", "post-band-breakdown"], ["python", "post-band-python"], ["useful", "post-band-useful"], ["video", "post-band-video"]]) {
    const html = await (await request(`/blog?rubric=${rubric}`)).text();
    assert.match(html, new RegExp(`class="[^"]*${cardClass}`), rubric);
    assert.match(html, /<a[^>]*aria-current="page"[^>]*>/, rubric);
  }
  const breakdowns = await (await request("/blog?rubric=breakdown")).text();
  assert.match(breakdowns, /aria-label="Номер задания ЕГЭ"/);
  // «Показать ещё» opens the next page with the earlier cards still above.
  const firstPage = (breakdowns.match(/class="post-card /g) ?? []).length;
  const secondPage = await (await request("/blog?rubric=breakdown&page=2")).text();
  assert.equal((secondPage.match(/class="post-card /g) ?? []).length, firstPage * 2);
  assert.match(secondPage, /<li id="more">/);
  assert.match(secondPage, /noindex/);
  // A rubric without posts gets no tab.
  assert.doesNotMatch(breakdowns, /rubric=news/);

  // Phones get a bar with two dropdowns that shows the current choice.
  const task = await (await request("/blog?task=5")).text();
  assert.match(task, /<details class="blog-pick" name="blog-filter"><summary>[\s\S]*?class="blog-pick-value">Разборы ЕГЭ</);
  assert.match(task, /class="blog-pick-value">№ 5</);
  assert.match(task, /class="blog-pick-panel blog-pick-tasks"[^]*?<a (?=[^>]*aria-current="page")(?=[^>]*href="\/blog\?task=5")/);
  assert.doesNotMatch(await (await request("/blog?rubric=python")).text(), /blog-pick-tasks/, "no task numbers outside breakdowns");

  const blogDir = new URL("../content/blog/media/", import.meta.url);
  const [picture] = (await readdir(blogDir)).filter((name) => name.endsWith(".jpg"));
  const response = await request(`/blog-media/${picture}`);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "image/jpeg");
  assert.equal((await request("/blog-media/..%2Fstate.json")).status, 404);
});

test("serves robots.txt and sitemap.xml for the request host", async () => {
  const forwarded = { "x-forwarded-host": "itpy.example", "x-forwarded-proto": "https" };

  const robots = await request("/robots.txt", forwarded);
  assert.equal(robots.status, 200);
  assert.match(await robots.text(), /Sitemap: https:\/\/itpy\.example\/sitemap\.xml/);

  const sitemap = await request("/sitemap.xml", forwarded);
  assert.equal(sitemap.status, 200);
  assert.match(await sitemap.text(), /<loc>https:\/\/itpy\.example\/courses<\/loc>/);
});

function jsonLd(html) {
  const match = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
  assert.ok(match, "JSON-LD is missing");
  return JSON.parse(match[1])["@graph"];
}

test("describes pages to search engines with canonical URLs and JSON-LD", async () => {
  const forwarded = { "x-forwarded-host": "itpy.example", "x-forwarded-proto": "https" };

  const home = await (await request("/", forwarded)).text();
  assert.match(home, /<link rel="canonical" href="https:\/\/itpy\.example"/);
  const homeTypes = jsonLd(home).map((node) => node["@type"]);
  for (const type of ["WebSite", "Person", "Service", "FAQPage"]) assert.ok(homeTypes.includes(type), `missing ${type}`);
  assert.ok(!home.includes("aggregateRating"), "no ratings the site cannot back up");

  const courses = await (await request("/courses", forwarded)).text();
  assert.equal(jsonLd(courses).find((node) => node["@type"] === "ItemList").itemListElement.length, 3);

  const blog = await (await request("/blog?task=5", forwarded)).text();
  assert.match(blog, /<title>Задание 5 ЕГЭ по информатике/);
  assert.match(blog, /rel="canonical" href="https:\/\/itpy\.example\/blog\?task=5"/);
  assert.match(await (await request("/blog?task=99", forwarded)).text(), /noindex/);

  const sitemap = await (await request("/sitemap.xml", forwarded)).text();
  assert.match(sitemap, /<loc>https:\/\/itpy\.example\/blog\?task=5<\/loc>/);
  const slug = sitemap.match(/\/blog\/([a-z0-9-]+)<\/loc>/)[1];
  const article = await (await request(`/blog/${slug}`, forwarded)).text();
  assert.equal(jsonLd(article).find((node) => node["@type"] === "TechArticle").url, `https://itpy.example/blog/${slug}`);
});

test("answers unknown addresses with a real 404 page that is not indexed", async () => {
  for (const path of ["/no-such-page", "/blog/no-such-article", "/courses/no-such-course"]) {
    const response = await request(path);
    assert.equal(response.status, 404, path);
    const html = await response.text();
    assert.match(html, /Страница не найдена — ITPY/, path);
    assert.match(html, /<meta name="robots" content="noindex/, path);
    assert.doesNotMatch(html, /rel="canonical"/, path);
  }
});

test("publishes the legal documents and links them from every page", async () => {
  const pages = {
    "/offer": [/Публичная оферта/, /Редакция от 20 ноября 2026 г\./, /2 000 рублей за одно Занятие/, /ОГРНИП 324547600178946/, /MAX: \+7 913 468-35-34/],
    "/privacy": [/Политика обработки персональных данных/, /Дата публикации: 20 ноября 2026 г\./, /3\.4\. Файлы cookie и аналитика сайта/, /href="mailto:ilyand98@mail\.ru"/],
    "/consent": [/Согласие на обработку персональных данных/, /<li>фамилия, имя, отчество;<\/li>/, /<a href="\/privacy">https:\/\/itpy\.online\/privacy<\/a>/],
  };
  for (const [path, patterns] of Object.entries(pages)) {
    const response = await request(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    for (const pattern of patterns) assert.match(html, pattern, `${path}: ${pattern}`);
    assert.doesNotMatch(html, /Мессенждер|Платёжные реквизиты:/, path);
  }

  const home = await (await request("/")).text();
  for (const path of ["/offer", "/privacy", "/consent"]) assert.match(home, new RegExp(`href="${path}"`), `footer links ${path}`);
  assert.match(home, /ИП Андрианов Илья Алексеевич · ИНН 540822174104 · ОГРНИП 324547600178946/, "footer shows the details");
  assert.equal((await request("/booking-consent")).status, 404, "the booking consent lives in Planerka");
  // The path to a request: the hero and the webinars card lead to the trial lesson block; there the
  // test is a separate site, and the request goes to Ilia.
  assert.match(home, /<a class="btn btn-ink btn-lg hero-lesson" href="#posts">/, "the hero leads to the lesson block");
  assert.match(home, /<a class="btn btn-outline btn-wide" href="#posts">Получить пробный урок/, "the webinars card leads to the lesson block");
  assert.match(home, /href="https:\/\/itpy-proftest\.vercel\.app\/"[^>]*>Пройти тест/, "the test button opens the test");
  assert.match(home, /class="lesson-note"[^]*?href="https:\/\/t\.me\/m\/N-TJ7vSRZmIy"[^>]*>Оставить заявку/, "the request goes to Ilia, question typed");
  assert.match(home, /<a href="\/diplomas">Дипломы и\sсертификаты<\/a>/, "the footer leads to the diplomas page");
  // Seven documents, each card opens its PDF and shows its first page.
  const diplomas = await (await request("/diplomas")).text();
  assert.match(diplomas, /<h1 id="diplomas-title">Дипломы и сертификаты<\/h1>/);
  assert.match(diplomas, /<link rel="canonical" href="[^"]*\/diplomas"/);
  const files = [...diplomas.matchAll(/<h3><a href="(\/docs\/[a-z0-9-]+\.pdf)"/g)].map((match) => match[1]);
  assert.equal(files.length, 7, "seven documents");
  assert.match(diplomas, /Подготовка обучающихся к ЕГЭ по информатике<\/a><\/h3><p class="diploma-meta">Фоксфорд · 2023 · 72 часа/);
  for (const file of files) {
    const response = await request(file);
    assert.equal(response.status, 200, file);
    assert.equal(response.headers.get("content-type"), "application/pdf", file);
  }
  for (const [, src] of diplomas.matchAll(/<img src="(\/media\/diplomas\/[a-z0-9-]+\.webp)"/g)) assert.equal((await request(src)).status, 200, src);
  assert.match(home, /href="\/docs\/vypiska-egrip\.pdf"[^>]*>Работаю как ИП ↗/, "«Работаю как ИП» opens the register extract");
  const extract = await request("/docs/vypiska-egrip.pdf");
  assert.equal(extract.status, 200);
  assert.equal(extract.headers.get("content-type"), "application/pdf");
  assert.match(home, /<img class="hero-photo" src="\/media\/teacher-hero\.webp"/, "the new photo on the first screen");
  assert.doesNotMatch(home, /cookie-banner|Настройки cookie/, "no cookie banner without an analytics counter");
  const environment = home.match(/id="environment".*?id="posts"/s)[0];
  assert.doesNotMatch(environment, /class="check"/, "the platform cards have no bullets");

  const sitemap = await (await request("/sitemap.xml")).text();
  assert.match(sitemap, /\/offer<\/loc>/);
});

test("serves llms.txt and lets AI crawlers in", async () => {
  const forwarded = { "x-forwarded-host": "itpy.example", "x-forwarded-proto": "https" };

  const index = await request("/llms.txt", forwarded);
  assert.equal(index.status, 200);
  assert.match(index.headers.get("content-type") ?? "", /^text\/plain/);
  const text = await index.text();
  assert.match(text, /^# ITPY/);
  assert.match(text, /https:\/\/itpy\.example\/llms-full\.txt/);
  assert.match(text, /2 000 ₽/);

  const full = await (await request("/llms-full.txt", forwarded)).text();
  assert.match(full, /## Частые вопросы/);
  assert.match(full, /https:\/\/itpy\.example\/blog\//);

  const robots = await (await request("/robots.txt", forwarded)).text();
  for (const bot of ["GPTBot", "ClaudeBot", "PerplexityBot"]) assert.match(robots, new RegExp(`User-Agent: ${bot}`));
});

test("rejects reviews for courses outside the allowlist", async () => {
  const response = await request("/api/course-reviews?course=1");
  assert.equal(response.status, 400);
});

test("the link preview image has an address that changes with the picture", async () => {
  const html = await (await request("/")).text();
  const url = html.match(/<meta property="og:image" content="https?:\/\/[^/"]+(\/_next\/static\/media\/og\.[^"]+\.png)"/)?.[1];
  assert.ok(url, "og:image points to the hashed file");
  const image = await request(url);
  assert.equal(image.status, 200);
  assert.equal(image.headers.get("content-type"), "image/png");
});

test("photos are light and cached for a week", async () => {
  const html = await (await request("/")).text();
  assert.match(html, /<img src="\/media\/teacher-avatar-small\.webp"/, "the header circle uses the small avatar");
  assert.match(html, /<img src="\/media\/teacher-avatar\.webp"[^>]*loading="lazy"/, "the big photo waits for its dialog");
  for (const path of ["/media/teacher-cutout.webp", "/reviews/thumbs/review-01.webp"]) {
    const response = await request(path);
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get("cache-control"), "public, max-age=604800", path);
  }
});
