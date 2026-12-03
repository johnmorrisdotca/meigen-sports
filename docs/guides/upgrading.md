---
title: Upgrading
section: upgrading
order: 9
description: "What changed between versions and what to do about it, and the versioning rules from 1.0.0."
---

Each release's notes are in the [changelog](../../CHANGELOG.md); this page lists what needs your action.

## Versions and ids

From 1.0.0 the package follows semantic versioning:

- Patch (1.0.1): fixes that change no id and no quotation.
- Minor (1.1.0): new facts, quotations, sports, tags, layouts, themes, exports and options. A corrected quotation or attribution is always named in the changelog.
- Major (2.0.0): removing an id or an export, or a breaking change to the API or to the feeds.

An id is a promise: a fact's `recordId`, a tag id, a sport or league code, a display layout, a calendar theme, a caption template type and every export are not renamed so that they stop working, and an id is never given to a different fact. A fact taken out because its rights are unclear or its source was wrong is named in the changelog. To keep the data exactly as it is, pin one exact version of the package. Old versions stay on npm and on the CDN, and the package does not carry old data.

## To 1.0: the first stable version

Nothing you call changes. From here a minor version does not break what you call.

## To 0.22: the docs, the embed page, birth places

New: a documentation site, an embed page (`embed.html`) and usage examples for every framework. Nothing you call changes. Two things you may notice in the data: a birth place in a state that no longer exists is now the town alone ("London", not "London, Roman Empire"; 990 facts), and the Allegheny Club's identity of 1882 no longer says "in Allegheny Club". If you stored these strings, load them again.

## To 0.21: para sports

961 new facts of para sports, with the sport's name only. New `paraWords`-style sport names in the demo; the favourites' sport menu lists the new sports. Nothing you call changes.

## To 0.20: the calendar pages come from koyomi-calendars

The calendar icons and the Japanese calendar functions now come from `@johnmorrisdotca/koyomi-calendars`, the package's one runtime dependency. The API and the seventeen themes are unchanged (0.23.0 adds `squircle`, the eighteenth), and the same options draw the same icons. A package that said "no dependencies" must now allow this one.
