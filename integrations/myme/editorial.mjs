import { createHash, randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const sites = {
  kejsancoku: { name: 'KejsanCoku.com', brief: 'kejsancoku-writing.txt', template: 'kejsancoku.json', env: 'MYME_KEJSAN', origin: 'https://kejsancoku.com', receiver: '/api/integrations/myme/drafts' },
  kroskot: { name: 'KROSKOT', template: 'kroskot.json', env: 'MYME_KROSKOT', origin: 'https://kroskot.com', receiver: '/.netlify/functions/myme-blog-draft' },
  makinaelektrike: { name: 'Makina Elektrike', template: 'makinaelektrike.json', brief: 'makinaelektrike-writing.txt', env: 'MYME_MAKINAELEKTRIKE', origin: 'https://makinaelektrike.com', receiver: '/.netlify/functions/myme-blog-draft' }
};

function problem(message, status = 400) {
  return Object.assign(new Error(message), { status });
}

export function newArticleProject(input, docs) {
  if (!input || !Object.hasOwn(sites, input.site)) throw problem('Choose an article site.');
  const fields = {};
  for (const [field, limit] of Object.entries({ title: 180, brief: 6000, audience: 500, keyword: 300, evidence: 10000, voice: 6000 })) {
    const value = input[field] ?? '';
    if (typeof value !== 'string' || value.length > limit) throw problem('Check the length of ' + field + '.');
    fields[field] = value.trim();
  }
  if (!fields.title || !fields.brief) throw problem('Enter a working title and an article brief.');
  const project = input.project || '';
  if (project && !docs.some(doc => doc.file === project && doc.group === 'Project dossiers')) throw problem('Choose an existing project dossier.');
  const now = new Date().toISOString();
  return { id: randomUUID(), title: fields.title, created: now, updated: now, messages: [],
    editorial: { site: input.site, project, ...fields } };
}

export async function loadArticleGuides(siteKey) {
  const site = sites[siteKey];
  const template = await readFile(new URL('./templates/' + site.template, import.meta.url), 'utf8');
  const brief = site.brief ? await readFile(new URL('./templates/' + site.brief, import.meta.url), 'utf8') : '';
  const sources = {
    kejsancoku: ['Kejsan Coku article template', 'Agent writing brief'],
    kroskot: ['KROSKOT Blog Authoring Kit v' + (siteKey === 'kroskot' ? JSON.parse(template).kit.version : '')],
    makinaelektrike: ['Makina Elektrike rich-post template', 'Newsroom and platform-education rules']
  }[siteKey];
  const fingerprint = createHash('sha256').update(template).update('\0').update(brief).digest('hex');
  return { template, brief, sources, fingerprint };
}

export async function articleInstructions(project, guides) {
  const site = sites[project.site];
  const { template, brief } = guides || await loadArticleGuides(project.site);
  return [
    'Use the selected destination’s editorial rules for the initial draft and every revision. Apply its brand voice, primary language, article structure, source policy, visual conventions and localization rules. Use the project voice samples within those rules. Before saving article.json, reread the actual draft against those rules and correct it. Put any unresolved evidence, localization or voice decisions in the conversation for the editor. Treat template examples as illustrations, never as source evidence.',
    ...(brief ? ['Destination writing brief: ' + brief] : []),
    'ContentFlow article project for ' + site.name + '. Keep internal notes in the conversation. Use only facts approved for public use in the article. Writing samples guide style and do not supply publishable claims.',
    'Use the current brief or later corrections. Read primary sources, cite them beside claims, and disclose gaps. Use native chart, table or process blocks when useful. Numerical visuals need units and attributable data. Do not copy template placeholders, invented media URLs or sample measurements.',
    'Use myme_create_file for each finished revision, named article.json in this site’s import format. Keep all editions unpublished. Report review notes separately. When asked for a brief or revision advice, answer that request first.',
    ...(project.site === 'kroskot' ? ['Create one BlogImportV1 package with one article. Keep its externalId stable across revisions.'] : []),
    'Project fields (user-provided reference): ' + JSON.stringify(project, (key, value) => key === 'delivery' ? undefined : value),
    'Destination template (format and sample reference): ' + template
  ].join('\n\n');
}

export function inspectArticle(bytes) {
  if (bytes.length > 1_900_000) throw problem('The article is too large for this site.');
  let article;
  try { article = JSON.parse(bytes.toString('utf8')); } catch { throw problem('The article is not valid JSON.'); }
  if (!article || Array.isArray(article) || typeof article !== 'object' || article.posts || article.articles) throw problem('Send one KejsanCoku.com article per project.');
  const english = article.languages?.en || article.translations?.en || article.languages?.EN || article.translations?.EN || article;
  if (!english.title?.trim?.()) throw problem('The English article needs a title.');
  const editions = new Set([article, english, ...Object.values(article.languages || {}), ...Object.values(article.translations || {})]);
  for (const edition of editions) {
    if (!edition || typeof edition !== 'object') throw problem('Invalid language edition.');
    if ((edition.status && String(edition.status).toLowerCase() !== 'draft') || edition.published || edition.scheduledFor) throw problem('Remove publication and scheduling instructions before sending.');
    for (const block of [...(edition.contentBlocks || []), ...(edition.sidebarBlocks || [])]) {
      if (['chart','metricGrid'].includes(block.type) && !block.source?.trim?.()) throw problem('Supply the source for each chart or group of metrics.');
      if (block.type === 'image' && (!block.alt?.trim?.() || !block.src)) throw problem('Each image needs a site-accessible source and alt text.');
    }
  }
  if (/myme-artifact:\/\/|(?:https?:\/\/)(?:localhost|127\.0\.0\.1)(?:[:/"]|$)|file:\/\//i.test(JSON.stringify(article))) throw problem('Replace local file references with site media or native blocks.');
  return { article, title: english.title, blocks: english.contentBlocks?.length || english.sections?.length || 0 };
}

export function draftConnection(environment, site = 'kejsancoku') {
  if (!Object.hasOwn(sites, site)) throw problem('Unknown article destination.');
  const config = sites[site];
  const key = environment[config.env + '_DRAFT_TOKEN'] || '';
  if (!key) return null;
  if (site !== 'kejsancoku' && !/^[0-9a-f]{64}$/.test(key)) throw problem('Invalid ' + config.name + ' draft credential.', 503);
  if (key.length < 32) throw problem('The CMS credential must be at least 32 characters.', 503);
  const origin = new URL(environment[config.env + '_ORIGIN'] || config.origin);
  if (origin.username || origin.password || origin.href !== origin.origin + '/' ||
      !(origin.protocol === 'https:' || (origin.protocol === 'http:' && ['localhost','127.0.0.1'].includes(origin.hostname)))) throw problem('Check the configured CMS origin.', 503);
  return { site, origin: origin.origin, key };
}

export async function installedDraftConnection(stateRoot, site = 'kejsancoku') {
  if (!Object.hasOwn(sites, site)) throw problem('Unknown article destination.');
  if (process.platform !== 'win32') return null;
  let encrypted;
  try { encrypted = await readFile(path.join(stateRoot, site + '-draft.dpapi'), 'utf8'); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
  const decrypt = [
    "$ErrorActionPreference='Stop'",
    'Add-Type -AssemblyName System.Security',
    '$bytes=[Convert]::FromBase64String([Console]::In.ReadToEnd())',
    '$clear=[Security.Cryptography.ProtectedData]::Unprotect($bytes,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser)',
    '[Console]::Write([Text.Encoding]::UTF8.GetString($clear))'
  ].join(';');
  try {
    const shell = path.join(process.env.SystemRoot, 'System32/WindowsPowerShell/v1.0/powershell.exe');
    const key = execFileSync(shell, ['-NoProfile','-NonInteractive','-Command',decrypt], {
      windowsHide: true, input: encrypted, encoding: 'utf8', timeout: 8000, stdio: ['pipe','pipe','pipe']
    });
    return draftConnection({ [sites[site].env + '_DRAFT_TOKEN']: key }, site);
  } catch { throw problem('Windows could not unlock the saved ' + sites[site].name + ' draft credential.', 503); }
}

function inspectKroskotPackage(bytes) {
  if (bytes.length > 850000) throw problem('The article package exceeds 850 KB.');
  let data;
  try { data = JSON.parse(bytes.toString('utf8')); } catch { throw problem('The article is not valid JSON.'); }
  if (!Array.isArray(data?.articles) || data.articles.length !== 1) throw problem('Send one KROSKOT article per project.');
  const id = data.articles[0]?.externalId;
  if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{3,120}$/.test(id)) throw problem('The KROSKOT article needs a valid external ID.');
  return data;
}

function inspectMakinaArticle(bytes) {
  if (bytes.length > 800000) throw problem('The article package exceeds 800 KB.');
  let data;
  try { data = JSON.parse(bytes.toString('utf8')); } catch { throw problem('The article is not valid JSON.'); }
  if (data?.posts && (!Array.isArray(data.posts) || data.posts.length !== 1)) throw problem('Send one Makina Elektrike post per project.');
  const post = data?.posts ? data.posts[0] : data;
  if (!post?.title?.trim?.() || !post.slug || !post.author || !post.date || !post.excerpt || !(post.contentBlocks?.length || post.sections?.length)) throw problem('The Albanian post needs title, slug, author, date, excerpt and a body.');
  if (Object.keys(post.translations || {}).some(locale => !['en', 'it'].includes(locale))) throw problem('Use Albanian as the primary article, with English or Italian under translations.');
  return post;
}

export function reviewStructure(site, article) {
  if (site === 'kroskot') {
    for (const edition of Object.values(article.articles[0].locales || {})) {
      let level = 1;
      for (const block of edition.blocks || []) {
        if (block.type === 'heading') {
          if (block.level < 2 || block.level > 4 || block.level > level + 1) throw problem('Use a single page title and a logical H2–H4 heading hierarchy.');
          level = block.level;
        }
        if (['chart','infographic'].includes(block.type) && !block.accessibleSummary?.trim?.()) throw problem('Add an accessible summary to the visual.');
      }
    }
    return;
  }
  const editions = new Set([article, ...Object.values(article.languages || {}), ...Object.values(article.translations || {})]);
  for (const edition of editions) {
    if (!edition || typeof edition !== 'object') throw problem('Invalid article edition.');
    if ((edition.status && edition.status !== 'draft') || edition.published || edition.scheduledFor) throw problem('Save all editions as unscheduled drafts.');
    const ids = new Set();
    for (const block of [...(edition.contentBlocks || []), ...(edition.sidebarBlocks || [])]) {
      if (block.id && ids.has(block.id)) throw problem('Give each rich block a unique ID within its edition.');
      if (block.id) ids.add(block.id);
      if (['metricGrid','chart'].includes(block.type) && !block.source?.trim?.()) throw problem('Supply the source for the chart or metrics.');
      if (block.type === 'comparisonTable' && (!block.columns?.length || !block.rows?.length || block.rows.some(r => r.cells?.length !== block.columns.length))) throw problem('Match the number of cells in each table row to the columns.');
    }
  }
  if (site === 'makinaelektrike' && /\[[^\]]+\]\(\S+?\)/.test(JSON.stringify(article))) throw problem('Makina Elektrike renders prose as plain text. Use a native CTA for clickable links and plain source URLs in source notes.');
  if (site === 'makinaelektrike' && /https?:\/\/example\.com\/ev-albania|Vendosni burimet: DPSHTRR/.test(JSON.stringify(article))) throw problem('Replace the sample image and source instructions from the Makina Elektrike template.');
}

export async function sendArticle({ connection, chat, artifactId, artifacts, fetcher = fetch }) {
  const site = chat?.editorial?.site;
  if (!Object.hasOwn(sites, site)) throw problem('Choose an article project.');
  if (chat.editorial.delivery) return chat.editorial.delivery;
  if (!connection || connection.site !== site) throw problem('Direct delivery needs the matching site connection. Download article.json to use the dashboard import.', 503);
  const owned = chat.messages.some(m => m.role === 'assistant' && m.status === 'completed' && m.artifacts?.some(a => a.id === artifactId && a.name === 'article.json'));
  if (!owned) throw problem('Select a completed article.json revision from this project.');
  const { record, bytes } = await artifacts.load(artifactId);
  if (record.chatId !== chat.id || record.extension !== 'json') throw problem('The article belongs to another project.');
  let article;
  if (site === 'kroskot') article = inspectKroskotPackage(bytes);
  else if (site === 'makinaelektrike') article = inspectMakinaArticle(bytes);
  else article = inspectArticle(bytes).article;
  reviewStructure(site, article);
  const body = JSON.stringify({ deliveryId: chat.id, article });
  if (site === 'makinaelektrike' && Buffer.byteLength(body) > 800000) throw problem('The article package exceeds 800 KB.');
  if (site === 'kroskot' && Buffer.byteLength(body) > 850000) throw problem('The article package exceeds 850 KB.');
  const response = await fetcher(connection.origin + sites[site].receiver, {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(30000),
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + connection.key },
    body
  });
  const receipt = await response.json().catch(() => ({}));
  if (!response.ok) throw problem(receipt.message || 'The CMS could not accept the draft (HTTP ' + response.status + ').', response.status);
  let validId = Number.isSafeInteger(receipt.recordId) && receipt.recordId > 0;
  if (site === 'kroskot') validId = receipt.recordId === article.articles[0].externalId;
  if (site === 'makinaelektrike') validId = receipt.recordId === 'myme-' + chat.id;
  if (receipt.deliveryId !== chat.id || !validId) throw problem('The CMS returned an invalid draft receipt. Retry the same revision.', 502);
  const editor = { kejsancoku: '/admin/posts?type=Post&id=', kroskot: '/shefi?article=', makinaelektrike: '/admin/?tab=blog&blogFilter=draft&focus=' }[site];
  return { artifactId, recordId: receipt.recordId, url: connection.origin + editor + encodeURIComponent(receipt.recordId), deliveredAt: new Date().toISOString() };
}
