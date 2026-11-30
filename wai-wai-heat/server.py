"""Lightweight local server & campus leaderboard persistence for Wai Wai Campus Heat."""

from __future__ import annotations

import json
import os
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DATA_FILE = BASE_DIR / "data.json"
LOCK = threading.Lock()

DEFAULT_CAMPUSES = [
    {"id": "ju-kol", "name": "Jadavpur University, Kolkata", "region": "East & North-East", "heat": 14850, "students": 312},
    {"id": "iit-guwahati", "name": "IIT Guwahati", "region": "East & North-East", "heat": 14200, "students": 289},
    {"id": "du-north", "name": "Delhi University (North Campus)", "region": "North", "heat": 13640, "students": 340},
    {"id": "cotton-ghy", "name": "Cotton University, Guwahati", "region": "East & North-East", "heat": 12180, "students": 245},
    {"id": "sxc-kol", "name": "St. Xavier's College, Kolkata", "region": "East & North-East", "heat": 11490, "students": 221},
    {"id": "nehu-shl", "name": "NEHU, Shillong", "region": "East & North-East", "heat": 10950, "students": 198},
    {"id": "iit-kgp", "name": "IIT Kharagpur", "region": "East & North-East", "heat": 10320, "students": 215},
    {"id": "christ-blr", "name": "Christ University, Bengaluru", "region": "South", "heat": 9840, "students": 204},
    {"id": "nit-silchar", "name": "NIT Silchar", "region": "East & North-East", "heat": 9120, "students": 176},
    {"id": "presidency-kol", "name": "Presidency University, Kolkata", "region": "East & North-East", "heat": 8650, "students": 162},
    {"id": "vit-vellore", "name": "VIT Vellore", "region": "South", "heat": 8340, "students": 190},
    {"id": "gauhati-uni", "name": "Gauhati University", "region": "East & North-East", "heat": 7890, "students": 158},
    {"id": "sxc-mum", "name": "St. Xavier's College, Mumbai", "region": "West", "heat": 7450, "students": 147},
    {"id": "bhu-varanasi", "name": "BHU, Varanasi", "region": "North", "heat": 7120, "students": 154},
    {"id": "tezpur-uni", "name": "Tezpur University", "region": "East & North-East", "heat": 6680, "students": 132},
    {"id": "symbiosis-pune", "name": "Symbiosis International, Pune", "region": "West", "heat": 6190, "students": 128},
    {"id": "nit-trichy", "name": "NIT Trichy", "region": "South", "heat": 5740, "students": 119},
    {"id": "iit-delhi", "name": "IIT Delhi", "region": "North", "heat": 5490, "students": 115},
]


def load_data() -> dict:
    with LOCK:
        if not DATA_FILE.exists():
            data = {"campuses": DEFAULT_CAMPUSES}
            DATA_FILE.write_text(json.dumps(data, indent=2), encoding="utf-8")
            return data
        return json.loads(DATA_FILE.read_text(encoding="utf-8"))


def save_data(data: dict) -> None:
    with LOCK:
        DATA_FILE.write_text(json.dumps(data, indent=2), encoding="utf-8")


class CampusHeatHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def _send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0:
            return {}
        return json.loads(self.rfile.read(length).decode("utf-8"))

    def do_GET(self):
        if self.path.split("?")[0] == "/api/state":
            self._send_json(200, load_data())
            return
        super().do_GET()

    def do_POST(self):
        path = self.path.split("?")[0]
        payload = self._read_json()

        if path == "/api/login":
            campus = payload.get("campus")
            if isinstance(campus, dict) and campus.get("id"):
                data = load_data()
                existing = next((c for c in data["campuses"] if c["id"] == campus["id"]), None)
                if existing:
                    existing["students"] += 1
                else:
                    data["campuses"].append(
                        {
                            "id": str(campus["id"]),
                            "name": str(campus.get("name", "Campus")),
                            "region": str(campus.get("region", "East & North-East")),
                            "heat": int(campus.get("heat", 100)),
                            "students": 1,
                        }
                    )
                save_data(data)
            self._send_json(200, {"ok": True})
            return

        if path == "/api/redeem-code":
            campus_id = payload.get("campusId")
            heat_earned = int(payload.get("heatEarned", 0))
            if campus_id and heat_earned > 0:
                data = load_data()
                target = next((c for c in data["campuses"] if c["id"] == campus_id), None)
                if target:
                    target["heat"] += heat_earned
                    save_data(data)
            self._send_json(200, {"ok": True})
            return

        self._send_json(404, {"error": "Not found"})


def main() -> None:
    port = int(os.environ.get("PORT", "8080"))
    server = ThreadingHTTPServer(("127.0.0.1", port), CampusHeatHandler)
    print(f"Wai Wai Campus Heat running at http://127.0.0.1:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
