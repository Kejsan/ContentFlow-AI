import test from 'node:test';
import assert from 'node:assert/strict';
import { newArticleProject, articleInstructions, inspectArticle, sendArticle, draftConnection, loadArticleGuides, reviewStructure } from './editorial.mjs';

const form = { site: 'kejsancoku', title: 'Bilingual writing', brief: 'Walk through one translated example.', voice: 'Use an example first.' };
const draft = { title: form.title, status: 'draft', contentBlocks: [{ type: 'chart', source: 'Dataset A', items: [{label:'Sample', value:2}] }] };
const bytes = value => Buffer.from(JSON.stringify(value));

test('article prompts include the selected brief, writing samples and actual target template', async () => {
  const chat = newArticleProject(form, []);
  const prompt = await articleInstructions(chat.editorial);
  for (const expected of [form.brief, form.voice, 'comparisonTable', 'article.json']) assert.ok(prompt.includes(expected));
  const kroskot = newArticleProject({...form, site:'kroskot'}, []);
  assert.match(await articleInstructions(kroskot.editorial), /embeddedSchema/);
  assert.throws(() => newArticleProject({...form, project:'projects/missing.md'}, []), /dossier/);
});

test('delivery rejects local media, unsourced metrics, and scheduled translations', () => {
  assert.equal(inspectArticle(bytes(draft)).blocks, 1);
  assert.throws(() => inspectArticle(bytes({...draft, imageUrl:'file:///chart.png'})), /local file/);
  assert.throws(() => inspectArticle(bytes({...draft, contentBlocks:[{type:'chart'}]})), /source/);
  assert.throws(() => inspectArticle(bytes({...draft, translations:{sq:{status:'scheduled'}}})), /scheduling/);
});

test('only the selected finished project artifact can be delivered, and the editor link stays on the configured site', async () => {
  const chat = newArticleProject(form, []);
  const connection = draftConnection({MYME_KEJSAN_DRAFT_TOKEN:'x'.repeat(64)});
  const artifactId = 'example';
  const artifacts = {load:async () => ({record:{chatId:chat.id, extension:'json'}, bytes:bytes(draft)})};
  const fetcher = async (url, options) => {
    assert.equal(new URL(url).origin, 'https://kejsancoku.com');
    assert.equal(options.redirect, 'error');
    assert.deepEqual(JSON.parse(options.body), {deliveryId:chat.id, article:draft});
    return Response.json({recordId:12, deliveryId:chat.id, url:'https://example.org'});
  };
  const args = {connection, chat, artifactId, artifacts, fetcher};
  await assert.rejects(sendArticle(args), /completed/);
  chat.messages.push({role:'assistant',status:'completed',artifacts:[{id:artifactId,name:'article.json'}]});
  const receipt = await sendArticle(args);
  assert.equal(receipt.url, 'https://kejsancoku.com/admin/posts?type=Post&id=12');
  chat.editorial.delivery = receipt;
  assert.deepEqual(await sendArticle({...args,fetcher:() => assert.fail('Unexpected second request')}), receipt);
});

test('KROSKOT sends one native package with its own credential and verifies the returned article ID', async () => {
  const chat = newArticleProject({...form, site:'kroskot'}, []);
  const artifactId = 'selected-revision';
  chat.messages.push({role:'assistant', status:'completed', artifacts:[{id:artifactId, name:'article.json'}]});
  const data = {articles:[{externalId:'service-guide'}]};
  const artifacts = {load:async () => ({record:{chatId:chat.id, extension:'json'}, bytes:bytes(data)})};
  const environment = {MYME_KEJSAN_DRAFT_TOKEN:'x'.repeat(64), MYME_KROSKOT_DRAFT_TOKEN:'a'.repeat(64)};
  const connection = draftConnection(environment, 'kroskot');
  const args = {chat, artifacts, artifactId, connection};
  const fetcher = async (url, options) => {
    assert.equal(url, 'https://kroskot.com/.netlify/functions/myme-blog-draft');
    assert.equal(options.headers.Authorization, 'Bearer ' + environment.MYME_KROSKOT_DRAFT_TOKEN);
    assert.deepEqual(JSON.parse(options.body), {deliveryId:chat.id, article:data});
    return Response.json({recordId:'service-guide', deliveryId:chat.id});
  };
  assert.equal((await sendArticle({...args, fetcher})).url, 'https://kroskot.com/shefi?article=service-guide');
  assert.equal(draftConnection({MYME_KEJSAN_DRAFT_TOKEN:environment.MYME_KEJSAN_DRAFT_TOKEN}, 'kroskot'), null);
  await assert.rejects(sendArticle({...args, connection:draftConnection(environment), fetcher}), /matching site/);
  await assert.rejects(sendArticle({...args, fetcher:async () => Response.json({deliveryId:chat.id, recordId:'another-id'})}), /invalid draft receipt/);
  data.articles.push({externalId:'another-draft'});
  await assert.rejects(sendArticle({...args, fetcher}), /one KROSKOT article/);
});

test('each writing project loads its own actual guide and companion brief on every revision', async () => {
  for (const [site, phrases] of Object.entries({
    kejsancoku: ['KEJSAN COKU BLOG', 'TRANSLATE COMPLETELY IF REQUESTED'],
    kroskot: ['brandVoice', 'accessibleSummary'],
    makinaelektrike: ['Redaksia Makina Elektrike', 'Albanian is the source language', 'Explain unfamiliar EV terms'],
  })) {
    const guides = await loadArticleGuides(site);
    const prompt = await articleInstructions(newArticleProject({ ...form, site }, []).editorial, guides);
    for (const phrase of phrases) assert.ok(prompt.includes(phrase), site + ': ' + phrase);
    assert.match(guides.fingerprint, /^[0-9a-f]{64}$/);
    assert.equal(prompt.includes('KEJSAN COKU BLOG'), site === 'kejsancoku');
    assert.equal(prompt.includes('Makina Elektrike newsroom guidance'), site === 'makinaelektrike');
  }
});

test('Makina Elektrike sends only the selected post, verifies its site-specific editor URL, and checks rich blocks', async () => {
  const chat = newArticleProject({ ...form, site:'makinaelektrike' }, []);
  chat.messages.push({ role:'assistant', status:'completed', artifacts:[{ id:'a', name:'article.json' }] });
  const post = { title:'Shënim', slug:'shenim', author:'Redaksia', date:'2026-12-11', excerpt:'Udhëzues',
    contentBlocks:[{ type:'comparisonTable', columns:['Hapi'], rows:[{ cells:['Verifiko'] }] }] };
  const args = { chat, connection:draftConnection({ MYME_MAKINAELEKTRIKE_DRAFT_TOKEN:'c'.repeat(64) }, 'makinaelektrike'),
    artifactId:'a', artifacts:{ load:async () => ({record:{chatId:chat.id, extension:'json'}, bytes:bytes({posts:[post]})}) } };
  const result = await sendArticle({ ...args, fetcher:async (url, options) => {
    assert.equal(url, 'https://makinaelektrike.com/.netlify/functions/myme-blog-draft');
    assert.deepEqual(JSON.parse(options.body).article, post);
    return Response.json({ deliveryId:chat.id, recordId:'myme-' + chat.id });
  } });
  assert.equal(result.url, 'https://makinaelektrike.com/admin/?tab=blog&blogFilter=draft&focus=myme-' + chat.id);
  assert.throws(() => reviewStructure('makinaelektrike', { ...post, excerpt:'[Map](/map)' }), /plain text/);
  post.contentBlocks[0].rows[0].cells = [];
  assert.throws(() => reviewStructure('makinaelektrike', post), /table row/);
  assert.throws(() => reviewStructure('kroskot', {articles:[{locales:{en:{blocks:[{type:'heading',level:3}]}}}]}), /hierarchy/);
});
