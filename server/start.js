import { openStore } from './store.js';
import { createApp } from './app.js';
import { catalogue, importFile } from './catalogue.js';
const store = await openStore();
try {
  if (!(await catalogue(store)).version) await importFile(store, undefined, true);
  const host = process.env.HOST || '127.0.0.1';
  const server = createApp(store).listen(Number(process.env.PORT || 3000), host, async (error) => {
    if (error) {
      console.error('Unable to start CodeTrack:', error.code);
      await store.close();
      process.exitCode = 1;
      return;
    }
    console.log('CodeTrack listening on http://' + host + ':' + server.address().port);
  });
  for (const signal of ['SIGINT', 'SIGTERM'])
    process.once(signal, () =>
      server.close(async () => {
        await store.close();
      }),
    );
} catch (e) {
  await store.close();
  throw e;
}
