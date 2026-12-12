'use strict';
const fs = require('node:fs');

function nextVersion(current, bump) {
  if (!/^(0|[1-9]\d*)(\.(0|[1-9]\d*)){2}$/.test(current)) throw new Error('Expected major.minor.patch');
  const parts = current.split('.').map(Number);
  const index = ['major', 'minor', 'patch'].indexOf(bump);
  if (index < 0) throw new Error('Choose major, minor or patch');
  parts[index]++;
  parts.fill(0, index + 1);
  if (parts.some(n => n > 65535)) throw new Error('Version exceeds the Chrome extension version limit');
  return parts.join('.');
}

if (require.main === module) {
  const files = ['manifest.json', 'package.json'];
  const data = files.map(file => JSON.parse(fs.readFileSync(file, 'utf8')));
  if (data[0].version !== data[1].version) throw new Error('Manifest and package versions differ');
  const version = nextVersion(data[0].version, process.argv[2]);
  for (const [i, file] of files.entries()) {
    data[i].version = version;
    fs.writeFileSync(file, JSON.stringify(data[i], null, 2) + '\n');
  }
  console.log(version);
}
module.exports = { nextVersion };
