"""SQLite user store — replaces hardcoded demo credentials."""

from __future__ import annotations

import hashlib
import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parents[2] / "smartdossier.db"


def _hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


def _connect() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    conn = _connect()
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('admin', 'citizen')),
            name TEXT NOT NULL,
            nid TEXT,
            phone TEXT,
            created_at TEXT DEFAULT (datetime('now'))
        )
        """
    )
    conn.commit()

    if conn.execute("SELECT COUNT(*) AS c FROM users").fetchone()["c"] == 0:
        _seed_users(conn)
    conn.close()


def _seed_users(conn: sqlite3.Connection) -> None:
    from app.services import dossier_store

    rows = [
        ("admin", "gov2026", "admin", "Administrator", None, "+355688446464"),
        ("gov2026", "gov2026", "admin", "Administrator", None, "+355688446464"),
    ]
    seen_nids: set[str] = set()
    for d in dossier_store.list_dossiers():
        nid = d["applicant"]["nid"].upper()
        if nid in seen_nids:
            continue
        seen_nids.add(nid)
        rows.append(
            (
                nid,
                "citizen123",
                "citizen",
                d["applicant"]["full_name"],
                nid,
                d["applicant"].get("phone"),
            )
        )

    for username, password, role, name, nid, phone in rows:
        conn.execute(
            """
            INSERT OR IGNORE INTO users (username, password_hash, role, name, nid, phone)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (username, _hash_password(password), role, name, nid, phone),
        )
    conn.commit()


def authenticate(username: str, password: str) -> dict | None:
    conn = _connect()
    row = conn.execute(
        "SELECT * FROM users WHERE username = ? COLLATE NOCASE",
        (username.strip(),),
    ).fetchone()
    conn.close()
    if not row:
        return None
    if row["password_hash"] != _hash_password(password):
        return None
    return {
        "id": row["id"],
        "username": row["username"],
        "role": row["role"],
        "name": row["name"],
        "nid": row["nid"],
        "phone": row["phone"],
    }


def get_by_nid(nid: str) -> dict | None:
    conn = _connect()
    row = conn.execute(
        "SELECT * FROM users WHERE nid = ? COLLATE NOCASE",
        (nid.strip(),),
    ).fetchone()
    conn.close()
    if not row:
        return None
    return dict(row)
