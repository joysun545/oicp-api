"""Install the mobile lineview layout into its Django template."""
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
if source.count("</head>") != 1 or not all(
    marker in source for marker in ('id="viewer"', 'id="inspectorPanel"', 'lineview/js/app.js')
):
    parser.error("请选择产线可视化的 lineview/index.html 模板。")
directory = Path(__file__).resolve().parent
css = (directory / "mobile.css").read_text(encoding="utf-8")
js = (directory / "mobile.js").read_text(encoding="utf-8")
patched = re.sub(
    r"<!-- OICP LINEVIEW MOBILE BEGIN -->.*?<!-- OICP LINEVIEW MOBILE END -->\s*",
    "",
    source,
    flags=re.S,
)
block = (
    "<!-- OICP LINEVIEW MOBILE BEGIN -->\n"
    "{% if not edit_mode and not simulation_mode %}\n"
    f"<style>\n{css}</style>\n"
    "<script>document.addEventListener('DOMContentLoaded', () => {\n"
    f"{js}"
    "}, {once: true});</script>\n"
    "{% endif %}\n"
    "<!-- OICP LINEVIEW MOBILE END -->\n"
)
patched = patched.replace("</head>", block + "</head>", 1)
if patched == source:
    print(f"已应用 {target}")
elif not args.apply:
    print(f"模板检查通过 {target}")
else:
    backup = Path(tempfile.mkdtemp(prefix="oicp-lineview-mobile-backup-", dir=target.parent)) / target.name
    shutil.copy2(target, backup)
    fd, name = tempfile.mkstemp(prefix=".oicp-lineview-mobile-", dir=target.parent)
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
