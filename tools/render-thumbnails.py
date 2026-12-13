"""Renders a WebP thumbnail of every format with sample content.

Re-run after adding or changing a format so the galleries match the real output.

Requirements: Python 3, Playwright, Pillow.
Usage (from the project root, with the site served on port 8765):
    python tools/render-thumbnails.py
Output: images/templates/<id>.webp (480 px wide)
"""
import asyncio, io, os

from PIL import Image
from playwright.async_api import async_playwright

BASE = os.environ.get('SITE_URL', 'http://localhost:8765')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'images', 'templates')
CHROME = os.environ.get('CHROME_PATH')
WIDTH = 480


async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch(**({'executable_path': CHROME} if CHROME else {}))
        page = await browser.new_page(viewport={'width': 900, 'height': 1300}, device_scale_factor=1)
        await page.goto(f'{BASE}/tools/thumbs.html?id=ats')
        ids = await page.evaluate("import('/js/templates/catalog.js').then(m => m.CATALOG.map(c => c.id))")
        total = 0
        for tid in ids:
            await page.goto(f'{BASE}/tools/thumbs.html?id={tid}')
            await page.wait_for_selector('body[data-ready]')
            await page.evaluate('document.fonts.ready')
            png = await page.locator('#page').screenshot()
            img = Image.open(io.BytesIO(png)).convert('RGB')
            # Crop to one A4 page ratio, then scale down.
            h = round(img.width * 297 / 210)
            img = img.crop((0, 0, img.width, min(h, img.height)))
            img = img.resize((WIDTH, round(img.height * WIDTH / img.width)), Image.LANCZOS)
            path = os.path.join(OUT, f'{tid}.webp')
            img.save(path, 'WEBP', quality=78, method=6)
            total += os.path.getsize(path)
        await browser.close()
    print(f'{len(ids)} thumbnails, {total // 1024} KB total')


if __name__ == '__main__':
    asyncio.run(main())
