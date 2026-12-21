"""Install a per-user reporter using the local service manager."""
import os
from pathlib import Path
import plistlib
import shutil
import subprocess
import sys

LABEL = "org.syncthing-observatory.report"
UNIT = "syncthing-observatory.service"


def systemd_arg(value):
    if any(ord(c) < 32 for c in value):
        raise ValueError("Invalid character in service argument")
    escaped = value.replace("\\", "\\\\").replace('"', '\\"').replace("%", "%%").replace("$", "$$")
    return '"' + escaped + '"'


def command(config, label):
    # Prefer the stable console entry point when installed via a package manager.
    entry = Path(sys.argv[0]).absolute()
    cwd = None
    if entry.name == "syncthing-observatory" and entry.is_file():
        args = [str(entry)]
    else:
        cwd = str(Path(__file__).resolve().parent.parent)
        args = [sys.executable, "-B", "-m", "syncthing_observatory"]
    args.extend(["report", "--config", str(config)])
    if label:
        args.append("--label=" + label)
    return args, cwd


class Service:
    def __init__(self, config, label):
        args, cwd = command(config, label)
        if sys.platform == "darwin":
            self.path = Path.home() / "Library" / "LaunchAgents" / (LABEL + ".plist")
            agent = dict(Label=LABEL, ProgramArguments=args, RunAtLoad=True,
                         KeepAlive=True, ThrottleInterval=45, ProcessType="Background")
            if cwd:
                agent["WorkingDirectory"] = cwd
            self.content = plistlib.dumps(agent)
            self.manager = ["launchctl"]
        elif sys.platform == "linux":
            home = Path(os.environ.get("XDG_CONFIG_HOME") or Path.home() / ".config")
            self.path = home / "systemd" / "user" / UNIT
            self.manager = ["systemctl", "--user"]
            location = ""
            if cwd:
                if any(ord(c) < 32 for c in cwd):
                    raise ValueError("Invalid working directory")
                location = "WorkingDirectory=" + cwd.replace("%", "%%") + "\n"
            self.content = (
                "[Unit]\nDescription=Observatory reporter for Syncthing\nAfter=syncthing.service\n"
                "\n[Service]\nType=exec\nUMask=0077\nNoNewPrivileges=true\n"
                + location + "ExecStart="
                + " ".join(map(systemd_arg, args))
                + "\nRestart=on-failure\nRestartSec=45\n\n[Install]\nWantedBy=default.target\n"
            ).encode()
        else:
            raise SystemExit("Automatic startup requires macOS or Linux with systemd. "
                             "Run syncthing-observatory report manually on this system.")

    def check(self):
        if os.getuid() == 0:
            raise SystemExit("Run setup as your Syncthing user without sudo.")
        if not self.path.is_absolute() or self.path.is_symlink() or (
                self.path.exists() and (not self.path.is_file() or self.path.read_bytes() != self.content)):
            raise SystemExit(f"An existing or unsafe service path needs review. Left {self.path} unchanged.")
        if not shutil.which(self.manager[0]):
            raise SystemExit(f"Cannot find {self.manager[0]}. Run the reporter manually.")
        if sys.platform == "linux":
            subprocess.run(self.manager + ["show-environment"], stdout=subprocess.DEVNULL, check=True)
        else:
            subprocess.run(["launchctl", "print", f"gui/{os.getuid()}"],
                           stdout=subprocess.DEVNULL, check=True)

    def start(self):
        self.check()
        if not self.path.exists():
            self.path.parent.mkdir(parents=True, exist_ok=True)
            with self.path.open("xb") as file:
                file.write(self.content)
        if sys.platform == "linux":
            subprocess.run(self.manager + ["daemon-reload"], check=True)
            subprocess.run(self.manager + ["enable", "--now", UNIT], check=True)
            subprocess.run(self.manager + ["is-active", "--quiet", UNIT], check=True)
        else:
            domain = f"gui/{os.getuid()}"
            target = f"{domain}/{LABEL}"
            loaded = subprocess.run(["launchctl", "print", target],
                                    stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            if loaded.returncode:
                subprocess.run(["launchctl", "bootstrap", domain, str(self.path)], check=True)
            subprocess.run(["launchctl", "kickstart", target], check=True)
