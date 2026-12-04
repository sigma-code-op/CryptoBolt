// Submit every URL in sitemap.xml to IndexNow (Bing, Yandex, Seznam, Naver...).
// Run AFTER you deploy:  npm run indexnow
// The key file 7dc7c7a6635342f58910f3c1387611fe.txt must be live at https://cryptobolt.io/7dc7c7a6635342f58910f3c1387611fe.txt
import { readFileSync } from 'node:fs';

const HOST = 'cryptobolt.io';
const KEY = '7dc7c7a6635342f58910f3c1387611fe';
const urls = [...readFileSync(new URL('../sitemap.xml', import.meta.url), 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
});
console.log(`IndexNow: submitted ${urls.length} URLs -> HTTP ${res.status}`);
if (res.status >= 400) console.log(await res.text());