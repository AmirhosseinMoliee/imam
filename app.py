import json
import os
from pathlib import Path

from flask import Flask, render_template, request

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"

app = Flask(__name__)
app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 60 * 60 * 24 * 7

# Contact details are intentionally simple and front-end only.
# Replace these values (or set the matching environment variables) before publishing.
CONTACT = {
    "email": os.environ.get("CONTACT_EMAIL", "salam@example.com"),
    "telegram": os.environ.get("TELEGRAM_URL", "https://t.me/"),
    "instagram": os.environ.get("INSTAGRAM_URL", "https://www.instagram.com/"),
}

NAV_ITEMS = [
    ("index", "Home", "خانه"),
    ("about", "About", "شناخت"),
    ("hadiths", "Hadiths", "روایات"),
    ("duas", "Duas", "ادعیه"),
    ("contact", "Contact", "ارتباط"),
]


def load_json(name):
    with (DATA_DIR / name).open(encoding="utf-8") as file:
        return json.load(file)


HADITHS = load_json("hadiths.json")
DUAS = load_json("duas.json")
DUAS_BY_SLUG = {dua["slug"]: dua for dua in DUAS}


@app.context_processor
def inject_globals():
    return {
        "nav_items": NAV_ITEMS,
        "contact": CONTACT,
        "current_year": 2026,
        "site_name": "Nūr al-Mawʿūd",
        "site_name_fa": "نور موعود",
    }


@app.after_request
def add_headers(response):
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
    return response


@app.route("/")
def index():
    featured = HADITHS[:3]
    return render_template("index.html", featured=featured)


@app.route("/about")
def about():
    return render_template("about.html")


@app.route("/hadiths")
def hadiths():
    return render_template("hadiths.html", hadiths=HADITHS)


@app.route("/duas")
def duas():
    requested = request.args.get("dua", "")
    return render_template("duas.html", duas=DUAS, requested=requested)


@app.route("/contact", methods=["GET"])
def contact():
    return render_template("contact.html")


@app.errorhandler(404)
def not_found(_error):
    return render_template("404.html"), 404


if __name__ == "__main__":
    app.run(
        host=os.environ.get("HOST", "127.0.0.1"),
        port=int(os.environ.get("PORT", "5000")),
        debug=os.environ.get("FLASK_DEBUG", "0") == "1",
    )
