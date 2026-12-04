"""The demo database looks right on screen, and the seeder can't touch a real database."""

from fastapi.testclient import TestClient

import pytest

from src import demo_seed
from src.api.app import create_app


def test_demo_data_fills_every_part_of_the_home_page(tmp_path):
    url = f"sqlite:///{tmp_path / 'demo.db'}"
    user_id = demo_seed.seed(url)
    client = TestClient(create_app(url))
    me = {"X-User-Id": str(user_id)}
    briefing = client.get("/me/briefing", headers=me).json()
    assert briefing["items"][0]["urgent"]                       # something due tomorrow
    assert len(client.get("/me/decisions", headers=me).json()) == 2
    assert client.get("/me/report", headers=me).json()["filtered_out"] == 1
    statuses = {e["eligibility"]["status"] for e in client.get("/me/events", headers=me).json()}
    assert statuses == {"eligible", "unsure"}                   # the postgraduate camp is filtered out


def test_refuses_real_database_names(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    for bad in ("scout.db", "notes.txt"):
        monkeypatch.setattr("sys.argv", ["demo_seed", "--file", bad])
        with pytest.raises(SystemExit):
            demo_seed.main()
