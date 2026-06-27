import asyncio
from playwright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        context = await browser.new_context(viewport={'width': 390, 'height': 844})
        page = await context.new_page()

        # Go to app
        await page.goto('http://localhost:5173')
        await asyncio.sleep(2)
        await page.screenshot(path='v3_landing.png')

        # Click Open Quran (Download happens)
        await page.click('text=Open Quran')
        await asyncio.sleep(5) # Wait for download
        await page.screenshot(path='v3_downloading.png')

        # Wait for reader to load
        await page.wait_for_selector('text=Page 1', timeout=30000)
        await page.screenshot(path='v3_reader.png')

        # Open Menu
        await page.click('button >> nth=0')
        await asyncio.sleep(1)

        # Click Text Search
        await page.click('text=Text Search')
        await asyncio.sleep(1)

        # Search for "الحمد"
        await page.fill('input[placeholder="Search Arabic text..."]', 'الحمد')
        await asyncio.sleep(2)
        await page.screenshot(path='v3_search_results.png')

        await browser.close()

if __name__ == "__main__":
    asyncio.run(run())
