#!/usr/bin/env python3
"""
Development-time extraction script.

Reads the sanitized Eagle Hills workbook (Read Me / Eagle Hills Baseline / List
sheets) and writes static TypeScript data files consumed by the prototype at
build time. The running browser application never opens the workbook itself.

Run with:  python3 scripts/extract_seed_data.py
Source workbook is read-only here -- this script never writes back to it.
"""
import json
import openpyxl
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
SOURCE_XLSX = REPO_ROOT / "Hotel_Pipeline_Prototype_Data.xlsx.xlsx"
OUT_DIR = REPO_ROOT / "app" / "src" / "data" / "seed"

wb = openpyxl.load_workbook(SOURCE_XLSX, data_only=True)
baseline_ws = wb["Eagle Hills Baseline"]
list_ws = wb["List"]

# ---- List sheet -> dropdown option lists -------------------------------
LIST_COLUMNS = {
    "A": "update",
    "B": "district",
    "C": "tourismZone",
    "D": "city",
    "E": "star",
    "F": "hotelType",
    "G": "month",
    "H": "quarter",
    "I": "year",
    "J": "projectStage",
    "K": "projectStatus",
    "L": "projectCompletion",
    "M": "zoneShortName",
}

list_options: dict[str, list] = {key: [] for key in LIST_COLUMNS.values()}
for col_letter, key in LIST_COLUMNS.items():
    col_idx = openpyxl.utils.column_index_from_string(col_letter)
    for row in range(2, list_ws.max_row + 1):
        val = list_ws.cell(row=row, column=col_idx).value
        if val is None or val == "":
            continue
        # Normalize numeric completion values to the same categorical form
        # used everywhere else, and normalize "Not applicable" casing.
        if key == "projectCompletion":
            if val == 0:
                val = "0%"
            elif val == 1:
                val = "100%"
        if isinstance(val, str) and val.strip().lower() == "not applicable":
            val = "Not Applicable"
        list_options[key].append(val)

# District list has a known out-of-order trailing entry (MASSNOUA ISLAND);
# kept as-is intentionally, matching the approved source workbook exactly.

# ---- Eagle Hills Baseline sheet -> Q2-2026 baseline records ------------
HEADER_TO_KEY = {
    "Update": "update",
    "No": "no",
    "District": "district",
    "Tourism Zones": "tourismZone",
    "City": "city",
    "Owner name": "ownerName",
    "Hotel name": "hotelName",
    "Star": "star",
    "Hotel Type": "hotelType",
    "Rooms": "rooms",
    "Month": "openingMonth",
    "Quarter": "openingQuarter",
    "Year": "openingYear",
    "Project Stage": "projectStage",
    "Project Status": "projectStatus",
    "Project Completion %": "projectCompletion",
    "If canceled, provide reason": "cancellationReason",
    "If delayed, provide reason": "delayReason",
    "Contact Number": "contactNumber",
    "Plot Number": "plotNumber",
    "Sector": "sectorDetails",
    "Location": "location",
    "Location Link": "locationLink",
}

headers = [baseline_ws.cell(row=1, column=c).value for c in range(1, baseline_ws.max_column + 1)]
records = []
for r in range(2, baseline_ws.max_row + 1):
    row_vals = [baseline_ws.cell(row=r, column=c).value for c in range(1, baseline_ws.max_column + 1)]
    if all(v is None for v in row_vals):
        continue
    rec = {}
    for h, v in zip(headers, row_vals):
        key = HEADER_TO_KEY.get(h)
        if key is None:
            continue
        rec[key] = v
    records.append(rec)

baseline_records = []
for rec in records:
    # The workbook's "Location" cell stores "longitude, latitude" (confirmed
    # against the paired "Location Link" column, which is a Google Maps
    # "?q=<lat>,<lng>" URL) -- so the split order here is intentionally
    # longitude first, latitude second.
    lng_str, lat_str = [p.strip() for p in str(rec["location"]).split(",")]
    completion_raw = rec["projectCompletion"]
    if completion_raw == 0:
        completion = "0%"
    elif completion_raw == 1:
        completion = "100%"
    else:
        completion = str(completion_raw)

    def norm_na(val):
        if isinstance(val, str) and val.strip().lower() == "not applicable":
            return "Not Applicable"
        return val

    baseline_records.append(
        {
            "no": rec["no"],
            "hotelName": rec["hotelName"],
            "ownerName": rec["ownerName"],
            "city": rec["city"],
            "district": rec["district"],
            "tourismZone": rec["tourismZone"],
            "star": rec["star"],
            "hotelType": rec["hotelType"],
            "rooms": rec["rooms"],
            "openingMonth": rec["openingMonth"],
            "openingQuarter": rec["openingQuarter"],
            "openingYear": rec["openingYear"],
            "projectStage": rec["projectStage"],
            "projectStatus": norm_na(rec["projectStatus"]),
            "projectCompletion": norm_na(completion),
            "cancellationReason": norm_na(rec["cancellationReason"]),
            "delayReason": norm_na(rec["delayReason"]),
            "contactNumber": rec["contactNumber"],
            "plotNumber": rec["plotNumber"],
            "sectorDetails": rec["sectorDetails"],
            "latitude": float(lat_str),
            "longitude": float(lng_str),
        }
    )

# ---- Read Me sheet -> reference text (for documentation, not the app) --
readme_ws = wb["Read Me"]
readme_notes = []
for r in range(1, readme_ws.max_row + 1):
    a = readme_ws.cell(row=r, column=1).value
    b = readme_ws.cell(row=r, column=2).value
    if a or b:
        readme_notes.append({"label": a, "text": b})

OUT_DIR.mkdir(parents=True, exist_ok=True)

def write_ts(filename: str, export_name: str, value, type_annotation: str):
    path = OUT_DIR / filename
    js = json.dumps(value, indent=2, ensure_ascii=False)
    import_name = type_annotation.replace("[]", "")
    path.write_text(
        "// AUTO-GENERATED at development time by scripts/extract_seed_data.py\n"
        "// Source: Hotel_Pipeline_Prototype_Data.xlsx.xlsx (Read Me / Eagle Hills Baseline / List sheets)\n"
        "// Do not edit by hand -- re-run the extraction script instead.\n\n"
        f"import type {{ {import_name} }} from '../types';\n\n"
        f"export const {export_name}: {type_annotation} = {js};\n"
    )
    print(f"Wrote {path.relative_to(REPO_ROOT)}")

write_ts("listOptions.ts", "listOptions", list_options, "ListOptions")
write_ts("baselineQ2_2026.ts", "baselineQ2_2026", baseline_records, "BaselineRecord[]")

readme_path = OUT_DIR / "readmeNotes.json"
readme_path.write_text(json.dumps(readme_notes, indent=2, ensure_ascii=False))
print(f"Wrote {readme_path.relative_to(REPO_ROOT)}")

print(f"\nExtracted {len(baseline_records)} baseline records and "
      f"{sum(len(v) for v in list_options.values())} total dropdown options.")
