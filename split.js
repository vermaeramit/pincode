// Splits pincodes.json into one file per pincode under data/.
// Run once:  node --max-old-space-size=2048 split.js
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, 'pincodes.json');
const OUT = path.join(__dirname, 'data');

if (!fs.existsSync(OUT)) fs.mkdirSync(OUT);

console.log('Reading', SRC, '...');
const raw = fs.readFileSync(SRC, 'utf8');
console.log('Parsing JSON...');
const doc = JSON.parse(raw);
const records = doc.records;
console.log('Records:', records.length);

const grouped = new Map();
for (const r of records) {
  const pin = String(r.pincode).trim();
  if (!grouped.has(pin)) grouped.set(pin, []);
  // Trim string fields and normalize NA -> null for lat/long
  const lat = (r.latitude === 'NA' || r.latitude == null) ? null : r.latitude;
  const lng = (r.longitude === 'NA' || r.longitude == null) ? null : r.longitude;
  grouped.get(pin).push({
    officename: String(r.officename || '').trim(),
    officetype: r.officetype,
    delivery: r.delivery,
    divisionname: r.divisionname,
    regionname: r.regionname,
    circlename: r.circlename,
    district: r.district,
    statename: r.statename,
    latitude: lat,
    longitude: lng,
  });
}

console.log('Unique pincodes:', grouped.size);

// Build an index of all pincodes for autocomplete / validation
const indexList = Array.from(grouped.keys()).sort();
fs.writeFileSync(path.join(__dirname, 'pincode-index.json'), JSON.stringify(indexList));

let written = 0;
for (const [pin, offices] of grouped) {
  fs.writeFileSync(path.join(OUT, `${pin}.json`), JSON.stringify(offices));
  written++;
  if (written % 2000 === 0) console.log(`  wrote ${written}/${grouped.size}`);
}
console.log(`Done. ${written} files written to ${OUT}`);
console.log('Index file: pincode-index.json');
