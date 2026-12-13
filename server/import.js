import { openStore } from './store.js';
import { importFile } from './catalogue.js';
const store = await openStore();
try {
  console.log('Catalogue questions:', await importFile(store, process.argv[2]));
} finally {
  await store.close();
}
