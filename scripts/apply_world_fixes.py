#!/usr/bin/env python3
"""Apply the world-style fixes (voxelbox-org/voxelbox.github.io#355) to a LIVE
site folder by editing files in place, so newer live edits are kept.

Usage:  python3 apply_world_fixes.py /var/www/voxelbox.org [--dry-run]
One-liner on the web server (dry run first, then for real):
  curl -fsSL https://raw.githubusercontent.com/voxelbox-org/voxelbox.github.io/main/scripts/apply_world_fixes.py -o /tmp/awf.py
  sudo python3 /tmp/awf.py /var/www/voxelbox.org --dry-run
  sudo python3 /tmp/awf.py /var/www/voxelbox.org
Backs up every file it changes to <root>/.backups/world-fixes-<stamp>/.
Safe to run twice: pages already patched are skipped.
"""
import pathlib, re, shutil, sys, time, urllib.request

CSS_NAME = "voxel-world-fixes-20261204.css"
CSS_URL = ("https://raw.githubusercontent.com/voxelbox-org/voxelbox.github.io/"
           "d11fa823100d78cee959ca4f286cdfa6605cc9be/assets/" + CSS_NAME)
LINK = f'<link rel="stylesheet" href="/assets/{CSS_NAME}">\n'
ENGINE = ('<link rel="stylesheet" href="/assets/engine-20261030.css">'
          '<script type="module" src="/assets/engine-20261030.js"></script>')
SHELL_PAGES = {"quantum-lab.html": True, "quantum-lab-chsh.html": True,
               "quantum-lab-depth.html": True, "ai-tools.html": False}
AI_INLINE = (':root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#0b1014;'
             'color:#f1f3ee;font:17px/1.6 system-ui}main,header,footer{max-width:1100px;margin:auto;'
             'padding:30px}header{display:flex;justify-content:space-between;border-bottom:1px solid '
             '#263239}a{color:inherit;text-decoration:none}')
AI_BUTTON = ('button,input{font:inherit;padding:12px;border-radius:9px;border:1px solid #456;'
             'background:#152630;color:inherit}button{cursor:pointer;background:#225747}')

def read_text(p): 
    with open(p, encoding="utf-8", newline="") as f: return f.read()
def write_text(p, s):
    with open(p, "w", encoding="utf-8", newline="") as f: f.write(s)

def main():
    root = pathlib.Path(sys.argv[1]).resolve()
    dry = "--dry-run" in sys.argv
    here = pathlib.Path(__file__).resolve().parent
    assert (root / "index.html").exists() and (root / "assets").is_dir(), f"{root} is not the site root"
    backup = root / ".backups" / f"world-fixes-{time.strftime('%Y%m%d-%H%M%S')}"
    changed = []

    def save(path, text):
        changed.append(path.relative_to(root))
        if dry: return
        dest = backup / path.relative_to(root)
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(path, dest)
        write_text(path, text)

    # 1. The stylesheet itself (new file name, so nothing cached is affected).
    css_dest = root / "assets" / CSS_NAME
    if not css_dest.exists():
        changed.append(css_dest.relative_to(root))
        if not dry:
            local = here / CSS_NAME
            if local.exists(): shutil.copyfile(local, css_dest)
            else:
                with urllib.request.urlopen(CSS_URL, timeout=30) as r: css_dest.write_bytes(r.read())

    # Standard header/menu/footer, taken from the LIVE about page.
    about = read_text(root / "about.html")
    body = about[about.find("<body"):]
    header = body[body.find('<a class="skip-link"'):body.find("<main")]
    fs = about.find('<footer class="site-footer"')
    footer = about[fs:about.find("</footer>", fs) + 9]
    header = header.replace('<a href="/about" aria-current="page">', '<a href="/about">')
    assert header.startswith('<a class="skip-link"') and 'id="site-menu"' in header, "about.html shell not found"
    assert footer.startswith("<footer"), "about.html footer not found"

    for page in sorted(root.rglob("*.html")):
        rel = page.relative_to(root)
        if rel.parts[0].startswith(".") or rel.parts[0] == "vendor": continue
        s = read_text(page)
        orig = s
        world = "route-landscape" in s or "glass-20261128.css" in s
        # 2. Site header/menu/footer on Quantum Lab and AI Tools.
        if rel.as_posix() in SHELL_PAGES and 'class="site-header"' not in s:
            quantum = SHELL_PAGES[rel.as_posix()]
            first = s.find('<link rel="stylesheet" href="/assets/glass-20261128.css')
            if "engine-20261030.css" not in s and first >= 0: s = s[:first] + ENGINE + s[first:]
            land = s.find('<div class="route-landscape"')
            land_end = s.find("</div>", land) + 6 if land >= 0 else -1
            if quantum:
                m = re.search(r'<header class="ql-top">(.*?)</header>\s*', s, re.S)
                if m and land_end > 0:
                    crumb = f'<nav class="ql-top" aria-label="Breadcrumb">{m.group(1)}</nav>'
                    s = s[:m.start()] + s[m.end():]
                    s = s[:land_end] + header + s[land_end:]
                    s = s.replace("<main>", '<main id="main">' + crumb, 1)
                    s = s.replace("</main>", "</main>" + footer, 1)
            elif land_end > 0:
                s = re.sub(r"<header>.*?</header>", "", s, count=1, flags=re.S)
                s = s[:land_end] + header + s[land_end:]
                s = s.replace("<main>", '<main id="main">', 1)
                s = re.sub(r"<footer>.*?</footer>", footer, s, count=1, flags=re.S)
                s = s.replace(AI_INLINE, "main a{color:inherit;text-decoration:none}").replace(AI_BUTTON, "")
        # 3. Load the fixes stylesheet last on every world page.
        if world and CSS_NAME not in s and "</head>" in s:
            i = s.find("</head>"); s = s[:i] + LINK + s[i:]
        if s != orig: save(page, s)

    print(("Would change" if dry else "Changed"), len(changed), "files")
    for c in changed: print("  ", c)
    if changed and not dry: print("Backup of originals:", backup)

main()
