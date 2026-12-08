// Confluence Cloud REST v2 wrapper. `as` is 'user' (respects the caller's permissions) or 'app'.
import { asApp, asUser, route } from '@forge/api';
import { readJson, JSON_HEADERS } from './common.js';

const client = (as) => (as === 'user' ? asUser() : asApp());

function parseBody(page) {
  const raw = page?.body?.atlas_doc_format?.value;
  if (!raw) return null;
  return typeof raw === 'string' ? JSON.parse(raw) : raw;
}

/**
 * Fetches a page with its ADF body. `version` is optional (omitted = latest).
 * @returns {{id,title,spaceId,versionNumber,adf,webui}}
 */
export async function getPage(pageId, { version, as = 'app' } = {}) {
  const r = version
    ? route`/wiki/api/v2/pages/${pageId}?body-format=atlas_doc_format&version=${version}`
    : route`/wiki/api/v2/pages/${pageId}?body-format=atlas_doc_format`;
  const page = await readJson(await client(as).requestConfluence(r, { headers: { Accept: 'application/json' } }), 'Confluence get page');
  return {
    id: String(page.id),
    title: page.title,
    spaceId: page.spaceId ? String(page.spaceId) : null,
    versionNumber: page.version?.number ?? null,
    adf: parseBody(page),
    webui: page._links?.webui || null,
  };
}

/** Current version number (and title) without needing the body. */
export async function getCurrentVersion(pageId, { as = 'app' } = {}) {
  const page = await readJson(await client(as).requestConfluence(route`/wiki/api/v2/pages/${pageId}`, { headers: { Accept: 'application/json' } }), 'Confluence get page');
  return { versionNumber: page.version?.number ?? null, title: page.title, spaceId: page.spaceId ? String(page.spaceId) : null };
}

export async function listSpaces({ as = 'user' } = {}) {
  const data = await readJson(await client(as).requestConfluence(route`/wiki/api/v2/spaces?limit=25`, { headers: { Accept: 'application/json' } }), 'Confluence list spaces');
  return (data?.results || []).map((s) => ({ id: String(s.id), key: s.key, name: s.name, type: s.type }));
}

export async function createPage({ spaceId, title, adf, as = 'user' }) {
  const body = JSON.stringify({
    spaceId: String(spaceId),
    status: 'current',
    title,
    body: { representation: 'atlas_doc_format', value: JSON.stringify(adf) },
  });
  const page = await readJson(await client(as).requestConfluence(route`/wiki/api/v2/pages`, { method: 'POST', headers: JSON_HEADERS, body }), 'Confluence create page');
  return { id: String(page.id), title: page.title, versionNumber: page.version?.number ?? 1, webui: page._links?.webui || null };
}

/** Writes `adf` as version current+1 (the caller passes the current number). */
export async function updatePage({ pageId, title, adf, currentVersion, message = 'Updated by Cutover sample', as = 'user' }) {
  const body = JSON.stringify({
    id: String(pageId),
    status: 'current',
    title,
    body: { representation: 'atlas_doc_format', value: JSON.stringify(adf) },
    version: { number: currentVersion + 1, message },
  });
  const page = await readJson(await client(as).requestConfluence(route`/wiki/api/v2/pages/${pageId}`, { method: 'PUT', headers: JSON_HEADERS, body }), 'Confluence update page');
  return { id: String(page.id), versionNumber: page.version?.number ?? currentVersion + 1 };
}

const VERSION_RE = /\b(?:version|ver\.?|v)\s*(\d+(?:\.\d+){0,3})\b/i;

function adfText(node, out = []) {
  if (!node) return out;
  if (node.type === 'text') out.push(node.text);
  for (const c of node.content || []) adfText(c, out);
  return out;
}

/**
 * Human label for a protocol version: "Version 2.0" in the title or the first ~600 characters of the ADF,
 * else "v<pageVersion>". Sample study pages carry no label in the text, so the caller passes `sample`.
 */
export function versionLabel({ title, adf, pageVersion, sample = false }) {
  if (sample) return `${pageVersion}.0`;
  const m = VERSION_RE.exec(title || '') || VERSION_RE.exec(adfText(adf).join(' ').slice(0, 600));
  return m ? m[1] : `v${pageVersion}`;
}
