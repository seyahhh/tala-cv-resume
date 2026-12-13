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
            accept_downloads=True,
            viewport={'width': 1280, 'height': 720},
            record_video_dir=tmp, record_video_size={'width': 1280, 'height': 720},
            color_scheme='light')
        page = await ctx.new_page()
        t0 = time.monotonic()
        open_cap = {}

        async def say(text):
            # Keep each caption up long enough to read: at least 2.5 s, or about 3.3 words per second.
            if open_cap:
                need = max(2.5, len(open_cap['text'].split()) / 3.3)
                shown = time.monotonic() - t0 - open_cap['start']
                if shown < need:
                    await page.wait_for_timeout(int((need - shown) * 1000))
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
        await say('Step 1. On the dashboard, choose what you are making: a resume, an academic CV, or a Philippine-style CV.')
        await wait(1800)
        await page.hover('#doc-options label >> nth=1'); await wait(700)
        await page.hover('#doc-options label >> nth=2'); await wait(700)
        await page.click('#doc-options input[value="resume"]'); await wait(1500)
        await say('Select Start building to open the form.')
        await page.hover('#continue-btn'); await wait(900)
        await page.click('#continue-btn'); await wait(1300)

        await say('Step 2. Fill in your personal details. The hint under each label shows the expected format.')
        await type_in('#f-personal-fullName', 'Juan A. Dela Cruz', 40)
        await type_in('#f-personal-jobTitle', 'Junior Web Developer', 40)
        await say('The preview on the right updates as you type.')
        await wait(1500)
        await say('If something is wrong, an error message explains how to fix it.')
        await type_in('#f-personal-email', 'juan@mail', 60)
        await page.click('#f-personal-phone'); await wait(2200)
        await page.click('#f-personal-email'); await page.keyboard.press('End')
        await page.type('#f-personal-email', '.com', delay=80); await wait(800)
        await type_in('#f-personal-phone', '0917 123 4567', 35)
        await type_in('#f-personal-address', 'Quezon City, Metro Manila', 30)
        await say('If a field does not apply to you, select Not applicable. It is left off your document.')
        await page.click('#f-personal-linkedin ~ .na-row .na-toggle'); await wait(1200)
        await type_in('#f-personal-website', 'github.com/juandc', 35)
        await page.click('.field-photo .na-toggle'); await wait(1000)

        await say('Step 3. Select Save. A message confirms that the step is saved and complete.')
        await page.click('#save-btn'); await wait(2400)
        await say('Select Next to go to the next step.')
        await page.click('#next-btn'); await wait(1300)

        await say('Step 4. Write a short summary of 2 to 4 sentences.')
        await type_in('#f-summary-text',
                      'Computer Science graduate with hands-on experience building web and mobile '
                      'applications. Seeking an entry-level developer role where I can build '
                      'user-friendly products.', 12)
        await wait(800)
        await page.click('#next-btn'); await wait(1300)

        await say('Step 5. Add your work experience. Select Add work experience.')
        await page.click('#sec-experience-start'); await wait(1200)
        await type_in('#ed-experience-title', 'Web Developer Intern', 35)
        await type_in('#ed-experience-org', 'Lumen Digital Solutions', 30)
        await say('Choose the start month and year. If you still work there, check the box to show Present.')
        await page.select_option('#ed-experience-startMonth', '1'); await wait(500)
        await page.select_option('#ed-experience-startYear', '2026'); await wait(600)
        await page.check('#ed-experience-present'); await wait(1400)
        await say('Write one point per line about what you did and achieved.')
        await type_in('#ed-experience-description', 'Built 12 reusable interface components\nCut page load time by 35%', 18)
        await wait(600)
        await say('Select Save entry. The entry appears as a card you can edit, move, or remove.')
        await page.click('.entry-editor button:has-text("Save entry")'); await wait(2200)
        await say('Select Add work experience again to add as many entries as you need. Use an end date for past jobs.')
        await page.click('#sec-experience-start'); await wait(900)
        await type_in('#ed-experience-title', 'Virtual Assistant', 35)
        await type_in('#ed-experience-org', 'Self-employed', 35)
        await page.select_option('#ed-experience-startMonth', '6'); await page.select_option('#ed-experience-startYear', '2024')
        await page.select_option('#ed-experience-endMonth', '12'); await page.select_option('#ed-experience-endYear', '2025'); await wait(900)
        await page.click('.entry-editor button:has-text("Save entry")'); await wait(1800)
        await page.click('#save-btn'); await wait(1600)
        await page.click('#next-btn'); await wait(1300)

        await say('Step 6. Add your education the same way.')
        await page.click('#sec-education-start'); await wait(800)
        await type_in('#ed-education-title', 'BS Computer Science', 35)
        await type_in('#ed-education-org', 'Laguna Polytechnic College', 30)
        await page.select_option('#ed-education-startYear', '2022'); await page.select_option('#ed-education-endYear', '2026'); await wait(700)
        await page.click('.entry-editor button:has-text("Save entry")'); await wait(1500)
        await page.click('#next-btn'); await wait(1300)

        await say('If a whole section does not apply to you, select Not applicable under it.')
        await page.click('#sec-projects .na-toggle'); await wait(900)
        await page.click('#sec-leadership .na-toggle'); await wait(900)
        await page.click('#next-btn'); await wait(1300)

        await say('Step 7. Add skills one at a time, or paste several separated by commas, then press Enter.')
        await type_in('#sec-skills-start', 'JavaScript, Python, SQL, Figma', 30)
        await page.keyboard.press('Enter'); await wait(1300)
        await type_in('#sec-languages-start', 'Filipino', 40)
        await page.select_option('#sec-languages-level', 'Native')
        await page.click('#sec-languages button:has-text("Add language")'); await wait(900)
        await page.click('#sec-interests .na-toggle'); await wait(800)
        await page.click('#next-btn'); await wait(1300)
        await page.click('#sec-certifications .na-toggle'); await page.click('#sec-awards .na-toggle'); await wait(700)
        await page.click('#next-btn'); await wait(1300)
        await say('For references, add people who know your work, or choose Available upon request.')
        await page.check('#sec-references-onrequest'); await wait(1400)
        await page.click('#next-btn'); await wait(1300)

        await say('Step 8. In More sections, add your own sections, such as About Me or Profile.')
        await page.click('#sec-custom-start'); await wait(800)
        await type_in('#ed-custom-title', 'About Me', 45)
        await page.select_option('#ed-custom-style', 'Paragraph')
        await type_in('#ed-custom-content', 'I enjoy building tools that make job hunting easier.', 15)
        await page.click('.entry-editor button:has-text("Save entry")'); await wait(1700)
        await page.click('#next-btn'); await wait(1500)

        await say('Step 9. Finish and download shows every step. Fix anything marked with an exclamation point.')
        await wait(2600)
        await say('Choose your format and paper size in the preview, then print or download.')
        await page.select_option('#template-select', 'tech'); await wait(1500)
        await page.select_option('#paper-select', 'letter'); await wait(1300)
        await say('Print or save as PDF keeps the text readable by hiring software. You can also download a PDF or an image.')
        await page.locator('.export-options').scroll_into_view_if_needed(); await wait(1800)
        async with page.expect_download():
            await page.click('.export-card[data-export="pdf"]')
        await wait(1500)
        await say('After downloading, you can clear your details for privacy, or keep editing.')
        await wait(2600)
        await page.click('#after-keep'); await wait(800)
        await say('Select Done to return to the dashboard. Print and download buttons are also above the preview on every step.')
        await page.locator('#done-btn').scroll_into_view_if_needed(); await page.hover('#done-btn'); await wait(1600)
        await page.click('#done-btn'); await wait(2500)
        await say('Your details stay in this tab only and are deleted when you clear them or close the tab.')
        await wait(3000)
        await say('')  # close the last caption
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
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '40', '-i', mp4,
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
