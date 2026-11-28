"""Tests for TalentVerity Pro marketplace package integrity and script execution."""

import json
import zipfile
from pathlib import Path


def test_marketplace_package_exists_and_valid():
    dist_dir = Path(__file__).resolve().parents[3] / "dist"
    zip_path = dist_dir / "talentverity-pro-v2.0.0.zip"
    manifest_path = dist_dir / "manifest.json"

    assert zip_path.exists(), "Marketplace zip package was not created"
    assert manifest_path.exists(), "Marketplace manifest was not created"

    # Verify manifest fields
    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    assert manifest["package_name"] == "talentverity-pro"
    assert manifest["version"] == "2.0.0"
    assert manifest["sha256"] is not None
    assert len(manifest["sha256"]) == 64
    assert manifest["validation_results"]["skill_md_valid"] is True
    assert manifest["validation_results"]["no_secrets_detected"] is True

    # Verify zip content
    with zipfile.ZipFile(zip_path, "r") as zf:
        namelist = zf.namelist()
        assert "SKILL.md" in namelist
        assert "scripts/run_audit.py" in namelist
        assert "scripts/run_job_analysis.py" in namelist
        assert "scripts/run_interview_prep.py" in namelist
        assert "scripts/run_gap_roadmap.py" in namelist
        assert "references/METHODOLOGY.md" in namelist
        assert "references/PRIVACY_AND_SECURITY.md" in namelist
        assert "references/PRICING_AND_LICENSING.md" in namelist
        assert "references/LIMITATIONS.md" in namelist
        assert "examples/sample_resume_ai_engineer.txt" in namelist
        assert "examples/sample_job_ai_architect.txt" in namelist

        # Verify no secrets or databases inside zip
        for name in namelist:
            assert not name.endswith(".db"), f"Forbidden database file found in zip: {name}"
            assert not name.endswith(".env"), f"Forbidden env file found in zip: {name}"
            assert not name.endswith(".pyc"), f"Compiled bytecode found in zip: {name}"
