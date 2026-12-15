#!/usr/bin/env python3
"""RDMS_Studica_WorldSkills — Main Application Entry Point."""
from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

SCRIPT_DIR = str(Path(__file__).resolve().parent)
PROJECT_ROOT = Path(__file__).resolve().parents[1]
# Prevent application/logging/ from shadowing Python stdlib 'logging' when run as a script
sys.path = [p for p in sys.path if os.path.abspath(p or ".") != SCRIPT_DIR]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))


def main() -> int:
    parser = argparse.ArgumentParser(description="RDMS Studica WorldSkills AMR Dashboard Server")
    parser.add_argument("--host", default="127.0.0.1", help="Bind host (default 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8765, help="Bind port (default 8765)")
    parser.add_argument("--workspace", default=os.path.expanduser("~/RDMS_Workspace"), help="RDMS workspace directory")
    args = parser.parse_args()

    os.environ["RDMS_WORKSPACE_DIR"] = str(Path(args.workspace).expanduser().resolve())
    os.environ["RDMS_APP_ROOT"] = str(PROJECT_ROOT)

    import uvicorn

    uvicorn.run("dashboard.backend.app:app", host=args.host, port=args.port, log_level="info")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
