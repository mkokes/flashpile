#!/usr/bin/env python3
"""Retire duplicate sign cards and fix related items."""
import json, os, sys

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
DECK_PATH = os.path.join(BASE, "src", "data", "decks", "mn-class-d.json")
SIGNS_DIR = os.path.join(BASE, "public", "signs")
INDEX_PATH = os.path.join(BASE, "src", "data", "decks", "index.json")

# 1. Retire duplicate cards
with open(DECK_PATH, "r") as f:
    deck = json.load(f)

retire_ids = {"signs-013", "signs-033", "signs-048"}
deck["cards"] = [c for c in deck["cards"] if c["id"] not in retire_ids]
print(f"Deck cards after retiring 3 duplicates: {len(deck['cards'])}")

# Delete unused SVGs
for svg in ["do-not-pass.svg", "traffic-signal-ahead.svg", "yield-to-pedestrians.svg"]:
    path = os.path.join(SIGNS_DIR, svg)
    if os.path.exists(path):
        os.remove(path)
        print(f"  Deleted {svg}")

# Verify no orphan sign refs
valid_files = set(os.listdir(SIGNS_DIR))
for c in deck["cards"]:
    if c["kind"] == "sign":
        f = c["sign"]["file"]
        if f not in valid_files:
            print(f"  WARNING: missing sign file {f} for card {c['id']}")

with open(DECK_PATH, "w") as f:
    json.dump(deck, f, indent=2)

# 2. Update index counts
with open(INDEX_PATH, "r") as f:
    index = json.load(f)

entry = index["decks"][0]
entry["cardCount"] = len(deck["cards"])
for t in entry["topics"]:
    if t["id"] == "signs":
        t["cards"] = len([c for c in deck["cards"] if c["topic"] == "signs"])
        print(f"Signs topic cards: {t['cards']}")

with open(INDEX_PATH, "w") as f:
    json.dump(index, f, indent=2)

print(f"Index cardCount: {entry['cardCount']}")
print("Done with part A fixes.")
