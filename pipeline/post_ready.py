"""Post a finished video from the repo (ready/<file>.mp4) to YouTube Shorts and Instagram Reels as narravix69.
python -m pipeline.post_ready   (env: VIDEO, TITLE, DESCRIPTION, HASHTAGS comma separated, TARGETS e.g. youtube,instagram)"""
import os
import json

from . import upload


def main():
    path = os.environ["VIDEO"]
    plan = {"title": os.environ["TITLE"], "description": os.environ.get("DESCRIPTION", ""),
            "hashtags": [h.strip().lstrip("#") for h in os.environ.get("HASHTAGS", "").split(",") if h.strip()], "publish_at": os.environ.get("PUBLISH_AT", "").strip() or None,
            "thumbnail": os.environ.get("THUMBNAIL", "").strip() or None}
    targets = [t.strip() for t in os.environ.get("TARGETS", "youtube,instagram").split(",") if t.strip()]
    results = {}
    for t in targets:
        try:
            results[t] = getattr(upload, t)(path, plan)
        except Exception as e:  # keep going so one platform failing doesn't block the other
            results[t] = {"ok": False, "msg": str(e)[:500]}
        print(t, json.dumps(results[t]), flush=True)
    if not any(r.get("ok") for r in results.values()):
        raise SystemExit("nothing was posted")


if __name__ == "__main__":
    main()
