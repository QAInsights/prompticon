const fs = require('node:fs');
const path = require('node:path');
const { DEFAULT_PROFILES } = require('../profile-packs.js');
const { encodePack, buildPackShareMessage } = require('../pack-sharing.js');

const GALLERY_PACK_IDS = ['codereview', 'interview', 'language', 'email'];

const INSTALL_LINKS = Object.freeze([
  { name: 'Chrome', url: 'https://chromewebstore.google.com/detail/prompticon/niofgdlmoogjllonnpdhmajdginmcnke' },
  // No separate Edge listing yet; Edge installs Chromium extensions from the Chrome Web Store.
  { name: 'Edge', url: 'https://chromewebstore.google.com/detail/prompticon/niofgdlmoogjllonnpdhmajdginmcnke' },
  { name: 'Firefox', url: 'https://addons.mozilla.org/en-US/firefox/addon/prompticon/' }
]);

const GALLERY_META = Object.freeze({
  codereview: {
    slug: 'code-review',
    title: 'Code Review Prompt Pack - Prompticon',
    description: 'Six one-click code review prompts for AI chat: bugs, security, performance, clean code, tests, and a prioritized summary. Free, local, zero tracking.',
    heading: 'Code Review prompts for AI chat',
    intro: 'Stop retyping the same review requests. This pack puts six focused code review prompts one click away beside the chat input on ChatGPT, Claude, Gemini, and 25+ other AI chat sites.'
  },
  interview: {
    slug: 'interview-prep',
    title: 'Interview Prep Prompt Pack - Prompticon',
    description: 'Six one-click interview prep prompts for AI chat: likely questions, concept quizzes, STAR stories, system design, behavioral coaching, and questions to ask.',
    heading: 'Interview Prep prompts for AI chat',
    intro: 'Walk into your next interview prepared. This pack turns your AI chat into a practice partner with six prompts for questions, STAR stories, system design, and behavioral answers.'
  },
  language: {
    slug: 'language-learning',
    title: 'Language Learning Prompt Pack - Prompticon',
    description: 'Six one-click language learning prompts for AI chat: translate with explanations, leveled conversation, vocabulary, writing correction, dialogues, and a 30-day plan.',
    heading: 'Language Learning prompts for AI chat',
    intro: 'Practice a new language every day without typing the same setup prompts. This pack covers translation, conversation, vocabulary, writing correction, and a structured study plan.'
  },
  email: {
    slug: 'email',
    title: 'Email Prompt Pack - Prompticon',
    description: 'Six one-click email prompts for AI chat: drafts, shortening, formal rewrites, polite follow-ups, gracious declines, and subject lines.',
    heading: 'Email prompts for AI chat',
    intro: 'Clear email faster. This pack keeps six polished email prompts one click away: draft, shorten, formalize, follow up, decline, and subject lines.'
  }
});

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const PAGE_CSS = `
  :root {
    --bg: #f8fafc; --card: #ffffff; --border: #e2e8f0; --text: #0f172a;
    --sub: #475569; --muted: #64748b; --accent: #16a34a; --accent-dark: #15803d;
    --soft: rgba(22, 163, 74, 0.1); --pill: #f1f5f9;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      color-scheme: dark; --bg: #0b1120; --card: #111c33; --border: rgba(255,255,255,0.09);
      --text: #f1f5f9; --sub: #cbd5e1; --muted: #94a3b8; --accent: #22c55e;
      --accent-dark: #16a34a; --soft: rgba(34,197,94,0.16); --pill: #1e293b;
    }
  }
  * { box-sizing: border-box; }
  body {
    margin: 0; padding: 32px 20px 56px; background: var(--bg); color: var(--text);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: 15px; line-height: 1.5; -webkit-font-smoothing: antialiased;
  }
  .wrap { max-width: 760px; margin: 0 auto; display: grid; gap: 20px; }
  a { color: var(--accent-dark); }
  .brand { display: flex; align-items: center; gap: 10px; text-decoration: none; color: var(--text); font-weight: 700; font-size: 17px; }
  .brand span { font-size: 22px; }
  .card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 22px; display: grid; gap: 14px; }
  h1 { margin: 0; font-size: 26px; letter-spacing: -0.02em; }
  h2 { margin: 0; font-size: 18px; }
  .intro { margin: 0; color: var(--sub); }
  .replies { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
  .replies li { background: var(--pill); border-radius: 10px; padding: 10px 12px; }
  .replies strong { display: block; font-size: 14px; }
  .replies p { margin: 2px 0 0; color: var(--sub); font-size: 13.5px; }
  textarea {
    width: 100%; min-height: 96px; resize: vertical; background: var(--pill); color: var(--text);
    border: 1px solid var(--border); border-radius: 10px; padding: 10px 12px;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px;
  }
  textarea:focus-visible, button:focus-visible, a:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .btn {
    display: inline-flex; align-items: center; gap: 6px; padding: 10px 16px; border-radius: 9px;
    font: inherit; font-size: 14.5px; font-weight: 600; text-decoration: none; cursor: pointer;
    background: var(--accent-dark); color: #ffffff; border: 1px solid var(--accent-dark);
  }
  .btn.secondary { background: var(--pill); color: var(--text); border: 1px solid var(--border); }
  .btn:hover { opacity: 0.92; }
  .actions { display: flex; flex-wrap: wrap; gap: 9px; align-items: center; }
  .status { margin: 0; min-height: 20px; font-size: 13.5px; font-weight: 600; color: var(--accent); }
  .steps { margin: 0; padding-left: 20px; color: var(--sub); display: grid; gap: 6px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 12px; }
  .pack-card { background: var(--pill); border: 1px solid var(--border); border-radius: 12px; padding: 14px; display: grid; gap: 6px; }
  .pack-card h3 { margin: 0; font-size: 16px; }
  .pack-card p { margin: 0; color: var(--sub); font-size: 13.5px; }
  .pill { display: inline-block; font-size: 12px; font-weight: 700; color: var(--accent); background: var(--soft); border-radius: 999px; padding: 4px 11px; }
  footer { color: var(--muted); font-size: 13px; display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
`;

function installButtonsHtml() {
  return INSTALL_LINKS
    .map((link) => `<a class="btn secondary" href="${escapeHtml(link.url)}" target="_blank" rel="noopener">Install for ${escapeHtml(link.name)}</a>`)
    .join('\n        ');
}

function pageShell({ title, description, body }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}" />
<style>${PAGE_CSS}</style>
</head>
<body>
  <main class="wrap">
    <a class="brand" href="index.html"><span>⚡</span> Prompticon Pack Gallery</a>
${body}
    <footer>
      <span>Prompticon is 100% local with zero tracking.</span>
      <a href="https://qainsights.com" target="_blank" rel="noopener">qainsights.com</a>
    </footer>
  </main>
</body>
</html>
`;
}

function renderPackPage(profileId) {
  const profile = DEFAULT_PROFILES[profileId];
  const meta = GALLERY_META[profileId];
  if (!profile || !meta) return null;
  const shareMessage = buildPackShareMessage(profile, INSTALL_LINKS[0].url) || '';
  const repliesHtml = profile.quickReplies
    .map((reply) => `      <li><strong>${escapeHtml(reply.emoji)} ${escapeHtml(reply.label)}</strong><p>${escapeHtml(reply.text)}</p></li>`)
    .join('\n');

  const body = `    <section class="card">
      <span class="pill">Free prompt pack · ${profile.quickReplies.length} quick replies</span>
      <h1>${escapeHtml(profile.icon)} ${escapeHtml(meta.heading)}</h1>
      <p class="intro">${escapeHtml(meta.intro)}</p>
      <ul class="replies">
${repliesHtml}
      </ul>
    </section>

    <section class="card" aria-labelledby="getHeading">
      <h2 id="getHeading">Get this pack</h2>
      <ol class="steps">
        <li>Install Prompticon for your browser below.</li>
        <li>Copy the pack code with one click.</li>
        <li>Open the Prompticon popup, choose <strong>Import</strong>, paste, and confirm.</li>
      </ol>
      <textarea id="shareMessage" readonly aria-label="Shareable pack code with install link">${escapeHtml(shareMessage)}</textarea>
      <div class="actions">
        <button class="btn" id="copyPackBtn" type="button">Copy pack</button>
        ${installButtonsHtml()}
      </div>
      <p class="status" id="copyStatus" role="status" aria-live="polite"></p>
    </section>

    <script>
      const copyBtn = document.getElementById('copyPackBtn');
      const shareMessage = document.getElementById('shareMessage');
      const copyStatus = document.getElementById('copyStatus');
      copyBtn.addEventListener('click', async () => {
        let ok = false;
        try {
          await navigator.clipboard.writeText(shareMessage.value);
          ok = true;
        } catch (_) {
          shareMessage.select();
          ok = document.execCommand('copy');
        }
        copyStatus.textContent = ok
          ? 'Copied! Paste it in Prompticon under Import.'
          : 'Copy failed. Select the text and copy manually.';
      });
    </script>`;

  return pageShell({ title: meta.title, description: meta.description, body });
}

function renderIndexPage() {
  const cards = GALLERY_PACK_IDS.map((id) => {
    const profile = DEFAULT_PROFILES[id];
    const meta = GALLERY_META[id];
    return `      <a class="pack-card" href="${escapeHtml(meta.slug)}.html">
        <h3>${escapeHtml(profile.icon)} ${escapeHtml(profile.name)}</h3>
        <p>${escapeHtml(meta.description.split(':')[0])}.</p>
        <span class="pill">${profile.quickReplies.length} quick replies · Get the pack</span>
      </a>`;
  }).join('\n');

  const body = `    <section class="card">
      <h1>Ready-made prompt packs for your AI chats</h1>
      <p class="intro">Prompticon is a free, 100% local prompt manager that adds one-click quick replies beside the chat input on ChatGPT, Claude, Gemini, and 25+ other AI chat sites. These curated packs import in seconds: copy a code, paste it in Prompticon, done. No account, no tracking.</p>
      <div class="actions">
        ${installButtonsHtml()}
      </div>
    </section>

    <section class="card" aria-labelledby="packsHeading">
      <h2 id="packsHeading">Browse packs</h2>
      <div class="grid">
${cards}
      </div>
    </section>

    <section class="card" aria-labelledby="shareHeading">
      <h2 id="shareHeading">Share your own packs</h2>
      <p class="intro">Every Prompticon pack exports as a share code. Send it to teammates or post it anywhere: the code carries the replies, and the share message carries an install link so anyone can join in one paste.</p>
    </section>`;

  return pageShell({
    title: 'Prompticon Pack Gallery - Free Prompt Packs for AI Chat',
    description: 'Free curated prompt packs for AI chat: code review, interview prep, language learning, and email. Import into Prompticon in one paste. 100% local, zero tracking.',
    body
  });
}

function buildGallery(outputDir) {
  fs.mkdirSync(outputDir, { recursive: true });
  const written = [];
  const indexPath = path.join(outputDir, 'index.html');
  fs.writeFileSync(indexPath, renderIndexPage(), 'utf8');
  written.push(indexPath);
  for (const id of GALLERY_PACK_IDS) {
    const html = renderPackPage(id);
    if (!html) continue;
    const filePath = path.join(outputDir, `${GALLERY_META[id].slug}.html`);
    fs.writeFileSync(filePath, html, 'utf8');
    written.push(filePath);
  }
  return written;
}

if (require.main === module) {
  const outputDir = path.join(__dirname, '..', 'gallery');
  const written = buildGallery(outputDir);
  for (const filePath of written) console.log(`Wrote ${filePath}`);
}

module.exports = { GALLERY_PACK_IDS, GALLERY_META, INSTALL_LINKS, escapeHtml, renderPackPage, renderIndexPage, buildGallery };