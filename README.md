# Prompticon

A sleek, lightweight prompt manager for Chrome and Firefox that adds fluid, customizable quick-reply buttons (e.g. Yes / No / Continue / A-E Quiz options) beside the chat input on your favorite LLM chat platforms.

Never type repetitive answers or multiple-choice options by hand again!

## 🌐 Supported Platforms

- **[ChatGPT](https://chatgpt.com)**
- **[Claude](https://claude.ai)**
- **[Gemini](https://gemini.google.com)**
- **[Grok](https://grok.com)**
- **[Mistral Le Chat](https://chat.mistral.ai)**
- **[Qwen Chat](https://chat.qwen.ai)**
- **[Meta AI](https://meta.ai)**
- **[DeepSeek](https://chat.deepseek.com)**
- **[Microsoft Copilot](https://copilot.microsoft.com)**
- **[Devin](https://app.devin.ai)**
- **[Cursor](https://cursor.com)**
- **[GitHub Copilot](https://github.com/copilot)**
- **[Jules](https://jules.google.com)**
- **[v0](https://v0.dev)**
- **[Bolt](https://bolt.new)**
- **[Lovable](https://lovable.dev)**
- **[Replit](https://replit.com)**
- **[AI Studio](https://aistudio.google.com)**
- **[Groq](https://groq.com)**
- **[Phind](https://phind.com)**
- **[Perplexity](https://perplexity.ai)**
- **[NotebookLM](https://notebooklm.google.com)**
- **[Poe](https://poe.com)**
- **[LMArena](https://lmarena.ai)**
- **[OpenRouter](https://openrouter.ai)**
- **[Kimi](https://kimi.com)**
- **[Antigravity](https://antigravity.google.com)**
- **[OpenAI Platform](https://platform.openai.com)** (covered by the ChatGPT integration)

---

## ✨ Features

- **Fluid Movable Toolbar**: Click and drag the `⠿` handle (or any toolbar chip) to position your quick replies anywhere on your screen. Prompticon remembers a separate position for each supported website.
- **Flexible Home Positions**: Choose a centered composer-edge strip, a right-aligned composer corner strip, positions above or below the composer, or a compact side rail with automatic, left, or right edge preferences.
- **One-Click Reset (`↺`)**: Snap the toolbar right back to the selected home position anytime.
- **Collapsible (`✕` / `💬 Quick Replies`)**: Minimize the toolbar into a compact pill on the left when you want minimal distraction.
- **Visibility Control**: Hide the toolbar globally or choose exactly which supported websites should display it.
- **Idle Fade**: The toolbar dims to 35% opacity after a few seconds without interaction, like iPhone AssistiveTouch, so you can read the text behind it. It brightens again on hover, and you can turn it off or set the delay (1-60 seconds) in Settings.
- **Multiple Profiles**: Switch between General, Developer, Writer, Student, Support, Recruiter, Sales, Code Review, Interview Prep, Language Learning, Email, and Quiz reply packs, then tailor each pack to your workflow.
- **Default Replies Everywhere**: Optionally pin your first 3 General replies (Yes, No, Continue) to the end of every profile, so the basics are always one click away.
- **Curated Profile Packs**: Start with tailored quick replies for developers, writers, students, support teams, recruiters, sales conversations, code reviews, interview prep, language learning, and email.
- **Site-Matched Packs**: Coding sites open the Developer pack and NotebookLM opens Student automatically. Switching packs on a site remembers your choice there. Toggle in Settings.
- **Reply Reordering**: Move replies up or down in the popup so Alt+1-9 matches your priorities.
- **Pack Sharing**: Share any pack as a `PROMPTICON1:` code or JSON file. Every share message includes a link to install Prompticon.
- **Backup & Restore**: Export every pack and setting to one JSON file and restore it on any device from Settings.
- **Click Behavior Control**: Choose whether a quick reply fills the composer for review (the default) or sends immediately.
- **Time-saved stats**: See a local-only estimate of time saved by quick replies, with a reset button and a settings toggle.
- **Long-Press Variants**: Hold a reply for an expanded follow-up. For example, hold **Yes** to insert “Yes, but explain why.”
- **Template Variables**: Save replies such as `Explain {{topic}} for {{audience}}`; Prompticon asks for the values before inserting or sending the completed prompt. Built-in `{{selection}}`, `{{page_title}}`, `{{date}}`, `{{time}}`, and `{{url}}` values fill automatically.
- **Keyboard Shortcuts**: Press `Alt` + `1` through `9` to insert the first nine replies in the active profile.
- **Searchable Command Palette**: Press `Alt` + `P` or click `⌕` on the toolbar to find a saved reply by its emoji, label, or text, then use arrow keys and Enter to select it.
- **Accessible Popup Shortcut**: Press `Alt` + `Shift` + `P` to open Prompticon from the keyboard. Browser shortcut settings can be used to customize it.
- **Opt-In Smart Question Detection**: Enable local-only detection to show temporary Yes/No, True/False, or multiple-choice answers from the latest AI response.
- **First-Run Onboarding**: A short, interactive three-step walkthrough shows new users how to use and control quick replies.
- **What's New on Update**: A one-time notice after each update links to the changelog on the welcome page.
- **Focused Settings Menu**: Use the top-right settings icon for toolbar visibility, position, website selection, click behavior, and smart detection.
- **Refined Utility UI**: A compact, light-first popup with focused settings and no internal scrollbars.
- **Zero Tracking & Privacy-First**: 100% client-side with no analytics, third-party trackers, or network calls.

---

## 🌍 Browser Support

- Current stable Chrome and Chromium-based browsers.
- Firefox Desktop 142 or newer.

Prompticon uses one shared Manifest V3 codebase for both browser families. Firefox-specific manifest metadata is ignored by Chrome, and new features should remain within the APIs supported by both browsers or provide a small compatibility fallback.

### Cross-browser release guardrails

- Request only permissions required by a shipped feature and explain any site access in store listings.
- Keep all executable code inside the extension package; do not use remote scripts, `eval`, or unsafe HTML insertion.
- Treat values from storage and supported websites as untrusted and render them with native DOM properties such as `textContent` and `value`.
- Require trusted user events before injected page controls can fill or submit chat content.
- Keep private browsing disabled unless private-session storage and data isolation are explicitly designed and tested.
- Run `npm test`, `npm run lint:firefox`, and manual Chrome/Firefox smoke tests before publishing each version.

## 📦 Publishing & Packaging

Create a production-ready Chrome Web Store bundle:

```bash
npm run pack
```

This generates `prompticon-chrome-v<version>.zip` ready for the [Chrome Developer Dashboard](https://chrome.google.com/webstore/devconsole).

The same Chrome bundle works for Microsoft Edge. Submit `prompticon-chrome-v<version>.zip` unchanged through [Microsoft Partner Center](https://partner.microsoft.com/dashboard/microsoftedge/public/login) under Edge Add-ons to reach Edge users with no extra code.

Validate and create the Firefox Add-ons bundle:

```bash
npm run check:firefox
```

This runs the complete test suite, treats Mozilla validator warnings as errors, and generates `web-ext-artifacts/prompticon-firefox-v<version>.zip` for the [Firefox Add-on Developer Hub](https://addons.mozilla.org/developers/). See [AMO_SUBMISSION.md](AMO_SUBMISSION.md) for the listing copy, reviewer notes, and submission checklist.

---

## 🖼️ Pack Gallery

The `gallery/` directory holds a static, self-contained pack gallery: an index plus one SEO landing page per featured pack (Code Review, Interview Prep, Language Learning, Email). Each page previews the replies, offers one-click copy of the pack's share code with an install link, and links to the Chrome, Edge, and Firefox listings.

Regenerate it after changing packs:

```bash
npm run gallery
```

The gallery is live at [dosa.dev/prompticon/packs](https://dosa.dev/prompticon/packs/), deployed from the [prompticon-site](https://github.com/QAInsights/prompticon-site) repo (`packs/` folder; Vercel auto-deploys on push to main). After regenerating, copy the pages there with canonical and OG tags for that base URL, then push. Install links point at the live Chrome Web Store and Firefox Add-ons listings; Edge installs via the Chrome Web Store. The extension never fetches these pages; they exist purely for discovery and sharing, so the 100% local promise is untouched. The gallery and generator are excluded from both store bundles.

---

## 🛠️ Local Development & Testing

### Chrome

1. Open `chrome://extensions/`.
2. Toggle on **Developer mode**.
3. Click **Load unpacked** and select this directory.

### Firefox

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on**.
3. Select this repository's `manifest.json`.

Run automated unit tests:

```bash
npm test
```

Run Mozilla's strict validator without creating a package:

```bash
npm run lint:firefox
```

---

## 📄 License

MIT © [QAInsights](https://qainsights.com)
