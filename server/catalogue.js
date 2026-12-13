import { readFile } from 'node:fs/promises';
import { check, choice, integer, string } from './input.js';
export const seedFile = new URL('../data/questions.json', import.meta.url);
export async function catalogue(store) {
  return (await store.get('catalogue', 'current')) || { _id: 'current', version: 0, questions: [] };
}
function tags(value) {
  check(Array.isArray(value) && value.length > 0 && value.length <= 16, 'Supply 1–16 tags.');
  const clean = value.map((v) => string(v, 'tag', 50));
  check(
    clean.every((v) => /^[\p{L}\p{N}][\p{L}\p{N} &+/-]*$/u.test(v)) &&
      new Set(clean).size === clean.length,
    'Invalid or duplicate tag.',
  );
  return clean;
}
export async function importFile(store, path = seedFile, initial = false) {
  const input = JSON.parse(await readFile(path, 'utf8'));
  return importQuestions(store, input, initial);
}
export async function importQuestions(store, input, initial = false) {
  check(Array.isArray(input) && input.length > 0, 'Supply an array of questions.');
  const old = await catalogue(store);
  if (initial && old.version) return old.questions.length;
  const merged = new Map(old.questions.map((q) => [q.id, q]));
  const seen = new Set();
  for (const item of input) {
    check(item && typeof item === 'object', 'Invalid question.');
    const id = string(item.id, 'internal ID', 80);
    check(/^[a-z0-9-]+$/.test(id) && !seen.has(id), 'Invalid or duplicate internal ID: ' + id);
    seen.add(id);
    const platform = string(item.platform, 'platform');
    const external = string(item.external, 'external ID', 60, true);
    let link;
    try {
      link = new URL(item.url);
    } catch {
      check(false, 'Invalid question URL.');
    }
    check(
      link.protocol === 'https:' && !link.username && !link.password && !link.search && !link.hash,
      'Supply a canonical HTTPS URL.',
    );
    const url = link.href.replace(/\/$/, '') + '/';
    const previous = merged.get(id);
    check(
      !previous || (previous.platform === platform && previous.external === external),
      'Cannot reassign an existing question ID.',
    );
    check(typeof item.active === 'boolean', 'Supply active or retired status.');
    merged.set(id, {
      id,
      platform,
      external,
      url,
      active: item.active,
      title: string(item.title, 'title'),
      topics: tags(item.topics),
      patterns: tags(item.patterns),
      difficulty: choice(item.difficulty, ['Easy', 'Medium', 'Hard'], 'difficulty'),
      rank: integer(item.rank, 1, 100000, 'curated rank'),
      source: string(item.source, 'source'),
    });
  }
  const questions = [...merged.values()].sort(
    (a, b) => a.rank - b.rank || a.id.localeCompare(b.id),
  );
  const urls = new Set(),
    ids = new Set();
  for (const q of questions) {
    const key = JSON.stringify([q.platform, q.external]);
    check(
      !urls.has(q.url) && (!q.external || !ids.has(key)),
      'Duplicate URL or external ID: ' + q.id,
    );
    urls.add(q.url);
    ids.add(key);
  }
  check(
    Buffer.byteLength(JSON.stringify(questions)) < 8000000,
    'Catalogue exceeds snapshot limit.',
  );
  const next = { _id: 'current', version: old.version + 1, questions };
  const saved = old.version
    ? await store.replace('catalogue', next, old.version)
    : await store.insert('catalogue', next);
  if (!saved && initial) return (await catalogue(store)).questions.length;
  check(saved, 'Catalogue changed during import. Retry.', 409);
  return questions.length;
}
