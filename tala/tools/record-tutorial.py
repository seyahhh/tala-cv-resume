"""Records the dashboard tutorial video, captions, poster and transcript.

Re-run after UI changes so the video always matches the real site.

Requirements: Python 3, Playwright (pip install playwright && playwright install chromium), ffmpeg.
Usage (from the project root, with the site served on port 8765):
    python -m http.server 8765        # or any server that maps /dashboard to dashboard.html
    python tools/record-tutorial.py

Outputs:
    media/tutorial.mp4         H.264 video, 1280 x 720, no audio
    media/tutorial-en.vtt      English captions (WebVTT)
    media/tutorial-poster.jpg  Poster frame
    dashboard.html             Transcript list is rewritten from the captions
"""
import asyncio, glob, html, os, re, shutil, subprocess, sys, tempfile, time

from playwright.async_api import async_playwright

BASE = os.environ.get('SITE_URL', 'http://localhost:8765')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MEDIA = os.path.join(ROOT, 'media')
CHROME = os.environ.get('CHROME_PATH')  # optional: path to a Chrome binary

captions = []  # (start, end, text)


def ts(sec):
    h, rem = divmod(sec, 3600)
    m, s = divmod(rem, 60)
    return f'{int(h):02d}:{int(m):02d}:{s:06.3f}'


async def run(tmp):
    async with async_playwright() as p:
        browser = await p.chromium.launch(**({'executable_path': CHROME} if CHROME else {}))
        ctx = await browser.new_context(
            viewport={'width': 1280, 'height': 720},
            record_video_dir=tmp, record_video_size={'width': 1280, 'height': 720},
            color_scheme='light')
        page = await ctx.new_page()
        t0 = time.monotonic()
        open_cap = {}

        def say(text):
            now = time.monotonic() - t0
            if open_cap:
                captions.append((open_cap['start'], now, open_cap['text']))
            open_cap.clear()
            open_cap.update(start=now, text=text)

        async def wait(ms):
            await page.wait_for_timeout(ms)

        async def type_in(selector, text, delay=55):
            await page.click(selector)
            await page.type(selector, text, delay=delay)

        await page.goto(f'{BASE}/dashboard')
        # Hide the first-visit offer so the video starts on the dashboard itself.
        await page.evaluate("document.getElementById('tutorial-offer').hidden = true")
        say('This is the dashboard. It shows your progress, a checklist, and the templates.')
        await wait(3200)
        say('First, choose what you are making: a resume, an academic CV, or a Philippine-style CV.')
        await page.hover('#doc-options label >> nth=1'); await wait(900)
        await page.hover('#doc-options label >> nth=2'); await wait(900)
        await page.click('#doc-options input[value="resume"]'); await wait(1600)
        say('Select Start building to open the form.')
        await page.hover('#continue-btn'); await wait(1200)
        await page.click('#continue-btn'); await wait(1500)

        say('Fill in one field at a time. The hint under each label shows the expected format.')
        await type_in('#f-personal-fullName', 'Juan A. Dela Cruz')
        await type_in('#f-personal-jobTitle', 'Junior Web Developer')
        await wait(600)

        say('The preview on the right updates as you type.')
        await wait(2200)

        say('If something is wrong, an error message explains how to fix it.')
        await type_in('#f-personal-email', 'juan@mail')
        await page.click('#f-personal-phone'); await wait(2600)
        say('Correct the entry and the error disappears.')
        await page.click('#f-personal-email'); await page.keyboard.press('End')
        await page.type('#f-personal-email', '.com', delay=90); await wait(1500)

        await type_in('#f-personal-phone', '0917 123 4567')
        await type_in('#f-personal-address', 'Quezon City, Metro Manila')
        await wait(500)

        say('If a field does not apply to you, select Not applicable. It will be left off your resume.')
        await page.click('#f-personal-linkedin ~ .na-row .na-toggle'); await wait(1800)
        await type_in('#f-personal-website', 'github.com/juandc')
        await page.click('.field-photo .na-toggle'); await wait(1800)

        say('Select Next to move to the next section.')
        await page.hover('#next-btn'); await wait(1000)
        await page.click('#next-btn'); await wait(1500)

        say('Write a short summary of 2 to 4 sentences. A counter shows the recommended length.')
        await page.select_option('#f-summary-heading', 'Career Objective'); await wait(800)
        await type_in('#f-summary-text',
                      'Computer Science graduate with hands-on experience building web and mobile '
                      'applications. Seeking an entry-level developer role where I can build '
                      'user-friendly products and keep learning.', delay=18)
        await wait(1500)

        say('Choose the paper size you need, such as A4, short bond, or long bond.')
        await page.select_option('#paper-select', 'folio'); await wait(1800)
        await page.select_option('#paper-select', 'a4'); await wait(800)

        say('When you are done, return to the dashboard to check your progress.')
        await page.click('#next-btn'); await wait(2200)
        await page.locator('#check-title').scroll_into_view_if_needed(); await wait(2500)

        say('You can switch to a CV anytime. Your entries are kept, and the matching templates appear.')
        await page.locator('#doc-type').scroll_into_view_if_needed(); await wait(800)
        await page.click('#doc-options input[value="cv-ph"]'); await wait(1200)
        await page.locator('#gallery-title').scroll_into_view_if_needed(); await wait(3000)

        say('Your details stay in this tab only and are deleted when you export or close the tab.')
        await page.evaluate('window.scrollTo({top: 0, behavior: "smooth"})'); await wait(3500)
        say('')  # close the last caption
        await ctx.close()
        await browser.close()


def main():
    tmp = tempfile.mkdtemp()
    asyncio.run(run(tmp))
    webm = glob.glob(os.path.join(tmp, '*.webm'))[0]
    os.makedirs(MEDIA, exist_ok=True)
    mp4 = os.path.join(MEDIA, 'tutorial.mp4')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', webm, '-an',
                    '-c:v', 'libx264', '-preset', 'slow', '-crf', '30', '-pix_fmt', 'yuv420p',
                    '-movflags', '+faststart', mp4], check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '8', '-i', mp4,
                    '-frames:v', '1', '-q:v', '4', os.path.join(MEDIA, 'tutorial-poster.jpg')], check=True)
    shutil.rmtree(tmp, ignore_errors=True)

    cues = [c for c in captions if c[2]]
    with open(os.path.join(MEDIA, 'tutorial-en.vtt'), 'w', encoding='utf-8') as f:
        f.write('WEBVTT\n\n')
        for i, (start, end, text) in enumerate(cues, 1):
            f.write(f'{i}\n{ts(start)} --> {ts(end)}\n{text}\n\n')

    dash = os.path.join(ROOT, 'dashboard.html')
    with open(dash, encoding='utf-8') as f:
        page = f.read()
    items = '\n'.join(f'            <li>{html.escape(t)}</li>' for _, _, t in cues)
    page = re.sub(r'<ol id="transcript">.*?</ol>',
                  f'<ol id="transcript">\n{items}\n          </ol>', page, flags=re.S)
    with open(dash, 'w', encoding='utf-8') as f:
        f.write(page)
    print(f'Done: {len(cues)} captions, video {os.path.getsize(mp4) // 1024} KB')


if __name__ == '__main__':
    sys.exit(main())
