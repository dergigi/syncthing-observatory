from pathlib import Path
import tempfile
import unittest

from unittest.mock import patch

from syncthing_observatory.collector import hardware_type
from syncthing_observatory.reporting import save_type, shared_types, validate


class SharedTypes(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        (self.root / ".stfolder").mkdir()
        self.config = dict(path=temp.name, type="sendreceive")
        self.ids = ["-".join([letter * 7] * 8) for letter in "AB"]

    def test_independent_choices(self):
        first, second = self.ids
        save_type(self.config, first, "Laptop")
        save_type(self.config, second, "Tablet")
        save_type(self.config, first, "Desktop")
        viewer = dict(self.config, type="receiveonly")
        self.assertEqual(shared_types(viewer, self.ids), {first: "Desktop", second: "Tablet"})
        with self.assertRaises(ValueError):
            save_type(viewer, first, "")
        save_type(self.config, first, "")
        self.assertEqual(shared_types(viewer, self.ids), {second: "Tablet"})

    def test_invalid_inputs(self):
        for identity, value in [("../outside", "Laptop"), (self.ids[0], "invalid")]:
            with self.assertRaises(ValueError):
                save_type(self.config, identity, value)
        (self.root / ".stfolder").rmdir()
        with self.assertRaises(ValueError):
            save_type(self.config, self.ids[0], "Laptop")

    def test_unrelated_file(self):
        path = self.root / "device-types" / (self.ids[0] + ".json")
        path.parent.mkdir()
        path.write_text("unrelated")
        self.assertEqual(shared_types(self.config, self.ids), {})
        with self.assertRaises(ValueError):
            save_type(self.config, self.ids[0], "")
        self.assertEqual(path.read_text(), "unrelated")


class Detection(unittest.TestCase):
    def test_mac(self):
        with patch("sys.platform", "darwin"), patch("subprocess.check_output") as run:
            run.return_value = b'{"SPHardwareDataType":[{"machine_name":"MacBook Air"}]}'
            self.assertEqual(hardware_type(), "Laptop")
            run.side_effect = OSError()
            self.assertIsNone(hardware_type())

    def test_chassis(self):
        with patch("sys.platform", "linux"), patch.object(Path, "read_text") as read:
            for code, expected in [(10, "Laptop"), (3, "Desktop"), (23, "Server"),
                                   (30, "Tablet"), (2, None)]:
                read.return_value = str(code)
                self.assertEqual(hardware_type(), expected)

    def test_report(self):
        data = dict(id="-".join(["CCCCCCC"] * 8), checked=1, names={}, links={},
                    folders={}, volumes={})
        for category in ("Desktop", "unexpected", None):
            data["hardwareType"] = category
            report = validate(dict(version=1, label="Fern", data=data), None)
            self.assertEqual(report["data"]["hardwareType"],
                             "Desktop" if category == "Desktop" else None)
