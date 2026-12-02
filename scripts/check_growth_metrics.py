#!/usr/bin/env python3
"""Zero-cost, zero-cookie growth metrics check for TonggwaPass (GitHub Traffic + Live Endpoints)."""
from __future__ import annotations

import json
import subprocess
import urllib.request
from datetime import datetime, timezone

REPO = "ttthkim-hue/tonggwapass"
LIVE_URLS = [
    "https://ttthkim-hue.github.io/tonggwapass/",
    "https://ttthkim-hue.github.io/tonggwapass/hero-cinema.mp4",
    "https://ttthkim-hue.github.io/tonggwapass/llms.txt",
    "https://ttthkim-hue.github.io/tonggwapass/api/v1/ingredients.json",
]


def gh_json(endpoint: str):
    out = subprocess.check_output(["gh", "api", endpoint], text=True)
    return json.loads(out)


def main() -> None:
    repo = gh_json(f"repos/{REPO}")
    views = gh_json(f"repos/{REPO}/traffic/views")
    clones = gh_json(f"repos/{REPO}/traffic/clones")
    referrers = gh_json(f"repos/{REPO}/traffic/popular/referrers")

    live_status = {}
    for url in LIVE_URLS:
        req = urllib.request.Request(url, method="HEAD")
        with urllib.request.urlopen(req, timeout=10) as resp:
            live_status[url.split("/tonggwapass")[-1] or "/"] = resp.status

    report = {
        "checked_at_utc": datetime.now(timezone.utc).isoformat(),
        "repo": REPO,
        "stars": repo.get("stargazers_count", 0),
        "forks": repo.get("forks_count", 0),
        "open_issues": repo.get("open_issues_count", 0),
        "traffic_14d_views": views.get("count", 0),
        "traffic_14d_unique_visitors": views.get("uniques", 0),
        "traffic_14d_clones": clones.get("count", 0),
        "traffic_14d_unique_cloners": clones.get("uniques", 0),
        "top_referrers": referrers[:5],
        "live_http_status": live_status,
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
