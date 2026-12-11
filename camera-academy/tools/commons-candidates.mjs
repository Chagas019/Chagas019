// Busca candidatas no Wikimedia Commons (só licenças livres) e grava JSON com metadados.
// Uso: node tools/commons-candidates.mjs queries.json saida.json
import fs from 'node:fs';
const [, , qfile, out] = process.argv;
const queries = JSON.parse(fs.readFileSync(qfile, 'utf8'));
const UA = 'CameraAcademyEdu/1.0 (educational photography course; contact via repository)';
const API = 'https://commons.wikimedia.org/w/api.php';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function api(params) {
  const u = API + '?' + new URLSearchParams({ format: 'json', formatversion: '2', origin: '*', ...params });
  for (let t = 0; t < 6; t++) {
    const r = await fetch(u, { headers: { 'User-Agent': UA } });
    if (r.status === 429 || r.status >= 500) { await sleep(3000 * (t + 1)); continue; }
    return r.json();
  }
  throw new Error('falhou ' + u);
}
const OK = /^(CC0|CC BY(-SA)? [0-9.]+|CC BY(-SA)?|Public domain|PD.*)$/i;
const strip = (h) => (h || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const res = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : {};
for (const [key, q] of Object.entries(queries)) {
  if (res[key]?.length) continue;
  const found = [];
  for (const search of [`${q} incategory:Quality_images filetype:bitmap`, `${q} filetype:bitmap`]) {
    const s = await api({ action: 'query', generator: 'search', gsrsearch: search, gsrnamespace: '6', gsrlimit: '8',
      prop: 'imageinfo', iiprop: 'url|size|extmetadata|mime', iiurlwidth: '1280' });
    await sleep(1200);
    for (const p of s.query?.pages || []) {
      const ii = p.imageinfo?.[0]; if (!ii || !/jpeg|png|webp/.test(ii.mime)) continue;
      const m = ii.extmetadata || {};
      const lic = strip(m.LicenseShortName?.value);
      if (!OK.test(lic)) continue;
      if (ii.width < 1000) continue;
      found.push({ title: p.title, page: ii.descriptionurl, thumb: ii.thumburl, w: ii.thumbwidth, h: ii.thumbheight,
        author: strip(m.Artist?.value).slice(0, 120), license: lic, licenseUrl: m.LicenseUrl?.value || '',
        desc: strip(m.ImageDescription?.value).slice(0, 200) });
    }
    if (found.length >= 4) break;
  }
  res[key] = found.slice(0, 6);
  fs.writeFileSync(out, JSON.stringify(res, null, 1));
  console.log(key, res[key].length);
}
