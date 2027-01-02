import tempfile
import unittest
from pathlib import Path

from scripts.check_repository import check_repository, REQUIRED_DOCS


class RepositoryChecksTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        for name in REQUIRED_DOCS:
            path = self.root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text('# Documento\n', encoding='utf-8')

    def test_accepts_required_documents_and_relative_links(self):
        (self.root / 'README.md').write_text('[PRD](docs/PRD.md)\n[Online](https://example.org)\n', encoding='utf-8')
        self.assertEqual(check_repository(self.root), [])

    def test_rejects_missing_required_document(self):
        (self.root / 'docs/PRD.md').unlink()
        self.assertTrue(any('docs/PRD.md' in error for error in check_repository(self.root)))

    def test_rejects_empty_required_document(self):
        (self.root / 'AGENTS.md').write_text('  \n', encoding='utf-8')
        self.assertTrue(any('AGENTS.md' in error for error in check_repository(self.root)))

    def test_rejects_broken_relative_link(self):
        (self.root / 'README.md').write_text('[Link](docs/ausente.md)\n', encoding='utf-8')
        self.assertTrue(any('docs/ausente.md' in error for error in check_repository(self.root)))

    def test_rejects_link_outside_repository(self):
        (self.root / 'README.md').write_text('[Fora](../outside.md)\n', encoding='utf-8')
        self.assertTrue(any('../outside.md' in error for error in check_repository(self.root)))
