"""Kiểm thử tải Olist bằng ZIP giả lập, không dùng mạng hay dữ liệu thật."""
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
from unittest.mock import patch
from zipfile import ZipFile

from tools import fetch_olist as fetch


class TestFetchOlist(TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.raw = self.root / "data/raw"
        self.archive = self.root / "input.zip"
        self.tables = {name: f"table {i}".encode() for i, name in enumerate(fetch.EXPECTED)}
        expected = {k: (len(b), sha256(b).hexdigest()) for k, b in self.tables.items()}
        fake = patch.object(fetch, "EXPECTED", expected)
        fake.start()
        self.addCleanup(fake.stop)
        self.write_zip(self.tables)

    def write_zip(self, tables):
        with ZipFile(self.archive, "w") as z:
            for name, data in tables.items():
                z.writestr(name, data)
            z.writestr("other.csv", b"skip")
            z.writestr("../unexpected.csv", b"skip")

    def test_archive_preserves_existing_and_ignores_extras(self):
        self.raw.mkdir(parents=True)
        first = self.raw / next(iter(self.tables))
        first.write_bytes(self.tables[first.name])
        before = first.stat().st_mtime_ns
        with patch.object(fetch, "urlopen") as network:
            self.assertEqual(fetch.prepare(self.root, self.archive), 3)
            self.assertEqual(fetch.prepare(self.root), 0)
            network.assert_not_called()
        self.assertEqual(first.stat().st_mtime_ns, before)
        self.assertEqual({p.name: p.read_bytes() for p in self.raw.iterdir()}, self.tables)
        self.assertFalse((self.raw.parent / "unexpected.csv").exists())

    def test_wrong_existing_table_is_not_replaced(self):
        self.raw.mkdir(parents=True)
        existing = self.raw / next(reversed(self.tables))
        existing.write_bytes(b"changed")
        with self.assertRaises(ValueError):
            fetch.prepare(self.root, self.archive)
        self.assertEqual(existing.read_bytes(), b"changed")
        self.assertEqual(list(self.raw.iterdir()), [existing])

    def test_wrong_hash_does_not_install_partial_set(self):
        tables = self.tables.copy()
        last = next(reversed(tables))
        tables[last] = b"x" * len(tables[last])
        self.write_zip(tables)
        with self.assertRaisesRegex(ValueError, "SHA-256"):
            fetch.prepare(self.root, self.archive)
        self.assertFalse(self.raw.exists())

    def test_missing_table(self):
        self.tables.popitem()
        self.write_zip(self.tables)
        with self.assertRaises(ValueError):
            fetch.prepare(self.root, self.archive)
        self.assertFalse(self.raw.exists())

    def test_stream_download(self):
        with patch.object(fetch, "urlopen", return_value=BytesIO(self.archive.read_bytes())) as network:
            self.assertEqual(fetch.prepare(self.root), 4)
            network.assert_called_once_with(fetch.API, timeout=90)

    def test_oversized_download(self):
        with patch.object(fetch, "MAX_ZIP", 4), patch.object(fetch, "urlopen", return_value=BytesIO(b"12345")):
            with self.assertRaises(ValueError):
                fetch.prepare(self.root)
        self.assertFalse(self.raw.exists())
