# 建立日期：2026-12-13。把已驗收的曉臻語音樣本交給使用者試聽。
import json
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(r"D:\下載\KIWI\曉臻語音預覽")
source = (ROOT / "voice_manifest.js").read_text(encoding="utf-8")
mapping = json.loads(source.split("Object.freeze(", 1)[1].rsplit(");", 1)[0])
samples = [
    ("教室開場", "課堂遇到小困難"),
    ("說出困難", "我的畫紙破了"),
    ("老師回應", "老師幫你貼好了！"),
    ("鼓勵回饋", "好棒喔！"),
    ("拼音示範", "小貓喵喵叫。"),
]
OUT.mkdir(parents=True, exist_ok=True)
sections = []
for name, text in samples:
    src = ROOT / mapping[text]
    dst = OUT / f"{name}.mp3"
    shutil.copy2(src, dst)
    sections.append(f'<section><h2>{name}</h2><p>{text}</p><audio controls src="{name}.mp3"></audio></section>')
html = """<!doctype html><html lang="zh-Hant-TW"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>曉臻語音預覽</title><style>body{max-width:650px;margin:2rem auto;padding:0 1rem;font-family:system-ui;line-height:1.6;background:#fff9ec;color:#163153}section{background:white;border-radius:1rem;margin:1rem 0;padding:1rem}audio{width:100%}</style><h1>曉臻語音預覽</h1><p>建立日期：2026-12-13</p><p>以下是網站實際使用的台灣國語語音。</p>""" + "".join(sections) + "</html>"
(OUT / "打開試聽.html").write_text(html, encoding="utf-8")
print(OUT / "打開試聽.html")
