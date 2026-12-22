#!/usr/bin/env node
/**
 * Build docs/HELLO_WORLD_TUTORIAL.pdf from docs/HELLO_WORLD_TUTORIAL.md.
 *
 * Uses the same fonts, cover, header, footer and TOC style as the
 * Architecture Design Document. The Markdown file is the source.
 *
 * Requires: Node.js 20+, node packages `marked` and `playwright` with Chromium,
 * Python package `pypdf`, plus the fonts in docs/architecture/assets/fonts.
 *
 * Optional environment:
 *   MAF_BUILD_DIR  scratch directory (default: system temp + /maf-tutorial-build)
 *   MAF_PDF_PY     Python interpreter with pypdf (default: python3)
 */
import { chromium } from 'playwright';
import { marked } from 'marked';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const TOOLS = path.dirname(fileURLToPath(import.meta.url));
const ARCH = path.resolve(TOOLS, '..');
const DOCS = path.resolve(ARCH, '..');
const ROOT = path.resolve(DOCS, '..');
const MD_PATH = path.join(DOCS, 'HELLO_WORLD_TUTORIAL.md');
const HTML_PATH = path.join(DOCS, 'HELLO_WORLD_TUTORIAL.html');
const BUILD = process.env.MAF_BUILD_DIR || path.join(os.tmpdir(), 'maf-tutorial-build');
const PY = process.env.MAF_PDF_PY || 'python3';
const PY_TOOLS = path.join(TOOLS, 'pdf_tools.py');
const MAP_JSON = path.join(BUILD, 'toc-pages.json');
const META_JSON = path.join(BUILD, 'meta.json');
fs.mkdirSync(BUILD, { recursive: true });

const md = fs.readFileSync(MD_PATH, 'utf8');

// 1. Markdown -> HTML
let html = marked.parse(md, { gfm: true });

// 2. Heading IDs and TOC entries. Every H2 is one TOC row.
const toc = [];
let headingNo = 0;
let firstH1 = true;
html = html.replace(/<h([12])>(.*?)<\/h\1>/g, (m, level, inner) => {
  const text = inner.replace(/<[^>]+>/g, '').trim();
  let id = '';
  if (firstH1 && level === '1') {
    firstH1 = false;
    id = 'doc-title';
  } else {
    headingNo += 1;
    id = `sec-${headingNo}`;
    toc.push({ id, level: 1, text });
  }
  const cls = id === 'doc-title' ? ' class="doc-title"' : '';
  return `<h${level} id="${id}"${cls}>${inner}</h${level}>`;
});

// 3. Figures: inline SVG and caption
html = html.replace(/<p><img src="([^"]+\.svg)" alt="([^"]*)"\s*\/?><\/p>/g, (m, src, alt) => {
  let svg = fs.readFileSync(path.join(DOCS, src), 'utf8');
  svg = svg.replace(/<\?xml[^>]*\?>\s*/g, '');
  return `<figure class="diagram">${svg}<figcaption>${alt}</figcaption></figure>`;
});

// 4. Put the TOC after the introduction, before the first H2.
const firstH2 = html.indexOf('<h2');
if (firstH2 < 0) throw new Error('No H2 heading found in tutorial');
html = `${html.slice(0, firstH2)}<!-- TOC -->\n${html.slice(firstH2)}`;

const bodyWithMarker = html;

const css = `
@font-face { font-family: 'DocSans'; src: url('file://${ARCH}/assets/fonts/Inter.ttf') format('truetype'); font-weight: 100 900; font-style: normal; }
@font-face { font-family: 'DocSerif'; src: url('file://${ARCH}/assets/fonts/SourceSerif4.ttf') format('truetype'); font-weight: 200 900; font-style: normal; }
@font-face { font-family: 'DocMono'; src: url('file://${ARCH}/assets/fonts/JetBrainsMono.ttf') format('truetype'); font-weight: 100 800; font-style: normal; }

@page { size: A4; margin: 21mm 17mm 22mm 17mm; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { font-family: 'DocSerif', Georgia, serif; font-size: 9.75pt; line-height: 1.46; color: #17263C; background: #fff; }
.doc { max-width: 176mm; margin: 0 auto; }
@media screen { body { background: #eef2f7; } .doc { background: #fff; padding: 18mm 17mm; margin: 24px auto; box-shadow: 0 10px 40px rgba(11,31,58,.14); } }

h1, h2, h3, h4 { font-family: 'DocSans', Arial, sans-serif; color: #0B1F3A; line-height: 1.2; }
h1 { font-size: 21pt; font-weight: 720; letter-spacing: -0.02em; margin: 0 0 5.5mm; padding: 0 0 3mm; border-bottom: 2.2pt solid #0B7A83; break-after: avoid; }
h1::before { content: ''; display: block; width: 16mm; height: 2.2mm; background: #1F5FAD; margin-bottom: 3mm; border-radius: 2mm; }
h1.doc-title { font-size: 23pt; border-bottom: none; padding-bottom: 0; margin-bottom: 2mm; }
h1.doc-title::before { display: none; }
h2 { font-size: 15pt; font-weight: 680; margin: 0 0 3mm; padding: 0 0 2mm; border-bottom: 1.2pt solid #CBD5E1; break-before: page; break-after: avoid; }
h3 { font-size: 11.2pt; font-weight: 680; margin: 4.5mm 0 1.8mm; break-after: avoid; }
p { margin: 0 0 2.8mm; orphans: 3; widows: 3; }
strong { font-weight: 700; color: #0B1F3A; }
a { color: #1F5FAD; text-decoration: none; }
ul, ol { margin: 0 0 3.4mm; padding-left: 6mm; }
li { margin-bottom: 1.3mm; }
li > p { margin-bottom: 1.4mm; }

h1.doc-title + p { font-family: 'DocSans', sans-serif; font-size: 11.2pt; color: #586A82; line-height: 1.38; margin-bottom: 4mm; }

table { width: 100%; max-width: 100%; border-collapse: collapse; margin: 2.5mm 0 4mm; font-family: 'DocSans', sans-serif; font-size: 7.75pt; line-height: 1.31; table-layout: auto; }
thead { display: table-header-group; }
tr { break-inside: avoid; }
th { background: #0B1F3A; color: #fff; font-weight: 650; text-align: left; padding: 1.75mm 2mm; border: 0.4pt solid #0B1F3A; vertical-align: bottom; overflow-wrap: break-word; word-break: normal; }
td { padding: 1.55mm 2mm; border: 0.4pt solid #CBD5E1; vertical-align: top; color: #1B2B42; overflow-wrap: break-word; word-break: normal; }
tbody tr:nth-child(even) td { background: #F6F8FB; }
td code, th code { font-size: 7.5pt; white-space: normal; overflow-wrap: anywhere; word-break: break-word; }
td:first-child code { white-space: nowrap; overflow-wrap: normal; word-break: normal; }

code { font-family: 'DocMono', Consolas, monospace; font-size: 8.4pt; background: #F1F5F9; color: #0B3B5A; padding: 0.25mm 1mm; border-radius: 1.2mm; }
pre { background: #0B1F3A; color: #E7EEF8; padding: 3.2mm 4mm; border-radius: 2.2mm; margin: 2.5mm 0 4mm; font-family: 'DocMono', Consolas, monospace; font-size: 7.45pt; line-height: 1.41; white-space: pre-wrap; break-inside: avoid; overflow: hidden; }
pre code { background: transparent; color: inherit; padding: 0; font-size: inherit; }

blockquote { margin: 3mm 0 4mm; padding: 2.6mm 3.6mm 2.6mm 4.2mm; background: #FDF3E2; border-left: 2.2mm solid #A9640B; border-radius: 0 2mm 2mm 0; font-size: 9.1pt; color: #3A2B17; break-inside: avoid; }
blockquote p { margin-bottom: 1.4mm; }
blockquote p:last-child { margin-bottom: 0; }

figure.diagram { margin: 4mm 0 5mm; padding: 0; max-width: 100%; break-inside: avoid; page-break-inside: avoid; }
figure.diagram svg { display: block; width: 100%; max-width: 100%; height: auto; border: 0.5pt solid #D8E1EC; border-radius: 2.4mm; }
figcaption { font-family: 'DocSans', sans-serif; font-size: 8.4pt; color: #586A82; margin-top: 2.2mm; line-height: 1.35; }
figcaption::before { content: 'DIAGRAM  '; color: #0B7A83; font-weight: 700; letter-spacing: .08em; font-size: 7.2pt; }

section.toc { margin: 5mm 0 0; padding-top: 4mm; border-top: 0.7pt solid #CBD5E1; }
section.toc h2 { font-size: 11pt; text-transform: uppercase; letter-spacing: .08em; color: #0B7A83; border-bottom: none; padding: 0; margin: 0 0 2.5mm; break-before: avoid; }
section.toc nav { font-family: 'DocSans', sans-serif; }
.toc-row { display: flex; align-items: baseline; color: #17263C; margin: 0 0 1.1mm; line-height: 1.3; break-inside: avoid; }
.toc-row.lvl1 { font-size: 9.3pt; font-weight: 520; color: #0B1F3A; }
.toc-text { flex: 0 1 auto; padding-right: 2mm; }
.toc-fill { flex: 1 1 auto; border-bottom: 0.7pt dotted #9AAABD; transform: translateY(-0.9mm); min-width: 5mm; }
.toc-page { flex: 0 0 auto; padding-left: 2mm; font-variant-numeric: tabular-nums; color: #0B1F3A; font-weight: 600; }
`;

function buildHtml(pageMap) {
  const tocHtml = [
    '<section class="toc">',
    '<h2>Table of contents</h2>',
    '<nav>',
    ...toc.map((t) => {
      const page = pageMap[t.id] ?? '00';
      return `<a class="toc-row lvl${t.level}" href="#${t.id}"><span class="toc-text">${t.text}</span><span class="toc-fill"></span><span class="toc-page">${page}</span></a>`;
    }),
    '</nav>',
    '</section>',
  ].join('\n');
  const body = bodyWithMarker.replace('<!-- TOC -->', tocHtml);
  const page = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>Maigha AI Agent Factory — Hello World Tutorial</title>
<meta name="author" content="Maigha AI Agent Factory — Engineering">
<meta name="description" content="Beginner step-by-step guide to build, test, approve, deploy and verify a Hello World web application with MAF (MAF-TUT-001 v1.0)">
<style>${css}</style></head><body><main class="doc">
${body}
</main></body></html>`;
  fs.writeFileSync(HTML_PATH, page, 'utf8');
}

buildHtml({});
fs.writeFileSync(path.join(BUILD, 'toc.json'), JSON.stringify(toc, null, 2));

// 5. Cover
const fontBase = `file://${ARCH}/assets/fonts`;
const cover = `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
@font-face { font-family:'CoverSans'; src:url('${fontBase}/Inter.ttf') format('truetype'); font-weight:100 900; }
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
html, body { margin:0; padding:0; width:210mm; height:297mm; }
.cover { position:relative; width:210mm; height:297mm; overflow:hidden; color:#fff; font-family:'CoverSans', Arial, sans-serif;
  background:
    radial-gradient(circle at 84% 11%, rgba(31,95,173,.62) 0, rgba(31,95,173,0) 40%),
    radial-gradient(circle at 8% 86%, rgba(11,122,131,.48) 0, rgba(11,122,131,0) 44%),
    linear-gradient(145deg, #07172D 0%, #0B1F3A 52%, #102E52 100%); }
.grid { position:absolute; inset:0; opacity:.18;
  background-image: linear-gradient(rgba(160,200,235,.35) 1px, transparent 1px), linear-gradient(90deg, rgba(160,200,235,.35) 1px, transparent 1px);
  background-size: 14mm 14mm; mask-image: linear-gradient(to bottom, rgba(0,0,0,.8), transparent 68%); }
.orb { position:absolute; width:92mm; height:92mm; border-radius:50%; border:1.2mm solid rgba(255,255,255,.09); right:-24mm; top:56mm; }
.orb.two { width:58mm; height:58mm; right:8mm; top:82mm; border-color:rgba(56,189,211,.24); }
.topbar { position:absolute; left:0; top:0; width:210mm; height:5mm; background:linear-gradient(90deg,#0B7A83,#1F5FAD 58%,#6D4FD1); }
.wrap { position:relative; padding:27mm 22mm 20mm; height:297mm; display:flex; flex-direction:column; }
.brand { display:flex; align-items:center; gap:5mm; font-size:10pt; letter-spacing:.16em; text-transform:uppercase; color:#9EDDE2; font-weight:650; }
.mark { width:11mm; height:11mm; border-radius:3mm; background:linear-gradient(135deg,#0B7A83,#1F5FAD); display:flex; align-items:center; justify-content:center; font-size:14pt; font-weight:800; color:white; letter-spacing:0; }
.eyebrow { margin-top:52mm; font-size:10.5pt; letter-spacing:.2em; text-transform:uppercase; color:#8CD3DA; font-weight:650; }
h1 { margin:6mm 0 0; font-size:50pt; line-height:1.02; letter-spacing:-.035em; font-weight:730; color:#fff; }
h1 span { color:#BBD8F7; }
.subtitle { margin-top:9mm; max-width:152mm; font-size:18.5pt; line-height:1.32; font-weight:400; color:#C8DAEF; letter-spacing:-.01em; }
.rule { width:31mm; height:2.1mm; border-radius:2mm; background:linear-gradient(90deg,#16A5AE,#3B82F6); margin-top:11mm; }
.lede { margin-top:8mm; max-width:142mm; font-size:10pt; line-height:1.55; color:#A7BDD7; }
.chips { display:flex; flex-wrap:wrap; gap:2.4mm; margin-top:8mm; max-width:160mm; }
.chip { font-size:8.2pt; font-weight:600; color:#D8E7F8; border:0.35mm solid rgba(170,205,240,.3); background:rgba(255,255,255,.055); padding:1.8mm 3mm; border-radius:9mm; }
.footer { margin-top:auto; }
.meta { display:grid; grid-template-columns: 1.25fr 0.8fr 1.2fr 0.9fr; gap:0; border-top:0.35mm solid rgba(180,210,240,.28); border-bottom:0.35mm solid rgba(180,210,240,.28); padding:5mm 0; }
.meta div { padding-left:4mm; border-left:0.3mm solid rgba(180,210,240,.2); }
.meta div:first-child { padding-left:0; border-left:none; }
.meta .k { font-size:7.2pt; text-transform:uppercase; letter-spacing:.14em; color:#7FA4CB; font-weight:650; }
.meta .v { margin-top:1.8mm; font-size:9.6pt; color:#F3F8FF; font-weight:600; }
.footline { display:flex; justify-content:space-between; margin-top:6mm; font-size:8pt; color:#86A3C2; letter-spacing:.03em; }
</style></head><body><div class="cover"><div class="topbar"></div><div class="grid"></div><div class="orb"></div><div class="orb two"></div>
<div class="wrap">
  <div class="brand"><div class="mark">M</div><div>Maigha Inc · Engineering</div></div>
  <div class="eyebrow">Beginner Tutorial</div>
  <h1>Hello World<br><span>with MAF</span></h1>
  <div class="subtitle">Step by step from scratch to test, approve, deploy and verify</div>
  <div class="rule"></div>
  <div class="lede">A hands-on guide for new users of Maigha AI Agent Factory. Start the API and dashboard, create a project, submit a requirement in plain English, run the workflow and take the generated Hello World web application to approved local staging.</div>
  <div class="chips">
    <div class="chip">Set up</div><div class="chip">Create project</div><div class="chip">Run workflow</div><div class="chip">Approve release</div><div class="chip">Deploy staging</div><div class="chip">Verify</div>
  </div>
  <div class="footer">
    <div class="meta">
      <div><div class="k">Document ID</div><div class="v">MAF-TUT-001</div></div>
      <div><div class="k">Version</div><div class="v">1.0</div></div>
      <div><div class="k">Issued</div><div class="v">22 December 2026</div></div>
      <div><div class="k">Classification</div><div class="v">Internal</div></div>
    </div>
    <div class="footline"><span>Status: Beginner tutorial · tested with the mock LLM provider</span><span>Applies to MAF v0.1.0</span></div>
  </div>
</div></div></body></html>`;
fs.writeFileSync(path.join(BUILD, 'cover.html'), cover, 'utf8');

// 6. Render PDFs
const browser = await chromium.launch({ args: ['--disable-gpu'] });
async function renderContent(outPath) {
  const page = await browser.newPage({ viewport: { width: 1100, height: 1400 } });
  await page.goto(`file://${HTML_PATH}`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  await page.pdf({ path: outPath, format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate, footerTemplate });
  await page.close();
}
async function renderCover(outPath) {
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
  await page.goto(`file://${BUILD}/cover.html`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
  await page.pdf({ path: outPath, format: 'A4', printBackground: true, preferCSSPageSize: true });
  await page.close();
}

const headerTemplate = `<div style="width:100%; margin:0 17mm; padding-bottom:2.2mm; border-bottom:0.5pt solid #CCD8E4; font-family:Inter,Arial,sans-serif; font-size:7.2pt; color:#586A82; display:flex; justify-content:space-between;"><span>MAF-TUT-001  ·  Hello World Tutorial</span><span>Maigha AI Agent Factory  ·  Internal  ·  v1.0</span></div>`;
const footerTemplate = `<div style="width:100%; margin:0 17mm; padding-top:2.2mm; border-top:0.5pt solid #CCD8E4; font-family:Inter,Arial,sans-serif; font-size:7.2pt; color:#586A82; display:flex; justify-content:space-between;"><span>Hello World Tutorial  ·  22 December 2026</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`;
const contentPdf = path.join(BUILD, 'content.pdf');
const coverPdf = path.join(BUILD, 'cover.pdf');
await renderCover(coverPdf);

if (fs.existsSync(MAP_JSON)) fs.unlinkSync(MAP_JSON);
await renderContent(contentPdf);
execFileSync(PY, [PY_TOOLS, 'map', contentPdf, path.join(BUILD, 'toc.json'), MAP_JSON, 'generic'], { stdio: 'inherit' });
const firstMap = fs.readFileSync(MAP_JSON, 'utf8');
buildHtml(JSON.parse(firstMap));
await renderContent(contentPdf);
execFileSync(PY, [PY_TOOLS, 'map', contentPdf, path.join(BUILD, 'toc.json'), MAP_JSON, 'generic'], { stdio: 'inherit' });
const secondMap = fs.readFileSync(MAP_JSON, 'utf8');
if (firstMap !== secondMap) {
  buildHtml(JSON.parse(secondMap));
  await renderContent(contentPdf);
  execFileSync(PY, [PY_TOOLS, 'map', contentPdf, path.join(BUILD, 'toc.json'), MAP_JSON, 'generic'], { stdio: 'inherit' });
  const thirdMap = fs.readFileSync(MAP_JSON, 'utf8');
  if (secondMap !== thirdMap) throw new Error('TOC page mapping did not stabilise');
}
await browser.close();

fs.writeFileSync(META_JSON, JSON.stringify({
  title: 'Maigha AI Agent Factory — Hello World Tutorial (MAF-TUT-001 v1.0)',
  author: 'Maigha AI Agent Factory — Engineering',
  subject: 'Beginner step-by-step guide to build, test, approve, deploy and verify a Hello World web application',
  keywords: 'MAF, tutorial, Hello World, workflow, Docker, approval, staging, deploy, verify',
}, null, 2));

const finalPdf = path.join(DOCS, 'HELLO_WORLD_TUTORIAL.pdf');
execFileSync(PY, [PY_TOOLS, 'finalize', coverPdf, contentPdf, finalPdf, DOCS, META_JSON], { stdio: 'inherit' });
console.log('Built', finalPdf);
