from pathlib import Path
from flask import send_from_directory
from app import app

FRONTEND_DIR = (
    Path(__file__).resolve().parent.parent
    / "frontend" / "dist"
)


def frontend_home():
    return send_from_directory(FRONTEND_DIR, "index.html")


app.view_functions["home"] = frontend_home


@app.route("/<path:path>")
def serve_frontend(path):

    pages = [
        "register",
        "profile",
        "dashboard",
        "expenses",
        "savings",
        "history",
        "analytics",
        "settings"
    ]

    if path in pages:
        return frontend_home()

    return send_from_directory(FRONTEND_DIR, path)


application = app