from pathlib import Path
import tempfile
import unittest

from syncthing_observatory.reporting import save_type, shared_types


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
