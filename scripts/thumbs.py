import glob,os,re,io
from playwright.sync_api import sync_playwright as P
from PIL import Image
have=set(re.findall(r"^  '?([a-z0-9-]+)'?:",open('src/components/Thumb.astro').read(),re.M))
ids=[os.path.basename(f)[:-4] for f in sorted(glob.glob('src/content/topics/[a-z]*.mdx'))]
ids=[i for i in ids if i not in have]; os.makedirs('public/thumbs',exist_ok=True)
with P() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':1366,'height':900},device_scale_factor=1)
    g.emulate_media(reduced_motion='reduce')
    for k in ids:
        g.goto(f'http://localhost:4404/topics/{k}/'); g.wait_for_timeout(120); n=g.locator('.step').count()
        for _ in range(max(0,n-2)): g.click('[data-next]'); g.wait_for_timeout(30)
        g.wait_for_timeout(350)
        g.add_style_tag(content='[data-main] text{display:none!important} .figure,body{background:#fff!important}')
        im=Image.open(io.BytesIO(g.locator('[data-main]').first.screenshot())).convert('RGB')
        bg=Image.new('RGB',im.size,im.getpixel((1,1)))
        from PIL import ImageChops
        box=ImageChops.difference(im,bg).getbbox() or (0,0,*im.size); im=im.crop(box); im.thumbnail((320,180),Image.LANCZOS)
        S=Image.new('RGB',(320,180),'#fff'); S.paste(im,((320-im.width)//2,(180-im.height)//2)); S.save(f'public/thumbs/{k}.webp',quality=80)
    print(len(ids))
fs=sorted(glob.glob('public/thumbs/*.webp')); W=14
S=Image.new('RGB',(W*165,-(-len(fs)//W)*95),'#888')
for i,f in enumerate(fs): S.paste(Image.open(f).resize((160,90)),((i%W)*165,(i//W)*95))
S.save('/tmp/thumbs.png'); print(sum(map(os.path.getsize,fs))//1024,'KB')
