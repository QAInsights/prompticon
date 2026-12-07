(function initializePackSharing(root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.PrompticonPackSharing = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {
  const PACK_CODE_PREFIX = 'PROMPTICON1:';
  const PACK_FORMAT_VERSION = 1;
  const MAX_REPLIES_PER_PACK = 30;
  const MAX_NAME_LENGTH = 40;
  const MAX_ICON_LENGTH = 8;
  const MAX_LABEL_LENGTH = 48;
  const MAX_TEXT_LENGTH = 2000;
  const LOCAL_PROFILES_FALLBACK_KEY = 'profilesLocalFallback';

  function utf8ToBase64Url(str) {
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(str, 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
    }
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }

  function base64UrlToUtf8(b64url) {
    const padded = b64url.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (b64url.length % 4)) % 4);
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(padded, 'base64').toString('utf8');
    }
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function sanitizeReply(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const text = typeof raw.text === 'string' ? raw.text.trim().slice(0, MAX_TEXT_LENGTH) : '';
    if (!text) return null;
    const emoji = typeof raw.emoji === 'string' && raw.emoji.trim()
      ? raw.emoji.trim().slice(0, MAX_ICON_LENGTH)
      : '💬';
    const label = typeof raw.label === 'string' && raw.label.trim()
      ? raw.label.trim().slice(0, MAX_LABEL_LENGTH)
      : text.slice(0, 20).trim();
    const reply = { emoji, label, text };
    if (typeof raw.longPressText === 'string' && raw.longPressText.trim()) {
      reply.longPressText = raw.longPressText.trim().slice(0, MAX_TEXT_LENGTH);
    }
    return reply;
  }

  function sanitizePack(raw) {
    if (!raw || typeof raw !== 'object') {
      return { ok: false, error: 'Pack data must be a valid object.' };
    }
    const rawReplies = Array.isArray(raw.quickReplies) ? raw.quickReplies : [];
    const quickReplies = [];
    for (const item of rawReplies) {
      if (quickReplies.length >= MAX_REPLIES_PER_PACK) break;
      const clean = sanitizeReply(item);
      if (clean) quickReplies.push(clean);
    }
    if (!quickReplies.length) {
      return { ok: false, error: 'Pack must include at least one quick reply.' };
    }
    const name = typeof raw.name === 'string' && raw.name.trim()
      ? raw.name.trim().slice(0, MAX_NAME_LENGTH)
      : 'Imported Pack';
    const icon = typeof raw.icon === 'string' && raw.icon.trim()
      ? raw.icon.trim().slice(0, MAX_ICON_LENGTH)
      : '📦';

    return {
      ok: true,
      pack: {
        v: PACK_FORMAT_VERSION,
        icon,
        name,
        quickReplies
      }
    };
  }

  function encodePack(profile) {
    const validated = sanitizePack(profile);
    if (!validated.ok) return null;
    const json = JSON.stringify(validated.pack);
    return PACK_CODE_PREFIX + utf8ToBase64Url(json);
  }

  function exportPackJson(profile) {
    const validated = sanitizePack(profile);
    if (!validated.ok) return null;
    return JSON.stringify(validated.pack, null, 2);
  }

  function decodePack(input) {
    const trimmed = typeof input === 'string' ? input.trim() : '';
    if (!trimmed) return { ok: false, error: 'Paste a Prompticon share code or JSON pack.' };

    // Extract PROMPTICON1:... even if pasted inside a larger message (e.g. Slack/X/email)
    const codeMatch = trimmed.match(/PROMPTICON1:[A-Za-z0-9_-]+/);
    let jsonStr = trimmed;
    if (codeMatch) {
      try {
        jsonStr = base64UrlToUtf8(codeMatch[0].slice(PACK_CODE_PREFIX.length));
      } catch (_) {
        return { ok: false, error: 'Could not decode that share code.' };
      }
    }

    let parsed;
    try {
      parsed = JSON.parse(jsonStr);
    } catch (_) {
      return { ok: false, error: 'Invalid pack format. Paste a PROMPTICON1 code or JSON.' };
    }
    return sanitizePack(parsed);
  }

  function createCustomProfileId(name, existingProfiles = {}) {
    const base = String(name || 'pack')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 24) || 'pack';
    let candidate = `custom_${base}`;
    let suffix = 2;
    while (existingProfiles && candidate in existingProfiles) {
      candidate = `custom_${base}_${suffix}`;
      suffix += 1;
    }
    return candidate;
  }

  function isCustomProfileId(profileId, defaultProfiles = {}) {
    return Boolean(profileId && !(profileId in defaultProfiles));
  }

  function buildPackShareMessage(profile, installUrl) {
    const code = encodePack(profile);
    if (!code) return null;
    const name = profile?.name || 'Custom';
    const icon = profile?.icon || '📦';
    const count = Array.isArray(profile?.quickReplies) ? profile.quickReplies.length : 0;
    const link = typeof installUrl === 'string' && installUrl.trim() ? installUrl.trim() : '';
    const installLine = link ? `\nGet Prompticon free: ${link}` : '';
    return `${icon} ${name} Prompticon Pack (${count} quick replies) - import in Prompticon:\n${code}${installLine}`;
  }

  const BACKUP_KIND = 'prompticon-backup';
  const BACKUP_FORMAT_VERSION = 1;
  const BACKUP_SETTING_KEYS = [
    'activeProfile', 'autoSend', 'includeDefaultReplies', 'smartQuestionDetection',
    'toolbarEnabled', 'compactToolbar', 'toolbarPlacement', 'toolbarFadeEnabled',
    'toolbarFadeSeconds', 'siteEnabled', 'timeSavedTracking', 'siteProfileMatch', 'siteProfiles'
  ];

  function sanitizeBackupProfiles(rawProfiles) {
    const profiles = {};
    if (!rawProfiles || typeof rawProfiles !== 'object') return profiles;
    for (const [id, profile] of Object.entries(rawProfiles)) {
      const validated = sanitizePack(profile);
      if (!validated.ok) continue;
      const key = /^[a-z0-9_]{1,40}$/i.test(id) ? id : createCustomProfileId(validated.pack.name, profiles);
      profiles[key] = {
        icon: validated.pack.icon,
        name: validated.pack.name,
        quickReplies: validated.pack.quickReplies
      };
    }
    return profiles;
  }

  function sanitizeBackup(raw) {
    if (!raw || typeof raw !== 'object') return { ok: false, error: 'Backup must be a valid object.' };
    if (raw.kind !== BACKUP_KIND) return { ok: false, error: 'Not a Prompticon backup file.' };
    if (raw.v !== BACKUP_FORMAT_VERSION) return { ok: false, error: 'Unsupported backup version.' };

    const profiles = sanitizeBackupProfiles(raw.profiles);
    if (!Object.keys(profiles).length) return { ok: false, error: 'Backup contains no valid packs.' };

    const settings = {};
    const rawSettings = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
    for (const key of BACKUP_SETTING_KEYS) {
      const value = rawSettings[key];
      if (value === undefined || value === null) continue;
      if (key === 'siteEnabled' || key === 'siteProfiles') {
        if (typeof value !== 'object' || Array.isArray(value)) continue;
        const clean = {};
        for (const [entryKey, entryValue] of Object.entries(value)) {
          if (key === 'siteEnabled' && typeof entryValue === 'boolean') clean[entryKey] = entryValue;
          if (key === 'siteProfiles' && typeof entryValue === 'string' && /^[a-z0-9_]{1,40}$/i.test(entryKey)) clean[entryKey] = entryValue;
        }
        settings[key] = clean;
        continue;
      }
      if (typeof value === 'boolean' || typeof value === 'string' || typeof value === 'number') settings[key] = value;
    }
    return { ok: true, backup: { profiles, settings } };
  }

  function exportBackupJson(profiles, settings) {
    const cleanProfiles = sanitizeBackupProfiles(profiles);
    if (!Object.keys(cleanProfiles).length) return null;
    return JSON.stringify({
      kind: BACKUP_KIND,
      v: BACKUP_FORMAT_VERSION,
      exportedAt: new Date().toISOString(),
      profiles: cleanProfiles,
      settings: settings && typeof settings === 'object' ? settings : {}
    }, null, 2);
  }

  return {
    PACK_CODE_PREFIX,
    PACK_FORMAT_VERSION,
    LOCAL_PROFILES_FALLBACK_KEY,
    BACKUP_KIND,
    BACKUP_FORMAT_VERSION,
    sanitizePack,
    encodePack,
    exportPackJson,
    decodePack,
    createCustomProfileId,
    isCustomProfileId,
    buildPackShareMessage,
    sanitizeBackup,
    exportBackupJson
  };
});
