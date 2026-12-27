"""Collect license texts from the locked Windows dependency tree."""
from collections import defaultdict
from pathlib import Path
import subprocess
import json

root = Path(__file__).resolve().parents[1]
target = 'x86_64-pc-windows-gnu'
metadata = json.loads(subprocess.check_output([
    'cargo', 'metadata', '--format-version', '1', '--locked',
    '--filter-platform', target
], cwd=root / 'src-tauri'))
texts = defaultdict(list)
for name, path in [('Planck', root / 'docs/Planck-LICENSE.txt'),
                   ('Alegreya', root / 'assets/serif-LICENSE.txt'),
                   ('Nunito Sans', root / 'assets/sans-LICENSE.txt'),
                   ('Permanent Marker', root / 'assets/brush-LICENSE.txt')]:
    texts[path.read_text().strip()].append(name)
index = ['Smug Cats for Windows | Third-party notices',
         'Microsoft Edge WebView2 Loader is a Microsoft component.',
         'https://www.nuget.org/packages/Microsoft.Web.WebView2', '']
for package in sorted(metadata['packages'], key=lambda p: p['name']):
    if not package['source']:
        continue
    label = package['name'] + ' ' + package['version']
    folder = Path(package['manifest_path']).parent
    index.append(label + ' | ' + (package['license'] or package['license_file'] or 'See source')
                 + ' | https://crates.io/crates/' + package['name'] + '/' + package['version'])
    for file in sorted(folder.iterdir()):
        if file.is_file() and file.name.lower().startswith(('license', 'licence', 'copying', 'notice')):
            texts[file.read_text(errors='replace').strip()].append(label)
with (root / 'windows/Notices.txt').open('w', encoding='utf-8') as out:
    print('\n'.join(index), file=out)
    for text, names in texts.items():
        print('\n' + '-' * 70, ', '.join(names), text, sep='\n\n', file=out)
