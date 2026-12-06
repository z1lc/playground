# /// script
# dependencies = ["pillow"]
# ///
"""Build data.js and logos/ from the College Scorecard bulk institution file and Wikidata (no API keys needed).

Every operating school that mainly awards bachelor's degrees and reports both a net price for $110k+ families and a
10-year median salary goes in, so the page's checklist can offer any of them. The page loads data.js with a <script>
tag (not fetch) so it also works when opened straight from disk.

Logos: each school's Wikidata entry (found by its IPEDS ID) names a logo file on Wikimedia Commons. We download a
thumbnail, trim and shrink it to logos/<IPEDS ID>.webp, and list every file with its license in logo-credits.html.
Downloads are cached in the system temp folder, so re-runs only fetch new or changed logos.

Run: uv run college-worth-it/fetch_data.py [path/to/Most-Recent-Cohorts-Institution_MMDDYYYY.zip]
Without a path it downloads SCORECARD_ZIP_URL (about 24 MB). When a new release comes out, copy its
"Most Recent Institution-Level Data" link from https://collegescorecard.ed.gov/data/ into SCORECARD_ZIP_URL.
"""

import csv
import datetime
import hashlib
import html
import io
import json
import re
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
import zipfile
from pathlib import Path

from PIL import Image

SCORECARD_ZIP_URL = (
    "https://ed-public-download.scorecard.network/downloads/Most-Recent-Cohorts-Institution_11022026.zip"
)
OWNERSHIP = {"1": "public", "2": "private", "3": "for-profit"}

HERE = Path(__file__).parent
LOGO_DIR = HERE / "logos"
LOGO_CACHE = Path(tempfile.gettempdir()) / "college-worth-it-logo-cache"
LOGO_HEIGHT = 64  # px; the page shows logos at about half this, so they stay sharp on high-DPI screens
LOGO_MAX_WIDTH = 256
USER_AGENT = "college-worth-it-chart/1.0 (school logo fetch; https://www.mediawiki.org/wiki/API:Etiquette)"
# Commons file to use instead of the one Wikidata lists (or where it lists none), keyed by IPEDS ID. Most of these
# replace a seal, shield or coat of arms, which can't be read at chart size.
LOGO_OVERRIDES: dict[int, str] = {
    139755: "Georgia Tech logo 2021.svg",
    147767: "Northwestern University wordmark.svg",
    190150: "Columbia University 1754 updated.svg",
    215062: "University of Pennsylvania wordmark.svg",
    130794: "Yale University logo.svg",
    139959: "Georgia Athletics logo.svg",  # University of Georgia: no logo on Wikidata
}


def num(value: str) -> int | None:
    try:
        return round(float(value))
    except ValueError:  # NA, NULL, PS (privacy suppressed), blank
        return None


def release_date(name: str) -> str:
    m = re.search(r"_(\d{2})(\d{2})(\d{4})\.zip$", name)
    return f"{m[3]}-{m[1]}-{m[2]}" if m else datetime.date.today().isoformat()


def read_schools(zip_path: Path) -> list[dict]:
    schools = []
    with zipfile.ZipFile(zip_path) as zf:
        csv_name = next(n for n in zf.namelist() if n.endswith(".csv") and not n.startswith("__MACOSX"))
        with zf.open(csv_name) as raw:
            for row in csv.DictReader(io.TextIOWrapper(raw, encoding="utf-8-sig", newline="")):
                if row["PREDDEG"] != "3" or row["CURROPER"] != "1":
                    continue
                public = row["CONTROL"] == "1"
                cost = num(row["NPT45_PUB"] if public else row["NPT45_PRIV"])
                earnings = num(row["MD_EARN_WNE_P10"])
                if cost is None or earnings is None:
                    continue
                schools.append(
                    {
                        "id": int(row["UNITID"]),
                        "name": row["INSTNM"],
                        "city": row["CITY"],
                        "state": row["STABBR"],
                        "ownership": OWNERSHIP.get(row["CONTROL"], "private"),
                        "undergrads": num(row["UGDS"]) or 0,
                        "cost_110k": cost,
                        "avg_net_price": num(row["NPT4_PUB"] if public else row["NPT4_PRIV"]),
                        "sticker": num(row["COSTT4_A"]),
                        "earnings_10yr": earnings,
                    }
                )
    return sorted(schools, key=lambda s: s["name"])


def fetch(url: str, form: dict | None = None) -> bytes:
    """GET (or POST a form), retrying with backoff when rate limited."""
    data = urllib.parse.urlencode(form).encode() if form else None
    for attempt in range(5):
        try:
            req = urllib.request.Request(url, data=data, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=120) as resp:
                return resp.read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503) or attempt == 4:
                raise
            wait = int(e.headers.get("Retry-After") or 5 * (attempt + 1))
            print(f"  HTTP {e.code} from {urllib.parse.urlsplit(url).netloc}; retrying in {wait}s", flush=True)
            time.sleep(wait)
    raise AssertionError("unreachable")


def wikidata_logo_files(ids: list[int]) -> dict[int, str]:
    """IPEDS ID -> Commons file name of the school's logo (Wikidata P154), matched on the IPEDS ID (P1771)."""
    query = "SELECT ?ipeds ?logo WHERE { VALUES ?ipeds { %s } ?item wdt:P1771 ?ipeds; wdt:P154 ?logo . }" % " ".join(
        f'"{i}"' for i in ids
    )
    result = json.loads(fetch("https://query.wikidata.org/sparql", {"query": query, "format": "json"}))
    files: dict[int, list[str]] = {}
    for b in result["results"]["bindings"]:
        files.setdefault(int(b["ipeds"]["value"]), []).append(
            urllib.parse.unquote(b["logo"]["value"].rsplit("/", 1)[-1])
        )
    # When Wikidata lists several, prefer an SVG (Commons renders it sharp at any size), then go by name for stable output.
    picked = {i: sorted(names, key=lambda n: (not n.lower().endswith(".svg"), n))[0] for i, names in files.items()}
    return picked | LOGO_OVERRIDES


def commons_file_info(names: list[str]) -> dict[str, dict]:
    """Commons file name -> thumbnail URL, description page, license and author, 50 files per API call."""
    info = {}
    for i in range(0, len(names), 50):
        sent = ["File:" + n for n in names[i : i + 50]]
        form = {
            "action": "query",
            "format": "json",
            "formatversion": "2",
            "prop": "imageinfo",
            "iiprop": "url|extmetadata",
            "iiurlheight": str(LOGO_HEIGHT * 2),
            "iiextmetadatafilter": "LicenseShortName|Artist",
            "titles": "|".join(sent),
        }
        query = json.loads(fetch("https://commons.wikimedia.org/w/api.php", form))["query"]
        original = {n["to"]: n["from"] for n in query.get("normalized", [])}
        for page in query["pages"]:
            if not page.get("imageinfo"):
                continue  # missing or deleted file
            ii = page["imageinfo"][0]
            meta = ii.get("extmetadata", {})
            name = original.get(page["title"], page["title"]).removeprefix("File:")
            info[name] = {
                "thumb": ii.get("thumburl") or ii["url"],
                "page": ii["descriptionurl"],
                "license": meta.get("LicenseShortName", {}).get("value", ""),
                "artist": re.sub(r"<[^>]+>", "", meta.get("Artist", {}).get("value", "")).strip(),
            }
    return info


def shrink(raw: Path, out: Path) -> tuple[int, int]:
    """Trim transparent margins, scale to LOGO_HEIGHT tall (at most LOGO_MAX_WIDTH wide), save as WebP; return size."""
    with Image.open(raw) as im:
        im = im.convert("RGBA")
    bbox = im.getchannel("A").getbbox()
    if bbox:
        im = im.crop(bbox)
    scale = min(LOGO_HEIGHT / im.height, LOGO_MAX_WIDTH / im.width)
    im = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.LANCZOS)
    im.save(out, "WEBP", quality=85, method=4)
    return im.size


def build_logos(schools: list[dict]) -> dict[int, tuple[int, int]]:
    """Download, shrink and credit a logo for every school that has one; return IPEDS ID -> logo size."""
    files = wikidata_logo_files([s["id"] for s in schools])
    info = commons_file_info(sorted(set(files.values())))
    print(
        f"Logos named for {len(files)} of {len(schools)} schools (Wikidata plus overrides); {len(info)} found on Commons"
    )
    LOGO_CACHE.mkdir(exist_ok=True)
    LOGO_DIR.mkdir(exist_ok=True)
    names = {s["id"]: s["name"] for s in schools}
    sizes, credits = {}, []
    for n, (sid, name) in enumerate(sorted(files.items(), key=lambda kv: names.get(kv[0], "")), 1):
        if n % 100 == 0:
            print(f"  {n} of {len(files)} logos", flush=True)
        meta = info.get(name)
        if sid not in names or not meta:
            continue
        raw = LOGO_CACHE / hashlib.sha1(meta["thumb"].encode()).hexdigest()
        try:
            if not raw.exists():
                raw.write_bytes(fetch(meta["thumb"]))
                time.sleep(0.2)  # be gentle with Wikimedia's servers
            sizes[sid] = shrink(raw, LOGO_DIR / f"{sid}.webp")
        except (OSError, urllib.error.URLError) as e:  # unreadable image or failed download: fall back to a text label
            print(f"  skipped {names[sid]} ({name}): {e}")
            continue
        credits.append((sid, names[sid], name, meta))
    for f in LOGO_DIR.glob("*.webp"):  # logos of schools that left the data or lost their Wikidata logo
        if int(f.stem) not in sizes:
            f.unlink()
    write_credits(credits)
    return sizes


def write_credits(credits: list[tuple[int, str, str, dict]]) -> None:
    rows = "\n".join(
        f'<tr><td><img src="logos/{sid}.webp" alt="" loading="lazy"></td><td>{html.escape(school)}</td>'
        f'<td><a href="{html.escape(meta["page"])}">{html.escape(name)}</a></td>'
        f"<td>{html.escape(meta['license'])}</td><td>{html.escape(meta['artist'])}</td></tr>"
        for sid, school, name, meta in credits
    )
    (HERE / "logo-credits.html").write_text(f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Logo credits: Was Your College Worth It?</title>
  <style>
    body {{ font: 14px/1.5 -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif; margin: 32px auto; max-width: 1000px; padding: 0 16px; color: #111; }}
    table {{ border-collapse: collapse; width: 100%; font-size: 13px; }}
    th, td {{ text-align: left; padding: 6px 8px; border-bottom: 1px solid #eee; vertical-align: middle; }}
    th {{ font-size: 11px; text-transform: uppercase; letter-spacing: .05em; color: #777; }}
    td img {{ max-height: 28px; max-width: 90px; display: block; }}
    td:nth-child(3) {{ word-break: break-all; }}
  </style>
</head>
<body>
  <h1>Logo credits</h1>
  <p><a href="./">&larr; Back to the chart</a></p>
  <p>Each logo is a Wikimedia Commons file named in the school&rsquo;s Wikidata entry, shrunk for the chart. Logos are
  trademarks of their schools and are shown only to identify them. Licenses and authors are as Commons lists them;
  follow a file&rsquo;s link for its full terms. Generated by fetch_data.py.</p>
  <table>
    <thead><tr><th>Logo</th><th>School</th><th>Commons file</th><th>License</th><th>Author</th></tr></thead>
    <tbody>
{rows}
    </tbody>
  </table>
</body>
</html>
""")


def main() -> None:
    if len(sys.argv) > 1:
        zip_path = Path(sys.argv[1])
        schools = read_schools(zip_path)
    else:
        with tempfile.TemporaryDirectory() as tmp:
            zip_path = Path(tmp) / SCORECARD_ZIP_URL.rsplit("/", 1)[-1]
            print(f"Downloading {SCORECARD_ZIP_URL}")
            urllib.request.urlretrieve(SCORECARD_ZIP_URL, zip_path)
            schools = read_schools(zip_path)
    for sid, size in build_logos(schools).items():
        next(s for s in schools if s["id"] == sid)["logo"] = list(size)
    meta = {
        "source": "U.S. Dept. of Education College Scorecard, Most Recent Institution-Level Data",
        "release": release_date(zip_path.name),
    }
    # One school per line keeps the file small and its diffs readable.
    rows = ",\n".join("  " + json.dumps(s, separators=(",", ":")) for s in schools)
    head = json.dumps(meta)[:-1]
    (HERE / "data.js").write_text(
        f'// Generated by fetch_data.py; do not edit by hand.\nwindow.COLLEGE_DATA = {head}, "schools": [\n{rows}\n]}};\n'
    )
    print(f"Wrote {len(schools)} schools ({sum('logo' in s for s in schools)} with logos) to data.js")


if __name__ == "__main__":
    main()
