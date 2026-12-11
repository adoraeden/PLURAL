"""Build the reviewed Adaption dataset from the seeded electricity content.

The script is deterministic: the same curriculum file always produces the same
CSV and JSONL. It does not call Adaption and spends no credits. The dataset is
for an offline content-quality experiment, not a runtime dependency.

The lesson text and questions come from ``backend/app/content/electricity.json``.
The two fields that the curriculum does not already carry as separate text
(``screen_reader_description`` and ``visual_relationship_description``) are
written by hand in ``REVIEWED_SUPPLEMENTS`` below. They were reviewed against
the same source text; they are examples, not validated accessibility content.

Usage::

    python experiments/adaption/prepare_dataset.py

Writes ``dataset.csv``, ``dataset.jsonl``, and ``dataset_manifest.json`` next to
this file.
"""

from __future__ import annotations

import csv
import hashlib
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
CONTENT_PATH = HERE.parents[1] / "backend" / "app" / "content" / "electricity.json"

FIELDS = [
    "example_id",
    "subject",
    "concept_id",
    "original_content",
    "simplified_explanation",
    "step_by_step_explanation",
    "screen_reader_description",
    "visual_relationship_description",
    "question",
    "expected_answer",
    "difficulty",
    "accessibility_format",
    "quality_notes",
]

# Hand-written companion text for concepts whose lesson has no diagram.
# Every entry was read against the structured lesson by a human reviewer.
REVIEWED_SUPPLEMENTS: dict[str, dict[str, str]] = {
    "voltage": {
        "screen_reader_description": (
            "No diagram is required for this idea. Imagine two points in a circuit. "
            "A source does work on charge to raise its potential energy on one side, "
            "and the component on the other side lets that energy leave as light or "
            "heat. The difference between the two points is the voltage."
        ),
        "visual_relationship_description": (
            "Order of ideas: a source creates a potential difference, charge carries "
            "energy around the path, and the component converts that energy. Voltage "
            "is measured across a component, in parallel, not in series."
        ),
    },
    "resistance": {
        "screen_reader_description": (
            "No diagram is required for this idea. Picture charge trying to move "
            "through a narrow pipe. A narrower pipe slows the flow for the same "
            "push. Resistance works the same way: it limits current for a given "
            "voltage and turns some electrical energy into heat."
        ),
        "visual_relationship_description": (
            "Order of ideas: the source sets a voltage, the material and shape of a "
            "component set its resistance, and together they decide the current. "
            "Larger resistance means smaller current when voltage stays the same."
        ),
    },
    "ohms_law": {
        "screen_reader_description": (
            "No diagram is required for this idea. Hold three quantities in mind: "
            "voltage V, current I, and resistance R. Ohm's law links them as V = I x R. "
            "If you know any two, the third follows by rearranging the same equation."
        ),
        "visual_relationship_description": (
            "Relationship triangle: V sits above I and R. Cover V to get I x R, cover "
            "I to get V / R, and cover R to get V / I. The equation describes a "
            "proportional link, not a new physical effect."
        ),
    },
}

QUALITY_NOTES = {
    "current": (
        "Reviewed against the structured lesson by the project author. Current, "
        "charge, and drift direction are stated without jargon. Simplified text keeps "
        "the ampere definition. Diagram description names the battery, switch, lamp, "
        "and conventional-current arrow."
    ),
    "voltage": (
        "Reviewed by the project author. Uses the energy-per-charge definition, keeps "
        "the joule-per-coulomb identity, and repeats that voltage is measured across a "
        "component. The pipe analogy is marked as an analogy in the student-facing "
        "simplified text only where it helps."
    ),
    "resistance": (
        "Reviewed by the project author. Definition, unit, and the effect on current "
        "are consistent with the structured lesson. Does not claim resistance is a "
        "property only of resistors; wires and lamps also have resistance."
    ),
    "ohms_law": (
        "Reviewed by the project author. States V = I x R and shows the rearrangements. "
        "Notes the condition of constant temperature and ohmic behaviour so the law is "
        "not presented as universal."
    ),
    "simple_circuits": (
        "Reviewed by the project author. Separates series and parallel rules and names "
        "which quantity stays the same in each case. Diagram description lists the "
        "components and the two measured points without relying on colour."
    ),
}

SUBJECT = "electricity"


def load_content() -> dict:
    with CONTENT_PATH.open(encoding="utf-8") as handle:
        return json.load(handle)


def expected_answer(question: dict) -> str:
    correct = question["correct_option_id"]
    for option in question["options"]:
        if option["id"] == correct:
            return option["text"]
    raise LookupError(f"No option {correct!r} in {question['id']}")


def screen_reader_for(concept: dict) -> str:
    diagram = concept["lesson"].get("diagram")
    if diagram:
        return diagram["description"]
    supplement = REVIEWED_SUPPLEMENTS.get(concept["id"])
    if not supplement:
        raise LookupError(f"Missing reviewed screen-reader text for {concept['id']}")
    return supplement["screen_reader_description"]


def relationship_for(concept: dict) -> str:
    diagram = concept["lesson"].get("diagram")
    if diagram:
        return (
            f"{diagram['title']}. The described parts are spatially related as a "
            f"single circuit path; the text description states which component "
            f"connects to which, so the relationship does not depend on seeing it."
        )
    supplement = REVIEWED_SUPPLEMENTS.get(concept["id"])
    if not supplement:
        raise LookupError(f"Missing reviewed relationship text for {concept['id']}")
    return supplement["visual_relationship_description"]


def build_rows(content: dict) -> list[dict]:
    rows: list[dict] = []
    for concept in content["concepts"]:
        lesson = concept["lesson"]
        for index, question in enumerate(concept["questions"], start=1):
            rows.append(
                {
                    "example_id": f"ex-{concept['id']}-{index:02d}",
                    "subject": content["subject"],
                    "concept_id": concept["id"],
                    "original_content": lesson["structured"],
                    "simplified_explanation": lesson["simplified"],
                    "step_by_step_explanation": " ".join(
                        f"Step {number}. {step}"
                        for number, step in enumerate(lesson["steps"], start=1)
                    ),
                    "screen_reader_description": screen_reader_for(concept),
                    "visual_relationship_description": relationship_for(concept),
                    "question": question["prompt"],
                    "expected_answer": expected_answer(question),
                    "difficulty": question["difficulty"],
                    "accessibility_format": (
                        "structured; simplified; step_by_step; screen_reader; "
                        "visual_relationship"
                    ),
                    "quality_notes": QUALITY_NOTES[concept["id"]],
                }
            )
    return rows


def main() -> None:
    content = load_content()
    rows = build_rows(content)

    csv_path = HERE / "dataset.csv"
    with csv_path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=FIELDS)
        writer.writeheader()
        writer.writerows(rows)

    jsonl_path = HERE / "dataset.jsonl"
    with jsonl_path.open("w", encoding="utf-8", newline="\n") as handle:
        for row in rows:
            handle.write(json.dumps(row, ensure_ascii=False) + "\n")

    payload = "\n".join(json.dumps(row, sort_keys=True) for row in rows)
    manifest = {
        "source": "backend/app/content/electricity.json",
        "subject": SUBJECT,
        "example_count": len(rows),
        "concept_count": len(content["concepts"]),
        "fields": FIELDS,
        "generator": "experiments/adaption/prepare_dataset.py",
        "sha256": hashlib.sha256(payload.encode("utf-8")).hexdigest(),
        "status": "prepared; Adaption estimate not yet requested",
        "note": (
            "Reviewed examples for an offline content-quality experiment. "
            "Not validated accessibility content and not runtime training data."
        ),
    }
    (HERE / "dataset_manifest.json").write_text(
        json.dumps(manifest, indent=2) + "\n", encoding="utf-8"
    )

    print(f"wrote {len(rows)} examples across {manifest['concept_count']} concepts")
    print("dataset.csv, dataset.jsonl, dataset_manifest.json written")


if __name__ == "__main__":
    main()
