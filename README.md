# How the IONI page is made

The page itself is in `ioni/` on `main`, and it can be changed there by hand. This branch keeps what drew it, for when a piece in 3D or the whole page has to be made again.

| Folder | What it does |
|---|---|
| `site/words5.py` | Every sentence, in Spanish and English (over `words3.py` and `words2.py`) |
| `site/make5.py` | Writes `v5/index.html` and `v5/en/index.html` |
| `r3d/*.py` | The pictures in 3D, with Blender as a Python module |
| `site/art.py` | From those renders to the small pictures of the page |
| `site/*.mjs` | Screenshots, overlaps at many widths, and the whole page used by itself and by hand |

## Change it

1. Copy `ioni/` of `main` into `v5/`.
2. Change the words, or `v5/ioni.css` and `v5/ioni.js`.
3. `python3 site/make5.py`, copy `v5/` back into `ioni/`, and run `node tests/ioni.test.mjs` on `main`.

## Draw a piece again

`pip install bpy==5.3.1 scikit-image opencv-python-headless pillow`, and from `r3d/`:

```
python board3.py out=out/wide w=2000 spp=64
python board3.py out=out/tall layout=tall w=1000 spp=64
python stairs.py w=2400 h=1240 spp=64 heights=2.7,3.75,4.8,5.85 lz=4.05 ortho=17.4
python phone.py h=900 spp=48
python icons.py w=320 spp=72
```

`only=heart,bubble` draws those pieces and no others. Then `python3 site/art.py`.

`numbers.ttf` is Mona Sans at one weight, under the SIL Open Font License (`numbers-license.txt`).
