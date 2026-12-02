"""Entry point for the packaged Windows build (and for `python run_genhup.py`).

PyInstaller needs a script to start from, not a module, so this is it.
"""

import sys

from genhup.app import main

if __name__ == "__main__":
    sys.exit(main())
