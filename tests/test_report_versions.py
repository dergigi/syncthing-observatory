import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

from syncthing_observatory import __version__, collector, reporting


class ReportVersions(unittest.TestCase):
    def test_published_version(self):
        identity = "-".join(["DDDDDDD"] * 8)
        with tempfile.TemporaryDirectory() as root:
            (Path(root) / ".stfolder").mkdir()
            folder = dict(id="observatory", path=root, type="sendreceive",
                          devices=[dict(deviceID=identity)])
            api = Mock()
            api.get.side_effect = {
                "system/status": dict(myID=identity),
                "config/devices": [dict(deviceID=identity, name="Lark")],
                "system/connections": dict(connections={}),
                "system/version": dict(version="v9.8.7"),
                "config/folders": [folder],
                "stats/device": {},
            }.__getitem__
            with patch.object(collector, "hardware_type", return_value=None):
                collector.collect(api, publishing=True)
                local = collector.collect(api)["local"]
            peer = reporting.read_report(Path(root) / "Lark.json")["data"]
            for data in (local, peer):
                self.assertEqual(data["observatoryVersion"], __version__)
                self.assertEqual(data["versions"][identity], "v9.8.7")

    def test_missing_or_invalid_version_keeps_report(self):
        data = dict(id="-".join(["EEEEEEE"] * 8), checked=1, names={}, links={},
                    folders={}, volumes={})
        for fields in ({}, {"observatoryVersion": 1}, {"observatoryVersion": "invalid"}):
            raw = dict(version=1, label="Finch", data=dict(data, **fields))
            self.assertIsNone(reporting.validate(raw, None)["data"]["observatoryVersion"])
