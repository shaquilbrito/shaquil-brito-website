"""Notify IndexNow after a successful website deployment."""

import json
import argparse
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from urllib.parse import urlsplit

BASE_URL = "https://shaquilbrito.me/"
HOST = "shaquilbrito.me"
KEY = "2b29a7781d5747438bfd7af8a61c6fec"
ENDPOINT = "https://api.indexnow.org/indexnow"

parser = argparse.ArgumentParser()
parser.add_argument("directory", type=Path)
parser.add_argument("--dry-run", action="store_true")
args = parser.parse_args()

sitemap = args.directory / "sitemap.xml"
namespace = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}

root = ET.parse(sitemap).getroot()

urls = sorted({
    node.text.strip()
    for node in root.findall(".//s:loc", namespace)
    if node.text
    and urlsplit(node.text.strip()).hostname == HOST
    and urlsplit(node.text.strip()).scheme == "https"
})

if not urls:
    raise SystemExit("No valid URLs found in sitemap.")

payload = {
    "host": HOST,
    "key": KEY,
    "keyLocation": BASE_URL + KEY + ".txt",
    "urlList": urls
}

print(f"Prepared {len(urls)} URLs.")

if args.dry_run:
    print(json.dumps(payload, indent=2))
    raise SystemExit(0)

with urlopen(payload["keyLocation"], timeout=30) as response:
    if response.read().decode("utf-8").strip() != KEY:
        raise SystemExit("Published IndexNow key does not match.")

request = Request(
    ENDPOINT,
    data=json.dumps(payload).encode("utf-8"),
    headers={"Content-Type": "application/json; charset=utf-8"},
    method="POST"
)

try:
    with urlopen(request, timeout=30) as response:
        print(f"IndexNow HTTP {response.status}")
        if response.status not in (200, 202):
            raise SystemExit(1)
except HTTPError as error:
    print(f"IndexNow error: HTTP {error.code}")
    raise SystemExit(1)

print("IndexNow notification accepted.")
