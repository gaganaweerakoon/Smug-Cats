from playwright.sync_api import sync_playwright
from pathlib import Path
import base64
with sync_playwright() as pp:
 b=pp.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_PATH','/tmp/chromium'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1200,'height':1050},reduced_motion='reduce')
 p.on('pageerror',lambda e: print(e,flush=True))
 p.goto(Path('dist/Smug-Cats-Portraits.html').resolve().as_uri())
 p.wait_for_function('window.loaded',timeout=3500)
 for k in (__import__('sys').argv[1:] or ['hero','boss']):
  p.locator('#'+k).click()
  p.evaluate('t=.4;paint()')
  Path(__import__('os').environ.get('OUT_DIR','dist')+'/Smug-Cats-'+('Heroes' if k=='hero' else 'Demons')+'.png').write_bytes(base64.b64decode(p.evaluate('board.toDataURL().split(",")[1]')))
  p.locator('#sheet').click(position={'x':132,'y':235})
  print(p.locator('h1').inner_text())
  p.locator('#base').click(timeout=1500)
  p.keyboard.press('ArrowRight')
  p.locator('#closeBtn').click()
 b.close()
