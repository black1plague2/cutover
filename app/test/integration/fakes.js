// In-memory stand-ins for @forge/kvs, @forge/api, @forge/events, @forge/resolver and a tiny Jira/Confluence simulator.
import { PROTOCOL_V1 } from '../../src/core/sample.js';

export const world = {
  kv: new Map(),
  queue: [],
  pages: new Map(), // id -> {title, spaceId, versions: adf[]}
  issues: new Map(), // key -> {id,key,summary,labels,project,statusCategory,comments,props,fields}
  denied: new Set(),
  readOnly: new Set(),
  failCreateAt: null,
  createCalls: 0,
  seq: { page: 1000, issue: 0 },
  calls: [],
};

export function resetWorld() {
  world.kv.clear();
  world.queue.length = 0;
  world.pages.clear();
  world.issues.clear();
  world.denied.clear();
  world.readOnly.clear();
  world.failCreateAt = null;
  world.createCalls = 0;
  world.seq = { page: 1000, issue: 0 };
  world.calls.length = 0;
}

// ---------- kvs ----------
export const kvsModule = {
  kvs: {
    async get(key) {
      return world.kv.has(key) ? structuredClone(world.kv.get(key)) : undefined;
    },
    async set(key, value, options) {
      if (options?.keyPolicy === 'FAIL_IF_EXISTS' && world.kv.has(key)) throw new Error('KEY_ALREADY_EXISTS');
      world.kv.set(key, structuredClone(value));
    },
    async delete(key) {
      world.kv.delete(key);
    },
    query() {
      const q = { prefix: '' };
      const b = {
        where: (_p, cond) => ((q.prefix = cond.beginsWith), b),
        limit: () => b,
        cursor: () => b,
        getMany: async () => ({ results: [...world.kv.entries()].filter(([k]) => k.startsWith(q.prefix)).map(([key, value]) => ({ key, value })) }),
      };
      return b;
    },
  },
  WhereConditions: { beginsWith: (v) => ({ beginsWith: v }) },
};

// ---------- events / resolver ----------
export const eventsModule = {
  Queue: class {
    constructor(p) {
      this.key = p.key;
    }
    async push(events) {
      world.queue.push(...(Array.isArray(events) ? events : [events]));
      return { jobId: 'job-1' };
    }
  },
  InvocationError: class {
    constructor(retryOptions) {
      this.retryOptions = retryOptions;
    }
  },
  InvocationErrorCode: { FUNCTION_RETRY_REQUEST: 'FUNCTION_RETRY_REQUEST' },
};

export class FakeResolver {
  fns = {};
  define(name, fn) {
    this.fns[name] = fn;
    return this;
  }
  getDefinitions() {
    return async ({ call, context }) => this.fns[call.functionKey]({ payload: call.payload, context });
  }
}

// ---------- Atlassian simulator ----------
const res = (status, body) => ({
  ok: status >= 200 && status < 300,
  status,
  statusText: String(status),
  json: async () => body,
  text: async () => (body === null || body === undefined ? '' : JSON.stringify(body)),
});

export const route = (strings, ...vals) => strings.reduce((acc, s, i) => acc + s + (i < vals.length ? encodeURIComponent(vals[i]) : ''), '');

function labelsOf(jql) {
  const all = [...jql.matchAll(/labels = "([^"]+)"/g)].map((m) => m[1]);
  const any = (/labels in \(([^)]*)\)/.exec(jql)?.[1] || '').split(',').map((s) => s.trim().replace(/"/g, '')).filter(Boolean);
  const project = /project = "([^"]+)"/.exec(jql)?.[1];
  return { all, any, project };
}

function issueJson(i) {
  return { id: i.id, key: i.key, fields: { summary: i.summary, labels: i.labels, project: { key: i.project }, status: { name: i.statusCategory === 'done' ? 'Done' : 'To Do', statusCategory: { key: i.statusCategory } }, ...i.fields } };
}

export function addIssue({ project = 'CARD', summary, labels = [], statusCategory = 'new' }) {
  const n = ++world.seq.issue;
  const issue = { id: String(10000 + n), key: `${project}-${n}`, summary, labels, project, statusCategory, comments: [], props: {}, fields: {} };
  world.issues.set(issue.key, issue);
  return issue;
}

export function simulate(as, product, url, init = {}) {
  const u = new URL(url, 'http://x');
  const path = u.pathname;
  const method = init.method || 'GET';
  const body = init.body ? JSON.parse(init.body) : null;
  world.calls.push({ as, product, method, path });

  if (product === 'confluence') {
    if (method === 'GET' && path === '/wiki/api/v2/spaces') return res(200, { results: [{ id: '100', key: 'DOCS', name: 'Docs', type: 'global' }] });
    if (method === 'POST' && path === '/wiki/api/v2/pages') {
      if ([...world.pages.values()].some((p) => p.title === body.title && p.spaceId === body.spaceId)) return res(400, { errors: [{ title: 'A page with this title already exists' }] });
      const id = String(++world.seq.page);
      world.pages.set(id, { title: body.title, spaceId: body.spaceId, versions: [JSON.parse(body.body.value)] });
      return res(200, { id, title: body.title, spaceId: body.spaceId, version: { number: 1 }, _links: { webui: `/spaces/DOCS/pages/${id}` } });
    }
    const m = /^\/wiki\/api\/v2\/pages\/(\d+)$/.exec(path);
    if (m) {
      const page = world.pages.get(m[1]);
      if (!page) return res(404, {});
      if (method === 'GET') {
        const v = u.searchParams.get('version') ? Number(u.searchParams.get('version')) : page.versions.length;
        const out = { id: m[1], title: page.title, spaceId: page.spaceId, version: { number: v }, _links: { webui: `/spaces/DOCS/pages/${m[1]}` } };
        if (u.searchParams.get('body-format')) out.body = { atlas_doc_format: { representation: 'atlas_doc_format', value: JSON.stringify(page.versions[v - 1]) } };
        return res(200, out);
      }
      if (method === 'PUT') {
        if (body.version.number !== page.versions.length + 1) return res(409, {});
        page.versions.push(JSON.parse(body.body.value));
        return res(200, { id: m[1], title: page.title, version: { number: page.versions.length } });
      }
    }
  }

  if (product === 'jira') {
    if (path.startsWith('/rest/api/3/mypermissions')) {
      const pk = u.searchParams.get("projectKey");
      return res(200, { permissions: { CREATE_ISSUES: { havePermission: !world.denied.has(pk) && !world.readOnly?.has(pk) } } });
    }
    let m = /^\/rest\/api\/3\/project\/([^/]+)$/.exec(path);
    if (m) return world.denied.has(m[1]) ? res(404, {}) : res(200, { key: m[1] });
    if (/\/issue\/createmeta\/[^/]+\/issuetypes$/.test(path)) return res(200, { issueTypes: [{ id: '1', name: 'Epic', subtask: false }, { id: '2', name: 'Task', subtask: false }, { id: '3', name: 'Sub-task', subtask: true }] });
    if (method === 'POST' && path === '/rest/api/3/issue') {
      world.createCalls++;
      if (world.failCreateAt && world.createCalls === world.failCreateAt) return res(500, {});
      const f = body.fields;
      const issue = addIssue({ project: f.project.key, summary: f.summary, labels: f.labels });
      issue.fields = { description: f.description, duedate: f.duedate };
      return res(201, { id: issue.id, key: issue.key });
    }
    if (method === 'POST' && path === '/rest/api/3/search/jql') {
      const { all, any, project } = labelsOf(body.jql);
      const hits = [...world.issues.values()].filter((i) => (!project || i.project === project) && all.every((l) => i.labels.includes(l)) && (!any.length || any.some((l) => i.labels.includes(l))));
      return res(200, { issues: hits.map(issueJson), isLast: true });
    }
    m = /^\/rest\/api\/3\/issue\/([^/]+)$/.exec(path);
    if (m && method === 'GET') return world.issues.has(m[1]) ? res(200, issueJson(world.issues.get(m[1]))) : res(404, {});
    m = /^\/rest\/api\/3\/issue\/([^/]+)\/comment$/.exec(path);
    if (m && method === 'POST') {
      world.issues.get(m[1]).comments.push(body.body);
      return res(201, { id: 'c1' });
    }
    m = /^\/rest\/api\/3\/issue\/([^/]+)\/properties\/([^/]+)$/.exec(path);
    if (m && method === 'PUT') {
      world.issues.get(m[1]).props[m[2]] = body;
      return res(200, {});
    }
  }
  return res(500, { unhandled: `${method} ${path}` });
}

export const apiModule = {
  route,
  asApp: () => ({ requestJira: async (u, i) => simulate('app', 'jira', u, i), requestConfluence: async (u, i) => simulate('app', 'confluence', u, i) }),
  asUser: () => ({ requestJira: async (u, i) => simulate('user', 'jira', u, i), requestConfluence: async (u, i) => simulate('user', 'confluence', u, i) }),
};

// ---------- helpers for tests ----------
export const commentText = (c) => JSON.stringify(c);
export const visitIssue = (siteId) => [...world.issues.values()].find((i) => i.labels.includes('visit') && i.labels.includes(`site-${siteId.toLowerCase()}`));
export const setDone = (key, done = true) => (world.issues.get(key).statusCategory = done ? 'done' : 'new');
export { PROTOCOL_V1 };
