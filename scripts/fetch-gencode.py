#!/usr/bin/env python3
"""Download GENCODE (human, GRCh38) comprehensive GFF3 releases and prepare them for JBrowse.

JBrowse's Gff3TabixAdapter needs: sorted by (seqid, start), bgzip-compressed, tabix-indexed.
Output: public/annotations/gencode/gencode.v<N>.annotation.sorted.gff3.gz{,.tbi}

Usage:  python3 scripts/fetch-gencode.py 24 50
Needs:  pip install pysam
"""
import hashlib, os, subprocess, sys, urllib.request

try:
    import pysam
except ImportError:
    sys.exit("pysam is required: pip install pysam")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "data", "gencode", "raw")  # download cache (gitignored)
OUT = os.path.join(ROOT, "public", "annotations", "gencode")
BASE = "https://ftp.ebi.ac.uk/pub/databases/gencode/Gencode_human"


def md5(path):
    h = hashlib.md5()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def fetch(url, dest):
    print(f"  downloading {url}")
    urllib.request.urlretrieve(url, dest)


def expected_md5(release, name):
    with urllib.request.urlopen(f"{BASE}/release_{release}/MD5SUMS") as r:
        for line in r.read().decode().splitlines():
            digest, fname = line.split()
            if fname == name:
                return digest
    raise SystemExit(f"{name} not listed in MD5SUMS for release {release}")


def run(release):
    name = f"gencode.v{release}.annotation.gff3.gz"
    raw = os.path.join(RAW, name)
    out = os.path.join(OUT, f"gencode.v{release}.annotation.sorted.gff3.gz")
    if os.path.exists(out) and os.path.exists(out + ".tbi"):
        print(f"v{release}: already prepared, skipping")
        return
    os.makedirs(RAW, exist_ok=True)
    os.makedirs(OUT, exist_ok=True)
    want = expected_md5(release, name)
    if not (os.path.exists(raw) and md5(raw) == want):
        fetch(f"{BASE}/release_{release}/{name}", raw)
    if md5(raw) != want:
        raise SystemExit(f"v{release}: md5 mismatch for {raw}")
    print(f"v{release}: md5 ok, sorting + bgzip + tabix")
    tmp = out[:-3]  # strip .gz
    subprocess.run(
        f"(zcat '{raw}' | grep '^#'; zcat '{raw}' | grep -v '^#' | LC_ALL=C sort -t$'\\t' -k1,1 -k4,4n) > '{tmp}'",
        shell=True, check=True, executable="/bin/bash",
    )
    pysam.tabix_compress(tmp, out, force=True)
    os.remove(tmp)
    pysam.tabix_index(out, preset="gff", force=True)
    print(f"v{release}: wrote {out}")


if __name__ == "__main__":
    for r in sys.argv[1:] or ["24", "50"]:
        run(r)
