# Sources, licences and site reviews

A licence is listed before a source is used. Nothing here is a new grant of rights. This page records the starter collection and earlier source reviews. [Source notices](../NOTICE.md) give the attribution and terms. The [catalogue](https://johnmorrisdotca.github.io/meigen-sports/catalogue.html) lists the sources and licences in the full feed.

## In the public seed (reviewed, redistributable)

| Source | Licence | In seed | Notes |
| --- | --- | --- | --- |
| Wikidata structured statements | CC0 1.0 | 98 exact-day facts | Original captions; no Wikipedia prose |
| openfootball World Cup JSON, 1930–2022 | CC0 1.0 | 964 match results | 22 edition files; 2022 already on DS1; 1930–2018 still to archive |
| James Dwight, *Lawn-tennis* (1886), Gutenberg 58137 | Public domain in US, Canada and UK | quotations | Territorial; Gutenberg notices kept |
| Walter Camp, *American Football* (1891), Gutenberg 39743 | Public domain in US, Canada and UK | quotations | Territorial; Gutenberg notices kept |
| Pindar, Myers translation (1904 ed.), Gutenberg 10717 | Public domain in US, Canada and UK | quotations | Territorial; Gutenberg notices kept |
| English Wikiquote sports and athlete pages | CC BY-SA 4.0 (page compilation) | 8 quotations (`famous-quotes`) | Title, revision, URL and per-row `rightsReasoning`; quoted words stay with the speaker; no movie dialogue |

## Sources considered for the full feed

| Source | Licence | Use |
| --- | --- | --- |
| Wikidata player births and deaths (P569 / P570, precision 11) | CC0 1.0 | Included in the full feed |
| Wikidata draft events | CC0 1.0 | The full feed includes seven tagged events |
| Wikidata venue openings | CC0 1.0 | The feed includes venue openings with exact dates |
| Retrosheet | Copyright Retrosheet, required credit notice | Included in the full feed with the required notice |
| nflverse | CC BY 4.0 | Included in the full feed with attribution |
| openfootball all competitions (not only World Cup) | CC0 1.0 | Dropbox collection present |
| Olympic facts | Wikidata CC0 is the verified path | Olympedia has no clear redistributable dump; do not scrape it |

Never ESPN, Sports Reference, or NHL endpoints.

## Light site reviews (checklist only)

Copyrighted editorial sites are not sources of wording. Quotes are ingested only with verified redistribution rights. Family data is never collected.

| Site | robots / terms | Finding |
| --- | --- | --- |
| Kaggle kieranpoc/quotes (WikiQuoteXL) | CC BY-SA 4.0; Wikiquote people-page extract | Pointer only. Ingest live Wikiquote API revisions; do not commit the CSV dump. |
| Kaggle manann/quotes-500k | Licence **Unknown**; Goodreads-style samples | Checklist only. Do not copy the files. |
| quotes.toscrape.com | Zyte Scrapy demo; quotes from GoodReads.com | Checklist only. No sports ingest. |
| onthisday.com | Allows generic `/sport/`; disallows `/sport/sports.php/` and AI bots; terms URL 404 | Editorial copyright. Contains family events. Checklist only. Never copy wording. |
| on-this-day.com | Allows `/cgi-bin/otd/sportsotd.pl` | Copyrighted list; a Yogi Berra quote has unverified quote rights. Checklist only. |
| iHeart sports-history podcasts | Allows `/podcast/` | Copyrighted audio, no dump. Checklist only. |
| Associated Press / AP sport hub | robots allow the hub; fetch timed out | News copyright. Checklist only. |

## Coverage of the starter and full feed

| Category | Records | Days (MM-DD) | Licence |
| --- | --- | --- | --- |
| Historical quotations (Gutenberg) | 22 | none (utterance dates unknown) | Public domain US/CA/UK |
| Famous quotations (Wikiquote) | 8 | none (utterance dates unknown) | CC BY-SA 4.0; words justified per row |
| Wikidata exact-day events | 98 | in the 142-day union | CC0 1.0 |
| openfootball World Cup matches | 964 | in the 142-day union | CC0 1.0 |
| Combined history (bundled `all.json`) | 1052 | 142 of 366 | 10 same-event rows merged |
| On-this-day facts (`facts/`) | 126,810 | 366 of 366 | see `facts/manifest.json`; 44,570 births and deaths and 28,205 events are from the Wikidata dump, CC0 1.0 |
