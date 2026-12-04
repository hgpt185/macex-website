# MacEx GEO analysis

AI-search (GEO) audit of https://macex.app, 4 December 2026. It replaces the 15 November 2026 report (still in git history) and records what changed since then.

Google frames this work: "optimizing for generative AI search is optimizing for the search experience, and thus still SEO" (Google Search Central, AI optimization guide). AI Overviews and AI Mode use the same index and quality systems as classic Search. Every recommendation below is ordinary SEO applied to AI answers. The scores are this audit's heuristics, not Google signals.

## How to read this

- **Measured**: checked on 4 December 2026 with `curl`, the repository files (synced to `origin/main` at `e90da7b`), the Product Hunt API, a web search tool, or Bing in Chrome. The method is named in each section.
- **Spot check**: one query, one time, one location (India, results requested in US English). It shows what an answer looked like, not a rate.
- **Not measured**: Google results (Google showed a CAPTCHA to the automated browser, which this audit did not try to get past), ChatGPT, Perplexity (requires sign-in) and Search Console. No DataForSEO, SE Ranking or Profound access, so no platform gets a numeric score.

## 1. GEO readiness score: 77/100 (was 71 on 15 November)

| Criterion | Weight | Score | Why |
|---|---|---|---|
| Citability | 25 | 20 | Every content page opens with a short answer of checkable facts. The compare hub's three-year cost table is the first piece of data that exists only on this site. All 19 Journal posts link Apple Support. Feature pages, both guides and `/compare/finder/` still cite almost nothing. No first-hand test notes. |
| Structural readability | 20 | 18 | Clean H1 > H2 > H3 everywhere. Homepage H2s now lead with questions ("How much does MacEx cost?"). Compare pages each carry three tables. Journal H2s are mostly statements, which suits how-to steps. |
| Multi-modal | 15 | 12 | Real screenshots, eight self-hosted VideoObject clips, a live demo. A MacEx YouTube channel now exists and Bing shows its videos for the brand query, but the site never links it and no VideoObject points to it. |
| Authority and brand | 20 | 10 | About page (AboutPage schema), press kit, `contactPoint` and `softwareVersion` all shipped. Off-site: Product Hunt launch live today, MacWorthy and ProductCosmos listings, three Medium posts, YouTube and Instagram accounts. Still no Wikipedia, Reddit, editorial coverage or AlternativeTo page. Organization `sameAs` lists only personal profiles. |
| Technical accessibility | 20 | 17 | All pages are static HTML and every AI crawler tested gets 200. Lost points: internal repository files (`AGENTS.md`, SEO reports, the backlink tracker, raw post JSON) are served on macex.app; Bing holds a stale homepage title; expired sale text sits in the static HTML. |
| **Total** | **100** | **77** | |

The site itself is close to as ready as on-page work can make it. Two things now limit AI visibility: the entity is thin and partly wrong outside macex.app, and the category answers ("best Finder alternative") are built from roundup pages that don't mention MacEx.

## 2. What changed since 15 November

| 15 November recommendation | Status on 4 December |
|---|---|
| About page | Done: `/about/` with AboutPage schema, specs, limits |
| `softwareVersion`, `contactPoint` | Done (`0.8.12`, support address) |
| Docs version out of date | Done: docs say 0.8.12 |
| Question-style homepage H2s | Done for pricing and shortcuts |
| Link `/blog/llms.txt` from root `llms.txt` | Done; it lists all 19 posts |
| Product Hunt, YouTube | Done: launch live 2026-12-04; channel with launch film and Shorts |
| AlternativeTo listing | Submitted 2026-11-19; `alternativeto.net/software/macex/` still 404 |
| awesome-mac | PR #4774 still open, not merged |
| Brand `sameAs` | Not done: still the owner's personal LinkedIn and X |
| Apple Support links on feature pages | Not done: `features/*` have 0 to 1 outside links |
| Dated `/changelog/` | Not done: `releaseNotes` points to `/docs/` |
| One original-data article | Not done (the compare cost table partly fills the gap) |

New since then: the compare hub plus eight versus pages (20 November), and 15 more Journal posts (19 in total, one a day).

### Shipped with this report (4 December)

- `_headers`: `X-Robots-Tag: noindex` on root `.md` and `.csv` files, `/content/*`, `/scripts/*` and `/.gitignore` (section 4).
- Organization `sameAs` on `/`, `/about/` and `/press/` now lists the YouTube channel, Instagram and the Product Hunt product page. The personal LinkedIn and X entries on `/` are unchanged, pending the owner's decision (section 6).
- Links to those three profiles in the homepage footer, on `/about/` and on `/press/`.
- Expired Black Friday markup removed from `index.html`.
- Apple Support sources added to `features/file-search/`, `features/file-management/`, `features/automation/`, `features/remote-access/`, `guides/clean-up-downloads-folder-mac/` and a sources note under the `/compare/finder/` table.
- Cosmil and Dorian added to `/compare/best-finder-alternatives-mac/` (now ten apps) and to the `/compare/` three-year table, with vendor facts checked on 4 December. `llms.txt` updated to match.

Second round, same day:

- New versus pages `/compare/cosmil/` and `/compare/dorian/`, linked from the hub, the roundup and the other versus pages' related links.
- New `/changelog/`: every release from 0.8.2 with its date and user-facing changes. `releaseNotes` in the SoftwareApplication JSON-LD on `/` and `/about/` now points to it.
- The 56-second YouTube launch film on `/about/` as a click-to-play thumbnail (nothing loads from YouTube until play), with a `VideoObject`.

The score in section 1 is from before these changes.

## 3. Platform readiness (qualitative; spot checks only)

| Platform | Readiness | Evidence |
|---|---|---|
| Google AI Overviews | Medium | Not measured. Search Console on 29 November (earlier session): 1.44k impressions in 28 days, average position 14.9, 35 pages indexed, several Journal posts on page 1 at positions 7 to 9. Pages on page 1 are the pool AI Overviews cite from. |
| Google AI Mode | Medium | Not measured. Pages are fresh (Journal updated daily, everything else dated 15 to 26 November). The entity is weak off-site. |
| Bing generated answers and Copilot | Medium for brand, low for category | Spot check, brand query "MacEx file manager for Mac": Bing wrote an accurate summary of MacEx (plain-language search, batch rename, Free Up Space review) citing macex.app and productcosmos.com, and showed the MacEx YouTube videos. Spot check, category query "best finder alternative for mac 2026": Bing's AI overview named Dorian, Path Finder, ForkLift, Commander One, Marta, QSpace Pro and Cosmil, citing dorianexplorer.com, fileminutes.com and cosmil.app. MacEx was absent. |
| ChatGPT Search | Low | Not measured. Category answers draw on roundups and Reddit, where MacEx is absent. |
| Perplexity | Low | Not measured (sign-in wall). No Reddit discussion of MacEx found. |
| Claude search | Low to medium | Brave (a Claude search source) returns macex.app for the brand query and not for "best finder alternative mac" (`curl`, 4 December). A separate US web-search tool found nothing for `"MacEx" Mac file manager` or `"macex.app"`, and offered MC Explorer, MaxCommander and MACE instead. |

The brand query works on Bing; the category query works nowhere yet. That gap is section 8's main subject.

To track this, ask each assistant the same five questions once a month and record whether macex.app is cited: "What is MacEx for Mac?", "best Finder alternative for Mac", "MacEx vs ForkLift", "how to find files on Mac without the file name", "find large files on Mac".

## 4. AI crawler access

Method: live `robots.txt`, then `curl` of `/`, `/about/`, `/compare/best-finder-alternatives-mac/` and `/blog/find-large-files-on-mac/` with 16 crawler user-agent strings (64 requests). All returned 200 with byte-identical HTML (homepage 71,640 bytes). All 44 sitemap URLs also returned 200 as Googlebot, and none contained `email-protection`. Limit: the requests came from one ordinary IP, so a Cloudflare rule keyed to verified-bot IP ranges would not show here. Check **Cloudflare > AI Crawl Control** once in the dashboard.

`robots.txt` (live matches the repository) is `User-agent: *` / `Allow: /` plus the sitemap. No crawler is named, so every row below comes from that one group. Cloudflare's managed robots.txt and `Content-Signal` lines are not in use.

### Search and citation crawlers (decide whether answers can cite macex.app)

| User-agent | Governs | robots.txt | Live fetch |
|---|---|---|---|
| Googlebot | Google Search, AI Overviews, AI Mode | Allowed | 200 |
| bingbot | Bing Search, Copilot | Allowed | 200 |
| OAI-SearchBot | ChatGPT Search citations | Allowed | 200 |
| Claude-SearchBot | Claude search citations | Allowed | 200 |
| PerplexityBot | Perplexity search | Allowed | 200 |
| Applebot | Siri, Spotlight, Safari suggestions | Allowed | 200 |
| DuckAssistBot | DuckDuckGo AI answers | Allowed | 200 |

### User-triggered fetchers (fetch a page when a person asks)

| User-agent | Governs | robots.txt | Live fetch |
|---|---|---|---|
| ChatGPT-User | ChatGPT browsing for a user (robots.txt "may not apply", per OpenAI) | Allowed | 200 |
| Claude-User | Claude browsing for a user (honours robots.txt) | Allowed | 200 |
| Perplexity-User | Perplexity fetch for a user (generally ignores robots.txt) | Allowed | 200 |
| MistralAI-User | Le Chat fetch for a user | Allowed | 200 |

### Training crawlers and opt-out tokens (no effect on search citations)

| User-agent | Governs | robots.txt | Live fetch |
|---|---|---|---|
| GPTBot | OpenAI model training | Allowed | 200 |
| ClaudeBot | Anthropic model training | Allowed | 200 |
| Google-Extended | Gemini and Vertex training and grounding. Not Google Search or AI Overviews. | Allowed | n/a (token) |
| Applebot-Extended | Apple Intelligence training. Not Siri or Spotlight. | Allowed | n/a (token) |
| CCBot | Common Crawl | Allowed | 200 |
| Bytespider | ByteDance | Allowed | 200 |
| cohere-ai | Cohere | Allowed | 200 |

Allowing training crawlers is a licensing choice, not a defect. For a new product that wants models to learn its name, allowing them is reasonable. Blocking them would not change search citations.

No `nosnippet`, `data-nosnippet` or `max-snippet` anywhere, so every page is eligible for AI features. `/thanks/` is `noindex`, as it should be. Confirm in Search Console that **Settings > Search generative AI** is set to include (the default); this audit could not check it.

### Files that should not be crawlable

Cloudflare Pages serves the whole repository root. These return 200 on macex.app today:

- `AGENTS.md`, `SEO_AUDIT.md`, `SEO_GROWTH_REPORT.md`, `GEO-ANALYSIS.md` (this file), `BLOG-PUBLISHING.md`, `COMPARE-SPEC.md`, `PROSPECT_LIST.md`, `README.md`
- `BACKLINK_TRACKER.csv`
- `content/posts/*.json` (a second copy of every Journal post) and `content/compare/*.json`
- `scripts/*.py`, `.gitignore`

The repository is public on GitHub, so nothing here is newly exposed. The problem is the domain: on macex.app these files carry the brand's authority, and an AI crawler can quote internal notes as product facts. Examples: the Dodo list-price notes in `AGENTS.md`, or competitor and editor names from the backlink tracker. The JSON copies also duplicate every post. None of these files is in the sitemap and no indexing was observed, so this is a prevention fix.

## 5. llms.txt status

- `/llms.txt`: present, 200, `text/plain`. Accurate on 4 December: version 0.8.12, price, no trial, one Mac per license, a "Not supported" list, links to every main page and the eight comparisons, and an editorial note on how to describe MacEx.
- `/blog/llms.txt`: present, lists all 19 posts.

Google says `llms.txt` is not needed and doesn't help or hurt Search. No major AI provider has confirmed using it. It carries no weight in the score. It is hand-written, so `scripts/seo.py check` guarding its price and version is what keeps it honest.

## 6. Brand mention analysis

Method: web searches and Bing in Chrome on 4 December, the Product Hunt API, `gh`, and `curl` of known listing URLs.

| Source | Presence (4 December) |
|---|---|
| Product Hunt | Launch live today: 77 points, rank 15 of the day at about 08:15 Pacific |
| MacWorthy | Listed (`macworthy.com/apps/macex/`). Facts match the site: $9.99, no trial, macOS 14, notarized. It names the owner's personal name as developer. |
| ProductCosmos | Lists the Product Hunt launch; Bing cites it in the brand answer |
| YouTube | MacEx channel; Bing shows two of its videos (27 and 1 views) for the brand query |
| Medium | Three posts about MacEx (20, 21 and 26 November), each linking macex.app |
| Instagram | @macex_app |
| AlternativeTo | Not live (404), 15 days after submission |
| awesome-mac | PR #4774 open, not merged |
| Reddit | None found |
| Wikipedia / Wikidata | None (too early; notability needs independent coverage first) |
| Editorial roundups | None |

### Wrong or stale facts about MacEx in search

1. **Bing shows the app's GitHub repository as "open-source".** For "MacEx file manager for Mac", Bing lists `github.com/hgpt185/MacEx` with the snippet "A native, open-source Mac file library. 0.8.1 adds…". The repository is private now and returns 404 to visitors. An AI answer built from that snippet would call a paid app open source. Bing drops a 404 page when it recrawls. The owner can speed that up with Bing's **Content Removal Tool > Remove outdated content**, which works for pages on any site.
2. **Bing's homepage title is from before 20 November.** It shows "MacEx – Find, Preview & Clean Up Files on Your Mac"; the live title is "Finder Alternative for Mac – MacEx File Manager". An IndexNow ping for `/` and a Bing Webmaster **URL Submission** will refresh it.
3. **Name collision.** A bare search for "MacEx" returns other products (MC Explorer, MacExpert, MACE, Macro Express). Every off-site mention should say "MacEx, the file manager for Mac" and link macex.app. Product Hunt, MacWorthy and the Medium posts already do.

### Entity links

- The Organization `sameAs` holds only the owner's personal LinkedIn and X profiles. The brand now has its own profiles: the YouTube channel (`UCqzag5I034Yx9TtueQ9Wh4Q`), Instagram `@macex_app` and the Product Hunt product page. None of them is linked from the site or listed in `sameAs`. Two-way links (site to profile, profile to site) are how search engines and AI systems tie a profile to an entity.
- **Owner's name on the site.** `AGENTS.md` says the owner chose no maker name. Two things still put the personal name on every page: the Umami script host (an `analytics.` subdomain of the owner's personal domain, on 48 pages) and the LinkedIn `sameAs` URL. MacWorthy may have picked the name up from these. The owner decides whether to change them. A neutral analytics hostname (for example a `stats.macex.app` CNAME to the same Umami server) and brand-only `sameAs` would remove both.

## 7. Passage-level citability

Self-contained blocks that can be quoted without the rest of the page:

| Page | Block | Strength |
|---|---|---|
| `/` | "MacEx is a native Mac file manager built around a library of all your files…" | Definition at 11% of the page text, in the first 30% |
| `/about/` | Opening paragraph, about 80 words | Definition, capabilities, privacy and price in one block; the best "What is MacEx?" answer on the site |
| `/compare/` | Three-year cost table | Data that exists only here: what each Finder alternative costs to keep current for three years |
| `/compare/best-finder-alternatives-mac/` | Short answer, comparison table, Sources list (16 outside links) | Built like the roundups Bing already cites |
| `/compare/<app>/` | Short answer plus three tables each | Direct "X vs MacEx" answers |
| `/guides/find-duplicate-files-mac/` | "How does MacEx know two files are the same?" | SHA-256 then byte compare, in one paragraph |
| Journal posts (19) | "The quick take" at the top | Direct answer, then steps; every post links Apple Support |

The structure matches the evidence: answers sit in the first 30% of each page. Google says content doesn't need chunking for AI; these blocks exist because they help readers.

What is missing:

- **Sources on product pages.** `features/file-search/`, `features/file-management/`, `features/automation/`, `features/remote-access/`, `/compare/finder/` and `/guides/clean-up-downloads-folder-mac/` make claims about macOS (Spotlight, Finder search, Connect to Server, Shortcuts, Downloads) with no link to Apple. The Journal already links the same Apple pages.
- **First-hand "how".** No page says what was tested, on which macOS version, or when. Google's Who/How/Why test asks how content was made. One line such as "Steps checked on macOS 15.5, 2 December 2026" under each how-to is honest and specific. Add it only where someone actually ran the steps.
- **Coverage of the apps AI answers name.** Bing's answer for the category query names Dorian and Cosmil. `/compare/best-finder-alternatives-mac/` and `/compare/` cover neither, so query fan-out for "Dorian vs …" or "Cosmil alternatives" never reaches macex.app.

## 8. Top 5 highest-impact changes

1. **Correct what search engines already say about MacEx** (about 30 minutes; the owner does the dashboard steps).
   - Bing Webmaster: **Remove outdated content** for `https://github.com/hgpt185/MacEx` (the "open-source" snippet).
   - Bing Webmaster **URL Submission** and an IndexNow ping for `/`, `/about/`, `/compare/` and `/compare/best-finder-alternatives-mac/`.
   - Stop internal files from being indexed: in `_headers`, add `X-Robots-Tag: noindex` for the root `.md` and `.csv` files, `/content/*` and `/scripts/*`. If a `/*.md` pattern is used instead of listing each file, confirm it with `curl -I` after the deploy. Keep `llms.txt` and the IndexNow key file reachable. The cleaner long-term fix is deploying only site files: a Pages build step that copies them to an output directory.
2. **Connect the brand's own profiles** (an hour, in code).
   - Organization `sameAs`: add the YouTube channel, Instagram and the Product Hunt product page. Keep or drop the personal profiles: the owner decides (see section 6).
   - Link those profiles from the footer, `/about/` and `/press/`.
   - Add a VideoObject for the YouTube launch film with `embedUrl`, on `/` or `/about/`.
3. **Get into the pages category answers are built from** (owner action; the highest long-term impact).
   - Product Hunt today: answer every comment. The page stays as a citable profile after the day ends.
   - Chase AlternativeTo (15 days in the free queue) and awesome-mac #4774.
   - Ask the authors of the roundups Bing shows for the category (tenorshare.com, updated three days before this audit; fileminutes.com, dated 15 February 2026) to consider MacEx. Be honest that you made it, and offer facts and screenshots, not payment.
   - One r/macapps post as the developer, with disclosure.
   - Macify becomes eligible about 10 December.

   Google warns against inauthentic or farmed mentions, so every one of these must be real and from the owner.
4. **Cover the alternatives AI answers name.** Add Dorian and Cosmil to `content/compare/` data, the roundup and the hub. Verify each price, trial and macOS minimum on the vendor's site first, as `COMPARE-SPEC.md` requires. The comparison must stay fair: say where they beat MacEx.
5. **Add sources and test notes to product pages.** About 10 Apple Support links across `features/*`, `/compare/finder/` and the Downloads guide. Add a "checked on macOS X, date" line to how-to posts and guides wherever the steps were actually run.

Next tier:

- Remove the expired Black Friday markup from `index.html` (lines 447 and 750 to 786). The sale ended 1 December. JavaScript hides it, but crawlers that don't run JavaScript still read "Black Friday 50% off" and "Sale price ends Monday, 30 November" in the raw HTML. Add the blocks back for the next sale.
- A dated `/changelog/`, fed by the app's release workflow, so `releaseNotes` points somewhere real and "what's new in MacEx" has an answer.
- One original-data article, with real measurements only. Example: what Free Up Space found on the owner's own Macs, with the method. Nothing estimated or invented.
- Re-check Search Console around 13 December (planned in an earlier session) and add impressions by page to this report.

## 9. Schema recommendations

Current schema is valid and linked by `@id`: Organization (with ContactPoint), WebSite, WebPage, SoftwareApplication (with `softwareVersion` 0.8.12 and an Offer), 8 VideoObject, AboutPage, Article, BlogPosting, TechArticle, CollectionPage, ItemList and BreadcrumbList. Changes, in order:

1. **Organization `sameAs`**: brand profiles (change 2). Add `foundingDate` (2026-11), which the owner can confirm.
2. **VideoObject**: one for the YouTube launch film with `embedUrl` and `uploadDate`. The eight self-hosted clips can stay as they are.
3. **SoftwareApplication**: add `datePublished` on the homepage copy (`/about/` already has it). Point `releaseNotes` to `/changelog/` once it exists. Leave out `aggregateRating` and `review` until real ones exist.
4. **FAQPage** on the homepage and compare pages: harmless, but Google shows FAQ rich results only for government and health sites. Don't add more for AI's sake; Google says not to over-invest in structured data for AI features.
5. **Article author** stays the Organization, because the owner chose no personal byline. That is consistent and fine.

## 10. Content reformatting suggestions

| Where | Now | Suggested |
|---|---|---|
| `/compare/best-finder-alternatives-mac/` | 8 apps, no Dorian or Cosmil | Add both with verified facts; keep the "where they beat MacEx" line for each |
| `features/file-search/` "Why a file can be hard to find" | Spotlight and Finder claims, no source | Link Apple's Spotlight and Finder search support pages |
| `features/remote-access/` | Connect to Server and SMB claims, no source | Link Apple's "Connect to servers" support page |
| `features/automation/` | Shortcuts claims, no source | Link the Shortcuts for Mac user guide |
| `/compare/finder/` | 13-row table, 0 outside links | Link the Apple pages behind each Finder row |
| Journal how-tos | No test note | "Steps checked on macOS X, date" line, only where true |
| `/about/` and `/press/` | No brand profile links | Link YouTube, Instagram and Product Hunt |
| `index.html` lines 447, 750–786 | Hidden Black Friday markup | Remove until the next sale |

## 11. Not checked

- Google results, AI Overviews and AI Mode (CAPTCHA). ChatGPT and Perplexity answers (no tool, sign-in wall).
- Search Console data after 29 November, and its "Search generative AI" setting.
- Cloudflare bot rules for verified-bot IP ranges, and AI Crawl Control.
- Whether any internal file in section 4 is indexed. Bing's `site:` operator returned unrelated results.
