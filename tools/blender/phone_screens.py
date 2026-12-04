# Draw the phone screen for each number of typed English words (0..11), cursor on/off -> blender/assets/phone/
import os
from PIL import Image, ImageDraw, ImageFont
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "blender", "assets", "phone")
ZH = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
W, H = 540, 670
words = ["Dear", "baby,", "if", "you", "survive,", "please", "remember", "that", "I", "love", "you."]
fz1 = ImageFont.truetype(ZH, 50); fz2 = ImageFont.truetype(ZH, 44); fh = ImageFont.truetype(ZH, 34); fe = ImageFont.truetype(ZH, 46)
for n in range(len(words) + 1):
    for cur in (0, 1):
        im = Image.new("RGB", (W, H), "#dce6f2"); d = ImageDraw.Draw(im)
        for y in range(H):   # soft gradient
            c = int(0xdc - y / H * 18), int(0xe6 - y / H * 18), int(0xf2 - y / H * 14); d.line([(0, y), (W, y)], fill=c)
        d.rectangle([0, 0, W, 70], fill="#2a3a5a"); d.text((24, 14), "短信  Message", font=fh, fill="#ffffff")
        y = 96
        for k, line in enumerate(["亲爱的宝贝,", "如果你能活着,", "一定要记住", "我爱你"]):
            d.text((26, y), line, font=fz1 if k == 0 else fz2, fill="#1c1c22"); y += 66 if k == 0 else 60
        x, y = 26, y + 30
        for k, w in enumerate(words[:n]):
            ww = d.textlength(w + " ", font=fe)
            if x + d.textlength(w, font=fe) > W - 24: x = 26; y += 62
            d.text((x, y), w, font=fe, fill="#c8261e" if k >= 8 else "#1c1c22"); x += ww
        if cur and n < len(words):
            if n and x + 6 > W - 24: x = 26; y += 62
            d.rectangle([x, y + 6, x + 5, y + 54], fill="#3a6ad8")
        im.save(os.path.join(OUT, f"scr_{n}_{cur}.png"))
print("ok", len(os.listdir(OUT)))
