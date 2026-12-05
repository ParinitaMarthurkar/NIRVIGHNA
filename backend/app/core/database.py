import json
import sqlite3
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from app.core.config import get_settings


def _utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


class LocalCaseStore:
    """SQLite-backed local persistence for cases, evidence, analyses, and complaints.

    Used when Supabase credentials are not configured so end-to-end case workflows
    genuinely persist and remain inspectable/deletable.
    """

    def __init__(self, db_path: str | None = None) -> None:
        settings = get_settings()
        path = Path(db_path or settings.local_db_path)
        path.parent.mkdir(parents=True, exist_ok=True)
        self.db_path = str(path)
        self._init_schema()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON")
        return conn

    def _init_schema(self) -> None:
        with self._connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS cases (
                    id TEXT PRIMARY KEY,
                    case_ref TEXT UNIQUE NOT NULL,
                    owner_id TEXT NOT NULL,
                    title TEXT NOT NULL,
                    description TEXT DEFAULT '',
                    status TEXT NOT NULL DEFAULT 'open',
                    overall_assessment TEXT NOT NULL DEFAULT 'unverified',
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS evidence (
                    id TEXT PRIMARY KEY,
                    case_id TEXT NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
                    owner_id TEXT NOT NULL,
                    evidence_type TEXT NOT NULL,
                    original_content TEXT DEFAULT '',
                    storage_path TEXT DEFAULT '',
                    original_filename TEXT DEFAULT '',
                    mime_type TEXT DEFAULT '',
                    file_size_bytes INTEGER DEFAULT 0,
                    metadata_json TEXT NOT NULL DEFAULT '{}',
                    created_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS analysis_results (
                    id TEXT PRIMARY KEY,
                    case_id TEXT REFERENCES cases(id) ON DELETE CASCADE,
                    evidence_id TEXT REFERENCES evidence(id) ON DELETE CASCADE,
                    owner_id TEXT NOT NULL,
                    module_name TEXT NOT NULL,
                    status TEXT NOT NULL,
                    risk_level TEXT NOT NULL DEFAULT 'unverified',
                    output_language TEXT NOT NULL DEFAULT 'en',
                    structured_output_json TEXT NOT NULL,
                    created_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS complaint_drafts (
                    id TEXT PRIMARY KEY,
                    case_id TEXT REFERENCES cases(id) ON DELETE SET NULL,
                    owner_id TEXT NOT NULL,
                    fraud_category TEXT NOT NULL,
                    language TEXT NOT NULL DEFAULT 'en',
                    draft_text TEXT NOT NULL,
                    recommended_channels_json TEXT NOT NULL DEFAULT '[]',
                    status TEXT NOT NULL DEFAULT 'draft_prepared',
                    created_at TEXT NOT NULL
                );
                """
            )

    def create_case(self, owner_id: str, title: str, description: str = "") -> dict[str, Any]:
        case_id = str(uuid.uuid4())
        short = case_id.split("-")[0].upper()
        case_ref = f"NIRV-{datetime.now(timezone.utc).strftime('%Y%m%d')}-{short}"
        now = _utc_now()
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO cases (id, case_ref, owner_id, title, description, status, overall_assessment, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, 'open', 'unverified', ?, ?)
                """,
                (case_id, case_ref, owner_id, title, description, now, now),
            )
        return self.get_case(case_id, owner_id)  # type: ignore[return-value]

    def list_cases(self, owner_id: str) -> list[dict[str, Any]]:
        with self._connect() as conn:
            rows = conn.execute(
                """
                SELECT c.*, COUNT(e.id) AS evidence_count
                FROM cases c
                LEFT JOIN evidence e ON e.case_id = c.id
                WHERE c.owner_id = ?
                GROUP BY c.id
                ORDER BY c.updated_at DESC
                """,
                (owner_id,),
            ).fetchall()
        return [dict(r) for r in rows]

    def get_case(self, case_id: str, owner_id: str) -> dict[str, Any] | None:
        with self._connect() as conn:
            row = conn.execute(
                "SELECT * FROM cases WHERE id = ? AND owner_id = ?",
                (case_id, owner_id),
            ).fetchone()
            if not row:
                return None
            case_dict = dict(row)
            ev_rows = conn.execute(
                "SELECT * FROM evidence WHERE case_id = ? AND owner_id = ? ORDER BY created_at DESC",
                (case_id, owner_id),
            ).fetchall()
            an_rows = conn.execute(
                "SELECT * FROM analysis_results WHERE case_id = ? AND owner_id = ? ORDER BY created_at DESC",
                (case_id, owner_id),
            ).fetchall()
        case_dict["evidence"] = [
            {**dict(r), "metadata": json.loads(r["metadata_json"])} for r in ev_rows
        ]
        case_dict["analyses"] = [
            {**dict(r), "structured_output": json.loads(r["structured_output_json"])}
            for r in an_rows
        ]
        case_dict["evidence_count"] = len(case_dict["evidence"])
        return case_dict

    def update_case_assessment(self, case_id: str, owner_id: str, assessment: str) -> None:
        with self._connect() as conn:
            conn.execute(
                "UPDATE cases SET overall_assessment = ?, updated_at = ? WHERE id = ? AND owner_id = ?",
                (assessment, _utc_now(), case_id, owner_id),
            )

    def delete_case(self, case_id: str, owner_id: str) -> bool:
        with self._connect() as conn:
            cur = conn.execute(
                "DELETE FROM cases WHERE id = ? AND owner_id = ?",
                (case_id, owner_id),
            )
            return cur.rowcount > 0

    def add_evidence(
        self,
        case_id: str,
        owner_id: str,
        evidence_type: str,
        original_content: str = "",
        storage_path: str = "",
        original_filename: str = "",
        mime_type: str = "",
        file_size_bytes: int = 0,
        metadata: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        ev_id = str(uuid.uuid4())
        now = _utc_now()
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO evidence (id, case_id, owner_id, evidence_type, original_content, storage_path, original_filename, mime_type, file_size_bytes, metadata_json, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    ev_id,
                    case_id,
                    owner_id,
                    evidence_type,
                    original_content,
                    storage_path,
                    original_filename,
                    mime_type,
                    file_size_bytes,
                    json.dumps(metadata or {}),
                    now,
                ),
            )
            conn.execute(
                "UPDATE cases SET updated_at = ? WHERE id = ? AND owner_id = ?",
                (now, case_id, owner_id),
            )
            row = conn.execute("SELECT * FROM evidence WHERE id = ?", (ev_id,)).fetchone()
        res = dict(row)  # type: ignore[arg-type]
        res["metadata"] = json.loads(res["metadata_json"])
        return res

    def list_evidence(self, owner_id: str, case_id: str | None = None) -> list[dict[str, Any]]:
        with self._connect() as conn:
            if case_id:
                rows = conn.execute(
                    "SELECT * FROM evidence WHERE owner_id = ? AND case_id = ? ORDER BY created_at DESC",
                    (owner_id, case_id),
                ).fetchall()
            else:
                rows = conn.execute(
                    "SELECT * FROM evidence WHERE owner_id = ? ORDER BY created_at DESC",
                    (owner_id,),
                ).fetchall()
        return [{**dict(r), "metadata": json.loads(r["metadata_json"])} for r in rows]

    def delete_evidence(self, evidence_id: str, owner_id: str) -> bool:
        with self._connect() as conn:
            cur = conn.execute(
                "DELETE FROM evidence WHERE id = ? AND owner_id = ?",
                (evidence_id, owner_id),
            )
            return cur.rowcount > 0

    def save_analysis(
        self,
        owner_id: str,
        module_name: str,
        status: str,
        risk_level: str,
        output_language: str,
        structured_output: dict[str, Any],
        case_id: str | None = None,
        evidence_id: str | None = None,
    ) -> str:
        analysis_id = str(uuid.uuid4())
        now = _utc_now()
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO analysis_results (id, case_id, evidence_id, owner_id, module_name, status, risk_level, output_language, structured_output_json, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    analysis_id,
                    case_id,
                    evidence_id,
                    owner_id,
                    module_name,
                    status,
                    risk_level,
                    output_language,
                    json.dumps(structured_output),
                    now,
                ),
            )
        return analysis_id

    def save_complaint_draft(
        self,
        owner_id: str,
        fraud_category: str,
        language: str,
        draft_text: str,
        recommended_channels: list[dict[str, Any]],
        case_id: str | None = None,
    ) -> dict[str, Any]:
        draft_id = str(uuid.uuid4())
        now = _utc_now()
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO complaint_drafts (id, case_id, owner_id, fraud_category, language, draft_text, recommended_channels_json, status, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, 'draft_prepared', ?)
                """,
                (
                    draft_id,
                    case_id,
                    owner_id,
                    fraud_category,
                    language,
                    draft_text,
                    json.dumps(recommended_channels),
                    now,
                ),
            )
            row = conn.execute(
                "SELECT * FROM complaint_drafts WHERE id = ?", (draft_id,)
            ).fetchone()
        res = dict(row)  # type: ignore[arg-type]
        res["recommended_channels"] = json.loads(res["recommended_channels_json"])
        return res

    def list_complaint_drafts(self, owner_id: str) -> list[dict[str, Any]]:
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT * FROM complaint_drafts WHERE owner_id = ? ORDER BY created_at DESC",
                (owner_id,),
            ).fetchall()
        return [
            {**dict(r), "recommended_channels": json.loads(r["recommended_channels_json"])}
            for r in rows
        ]
