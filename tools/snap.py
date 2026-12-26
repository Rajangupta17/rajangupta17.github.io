import asyncio, sys
from playwright.async_api import async_playwright
async def main(mode):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width":520,"height":600})
        await pg.goto("file:///home/claude/gifbuild/slider.html", wait_until="networkidle")
        await pg.wait_for_timeout(800)
        total = await pg.evaluate("TOTAL")
        if mode=="stills":
            for k,t in enumerate([2.0, 2.75, 4.9, 7.8, 10.7, 13.6, 16.5]):
                await pg.evaluate(f"render({t})"); await pg.screenshot(path=f"/tmp/s{k}.png")
        else:
            fps=12; n=int(total*fps)
            for f in range(n):
                await pg.evaluate(f"render({f/fps})"); await pg.screenshot(path=f"frames/f{f:04d}.png")
            print(n)
        await b.close()
asyncio.run(main(sys.argv[1]))
