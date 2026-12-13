import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

export async function openStore({
  mongo = process.env.MONGODB_URI,
  file = process.env.SQLITE_PATH,
} = {}) {
  if (mongo && file) throw new Error('Choose MONGODB_URI or SQLITE_PATH.');
  if (mongo) {
    const { MongoClient } = await import('mongodb');
    const client = new MongoClient(mongo, { serverSelectionTimeoutMS: 5000 });
    try {
      await client.connect();
      const db = client.db();
      for (const kind of ['attempts', 'notes', 'reviews', 'sessions']) {
        await db.collection(kind).createIndex({ owner: 1, at: -1 });
      }
      await db.collection('sessions').createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
      await db.collection('attempts').createIndex({ owner: 1, state: 1, at: -1, _id: 1 });
      return {
        get: (kind, id) => db.collection(kind).findOne({ _id: id }),
        list: (kind, owner) => db.collection(kind).find({ owner }).toArray(),
        async history(owner, qid, offset, limit) {
          const filter = { owner, state: 'completed', ...(qid ? { qid } : {}) };
          const attempts = db.collection('attempts');
          const [items, total] = await Promise.all([
            attempts.find(filter).sort({ at: -1, _id: 1 }).skip(offset).limit(limit).toArray(),
            attempts.countDocuments(filter),
          ]);
          return { items, total };
        },
        async insert(kind, doc) {
          try {
            await db.collection(kind).insertOne(doc);
            return true;
          } catch (e) {
            if (e.code === 11000) return false;
            throw e;
          }
        },
        async replace(kind, doc, previous) {
          return (
            (await db.collection(kind).replaceOne({ _id: doc._id, version: previous }, doc))
              .matchedCount === 1
          );
        },
        remove: (kind, id) => db.collection(kind).deleteOne({ _id: id }),
        purge: (kind, owner) => db.collection(kind).deleteMany({ owner }),
        ping: () => db.command({ ping: 1 }),
        close: () => client.close(),
      };
    } catch (e) {
      await client.close();
      throw e;
    }
  }
  const { DatabaseSync } = await import('node:sqlite');
  const location = file || '.local/codetrack.sqlite';
  if (location !== ':memory:') await mkdir(dirname(location), { recursive: true });
  const db = new DatabaseSync(location);
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS records (
      kind TEXT, id TEXT, owner TEXT, version INTEGER, body TEXT NOT NULL,
      PRIMARY KEY(kind,id)
    );
    CREATE INDEX IF NOT EXISTS records_owner ON records(kind,owner);
    CREATE INDEX IF NOT EXISTS attempt_history ON records(owner,json_extract(body,'$.at') DESC,id)
      WHERE kind='attempts' AND json_extract(body,'$.state')='completed';`);
  const read = (row) => (row ? JSON.parse(row.body) : null);
  return {
    get: (kind, id) =>
      read(db.prepare('SELECT body FROM records WHERE kind=? AND id=?').get(kind, id)),
    list: (kind, owner) =>
      db.prepare('SELECT body FROM records WHERE kind=? AND owner=?').all(kind, owner).map(read),
    history(owner, qid, offset, limit) {
      const condition =
        "WHERE kind='attempts' AND owner=? AND json_extract(body,'$.state')='completed'" +
        (qid ? " AND json_extract(body,'$.qid')=?" : '');
      const values = qid ? [owner, qid] : [owner];
      const items = db
        .prepare(
          'SELECT body FROM records ' +
            condition +
            " ORDER BY json_extract(body,'$.at') DESC,id LIMIT ? OFFSET ?",
        )
        .all(...values, limit, offset)
        .map(read);
      const { total } = db
        .prepare('SELECT count(*) AS total FROM records ' + condition)
        .get(...values);
      return { items, total };
    },
    insert: (kind, doc) =>
      db
        .prepare('INSERT INTO records VALUES (?,?,?,?,?) ON CONFLICT(kind,id) DO NOTHING')
        .run(kind, doc._id, doc.owner ?? null, doc.version ?? 0, JSON.stringify(doc)).changes === 1,
    replace: (kind, doc, previous) =>
      db
        .prepare('UPDATE records SET body=?,version=? WHERE kind=? AND id=? AND version=?')
        .run(JSON.stringify(doc), doc.version, kind, doc._id, previous).changes === 1,
    remove: (kind, id) => db.prepare('DELETE FROM records WHERE kind=? AND id=?').run(kind, id),
    purge: (kind, owner) =>
      db.prepare('DELETE FROM records WHERE kind=? AND owner=?').run(kind, owner),
    ping: () => db.prepare('SELECT 1').get(),
    close: () => db.close(),
  };
}
