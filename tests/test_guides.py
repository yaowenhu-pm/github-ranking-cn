import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from scripts import update
from scripts.update import apply_guide


class GuideTests(unittest.TestCase):
    def test_cache(self):
        cache = {"a/b": {"en": "old", "zh": "旧版说明", "v": 2}}
        for source, records, label, text in [
            ("old", cache, "current", "旧版说明"),
            ("new", cache, "changed", ""),
            ("new", {}, "untranslated", ""),
            ("", {}, "empty", ""),
        ]:
            with self.subTest(label=label):
                row = {"full_name": "a/b", "desc_en": source}
                apply_guide(row, records)
                self.assertEqual((row["guide_status"], row["desc_zh"]), (label, text))
        self.assertEqual(cache["a/b"]["zh"], "旧版说明")

    def test_compare_with_actual_last_snapshot(self):
        project = {"full_name": "a/b", "html_url": "https://example.com", "topics": [],
                   "description": "new", "stargazers_count": 42, "forks_count": 1, "language": "Go"}
        for stamp in (None, "2026-08-07 00:30 UTC", "2026-08-04 03:45 UTC"):
            with self.subTest(previous_at=stamp), tempfile.TemporaryDirectory() as tmp:
                ranking = Path(tmp) / "rankings.json"
                cache = Path(tmp) / "translations.json"
                if stamp:
                    ranking.write_text(json.dumps({"updated_at": stamp, "lists": {
                        "overall": [{"full_name": "a/b", "rank": 3}]}}))
                with patch.multiple(update, DATA_DIR=tmp, RANKINGS_PATH=ranking, TRANSLATIONS_PATH=cache,
                                    LISTS=[("overall", "总榜", ["fixture"])],
                                    gh_search=lambda query: [project]), \
                     patch.dict(update.os.environ, {}, clear=True), \
                     patch.object(update.time, "sleep"), \
                     patch.object(update.time, "strftime", return_value="2026-08-07 10:00 UTC"):
                    update.main()
                saved = json.loads(ranking.read_text())
                self.assertEqual(saved["previous_at"], stamp)
                self.assertEqual(saved["lists"]["overall"][0]["prev_rank"], 3 if stamp else None)
