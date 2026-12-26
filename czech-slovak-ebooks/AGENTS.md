# Czech and Slovak Books to Commission

`index.html` lists Czech and Slovak books that could be sponsored for [Standard Ebooks](https://standardebooks.org) (SE). It ranks them by their chance of being accepted, how famous they are, how available they are today and what each would cost. The books live in `data.js`, researched by hand from the sources below and last checked on 2026-12-20 (`checked` in `data.js`).

There is no fetch script. The research used one-off scripts that weren't kept, so this file records the method, enough to extend the list or rebuild it.

## Files

| File | What it holds |
|---|---|
| `index.html` | The page, in plain HTML, CSS and JavaScript. It works out each book's cost and rank. |
| `data.js` | `window.EBOOKS_DATA = {...}`, edited by hand. Its header comment defines every field. It is `.js`, not `.json`, because `_config.yml` keeps `.json` files off the site. |
| `CLAUDE.md` | This file. It is not published. |

Keep everything after `window.EBOOKS_DATA = ` valid JSON, with double quotes and no trailing commas, so a script can read it with `json.loads(s[s.index('= ') + 2:].rstrip().rstrip(';'))`.

## What the page works out

- **Cost:** $900, plus $0.02 for each word over 100,000, rounded to the nearest $10. The numbers come from `pricing` in `data.js`, which comes from [SE's donate page](https://standardebooks.org/donate). Books rated No, or with no word count, have no cost.
- **Rank:** by chance, then fame, then availability, then cost, and longest first. Availability goes Web page, Ebook, Scans, None, so books where a new edition adds the most come first. The rank is fixed across the whole list, so filters never renumber it.
- **Header totals** follow the filters. Books rated No add to the book and word totals but not to the cost.
- **Saved settings** are kept in `localStorage` under `czech-slovak-ebooks:v1`, merged over the defaults. Saved keys the page no longer has are ignored, and a saved sort on a column that has since been removed falls back to rank. Renaming a value inside a filter is not safe: old saved settings would still list the old value and hide every book with the new one. Rename the filter's key as well, or change the storage key.

## Which books are in

A book is listed when all three of these hold:

1. **There is an English translation that is, or may be, public domain in the U.S.** In 2026 that means published before 1931: each January 1, another year's books, those published 95 years earlier, enter the public domain. A later translation is listed only if its copyright seems never to have been renewed (Gutenberg cleared *The Three Comrades*, from 1941), or to show that it's blocked, rated No.
2. **The writer was Czech or Slovak, or came from the Czech lands or Slovakia and wrote in another language.** `lang` is the language the work was written in, not the writer's nationality. Rilke and Meyrink are `other`, with `writtenIn: "German"`. Comenius's Latin works are `other` and his Czech ones are `czech`. English retellings of Czech folk tales count as `czech`.
3. **SE doesn't already publish it.** As of 2026-12-20, SE had these, so they are left out:
   - Čapek's *R.U.R.*, *The Absolute at Large* and *Krakatit*
   - Suttner's *Lay Down Your Arms*
   - Jókai's *Midst the Wild Carpathians* and *Slaves of the Padishah*
   - Kafka's *The Castle*

Kafka's other Muir translations weren't public domain yet: *The Metamorphosis* (1933) becomes public domain on 2029-01-01, and *The Trial* (1937) on 2033-01-01.

Left out on purpose: about 20 more Jókai novels and 8 more by Ossip Schubin that are on Gutenberg. Both were prolific novelists from the region who mostly set their books elsewhere, so only the books set in the Czech lands or Slovakia are listed.

## Where the books came from

Each of these sources found books that the ones before it missed.

1. **Gutenberg's catalog.** Download `https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv`. Search the Title, Authors and Subjects columns of English rows (`Language` contains `en`) for two lists:
   - **Places:** Czech, Bohemia, Moravia, Prague, Slovak, Carpathian, Tatra, Pressburg, Pozsony and similar.
   - **Writers:** Čapek, Němcová, Comenius, Jókai, Mikszáth, Royová and so on. Hungarian-language and German-language writers from the region only turn up by name.
2. **English Wikisource.** `Portal:Czech literature` comes close to a complete inventory of Czech works there.
   - Read every `Author:` page in `Category:Czech authors`, `Category:German Bohemian authors`, `Category:Slovak authors` and their subcategories. Use the MediaWiki API: `list=categorymembers` for the pages, then `prop=revisions` for their text, 40 titles a call.
   - Author pages mark works that exist only as scans with templates such as `{{ext scan link}}`.
   - Many short Czech plays exist only inside issues of the magazine *Poet Lore* (`Poet Lore/Volume N/Number N/Title`).
3. **George Kovtun's bibliography, *Czech and Slovak Literature in English*** (Library of Congress), which lists English translations author by author. Wikisource's Page: transcriptions of it are incomplete. The full text is in the scan's file metadata: `https://commons.wikimedia.org/w/api.php?action=query&titles=File:Czech_and_Slovak_literature_in_English.djvu&prop=imageinfo&iiprop=metadata&format=json`. Collect the long string values from that JSON, then keep the entries dated before the public-domain cutoff. Slovak writers have their own section near the end.
4. **Wikidata.** This finds people born in present-day Czechia (`Q213`) or Slovakia (`Q214`) who have a Gutenberg author ID (`P1938`) or an English Wikisource author page. Keep those born before 1905, then match them to the Gutenberg catalog by surname and birth year. This found several writers that the sources above missed. Send it to `https://query.wikidata.org/sparql` with `Accept: text/csv`:

   ```sparql
   SELECT DISTINCT ?p ?n ?b ?x ?k WHERE {
     ?place wdt:P17 wd:Q213 . ?p wdt:P19 ?place .
     ?p wdt:P1938 ?x .   # or: ?x schema:about ?p ; schema:isPartOf <https://en.wikisource.org/> .
     ?p wikibase:sitelinks ?k .
     OPTIONAL { ?p wdt:P569 ?b }
     OPTIONAL { ?p rdfs:label ?n FILTER(LANG(?n) = "en") }
   }
   ```
5. **Sources for Slovak.** Hardly any Slovak literature reached English before 1931, so the Slovak half also used:
   - Sarah Hinlicky Wilson's blog series "Slovak Novels in English" (sarahhinlickywilson.com, with a tag page for each writer), for translators and dates.
   - Articles in the journal *Bridge* (bridge.ff.ukf.sk) on the history of Slovak literature in English.
   - Timeless Truths (library.timelesstruths.org), which hosts *Only a Servant*.
   - Bible Truth Publishers, which offers *Martinko* as downloads.
   - zlatyfond.sme.sk, for the Slovak originals (to judge their length). It sits behind a Cloudflare check, so use Chrome, and stop if it asks you to prove you're human.
6. **Scans and catalogs,** for books with no transcription: the Internet Archive's advanced search (`https://archive.org/advancedsearch.php` with `q=`, `fl[]=identifier,title,year,creator` and `output=json`), HathiTrust, and the Online Books Page (`https://onlinebooks.library.upenn.edu/webbin/who/<Surname, Given, born-died>`).
7. **Faded Page** (fadedpage.com), a Canadian site that SE has used as a source: its *The Absolute at Large* came from there. Its robots.txt asks bots to keep off search, so search it in Chrome with `csearch.php?title=…` or `?author=…`. Author search needs the exact accents ("Čapek", not "Capek"). In 2026 it had none of the listed books.
8. **Web search** about a particular translation: whether it was cut, what scholars think of it, and its copyright. That's how two problems turned up. A Library of Congress blog says *Schweik* was cut to under two-thirds of its length. A copyright lawyer's blog disputes the status of *War with the Newts*.

## How each field was filled

### `words`

Count the English text a sponsor would use, with the pattern `[^\W_]+(?:['’\-][^\W_]+)*`.

- **Gutenberg:** `https://www.gutenberg.org/cache/epub/<n>/pg<n>.txt`, counting only between the `*** START` and `*** END` lines.
- **Wikisource:** export an EPUB from `https://ws-export.wmcloud.org/?lang=en&page=<title>&format=epub-3&fonts=&images=false`. It can take more than three minutes. Count the `.xhtml` files whose names don't contain title, about, nav or toc. **Check the chapter file names first:** the exporter follows links, and for *War with the Newts* it pulled in hundreds of unrelated pages. Count only files named after the book.
- **Internet Archive:** `https://archive.org/download/<id>/<id>_djvu.txt`, which is machine-read text and runs slightly high.
- **No English text:** leave `words` out. Say so in `about` when the count is an estimate.
- **Check for cuts:** count the original too, through the same exporter with `lang=cs` for Czech, or from Gutenberg's Hungarian and German texts. An English text much shorter than its original is abridged, which SE rejects. That's how *Schweik* was caught.

### `accept` (Chance)

Rated against SE's [collections policy](https://standardebooks.org/contribute/collections-policy). These rules decided most of the ratings:

- It must be clearly public domain in the U.S. The policy says: "If it's not hosted on Project Gutenberg, we'll probably decline it." That's about copyright certainty, not a ban: a pre-1931 book is fine anywhere, while unclear cases are Not likely.
- A usable transcription must already be online (donate page). Only scans, or nothing at all, means Not likely.
- Short fiction (under 40,000 words) and poetry are taken in collections. Short plays are 12,500 words or less. Single short works that could be collected are declined.
- Translations that are badly cut, bowdlerized, archaic or poorly regarded are declined.
- Non-fiction must be "timeless": philosophy, travel writing, notable autobiography.
- A precedent helps: SE already publishes the writer, or the same kind of book.

The ratings:
- **Yes:** meets every rule, with a precedent.
- **Likely:** one open question.
- **Not likely:** conflicts with a rule, or has no transcription.
- **No:** breaks a firm rule, or is still in copyright.

These are estimates, and SE's Editor-in-Chief decides. `flag` gives the deciding point in a few words and `why` gives the reasoning.

### `fame`

This is a judgment:
- **A:** a cornerstone of its literature, or read worldwide
- **B:** well known
- **C:** known to readers of Czech or Slovak literature
- **D:** obscure

Two numbers helped: English Wikipedia page views over 60 days (`prop=pageviews&pvipdays=60`), and how many Wikipedia languages have an article on the work or writer (sitelinks in Wikidata).

### `available`, `source` and `url`

These describe the best copy anyone can open for free:

- **`ebook`:** a file to download, from Gutenberg or a publisher.
- **`web`:** web pages, usually on Wikisource.
- **`scans`:** page images that anyone can open.
  - **Internet Archive:** if `https://archive.org/metadata/<id>` has `access-restricted-item: true`, the scans can only be borrowed, so the book counts as `none`.
  - **HathiTrust:** use `https://catalog.hathitrust.org/api/volumes/brief/recordnumber/<n>.json` and look for `"usRightsString": "Full view"`. The catalog pages refuse scripts with a 403.
- **`none`:** nothing open to everyone. Leave out `source` and `url`.

`url` goes straight to that copy. For a Gutenberg book in several volumes, it goes to volume 1.

### `reads`

How many people read the free copy each month, a sign of how much a new edition would add.

- **Gutenberg:** "N downloads in the last 30 days" on `https://www.gutenberg.org/ebooks/<n>`. This probably includes bots.
- **Wikisource:** human (`user`) views of the title page only, averaged over three months. For example, `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikisource/all-access/user/<title>/monthly/2026090100/2026113000`, divided by 3. Plays that exist only as separate *Poet Lore* issues have no single title page, so they have no figure.
- The two counts can't be compared, and the page says so.

### Everything else

`original`, `written`, `translated`, `translator`, `genre` and `about` come from the title pages (Gutenberg's header, Wikisource, the scans) and from Kovtun. Check every name and date you'd write from memory against a source: several were wrong the first time.

## Practical notes

- **Fetching:** use `curl`, with a plain User-Agent such as `czech-lit-research/1.0`. Python's `urllib` failed on certificates on the machine this was built on.
- **Wikimedia rate limits:** send one request at a time, about a second apart, and wait out `Retry-After` after a 429. The page-list API (`list=allpages`) slowed to minutes a call. The title dump, `https://dumps.wikimedia.org/enwikisource/latest/enwikisource-latest-all-titles-in-ns0.gz`, lists every page and replaces it.
- **SE's trap link:** standardebooks.org has a hidden link labeled "Following this link will ban your IP for 24 hours". Never let a script follow links there. Fetch known URLs only.
- **SE book pages exist even for books SE doesn't have.** A real ebook's page shows "N words". A placeholder says "We don't have this ebook in our catalog yet". A book still in copyright says it "will therefore enter the U.S. public domain" on a given date. Useful pages:
  - A writer's real books: `standardebooks.org/ebooks/<author-slug>`
  - Search: `ebooks?query=<term>&per-page=48`
  - Popularity ranking: `ebooks?sort=popularity&view=list&per-page=48&page=N`
- **Sites that block scripts** (Faded Page search, zlatyfond.sme.sk): use Chrome. Never try to get past a human check.

## Keeping it current

- **Every January 1,** recheck the books that just entered the public domain, and search Kovtun again for that year's books. Also check whether new transcriptions have appeared.
  - 2027-01-01: *The Gardener's Year* and *Sunshine Country* (1931).
  - 2028-01-01: *May* and *Tales from Two Pockets* (1932).
  - 2029-01-01: Kafka's *The Metamorphosis* becomes eligible to add.
- **SE's catalog:** check each listed writer for new SE releases, and remove the books SE now publishes.
- **Price:** reread the donate page and update `pricing`.
- **Open questions:**
  - *War with the Newts:* Wikisource says the U.S. copyright was never renewed, but a copyright lawyer argues that a 1996 law restored it until 2033.
  - The HathiTrust links for *The Golem* and *The Marquis de Bolibar* haven't been opened in a browser.
- After any refresh, update `checked` in `data.js`.

## Adding to it

- **A book:** add an object to `books` in `data.js` with a unique `id`. The page works out its cost and rank.
- **Another language or country:** repeat the steps above with its Wikisource categories, its Wikidata country, and a bibliography like Kovtun's if one exists. Then add the new `lang` value in `data.js`, and a button for it under Source language in `index.html`.

## Testing

Serve the repo root with `python3 -m http.server 8791 --bind 127.0.0.1`, then open `http://127.0.0.1:8791/czech-slovak-ebooks/`. Port 8765 is often taken by other local apps.

The earlier checks ran in headless Chrome over the DevTools protocol, from a script that wasn't kept. They covered:
- totals for every filter
- the info popovers: opening by mouse and keyboard, and closing with Escape or a click elsewhere
- the ranking order
- each availability link going to its own book
- sorting
- settings surviving a refresh, including settings saved by older versions
- Show all
- no `undefined`, `null` or `NaN` on the page
- no sideways scrolling at 400px wide
- no console errors

Totals on 2026-12-20, as a baseline:

| View | Books | Cost | Words |
|---|---|---|---|
| On opening (No hidden) | 101 | $122,230 | 7,069,000 |
| With No shown | 117 | $122,230 | 7,189,200 |
| Yes only | 9 | $8,100 | 462,500 |
| Czech only | 55 | $58,040 | 2,735,300 |
| Slovak only | 6 | $5,400 | 182,300 |
| Other only | 40 | $58,790 | 4,151,400 |
