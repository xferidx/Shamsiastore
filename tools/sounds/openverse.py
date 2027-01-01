#!/usr/bin/env python3
"""Collect a pack of CC0 (public-domain) sound effects from Openverse for the reels.

Credentials are NOT stored in this repo. Point OV_CREDS at a private JSON file that holds
{"client_id": ..., "client_secret": ...} from https://api.openverse.org/v1/auth_tokens/register/
(the access token it gets is cached in the same folder and renewed when it expires, every ~12 h).

  OV_CREDS=/path/app.json python3 tools/sounds/openverse.py search "coin drop"
  OV_CREDS=/path/app.json python3 tools/sounds/openverse.py pack posts/sounds

Only CC0 sounds from Freesound are taken (free for commercial use, no credit needed);
every file's title, author and source page go into CREDITS.json next to the sounds anyway.
"""
import json, os, sys, time, urllib.parse, urllib.request

API = 'https://api.openverse.org/v1'
UA = 'shamsia-reels/1.0 (sound pack builder)'


def _req(url, data=None, headers=None):
    h = {'User-Agent': UA, **(headers or {})}
    body = urllib.parse.urlencode(data).encode() if data else None
    with urllib.request.urlopen(urllib.request.Request(url, data=body, headers=h), timeout=40) as r:
        return r.read()


def token():
    creds = os.environ.get('OV_CREDS')
    if not creds:
        sys.exit('set OV_CREDS to the private credentials file')
    cache = os.path.join(os.path.dirname(creds), 'token.json')
    if os.path.exists(cache):
        t = json.load(open(cache))
        if t.get('exp', 0) > time.time() + 120:
            return t['access_token']
    c = json.load(open(creds))
    r = json.loads(_req(API + '/auth_tokens/token/', {'client_id': c['client_id'], 'client_secret': c['client_secret'], 'grant_type': 'client_credentials'}))
    r['exp'] = time.time() + int(r.get('expires_in', 3600))
    fd = os.open(cache, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, 'w') as f:
        json.dump(r, f)
    return r['access_token']


def search(q, n=10, max_s=6):
    qs = urllib.parse.urlencode({'q': q, 'license': 'cc0', 'source': 'freesound', 'page_size': n})
    d = json.loads(_req(f'{API}/audio/?{qs}', headers={'Authorization': 'Bearer ' + token()}))
    out = []
    for r in d.get('results', []):
        dur = (r.get('duration') or 0) / 1000
        if r.get('license') != 'cc0' or not r.get('url') or (dur and dur > max_s):
            continue
        out.append({'id': r['id'], 'title': r.get('title'), 'creator': r.get('creator'), 'duration_s': round(dur, 2),
                    'url': r['url'], 'page': r.get('foreign_landing_url'), 'filetype': r.get('filetype') or 'mp3'})
    return out


# what the reels need: name -> search words
PACK = {
    'coin': 'coin drop', 'coins': 'coins jingle', 'cash-register': 'cash register', 'click': 'switch click',
    'button': 'button click ui', 'pop': 'pop bubble', 'whoosh': 'whoosh swoosh', 'paper': 'paper sheet',
    'stamp': 'rubber stamp', 'ding': 'ding bell', 'sparkle': 'sparkle magic chime', 'zap': 'electric zap',
    'cheer': 'kids cheer yay', 'applause': 'small applause', 'boing': 'boing cartoon', 'thud': 'soft thud',
}


def pack(dest, per=2):
    os.makedirs(dest, exist_ok=True)
    credits = []
    for name, q in PACK.items():
        got = 0
        for r in search(q, n=12):
            if got >= per:
                break
            ext = r['filetype'] if r['filetype'] in ('mp3', 'wav', 'ogg', 'flac') else 'mp3'
            fn = f'{name}-{got + 1}.{ext}'
            try:
                data = _req(r['url'])
            except Exception as e:  # a source host we cannot reach, or gone
                print('  skip', r['url'][:60], e)
                continue
            open(os.path.join(dest, fn), 'wb').write(data)
            credits.append({'file': fn, **{k: r[k] for k in ('title', 'creator', 'duration_s', 'page')}, 'license': 'CC0 1.0'})
            got += 1
        print(f'{name:14s} {got} file(s)')
        time.sleep(0.7)
    json.dump(credits, open(os.path.join(dest, 'CREDITS.json'), 'w'), ensure_ascii=False, indent=1)
    print(f'{len(credits)} sounds -> {dest}')


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'search':
        for r in search(' '.join(sys.argv[2:])):
            print(f"{r['duration_s']:5.2f}s  {r['title'][:40]:40s}  {r['creator']}  {r['url']}")
    elif cmd == 'pack':
        pack(sys.argv[2] if len(sys.argv) > 2 else 'posts/sounds')
    else:
        print(__doc__)
