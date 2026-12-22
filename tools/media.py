"""Optional export of social card and optimized web graphics. Run after npm run build."""
import os,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
from tempfile import TemporaryDirectory
out=Path('src/assets')
with sync_playwright() as pw, TemporaryDirectory() as tmp:
    launch={'executable_path':os.environ['CHROME']} if os.getenv('CHROME') else {}
    browser=pw.chromium.launch(**launch)
    page=browser.new_page(bypass_csp=True,viewport={'width':720,'height':440},reduced_motion='reduce')
    page.goto(Path('originals/math.svg').resolve().as_uri())
    page.screenshot(path=tmp+'/math.png')
    magick=os.getenv('MAGICK','convert')
    for name,source in [('work/math',tmp+'/math.png'),('asim','originals/asim.png')]:
        subprocess.run([magick,source,'-quality','90',str(out/(name+'.webp'))],check=True)
    for video in ['iYct5-G6c0U','yf1MzV-Zhvg']:
        subprocess.run([magick,'originals/'+video+'.jpg','-resize','920','-quality','82',str(out/(video+'.webp'))],check=True)
    page.set_viewport_size({'width':1200,'height':630})
    page.goto('http://127.0.0.1:4173/')
    page.add_style_tag(content="""
      header,.socials,.cta,.stack,.availability,.section,footer{display:none!important}
      .hero{min-height:630px;margin:0 70px}
      .intro-copy{width:58%} .scene{width:60%;right:-4%}
      .role{font-size:30px} h1{font-size:110px}
      .summary{font-size:25px;max-width:420px}
    """)
    page.locator('.summary').evaluate("(el)=>el.textContent='Linux  /  Docker  /  Kubernetes'")
    page.evaluate('document.fonts.ready')
    page.screenshot(path=str(out/'social.jpg'),quality=92)
