# Sound pack for the reels (CC0)

31 real recorded sound effects from Freesound, found through Openverse (https://openverse.org).
All are **CC0 1.0 (public domain)**: free for commercial use, no credit required.
`CREDITS.json` still lists each file's title, author and source page.

Kinds: coin, coins, cash-register, click, button, pop, whoosh, paper, stamp, ding, sparkle,
zap, cheer, applause, boing, thud (two of each, one cheer).

Volumes differ a lot (peaks from 0 dB down to -25 dB), so level each one when mixing.

To add more: `OV_CREDS=/private/path/app.json python3 tools/sounds/openverse.py search "what you need"`
or edit `PACK` in that script and run `... pack posts/sounds`. The Openverse app credentials are
kept outside this repo; never commit them.
