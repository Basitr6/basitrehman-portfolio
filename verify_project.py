from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.assets = []
        self.title = False

    def handle_starttag(self, tag, attrs):
        fields = dict(attrs)
        if tag == "title":
            self.title = True
        if tag in ("script", "img") or fields.get("rel") == "stylesheet":
            link = urlsplit(fields.get("src") or fields.get("href") or "")
            if not link.scheme and not link.netloc and link.path:
                self.assets.append(link.path.lstrip("/"))

page = Page()
page.feed(Path("public/index.html").read_text(encoding="utf-8"))
assert page.title and page.assets
missing = [p for p in page.assets if not (Path("public") / p).is_file()]
assert not missing, missing
print(f"Verified {len(page.assets)} local homepage references.")
