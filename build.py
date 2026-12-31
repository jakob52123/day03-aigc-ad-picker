"""Assemble the public standalone HTML from UTF-8 files using Python 3."""
from pathlib import Path
import json
import re
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'src'

def read(file):
    return (SRC / file).read_text(encoding='utf-8')

def build(*, offline=False):
    films = json.loads(read('films.json'))
    imgs = json.loads(read('posters.json'))
    pages = [10, 13, 14, 15, 16, 18]
    assert len(films) == len({f['id'] for f in films}) == 36
    for page in pages:
        for side in 'AB':
            group = [f for f in films if f['page'] == page and f['code'][0] == side]
            assert [f['code'] for f in group] == [side+str(i) for i in range(1, 4)]
            assert group == sorted(group, key=lambda f: -f['likes'])
    allowed_hosts = {
        'www.douyin.com', 'www.youtube.com', 'www.bilibili.com',
        'www.tiktok.com', 'higgsfield.ai', 'pika.art',
        'promptgather.io', 'www.magnific.com', 'www.imagine.art',
        'jimeng.jianying.com',
    }
    for f in films:
        if f['page'] == 10 and f['code'].startswith('B'):
            assert not re.search(r'预告片|预约新剧|漫剧|预约卡|新剧上线|续集预告', f['name'] + f['title'] + f['sell'])
        assert not re.search(r'정서불안 김햄찌|뚱시바|Wiggle Wiggle|Sevenbrau|Salady|IN-N-OUT|Affogato|Veo3 Launches|林北手机', f['name'] + f['author'] + f['title'])
        url = urlsplit(f['origin'])
        assert url.scheme == 'https' and url.netloc in allowed_hosts, f['origin']
        assert re.fullmatch(r'[a-zA-Z0-9_-]+', f['id']), f['id']
        heat = f.get('heatText', '')
        assert f['likes'] >= 1000 or any(k in heat for k in ('播放', '官方', '金奖')), (f['name'], f['likes'], heat)
        assert not f.get('file') and f['cue'] < f['sec'], (f['name'], f['cue'], f['sec'])
        if f['page']==10 and f['code'][0]=='A':
            assert len(f['frames']) == 3
        for name in [f['pic']] + [a[1] for a in f['frames']]:
            assert re.fullmatch(r'data:image/jpeg;base64,[a-zA-Z0-9+/=]+', imgs[name])
    for f in films:
        f['file'] = f"media/v2/p{f['page']}{f['code']}.mp4"
        mp4 = ROOT / f['file']
        assert mp4.is_file() and mp4.stat().st_size > 1024, f"Missing media: {mp4}"
        if offline:
            f['file'] = 'video/' + mp4.name
    payload = dict(films=films, imgs=imgs, mode='offline' if offline else 'web')
    serialized = json.dumps(payload, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    text = read('layout.html').replace('/*CSS*/', read('style.css')).replace('/*APP*/', read('app.js')).replace('/*DATA*/', serialized)
    assert not re.search(r'file:/|/Users/|localhost|127\.0\.0\.1|figma\.com|data:(audio|video)/', text)
    assert text.count('id="getVideoZip"') == 1 and '/Day03-all-videos.zip' in text
    if offline:
        return text
    (ROOT / 'index.html').write_text(text, encoding='utf-8')
    print('Built index.html with', len(films), 'film references and',len(imgs),'images')

if __name__ == '__main__':
    build()
