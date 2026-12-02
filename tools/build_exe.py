"""Build GenHup.exe — a single file that runs without Python installed.

    python tools/build_exe.py

Result: dist/GenHup.exe (Windows). It bundles the Tkinter UI, Pillow and
data/templates.json, so nothing else has to be installed on the target PC.

Notes
- Build this on the OS you want it to run on; PyInstaller does not cross-build.
- The first start is a few seconds slower: a one-file build unpacks itself to a
  temporary folder before the window appears.
- Settings still live in %APPDATA%\GenHup, not inside the .exe, so they survive
  an upgrade.
"""

from __future__ import annotations

import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ENTRY = ROOT / "python" / "run_genhup.py"
DATA = ROOT / "data" / "templates.json"
ICON = ROOT / "assets" / "genhup.ico"
DIST = ROOT / "dist"
WORK = ROOT / "build"
NAME = "GenHup"


def check(path: Path, what: str) -> None:
    if not path.exists():
        raise SystemExit(f"Kulang ang {what}: {path}")


def main() -> int:
    check(ENTRY, "entry script")
    check(DATA, "template bank")

    try:
        import PyInstaller  # noqa: F401
    except ImportError:
        raise SystemExit(
            "Kailangan muna ng PyInstaller:\n    python -m pip install pyinstaller"
        )

    command = [
        sys.executable, "-m", "PyInstaller",
        "--name", NAME,
        "--onefile",
        "--windowed",                      # no console window behind the app
        "--noconfirm",
        "--clean",
        "--paths", str(ROOT / "python"),
        "--add-data", f"{DATA}{os.pathsep}data",
        "--distpath", str(DIST),
        "--workpath", str(WORK / "pyinstaller"),
        "--specpath", str(WORK),
        # keep the build lean: these ride along with Pillow but are never used
        "--exclude-module", "numpy",
        "--exclude-module", "scipy",
        "--exclude-module", "matplotlib",
        "--exclude-module", "pytest",
        "--exclude-module", "setuptools",
    ]
    if ICON.exists():
        command += ["--icon", str(ICON)]
    command.append(str(ENTRY))

    print("Binubuo ang .exe... (ilang minuto ito)")
    result = subprocess.run(command, cwd=ROOT)
    if result.returncode != 0:
        return result.returncode

    built = DIST / f"{NAME}.exe"
    if not built.exists():
        raise SystemExit("Natapos ang PyInstaller pero walang .exe na nagawa.")

    size_mb = built.stat().st_size / (1024 * 1024)
    print(f"\nTapos: {built}  ({size_mb:.1f} MB)")
    print("I-double-click ito, o ipadala sa ibang PC — hindi na kailangan ng Python.")

    shutil.rmtree(WORK / "pyinstaller", ignore_errors=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
