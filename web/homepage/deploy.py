"""Install the OICP homepage layout into its existing HTML template."""
import argparse
import os
from pathlib import Path
import re
import shutil
import tempfile

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("template", type=Path)
parser.add_argument("--apply", action="store_true")
args = parser.parse_args()
target = args.template.resolve(strict=True)
source = target.read_text(encoding="utf-8")
required = ('id="home"', 'id="workspace"', 'id="principles"', 'id="roleEntry"')
equipment_link = re.search(r'href="(?:/oicp|\{\{\s*oicp_base\s*\}\})/equipment/"', source)
if source.count("</head>") != 1 or not all(marker in source for marker in required) or not equipment_link:
    parser.error("请选择含三个页面和现有导航入口的 OICP 首页模板。")
directory = Path(__file__).resolve().parent
css = (directory / "portal.css").read_text(encoding="utf-8")
js = (directory / "portal.js").read_text(encoding="utf-8")
patched = re.sub(
    r"<!-- (JOYSUN VIEWPORT V2|OICP PORTRAIT) BEGIN -->.*?<!-- \1 END -->\s*",
    "",
    source,
    flags=re.S,
)
block = f"<!-- OICP PORTRAIT BEGIN -->\n<style>\n{css}</style>\n<script>\n{js}</script>\n<!-- OICP PORTRAIT END -->\n"
patched = patched.replace("</head>", block + "</head>", 1)
if patched == source:
    print(f"已应用 {target}")
elif not args.apply:
    print(f"模板检查通过 {target}")
else:
    backup = Path(tempfile.mkdtemp(prefix="oicp-portrait-backup-", dir=target.parent)) / target.name
    shutil.copy2(target, backup)
    fd, name = tempfile.mkstemp(prefix=".oicp-portrait-", dir=target.parent)
    temporary = Path(name)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as output:
            output.write(patched)
        shutil.copymode(target, temporary)
        if os.geteuid() == 0:
            info = target.stat()
            os.chown(temporary, info.st_uid, info.st_gid)
        temporary.replace(target)
    finally:
        temporary.unlink(missing_ok=True)
    print(f"已更新 {target}\n备份 {backup}")
