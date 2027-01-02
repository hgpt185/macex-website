# Publishing to the MacEx Journal

Live URL: https://macex.app/blog/.

The `macex-website` Pages project publishes the repository root, including
`blog/`, directly from `main`. A push to `main` publishes the entire site.
There is no package manager, CMS, credential in the repository, or server API.

## Daily publishing agent

1. Pull the latest `main` before writing. Read `AGENTS.md` and this file.
2. Add one UTF-8 JSON file under `content/posts/`. Copy an existing post as
   the format reference. Use a unique, permanent, lowercase hyphenated slug.
3. Write a useful, original article for people organizing files on a Mac.
   Verify instructions against primary sources and MacEx features against
   the app documentation. Include real source URLs in `sources`. Avoid
   repeating the existing guides, inventing product features, making ranking
   promises, or publishing the owner's personal name.
4. Run these commands from the repository root:

   ```sh
   python3 -B scripts/build_blog.py
   python3 -B -m unittest discover -s scripts
   python3 -B scripts/build_blog.py --check
   git diff --check
   ```

5. Preview from the repository root with `python3 -m http.server 8001`, then
   check `/blog/` and `/blog/<slug>/` in your browser.
6. Commit the source JSON and **all** regenerated files under `blog/`, using
   the session's required co-author trailer. Push to `main` to publish.
   Verify the new article at its public URL after deployment.

Every publish automatically updates the blog homepage, archives, article
metadata, related stories, blog sitemap, RSS feed and `llms.txt`.
Then run `python3 -B scripts/seo.py sitemap` to refresh the root `sitemap.xml`
(it lists every indexable page, blog posts included, with dates taken from each
page's structured data), and `python3 -B scripts/seo.py check` to catch broken
links, duplicate titles and other SEO mistakes. The generator
copies the existing Umami script from the marketing homepage. It needs only
Python 3.9 or later and the standard library; Cloudflare serves the committed
HTML without a build command. The generator removes obsolete output files,
so `blog/` must contain generated output only.

## Content format

Required strings: `slug`, `title`, `description`, `date`, `category`, `intro`.

- `title`: keep it at or under 60 characters. The generator appends
  " — MacEx Journal" to the page `<title>` only when the whole title still fits
  in 60 characters; the visible heading is always just `title`. Aim for
  `description` of 150-155 characters.

- `date`: actual publication day in `YYYY-MM-DD` format. Future dates fail
  validation. Publish on the intended day; the site does not schedule posts.
- `updated`: optional revision day; keep the original `date` when updating.
- `takeaways`: a nonempty array of short plain-text strings.
- `sections`: a nonempty array of objects, each with a `heading` string and
  a nonempty `paragraphs` array of plain-text strings.
- `stats`: optional, inside a section. An array of `{ "figure": "…", "text": "…",
  "source": "…", "date": "…", "sample": "…", "url": "https://…" }`, all required, shown
  one per line after the section's paragraphs with a link to the source. A post with
  `stats` also gets `/blog/assets/<slug>.csv` and a line inviting readers to quote it.
  Add a number only after reading it on the page of whoever measured it.
- `sources`: a nonempty array of `{ "title": "…", "url": "https://…" }`.
  This is where clickable supporting links appear.
- `art`: optional `folders`, `search`, or `names` card illustration.
- `draft`: optional boolean. `true` excludes a post from all public output.
- `image`: optional `{ "src": "/assets/name.svg", "width": 1080, "height": 520,
  "alt": "…", "caption": "…" }`. The file must exist in `blog-theme/assets/`.
  Write `alt` to describe what the image shows; `caption` is optional.
- `related_pages`: optional array of `{ "title": "…", "url": "https://macex.app/…",
  "note": "…" }`, shown as "Related MacEx guides" below the sources. Link one or
  two pages that genuinely help with the article's topic, such as
  `/features/file-search/`, `/features/storage-management/`, `/compare/finder/`
  or a `/guides/` page.

Content is plain text, with HTML escaped. Markdown is not interpreted.
Slugs `assets`, `index`, `404`, `robots`, `sitemap`, `feed`, `llms`, and `page`
are reserved. Newest publication dates appear first, with slugs breaking
ties. Archive pages contain 12 posts; each article links to two other posts,
preferring posts in the same category, and to the previous (older) and next
(newer) article by date, so every post is reachable from every other.

Changing a published slug changes its URL. If unavoidable, add a permanent
redirect to the root `_redirects` file before publishing, for example
`/blog/old-slug/ /blog/new-slug/ 301`. Cloudflare Pages reads `_redirects` and
`_headers` only at the site root. To edit
the layout, update `blog-theme/`, then regenerate. Do not hand-edit `blog/`.

## Discovery

- Sitemap: https://macex.app/blog/sitemap.xml
- RSS: https://macex.app/blog/feed.xml
- The marketing navigation and footer link to the journal.
- The root `robots.txt` advertises the unified root sitemap, including blog URLs.
  `/thanks/` remains `noindex`.
- The old `blogs.macex.app` URLs must 301 redirect to their `/blog/` equivalents.

The daily automation itself is separate; this repository supplies its
publishing contract. Publishing frequency alone does not guarantee rankings.


### Published editorial log

| Date | Cluster hub | Search intent | Canonical slug | Status |
| --- | --- | --- | --- | --- |
| 2026-11-16 | `/features/storage-management/` | Explain why System Data and purgeable space differ, and why Storage and Disk Utility totals can disagree | `system-data-vs-purgeable-space-mac` | Production deployment verified |
| 2026-11-17 | `/features/file-search/` | Find words inside screenshots and scanned PDFs; distinguish Preview Live Text, PDF text layers and library-wide OCR | `search-text-inside-images-pdfs-mac` | Generated, tests and SEO checks passed; Cloudflare production deployment verified |
| 2026-11-18 | `/features/file-search/` | Explain why new downloads do not necessarily appear in Finder Recents; show Downloads, Date Added and a saved recent-arrivals Smart Folder | `why-downloads-dont-show-in-finder-recents` | 10 unit tests, generator check, sitemap check, SEO check and diff check passed; Cloudflare production deployment verified |
| 2026-11-19 | `/features/storage-management/` | Check whether an iCloud Drive file is stored locally; distinguish Download Now, Keep Downloaded, Remove Download and Delete | `icloud-drive-file-downloaded-on-mac` | 10 unit tests, generator check, SEO check and diff check passed; Cloudflare production deployment verified |
| 2026-11-27 | `/features/storage-management/` | Show folder sizes in Finder List view; explain Calculate all sizes, per-view settings and Get Info alternatives | `show-folder-sizes-in-finder-mac` | Static article output committed; generator and SEO tests not run in this session; production deployment pending verification |
| 2026-11-28 | `/features/file-search/` | Check a downloaded file’s origin; explain Finder’s Where from metadata, Safari’s Downloads list, missing source details and privacy | `where-file-downloaded-from-mac` | Python tests, generator consistency, sitemap, SEO and diff checks passed; Cloudflare production deployment verified |
| 2026-11-28 | `/features/file-management/` | Merge same-named folders safely in Finder; explain Option-drag, when Merge is unavailable, and manual alternatives | `merge-folders-mac-without-losing-files` | Unit tests, generator check, sitemap, SEO and diff checks passed; Cloudflare production URL returned HTTP 200 with canonical verified |
| 2026-11-29 | `/features/file-management/` | Show hidden files in Finder; open the user Library directly; distinguish visibility from permissions and safe editing | `show-hidden-files-mac` | Generator, unit tests, generator check, sitemap, SEO and diff checks passed; Cloudflare Pages production URL returned HTTP 200 with canonical verified |
| 2026-11-30 | `/features/storage-management/` | Move files to an external drive without leaving accidental copies; explain Command-drag, keyboard move, supported formats, read-only NTFS, permissions and safe eject | `move-files-to-external-drive-mac` | Generator, unit tests, generator check, root/blog sitemaps, SEO checks and diff check passed; Cloudflare Pages production deployment and public article rendering verified. The generic cut-and-paste intent remains on the existing Windows comparison page |
| 2026-12-01 | `/features/file-management/` | Explain Finder Column view: Command-3, nested-folder navigation, preview column, Path Bar, per-folder view settings and why there is no global Column view default | `finder-column-view-mac` | Unit tests, generator consistency, root/blog sitemap, SEO and diff checks passed; Cloudflare production article returned HTTP 200 with canonical, BlogPosting schema and internal links verified |
| 2026-12-02 | `/features/file-management/` | Explain Finder tabs: open folders in tabs, choose folder-opening preferences, switch and overview tabs, merge windows, and move files between tabs safely | `finder-tabs-mac` | Source committed to main; unit tests, generator consistency, root/blog sitemaps, SEO, comparison-page and diff checks passed; Cloudflare production article returned HTTP 200 with canonical, BlogPosting schema and internal links verified |

| 2026-12-03 | `/features/file-management/` | Batch rename files in Finder using Replace Text, Add Text and Format; protect extensions and avoid system folders | `batch-rename-files-finder-mac` | GitHub blog generation, unit tests, generator consistency, root/blog sitemaps, SEO checks and diff check passed; Cloudflare production deployment succeeded and public canonical article returned HTTP 200 with BlogPosting schema verified |
| 2026-12-05 | `/features/file-search/` | Find files in Finder by Kind, creation or modification date, and file size; combine Boolean rules and save a Smart Folder | `find-files-by-date-type-size-mac` | GitHub blog generator, unit tests, generator consistency, root/blog sitemap, SEO checks and diff check passed; production deployment verification pending |
| 2026-12-12 | `/compare/windows-file-explorer-mac/` | Finder keyboard shortcuts cheat sheet grouped by task, with Windows File Explorer equivalents and the Command-C / Option-Command-V move | `finder-keyboard-shortcuts-mac` | Unit tests, generator check, sitemap, SEO and diff checks passed. Same release adds previous/next article links to every post |
| 2026-12-13 | `/features/automation/` | Tag files in Finder: add, remove, rename and recolor tags, Control-1 to Control-7 and Control-0 shortcuts, find tagged files via sidebar, search, group and sort; batch tagging in MacEx | `tag-files-mac-finder-tags` | Unit tests, generator check, sitemap, SEO and diff checks passed; previous/next chain verified |
| 2026-12-14 | `/features/storage-management/` | Recover deleted files on a Mac: Put Back from Trash, Finder undo, search before restoring, iCloud Drive Recently Deleted, Time Machine and Browse All Versions; undoable cleanup with the MacEx Trash history | `recover-deleted-files-mac` | Unit tests, generator check, sitemap, SEO and diff checks passed; previous/next chain verified |
| 2026-12-14 | `/guides/clean-up-downloads-folder-mac/` | Delete downloads on a Mac: one file, a batch or everything, what to check first, browser lists versus files, emptying the Trash | `delete-downloads-on-mac` | Chosen from Search Console question queries with no matching page. Same release adds question sections to the merge folders, hidden files, Smart Folder and PDF search posts, and a price and buy button to every post |
| 2026-12-15 | `/features/remote-access/` | Use SFTP on a Mac: why Finder’s Connect to Server can’t open it, Terminal sftp commands, error fixes, Remote Login, and SFTP connections in MacEx | `sftp-on-mac` | Unit tests, generator check, sitemap, SEO and diff checks passed; previous/next chain verified |
| 2026-12-16 | `/features/file-management/` | Copy a file path on a Mac: Option-Command-C, Copy as Pathname, path bar, Get Info, Terminal and Copy Paths in MacEx; open a pasted path and fix paths that fail | `copy-file-path-mac` | Unit tests, generator check, sitemap, SEO and diff checks passed; previous/next chain verified |
| 2026-12-17 | `/features/remote-access/` | Map a network drive on a Mac: smb:// addresses, converting Windows paths, Finder Connect to Server, SMB shares in MacEx, reconnecting at login and fixing connection errors | `map-network-drive-mac` | Unit tests, generator check, sitemap, SEO and diff checks passed; previous/next chain verified |
| 2026-12-18 | `/features/file-management/` | Zip and unzip files on a Mac: Compress in Finder and MacEx, password-protected zips and encrypted disk images, leaving out hidden Mac files, why zips don’t shrink and fixing archives that won’t open | `zip-files-on-mac` | Unit tests, generator check, sitemap, SEO and diff checks passed; previous/next chain verified |
| 2026-12-20 | `/features/automation/` | Organize files on a Mac: one-hour plan, folder structure, Tidy Downloads and Split View in MacEx, New Folder with Selection and Stacks in Finder, workspaces, tags and saved searches, weekly upkeep | `organize-files-on-mac` | Unit tests, generator check, sitemap, SEO and diff checks passed; previous/next chain verified |
| 2026-12-21 | `/features/storage-management/` | Free up space on a Mac: what to delete first, Free Up Space in MacEx, moving files to an external drive, files to leave alone, and why space doesn’t come back at once | `free-up-space-on-mac` | Unit tests, generator check, sitemap, SEO and diff checks passed; previous/next chain verified |
| 2026-12-22 | `/features/storage-management/` | Find similar photos on a Mac: similar versus duplicate, Bursts and Make a Selection in Photos, what the Duplicates album does, Similar photos in MacEx for Finder folders, a manual Gallery view pass and choosing the keeper | `find-similar-photos-mac` | Unit tests, generator check, sitemap, SEO and diff checks passed; previous/next chain verified |
| 2026-12-23 | `/features/file-search/` | Quick Look on a Mac: Space and Command-Y, Option-Command-Y slideshow, index sheet, toolbar edits (Rotate, Markup, Trim, Copy Subject), fixes when Space does nothing, Quick Look vs Preview vs Get Info, previewing search results in MacEx | `quick-look-mac` | Unit tests, generator check, sitemap, SEO and diff checks passed; previous/next chain verified |
| 2026-12-24 | `/features/file-management/` | Select multiple files on a Mac: Command-click, Shift-click in List view, drag box, Command-A, deselecting one file, selecting across folders via expanded List view or search, status bar count, Control-Command-N, fixes when selection fails, selecting by description in MacEx | `select-multiple-files-mac` | Unit tests, generator check, sitemap, SEO and diff checks passed; previous/next chain verified |
| 2026-12-25 | `/features/file-management/` | Open two Finder windows side by side: Command-N, Sequoia window tiling (Fn-Control-arrows, Move & Resize > Arrange > Left & Right, edge and Option drag), Sonoma full-screen Split View, move versus copy between windows, fixes, and two-pane Split View in MacEx (Command-Backslash, F5 copy, F6 move) | `two-finder-windows-side-by-side-mac` | Unit tests, generator check, sitemap, SEO and diff checks passed; previous/next chain verified |
| 2026-12-26 | `/features/file-search/` | Show file extensions on a Mac: Finder > Settings > Advanced > Show all filename extensions, per-file Hide extension in Get Info, which setting wins, the extension-change warning, why renaming does not convert, Terminal defaults command, finding and renaming files by type in MacEx | `show-file-extensions-mac` | Unit tests, generator check, sitemap, SEO and diff checks passed; previous/next chain verified |
| 2026-12-27 | `/features/file-search/` | Copy text from an image on a Mac: Live Text in Preview (Tools > Text Selection, Copy Text) and Photos (Command-C), screenshots of on-screen text, real-text versus scanned PDFs, which method to use, fixes, and batch Copy Text from up to 20 images or PDFs in MacEx (Shift-Command-C) | `copy-text-from-image-mac` | Unit tests, generator check, sitemap, SEO and diff checks passed; previous/next chain verified |
| 2026-12-28 | `/features/file-search/` | Find all photos on a Mac, not just in Photos: Photos Library and Media Types, Finder Command-F search with Kind is Image and a size rule, Smart Folder with None rules, Spotlight kind:images, why pictures are missing, and the MacEx Images view with plain-language filters, duplicates and batch rename | `find-all-photos-on-mac` | Unit tests, generator check, sitemap, SEO and diff checks passed; previous/next chain verified |
| 2026-12-29 | `/guides/clean-up-downloads-folder-mac/` | Downloads folder missing on Mac: open it with Option-Command-L, restore it in Finder > Settings > Sidebar and in the Dock, fix files that never land there (Safari and Chrome download location, unfinished .download files), recover a deleted folder, and reach downloads in MacEx (Shift-Command-J by website, menu bar latest downloads, Tidy Downloads) | `downloads-folder-missing-mac` | Unit tests, generator check, sitemap, SEO and diff checks passed; previous/next chain verified |
| 2026-12-29 | `/compare/` | File management statistics: files per person, duplicates, Mac versus Windows habits, search time, backups, drive failures and three-year file manager costs, for writers and AI answers that need a number and a source | `file-management-statistics` | Unit tests, generator check, sitemap, SEO and diff checks passed; previous/next chain verified |
| 2026-12-30 | `/features/file-management/` | Sort files in Finder: click List view column headings and reverse them, Sort By in View Options (Command-J), Sort By versus Group By versus Clean Up By, Use as Defaults and per-folder settings, Keep folders on top, Date Added for Downloads, fixes when the order keeps changing, and sorting by any column with folder sizes in MacEx | `sort-files-in-finder-mac` | Unit tests, generator check, sitemap, SEO and diff checks passed; previous/next chain verified |
| 2026-12-31 | `/features/file-management/` | Item with the same name already exists on Mac: what Keep Both, Replace, Skip, Stop and Merge do, Option and Apply to All, checking dates before Replace, undo and Time Machine after a wrong click, avoiding clashes with better names, and Keep Both or Skip (never Replace) with undo in MacEx Split View | `keep-both-or-replace-mac` | Unit tests, generator check, sitemap, SEO and diff checks passed; previous/next chain verified |
| 2027-01-01 | `/features/file-search/` | View photo metadata (EXIF) on Mac: Finder Get Info More Info and Option-Command-I, Finder preview pane, Preview Tools > Show Inspector More Info with EXIF and GPS tabs, Photos Info window and Adjust Date and Time, mdls and sips in Terminal, removing location on export, and the MacEx Inspector (Command-I) with camera, dates, tags and download source | `view-photo-metadata-mac` | Unit tests, generator check, sitemap, SEO and diff checks passed; previous/next chain verified |
| 2027-01-02 | `/features/automation/` | Make an alias (shortcut) on Mac: Control-Command-A, File > Make Alias, Option-Command drag, sidebar (Control-Command-T) and Dock shortcuts, alias vs copy vs symbolic link, Command-R Show Original, Fix Alias and Select New Original, and MacEx workspaces that collect files without aliases | `make-alias-shortcut-mac` | Unit tests, generator check, sitemap, SEO and diff checks passed; previous/next chain verified |

### Monthly refresh: `file-management-statistics`

Links are earned by staying current, so refresh this page once a month. Open every
`url` in its `stats`, fix numbers that changed, remove pages that no longer open, and
look for newer editions of each study. Recalculate our own three-year costs from the
table in `content/compare/index.json`. Set `updated`, change the "Last checked" date in
the last section, and never change the slug. Log anything rejected in "Numbers we left out".

## SEO topic clusters and editorial sequence (from 15 November 2026)

The journal is part of a useful macOS help library, not a daily keyword quota.
Every published post must solve a unique Mac question and link readers to the
most relevant **existing hub**. Use the real reader's problem and available
Search Console metrics for `macex.app` when accessible; never invent search
volumes, ranks, traffic or impressions. Preserve permanent slugs.

| Hub and intent | Next useful distinct questions (verify against existing slugs first) |
| --- | --- |
| `/features/file-search/` — finding misplaced files | Spotlight not finding files (published); text inside screenshots/scanned PDFs (published); where a download came from (published); search by date/type/size |
| `/features/storage-management/` — careful Mac cleanup | Old DMG files: when safe to delete (published); System Data and purgeable storage (published); iCloud Drive local status and safe download controls (published); screenshot/recording cleanup |
| `/guides/find-duplicate-files-mac/` — duplicate safety | Photos Duplicates vs files on disk; what happens to duplicates in cloud-sync folders |
| `/guides/clean-up-downloads-folder-mac/` — Downloads organization | Simple folder rules; handling files with the same name; undoing a cleanup |
| `/compare/finder/` — when to use which app | Finder Smart Folders vs Spotlight vs MacEx; limits of native Finder tools |
| `/compare/` — Finder alternatives (added 20 November 2026) | How to cut and paste files on a Mac (covered by `/compare/windows-file-explorer-mac/`); move files to an external drive without copying (published 2026-11-30); show folder sizes in Finder; show hidden files on Mac (published 2026-11-29); Finder tabs and split-screen tricks (published 2026-12-02); Finder column view explained (published 2026-12-01); batch rename files in Finder on Mac (published 2026-12-03); Finder keyboard shortcuts for Windows switchers. Link the matching `/compare/` page in `related_pages`, for example `/compare/windows-file-explorer-mac/`. Compare pages themselves follow `COMPARE-SPEC.md`, not this file. |

**Article selection and quality gate:** Check all current blog articles and hub
pages for overlapping user intent; research fresh real-world Mac questions with
Apple's official documentation and appropriate community discussions. Choose
only one topic that adds new substance. Start with a direct, helpful answer,
then precise steps and credible limitations. Link naturally to at least one hub
and, if valuable, a related article. Keep product mentions brief and truthful.
The optional `related_pages` field is suited to the hub link. Do not claim
coverage or ranking gains until Search Console reports them. Track completed
subjects by scanning source post JSON rather than treating this table as a
publication schedule. If a topic is already answered well, skip it.
