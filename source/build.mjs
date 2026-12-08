#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, "site");
const check = process.argv.includes("--check");
const SITE = "https://security.bobine.fit";
const FP = readFileSync(join(root, "fingerprint.txt"), "utf8").trim().replace(/(.{4})(?!$)/g, "$1 ");
const ADVISORY = "https://github.com/FantasmaGlad/Bobine/security/advisories/new";
const POLICY = "https://github.com/FantasmaGlad/Bobine/blob/main/docs/SECURITY.md";
const KEY = { identity: "Bobine Security <security@bobine.fit>", algorithms: "Ed25519, Curve25519", expires: "2028-10-06" };
const FETCH = "gpg --locate-keys security@bobine.fit\ngpg --fingerprint security@bobine.fit";
const ENCRYPT = "gpg --armor --encrypt --recipient security@bobine.fit report.txt";
const SITES = [
  ["bobine.fit", "https://bobine.fit"],
  ["packages.bobine.fit", "https://packages.bobine.fit"],
  ["docs.bobine.fit", "https://docs.bobine.fit"],
];
const SOURCE = "https://github.com/FantasmaGlad/Bobine";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const pre = (s) => `<pre><code>${esc(s)}</code></pre>`;

const T = {
  en: {
    path: "/", other: "/fr/", otherLabel: "Français", colon: ": ",
    title: "Bobine security",
    description: "Report a Bobine vulnerability privately: OpenPGP key, fingerprint and signed security.txt.",
    lead: "Report vulnerabilities in the Bobine software, its website or its signed package repositories privately. Encrypt the report with the key below.",
    key: "Key", identity: "Identity", fingerprint: "Fingerprint", algorithms: "Algorithms", expires: "Expires", files: "Files",
    report: "Report",
    step1: "1. Fetch the key and check its fingerprint against the one above:",
    step2: "2. Encrypt the report. Attach your own public key to get an encrypted reply:",
    step3: `3. Send the encrypted file to <a href="mailto:security@bobine.fit">security@bobine.fit</a>, or open a <a href="${ADVISORY}">private GitHub report</a>.`,
    policy: `Full policy: <a href="${POLICY}">SECURITY.md</a>.`,
    history: "History", sites: "Related sites", source: "Source code",
    events: [
      ["2026-10-08", "This site published."],
      ["2026-10-07", "Current key put into service."],
    ],
  },
  fr: {
    path: "/fr/", other: "/", otherLabel: "English", colon: " : ",
    title: "Sécurité de Bobine",
    description: "Signaler en privé une vulnérabilité de Bobine : clé OpenPGP, empreinte et security.txt signé.",
    lead: "Signalez en privé les failles du logiciel Bobine, de son site ou de ses dépôts de paquets signés. Chiffrez le rapport avec la clé ci-dessous.",
    key: "Clé", identity: "Identité", fingerprint: "Empreinte", algorithms: "Algorithmes", expires: "Expiration", files: "Fichiers",
    report: "Signaler",
    step1: "1. Récupérez la clé et comparez son empreinte avec celle ci-dessus :",
    step2: "2. Chiffrez le rapport. Joignez votre propre clé publique pour recevoir une réponse chiffrée :",
    step3: `3. Envoyez le fichier chiffré à <a href="mailto:security@bobine.fit">security@bobine.fit</a>, ou ouvrez un <a href="${ADVISORY}">signalement privé sur GitHub</a>.`,
    policy: `Politique complète : <a href="${POLICY}">SECURITY.md</a>.`,
    history: "Historique", sites: "Sites liés", source: "Code source",
    events: [
      ["2026-10-08", "Publication de ce site."],
      ["2026-10-07", "Mise en service de la clé actuelle."],
    ],
  },
};

function page(lang) {
  const t = T[lang];
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.description)}">
<link rel="canonical" href="${SITE}${t.path}">
<link rel="alternate" hreflang="en" href="${SITE}/">
<link rel="alternate" hreflang="fr" href="${SITE}/fr/">
<link rel="alternate" hreflang="x-default" href="${SITE}/">
<link rel="icon" href="/favicon.ico">
<link rel="stylesheet" href="/assets/site.css">
<script src="/assets/copy.js" defer></script>
</head>
<body>
<main>
<header>
<h1>${esc(t.title)}</h1>
<p class="lead">${esc(t.lead)}</p>
</header>
<section>
<h2>${t.key}</h2>
<dl>
<dt>${t.identity}</dt><dd>${esc(KEY.identity)}</dd>
<dt>${t.fingerprint}</dt><dd><code>${FP}</code></dd>
<dt>${t.algorithms}</dt><dd>${KEY.algorithms}</dd>
<dt>${t.expires}</dt><dd>${KEY.expires}</dd>
<dt>${t.files}</dt><dd><a href="/security.asc">security.asc</a> · <a href="/.well-known/security.txt">security.txt</a></dd>
</dl>
</section>
<section>
<h2>${t.report}</h2>
<p>${esc(t.step1)}</p>
${pre(FETCH)}
<p>${esc(t.step2)}</p>
${pre(ENCRYPT)}
<p>${t.step3}</p>
<p>${t.policy}</p>
</section>
<section>
<h2>${t.history}</h2>
<ul>
${t.events.map(([d, e]) => `<li>${d}${t.colon}${esc(e)}</li>`).join("\n")}
</ul>
</section>
</main>
<footer>
<p><a href="https://bobine.fit">bobine.fit</a> · <a href="https://packages.bobine.fit">packages</a> · <a href="https://github.com/FantasmaGlad/Bobine">GitHub</a> · <a href="${t.other}">${t.otherLabel}</a></p>
</footer>
</body>
</html>
`;
}

function notFound() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>404 · security.bobine.fit</title>
<meta name="robots" content="noindex">
<link rel="icon" href="/favicon.ico">
<link rel="stylesheet" href="/assets/site.css">
</head>
<body>
<main>
<h1>404</h1>
<p>Page introuvable. Page not found.</p>
</main>
<footer>
<p><a href="https://bobine.fit">bobine.fit</a> · <a href="https://packages.bobine.fit">packages</a> · <a href="https://github.com/FantasmaGlad/Bobine">GitHub</a> · <a href="/">security</a></p>
</footer>
</body>
</html>
`;
}

const markdown = (html) => html.replace(/<a href="([^"]+)">([^<]+)<\/a>/g, "[$2]($1)");
const fence = (code) => ["```", code, "```"];

function llms(lang) {
  const t = T[lang];
  const other = lang === "en" ? "/fr/llms.txt" : "/llms.txt";
  return [
    `# ${t.title}`, "", `> ${t.lead}`, "",
    `${t.otherLabel}${t.colon}${SITE}${other}`, "",
    `## ${t.key}`, "",
    `- ${t.identity}${t.colon}${KEY.identity}`,
    `- ${t.fingerprint}${t.colon}\`${FP}\``,
    `- ${t.algorithms}${t.colon}${KEY.algorithms}`,
    `- ${t.expires}${t.colon}${KEY.expires}`,
    `- ${t.files}${t.colon}[security.asc](${SITE}/security.asc), [security.txt](${SITE}/.well-known/security.txt)`,
    "", `## ${t.report}`, "",
    t.step1, "", ...fence(FETCH), "", t.step2, "", ...fence(ENCRYPT), "",
    markdown(t.step3), "", markdown(t.policy), "",
    `## ${t.history}`, "",
    ...t.events.map(([d, e]) => `- ${d}${t.colon}${e}`),
    "", `## ${t.sites}`, "",
    ...SITES.map(([name, url]) => `- [${name}](${url}), [llms.txt](${url}/llms.txt)`),
    `- [${t.source}](${SOURCE})`,
  ].join("\n") + "\n";
}

function sitemap() {
  const updated = T.en.events.map(([d]) => d).sort().at(-1);
  const alternates = ["en", "fr"].map((lang) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${SITE}${T[lang].path}"/>`)
    .concat(`    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/"/>`);
  const urls = ["en", "fr"].map((lang) => [
    "  <url>", `    <loc>${SITE}${T[lang].path}</loc>`, ...alternates, `    <lastmod>${updated}</lastmod>`, "  </url>",
  ].join("\n"));
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;
}

const files = {
  "index.html": page("en"),
  "fr/index.html": page("fr"),
  "llms.txt": llms("en"),
  "fr/llms.txt": llms("fr"),
  "robots.txt": `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`,
  "sitemap.xml": sitemap(),
  "404.html": notFound(),
  "assets/site.css": readFileSync(join(root, "source/site.css")),
  "assets/copy.js": readFileSync(join(root, "source/copy.js")),
  "favicon.ico": readFileSync(join(root, "source/favicon.ico")),
};
for (const [file, body] of Object.entries(files)) {
  const target = join(output, file);
  if (check) {
    if (!readFileSync(target).equals(Buffer.from(body))) throw new Error(`${file} : génération périmée (node source/build.mjs)`);
  } else {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, body);
  }
}
console.log(`Site de sécurité : ${Object.keys(files).length} fichiers ${check ? "à jour" : "générés"}.`);
