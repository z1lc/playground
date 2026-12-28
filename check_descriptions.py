# /// script
# dependencies = []
# ///
"""Fail if a homepage card description is too long. Run with: uv run check_descriptions.py < index.html"""

import html
import re
import sys

MAX_CHARS = 120
CARD = re.compile(r'class="card">.*?<h2>(.*?)</h2>\s*<p class="description">(.*?)</p>\s*</a>', re.DOTALL)


def main() -> int:
    page = sys.stdin.read()
    cards = [[" ".join(html.unescape(text).split()) for text in card] for card in CARD.findall(page)]
    if not cards or len(cards) != page.count('class="card"'):
        print('index.html: could not read every card; expected an <h2> followed by <p class="description">.')
        return 1

    too_long = [(title, len(description)) for title, description in cards if len(description) > MAX_CHARS]
    for title, length in too_long:
        print(f"index.html: description for '{title}' is {length} characters (max {MAX_CHARS}).")
    return 1 if too_long else 0


if __name__ == "__main__":
    sys.exit(main())
