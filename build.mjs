// Turns src/posts/*.md into the pages of damaera.com. Run: npm run build
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { marked } from "marked";

const SITE = "https://damaera.com";
// A project without a url shows "Coming soon" and is not a link.
const PROJECTS = [
  { name: "hex", url: "https://hex.sh", art: "wormhole", ratio: "577/427", text: "A programming language with ReScript syntax. Compiles to native binaries, no garbage collector." },
  { name: "small.email", url: "https://small.email", art: "globe", ratio: "566/553", text: "Email on your own domain, for creators and small brands." },
  { name: "mcpinstant", art: "dipole", ratio: "633/510", text: "Turns an OpenAPI spec into a guarded MCP server, so AI agents can use your API safely." },
  { name: "jsontrail", art: "contour", ratio: "923/395", text: "Post any JSON event, query it, turn it into a dashboard.", hand: true },
];
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const day = (d) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// A post is a Markdown file named YYYY-MM-DD-some-title.md: "# Title", one summary paragraph, then the text.
const posts = readdirSync("src/posts").filter((f) => f.endsWith(".md")).sort().reverse().map((file) => {
  const name = file.match(/^(\d{4}-\d\d-\d\d)-([a-z0-9-]+)\.md$/);
  const text = readFileSync(`src/posts/${file}`, "utf8").match(/^# (.+)\n+([^\n]+)\n+([\s\S]+)$/);
  if (!name || !text) throw new Error(`${file}: needs a YYYY-MM-DD-title.md name, a "# Title", a one-line summary and some text`);
  return { date: name[1], path: `/blog/${name[2]}/`, title: text[1], summary: text[2], html: marked.parse(text[3]) };
});
// With no posts, the blog, its links and the RSS feed are left out.
const hasBlog = posts.length > 0;

const page = ({ title, description, path, type = "website", body, here = "", head = "" }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#ffffff">
${path ? `<link rel="canonical" href="${SITE}${path}">
<meta property="og:url" content="${SITE}${path}">` : `<meta name="robots" content="noindex">`}
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${SITE}/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.png" type="image/png">
${hasBlog ? `<link rel="alternate" type="application/rss+xml" title="Damaera" href="/feed.xml">
` : ""}<link rel="stylesheet" href="/style.css">
${head}<script>document.documentElement.classList.add("js")</script>
<script src="/motion.js" type="module"></script>
</head>
<body>
<canvas id="stage" aria-hidden="true"></canvas>
<header class="bar">
  <a class="name" href="/">Damaera</a>
  <nav id="menu" aria-label="Main">
    <a href="/#projects">Projects</a>
${hasBlog ? `    <a href="/blog/"${here === "blog" ? ' aria-current="page"' : ""}>Blog</a>
` : ""}    <a href="/about/"${here === "about" ? ' aria-current="page"' : ""}>About</a>
    <a href="https://github.com/damaera">GitHub</a>
  </nav>
  <button id="motion" class="icon" type="button" aria-label="Pause motion" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path class="pause" d="M5 4h5v16H5zM14 4h5v16h-5z"/><path class="play" d="M6 3l15 9-15 9z"/></svg></button>
  <button id="burger" class="icon" type="button" aria-label="Menu" aria-controls="menu" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="lines" d="M2 5h20v3H2zM2 11h20v3H2zM2 17h20v3H2z"/><path class="close" d="M4.9 2.8 12 9.9l7.1-7.1 2.1 2.1-7.1 7.1 7.1 7.1-2.1 2.1-7.1-7.1-7.1 7.1-2.1-2.1L9.9 12 2.8 4.9z"/></svg></button>
</header>
${body}
<footer>
  <div class="cols">
    <a class="mark" href="/">Damaera</a>
    <nav aria-label="Projects"><b>Projects</b>${PROJECTS.map((p) => p.url ? `<a href="${p.url}">${p.name}</a>` : `<span>${p.name}</span>`).join("")}</nav>
${hasBlog ? `    <nav aria-label="Writing"><b>Writing</b><a href="/blog/">Blog</a><a href="/feed.xml">RSS</a></nav>
` : ""}    <nav aria-label="More"><b>More</b><a href="/about/">About</a><a href="https://github.com/damaera">GitHub</a></nav>
  </div>
  <p>© ${new Date().getFullYear()} Damaera. Artwork by <a href="https://sickagain.gumroad.com/">Sick Again</a>. Iron hand of Götz von Berlichingen, engraved by Carl Lang. Engraving and steel mill photograph are in the public domain.</p>
</footer>
</body>
</html>
`;

const home = `<div class="hero">
  <picture>
    <source type="image/avif" srcset="/img/iron-hand-540.avif 540w, /img/iron-hand-800.avif 800w" sizes="(max-width: 760px) 26vh, 37vh">
    <img class="iron" src="/img/iron-hand.webp" alt="Engraving of a jointed iron prosthetic hand" width="1081" height="1721" fetchpriority="high">
  </picture>
  <div class="strip" aria-hidden="true"></div>
  <h1>
    <span class="sr">Full Metal Engineer, Full Metal Developer. Software and AI.</span>
    <span class="small" aria-hidden="true"><span>Full</span> <span>Metal</span> <span class="swap"><b class="e">Software</b><b class="d">AI</b></span></span>
    <span class="big" aria-hidden="true"><b class="e">Engineer</b><b class="d">Developer</b></span>
  </h1>
</div>

<main id="projects">
  <h2 class="sr">Building now</h2>
  <ul class="projects">
${PROJECTS.map((p) => `    <li>${p.hand ? `
      <i class="art deco" style="--src:url(/img/hand.webp);aspect-ratio:508/321" aria-hidden="true"></i>` : ""}
      ${p.url ? `<a href="${p.url}">` : ""}<i class="art plate" style="--src:url(/img/${p.art}.webp);aspect-ratio:${p.ratio}" aria-hidden="true"></i>
      <h3>${p.name}</h3>${p.url ? "</a>" : ""}
      <p>${esc(p.text)}</p>${p.url ? "" : `
      <p class="soon">Coming soon</p>`}
    </li>`).join("\n")}
  </ul>
</main>`;

const blog = `<main class="page">
  <h1>Blog</h1>
  <ul class="posts">
${posts.map((p) => `    <li><a href="${p.path}"><time datetime="${p.date}">${day(p.date)}</time><h2>${esc(p.title)}</h2><p>${esc(p.summary)}</p></a></li>`).join("\n")}
  </ul>
</main>`;

const about = `<main class="page">
  <article>
    <h1>Damaera</h1>
    <p class="fullname">Lutfi Mukti Damaera</p>
    <p class="lead">I have spent more than 10 years in software engineering.</p>
    <h2>Building now</h2>
    <ul>
${PROJECTS.map((p) => `      <li>${p.url ? `<a href="${p.url}">${p.name}</a>` : `<b>${p.name}</b>, coming soon`}. ${esc(p.text)}</li>`).join("\n")}
    </ul>
    <h2>Find me</h2>
    <p>My code is on <a href="https://github.com/damaera">GitHub</a>.</p>
  </article>
</main>`;
// Tells search engines who this site is about.
const person = `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "ProfilePage", mainEntity: { "@type": "Person", name: "Lutfi Mukti Damaera", alternateName: ["Damaera", "Lutfi Damaera"], jobTitle: "Software Engineer", url: `${SITE}/`, sameAs: ["https://github.com/damaera"] } })}</script>\n`;

const save = (path, text) => { mkdirSync(`.${path}`, { recursive: true }); writeFileSync(`.${path}index.html`, text); };
rmSync("blog", { recursive: true, force: true });
rmSync("feed.xml", { force: true });
save("/", page({ title: "Damaera, full metal engineer and developer", description: `Damaera is a software engineer building ${PROJECTS.map((p) => p.name).join(", ").replace(/, ([^,]+)$/, " and $1")}.`, path: "/", body: home }));
save("/about/", page({ title: "Damaera (Lutfi Mukti Damaera), software engineer", description: "Lutfi Mukti Damaera, known as Damaera, is a software engineer with more than 10 years of experience.", path: "/about/", body: about, here: "about", head: person }));
if (hasBlog) save("/blog/", page({ title: "Blog, Damaera", description: "Notes on the things I am building.", path: "/blog/", body: blog, here: "blog" }));
for (const p of posts) save(p.path, page({ title: `${p.title}, Damaera`, description: p.summary, path: p.path, type: "article", here: "blog", body: `<main class="page">
  <article>
    <time datetime="${p.date}">${day(p.date)}</time>
    <h1>${esc(p.title)}</h1>
    <p class="lead">${esc(p.summary)}</p>
${p.html}  </article>
  <p class="back"><a href="/blog/">All posts</a></p>
</main>` }));
writeFileSync("404.html", page({ title: "Not found, Damaera", description: "This page does not exist.", body: `<main class="page"><h1>Not found</h1><p class="lead">This page does not exist. <a href="/">Go home</a>${hasBlog ? ` or <a href="/blog/">read the blog</a>` : ""}.</p></main>` }));
if (hasBlog) writeFileSync("feed.xml", `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0"><channel><title>Damaera</title><link>${SITE}/blog/</link><description>Notes on the things I am building.</description>
${posts.map((p) => `<item><title>${esc(p.title)}</title><link>${SITE}${p.path}</link><guid>${SITE}${p.path}</guid><pubDate>${new Date(`${p.date}T00:00:00Z`).toUTCString()}</pubDate><description>${esc(p.summary)}</description></item>`).join("\n")}
</channel></rss>
`);
const paths = ["/", "/about/", ...(hasBlog ? ["/blog/", ...posts.map((p) => p.path)] : [])];
writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="utf-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `<url><loc>${SITE}${p}</loc></url>`).join("\n")}
</urlset>
`);
writeFileSync("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`Built the home page, the about page and ${posts.length} post(s).`);
