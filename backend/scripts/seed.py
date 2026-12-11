r"""Create tables and seed the electricity curriculum.

Run from the backend directory:

    .\.venv\Scripts\python.exe scripts\seed.py
    .\.venv\Scripts\python.exe scripts\seed.py --reset
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.db import Base, SessionLocal, engine, init_db  # noqa: E402
from app.models import Concept, Question  # noqa: E402
from app.services.seed import seed_content  # noqa: E402


def main() -> None:
    parser = argparse.ArgumentParser(description="Seed the PLURAL curriculum")
    parser.add_argument(
        "--reset",
        action="store_true",
        help="drop all tables before creating and seeding them",
    )
    args = parser.parse_args()

    if args.reset:
        Base.metadata.drop_all(bind=engine)
        print("dropped existing tables")

    init_db()
    with SessionLocal() as db:
        inserted = seed_content(db)
        concept_count = db.query(Concept).count()
        question_count = db.query(Question).count()

    print(f"seeded: {inserted}")
    print(f"concepts: {concept_count}, questions: {question_count}")


if __name__ == "__main__":
    main()
