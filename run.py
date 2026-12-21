"""اسکریپت اجرای کامل سیستم املاک.

استفاده:
    python run.py          # اجرای کامل (دیتابیس + API + وب)
    python run.py db       # فقط دیتابیس
    python run.py api      # فقط API
    python run.py web      # فقط وب
"""

import os
import sys
import subprocess
import time

ROOT = os.path.dirname(os.path.abspath(__file__))
VENV_PYTHON = os.path.join(ROOT, ".venv", "Scripts", "python.exe")
if not os.path.exists(VENV_PYTHON):
    VENV_PYTHON = "python"

def run_db():
    print("[run] Starting PostgreSQL on port 55432...")
    proc = subprocess.Popen(
        ["node", "tools/pg-dev.mjs"],
        cwd=ROOT,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    time.sleep(8)
    # Init DB
    subprocess.run([VENV_PYTHON, "apps/api/app/cli.py", "init"], cwd=ROOT)
    return proc

def run_api():
    print("[run] Starting FastAPI on port 3001...")
    proc = subprocess.Popen(
        [VENV_PYTHON, "-m", "uvicorn", "app.main:app", "--app-dir", "apps/api", "--host", "127.0.0.1", "--port", "3001"],
        cwd=ROOT,
    )
    time.sleep(5)
    return proc

def run_web():
    print("[run] Starting Next.js on port 3005...")
    npm = "npm.cmd" if os.name == "nt" else "npm"
    proc = subprocess.Popen(
        [npm, "run", "dev", "--workspace", "@estate/web", "--", "--hostname", "127.0.0.1", "--port", "3005"],
        cwd=ROOT,
    )
    time.sleep(12)
    return proc

def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else "all"
    procs = []

    if mode in ("all", "db"):
        procs.append(("db", run_db()))
    if mode in ("all", "api"):
        procs.append(("api", run_api()))
    if mode in ("all", "web"):
        procs.append(("web", run_web()))

    if mode == "all":
        print("\n[run] System is running:")
        print("  Web:  http://127.0.0.1:3005")
        print("  API:  http://127.0.0.1:3001/api/v1")
        print("  DB:   127.0.0.1:55432")
        print("\nPress Ctrl+C to stop.")
        try:
            for name, p in procs:
                p.wait()
        except KeyboardInterrupt:
            print("\n[run] Stopping...")
            for name, p in procs:
                p.terminate()

if __name__ == "__main__":
    main()