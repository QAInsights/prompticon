(function initializeSiteSettings(root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.PrompticonSiteSettings = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, () => {
  const SUPPORTED_SITES = Object.freeze([
    Object.freeze({ id: "claude", name: "Claude" }),
    Object.freeze({ id: "chatgpt", name: "ChatGPT" }),
    Object.freeze({ id: "gemini", name: "Gemini" }),
    Object.freeze({ id: "grok", name: "Grok" }),
    Object.freeze({ id: "mistral", name: "Mistral" }),
    Object.freeze({ id: "qwen", name: "Qwen" }),
    Object.freeze({ id: "meta", name: "Meta AI" }),
    Object.freeze({ id: "deepseek", name: "DeepSeek" }),
    Object.freeze({ id: "copilot", name: "Copilot" }),
    Object.freeze({ id: "devin", name: "Devin" }),
    Object.freeze({ id: "cursor", name: "Cursor" }),
    Object.freeze({ id: "githubcopilot", name: "GitHub Copilot" }),
    Object.freeze({ id: "jules", name: "Jules" }),
    Object.freeze({ id: "v0", name: "v0" }),
    Object.freeze({ id: "bolt", name: "Bolt" }),
    Object.freeze({ id: "lovable", name: "Lovable" }),
    Object.freeze({ id: "replit", name: "Replit" }),
    Object.freeze({ id: "aistudio", name: "AI Studio" }),
    Object.freeze({ id: "groq", name: "Groq" }),
    Object.freeze({ id: "phind", name: "Phind" }),
    Object.freeze({ id: "perplexity", name: "Perplexity" }),
    Object.freeze({ id: "notebooklm", name: "NotebookLM" }),
    Object.freeze({ id: "poe", name: "Poe" }),
    Object.freeze({ id: "lmarena", name: "LMArena" }),
    Object.freeze({ id: "openrouter", name: "OpenRouter" }),
    Object.freeze({ id: "kimi", name: "Kimi" }),
    Object.freeze({ id: "antigravity", name: "Antigravity" }),
  ]);

  const DEFAULT_TOOLBAR_PLACEMENT = "composer-edge";
  const TOOLBAR_PLACEMENTS = Object.freeze([
    DEFAULT_TOOLBAR_PLACEMENT,
    "composer-right",
    "above-composer",
    "below-composer",
    "side-rail",
    "side-rail-left",
    "side-rail-right",
  ]);

  function normalizeSiteEnabled(siteEnabled = {}) {
    return Object.fromEntries(
      SUPPORTED_SITES.map((site) => [
        site.id,
        siteEnabled?.[site.id] !== false,
      ]),
    );
  }

  function isToolbarEnabled(toolbarEnabled, siteEnabled, siteId) {
    if (toolbarEnabled === false) return false;
    if (!siteId) return true;
    return siteEnabled?.[siteId] !== false;
  }

  function normalizeToolbarPlacement(value) {
    return TOOLBAR_PLACEMENTS.includes(value) ? value : DEFAULT_TOOLBAR_PLACEMENT;
  }

  const SITE_DEFAULT_PROFILES = Object.freeze({
    devin: "developer",
    cursor: "developer",
    githubcopilot: "developer",
    jules: "developer",
    v0: "developer",
    bolt: "developer",
    lovable: "developer",
    replit: "developer",
    aistudio: "developer",
    phind: "developer",
    notebooklm: "student",
  });

  function getDefaultProfileForSite(siteId) {
    return SITE_DEFAULT_PROFILES[siteId] || null;
  }

  function resolveActiveProfile({ siteId, activeProfile, siteProfiles, siteProfileMatch, profiles } = {}) {
    const available = profiles || {};
    const override = siteId && siteProfiles ? siteProfiles[siteId] : null;
    if (override && available[override]) return override;
    if (siteProfileMatch !== false && siteId) {
      const siteDefault = getDefaultProfileForSite(siteId);
      if (siteDefault && available[siteDefault]) return siteDefault;
    }
    return available[activeProfile] ? activeProfile : "general";
  }

  return {
    SUPPORTED_SITES,
    DEFAULT_TOOLBAR_PLACEMENT,
    TOOLBAR_PLACEMENTS,
    SITE_DEFAULT_PROFILES,
    normalizeSiteEnabled,
    normalizeToolbarPlacement,
    isToolbarEnabled,
    getDefaultProfileForSite,
    resolveActiveProfile,
  };
});
