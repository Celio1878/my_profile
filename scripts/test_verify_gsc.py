"""Unit tests for celiovieira.com Search Console audit helper."""

from __future__ import annotations

import importlib.util
import json
import sys
import unittest
from pathlib import Path
from unittest import mock

import requests

SCRIPT_PATH = Path(__file__).resolve().parent / "verify-gsc.py"
SPEC = importlib.util.spec_from_file_location("verify_gsc", SCRIPT_PATH)
assert SPEC is not None and SPEC.loader is not None
GSC = importlib.util.module_from_spec(SPEC)
sys.modules["verify_gsc"] = GSC
SPEC.loader.exec_module(GSC)


class FakeResponse:
    def __init__(self, status_code: int, payload: dict) -> None:
        self.status_code = status_code
        self._payload = payload
        self.text = json.dumps(payload)

    @property
    def ok(self) -> bool:
        return 200 <= self.status_code < 300

    def json(self) -> dict:
        return self._payload


class FakeSession:
    def __init__(self, fail_first: int = 0) -> None:
        self.calls: list[tuple[str, str]] = []
        self.fail_first = fail_first

    def request(self, method: str, url: str, json: dict | None = None, timeout: tuple[int, int] = (15, 120)) -> FakeResponse:  # noqa: A002, ARG002
        self.calls.append((method, url))
        if len(self.calls) <= self.fail_first:
            raise requests.exceptions.ReadTimeout("timeout")
        return FakeResponse(200, {"ok": True})


class VerifyGscTests(unittest.TestCase):
    def test_build_priority_targets_and_classify(self) -> None:
        targets = GSC.build_inspection_targets("priority", "https://celiovieira.com", [])
        self.assertIn(GSC.InspectionTarget("https://celiovieira.com/about", "canonical"), targets)
        self.assertIn(GSC.InspectionTarget("https://www.celiovieira.com/", "alias"), targets)

        alias_res = GSC.classify_inspection_result(
            GSC.InspectionTarget("https://www.celiovieira.com/", "alias"),
            {
                "inspectionResult": {
                    "indexStatusResult": {
                        "verdict": "NEUTRAL",
                        "coverageState": "Alternate page with proper canonical tag",
                        "robotsTxtState": "ALLOWED",
                        "pageFetchState": "SUCCESSFUL",
                    }
                }
            },
        )
        self.assertEqual(alias_res["status"], "ok")

    def test_retries_transient_timeout(self) -> None:
        session = FakeSession(fail_first=2)
        client = GSC.SearchConsoleClient(session=session)
        with mock.patch.object(GSC.time, "sleep"):
            self.assertEqual(client.list_sites(), {"ok": True})
        self.assertEqual(len(session.calls), 3)


if __name__ == "__main__":
    unittest.main()
