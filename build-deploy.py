"""올릴 파일만 deploy 폴더로 모읍니다. 게임을 고친 뒤 다시 실행하면 deploy 폴더가 새로 만들어져요.

    python build-deploy.py

그다음 deploy 폴더를 Netlify Drop(app.netlify.com/drop) 등에 끌어다 놓으면 됩니다.
"""
import pathlib
import shutil

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "deploy"
FILES = ["index.html", "questions.js", "manifest.json", "sw.js",
         "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"]

if OUT.exists():
    shutil.rmtree(OUT)
for f in FILES:
    dst = OUT / f
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(ROOT / f, dst)
    print("복사:", f)
print("완료 →", OUT)
