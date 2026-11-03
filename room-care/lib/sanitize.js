// Keep only room/operational fields from Stayntouch messages. Everything else is discarded before
// anything is saved, so guest names, contact details, payment and notes never reach the database.

// Field names we may keep (prefix match, case-insensitive). Container names let us look inside.
const ALLOW = /^(event|event_?type|type|action|topic|object|data|payload|attributes|reservation|room|rooms|hotel|property|status|room_?status|service_?status|hk_?status|fo_?status|housekeeping|occupan|occupied|vacant|from_?room|to_?room|old_?room|new_?room|reservation_?id|id$|uuid$|arrival|departure|check_?in|check_?out|business_?date|date|time|timestamp|created|updated|reason|out_?of|number$|no$|code$)/i;

// Never kept, even if the name also matches ALLOW (e.g. "room_guest_name").
const DENY = /name|first|last|email|mail|phone|mobile|(^|_)tel|fax|address|street|city|state|zip|postal|country|birth|dob|(^|_)age$|gender|passport|document|nationality|card|cc_|pan|payment|billing|folio|amount|balance|rate|price|revenue|charge|tax|note|comment|message|remark|request|preference|company|agent|travel|member|loyalty|vehicle|plate|ip_|ip$|guest|account|confirmation|signature|token|secret|key/i;

const MAX_STR = 120, MAX_ITEMS = 50, MAX_DEPTH = 6;

export function sanitize(input) {
  const dropped = new Set();
  const walk = (v, path, depth) => {
    if (v === null || typeof v === 'boolean' || typeof v === 'number') return v;
    if (typeof v === 'string') return v.length > MAX_STR ? undefined : v;
    if (depth > MAX_DEPTH) return undefined;
    if (Array.isArray(v)) return v.slice(0, MAX_ITEMS).map(x => walk(x, path, depth + 1)).filter(x => x !== undefined);
    if (typeof v === 'object') {
      const out = {};
      for (const [k, val] of Object.entries(v)) {
        const p = path ? `${path}.${k}` : k;
        if (DENY.test(k) || !ALLOW.test(k)) { dropped.add(p.replace(/\.\d+(?=\.|$)/g, '[]')); continue; }
        const w = walk(val, p, depth + 1);
        if (w !== undefined && !(typeof w === 'object' && w !== null && !Array.isArray(w) && !Object.keys(w).length)) out[k] = w;
      }
      return out;
    }
    return undefined;
  };
  const kept = walk(input, '', 0) ?? {};
  return { kept, dropped: [...dropped].slice(0, 200) };
}
