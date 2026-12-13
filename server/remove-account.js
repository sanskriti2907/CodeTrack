import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { openStore } from './store.js';
import { check, string } from './input.js';

// Run with all application instances stopped so an in-flight request cannot recreate personal data.
export async function removeAccount(store, email, confirmation) {
  const normalized = string(email, 'account email', 254).toLowerCase();
  check(confirmation === normalized, 'Repeat the normalized email to confirm permanent deletion.');
  const account = createHash('sha256').update(normalized).digest('hex');
  const user = await store.get('users', account);
  if (!user) return false;
  for (const kind of ['sessions', 'attempts', 'notes', 'reviews'])
    await store.purge(kind, user.owner);
  await store.remove('users', account);
  return true;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const store = await openStore();
  try {
    console.log(
      (await removeAccount(store, process.argv[2], process.argv[3]))
        ? 'Account and private records removed.'
        : 'Account absent.',
    );
  } finally {
    await store.close();
  }
}
