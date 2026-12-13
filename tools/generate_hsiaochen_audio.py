# 建立日期：2026-12-13。把教材固定台詞預先做成曉臻音檔，產生可續跑的清單。
import argparse
import asyncio
import hashlib
import json
from pathlib import Path
import subprocess

import edge_tts

ROOT = Path(__file__).resolve().parents[1]
VOICE = "zh-TW-HsiaoChenNeural"
TARGET = ROOT / "audio" / "hsiaochen"


def lines():
    raw = subprocess.check_output(["node", "tools/list_hsiaochen_lines.mjs"], cwd=ROOT)
    return json.loads(raw.decode("utf-8"))


def file_for(text):
    digest = hashlib.sha256(text.encode("utf-8")).hexdigest()[:20]
    return TARGET / f"{digest}.mp3"


async def create_one(item, semaphore):
    text = item["text"]
    path = file_for(text)
    if path.exists() and path.stat().st_size > 300:
        return "existing"
    async with semaphore:
        for attempt in range(4):
            part = path.with_suffix(".part")
            try:
                await edge_tts.Communicate(text, VOICE, rate="-5%").save(str(part))
                if part.stat().st_size <= 300:
                    raise ValueError("空白音檔")
                part.replace(path)
                return "created"
            except Exception as error:
                part.unlink(missing_ok=True)
                if attempt == 3:
                    return f"failed:{type(error).__name__}"
                await asyncio.sleep(2 ** attempt)


def write_manifests(items):
    ready = [item for item in items if file_for(item["text"]).exists()
             and file_for(item["text"]).stat().st_size > 300]
    mapping = {item["text"]: f"audio/hsiaochen/{file_for(item['text']).name}" for item in ready}
    (ROOT / "voice_manifest.js").write_text(
        "// 建立日期：2026-12-13。預製的曉臻語音音檔。\n"
        + "export const VOICE_AUDIO = Object.freeze("
        + json.dumps(mapping, ensure_ascii=False, separators=(",", ":")) + ");\n",
        encoding="utf-8")
    adventure = [mapping[item["text"]] for item in ready if item["group"] == "adventure"]
    (ROOT / "voice_assets.js").write_text(
        "// 建立日期：2026-12-13。安裝離線版時一起保存生活冒險的曉臻語音。\n"
        + "self.HSIAOCHEN_PRECACHE = "
        + json.dumps(adventure, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf-8")
    return len(ready), len(adventure)


async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--groups", nargs="+", choices=["adventure", "practice", "pinyin"],
                        default=["adventure", "practice", "pinyin"])
    parser.add_argument("--limit", type=int)
    parser.add_argument("--concurrency", type=int, default=6)
    args = parser.parse_args()
    TARGET.mkdir(parents=True, exist_ok=True)
    items = lines()
    selected = [item for item in items if item["group"] in args.groups]
    if args.limit:
        selected = selected[:args.limit]
    semaphore = asyncio.Semaphore(args.concurrency)
    results = await asyncio.gather(*(create_one(item, semaphore) for item in selected))
    covered, adventure = write_manifests(items)
    counts = {kind: results.count(kind) for kind in set(results)}
    print(json.dumps({"selected": len(selected), "covered": covered,
                      "adventure": adventure, "results": counts}, ensure_ascii=False))
    if any(result.startswith("failed:") for result in results):
        raise SystemExit(1)


if __name__ == "__main__":
    asyncio.run(main())
