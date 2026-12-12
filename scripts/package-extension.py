"""Build the Chrome Web Store upload without including development files."""
import json
from pathlib import Path
from tempfile import NamedTemporaryFile
from zipfile import ZIP_DEFLATED, ZipFile

root = Path(__file__).resolve().parents[1]
manifest = json.loads((root / 'manifest.json').read_text())
version = manifest['version']
if version != json.loads((root / 'package.json').read_text())['version']:
    raise SystemExit('manifest.json and package.json versions must match')

files = {'manifest.json', 'LICENSE', manifest['options_ui']['page'], 'options/settings.js', 'options/settings.css', *manifest['icons'].values()}
for script in manifest['content_scripts']:
    files.update(script.get('js', []))
    files.update(script.get('css', []))

target = root / 'dist' / f'YTPlay-{version}.zip'
target.parent.mkdir(exist_ok=True)
with NamedTemporaryFile(dir=target.parent, delete=False) as tmp:
    staging = Path(tmp.name)
try:
    with ZipFile(staging, 'w', compression=ZIP_DEFLATED) as archive:
        for name in sorted(files):
            archive.write(root / name, name)
    with ZipFile(staging) as archive:
        if archive.testzip() is not None:
            raise SystemExit('ZIP integrity check failed')
    staging.replace(target)
finally:
    staging.unlink(missing_ok=True)
print(target)
