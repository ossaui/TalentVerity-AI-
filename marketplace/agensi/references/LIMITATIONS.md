# TalentVerity Pro — Known Technical Limitations

1. **Scanned Documents & OCR**:
   - The default local ingestion pipeline relies on text extraction (`fitz` and `docx`). Scanned PDFs with image-only text require external OCR preprocessing before extraction.

2. **Domain-Specific Terminology**:
   - Technical skill extraction relies on the curated catalog and boundary patterns. Highly novel or proprietary internal tools not present in the catalog may require manual addition to `skills.json`.

3. **Heuristic Scores are Not Calibrated Probabilities**:
   - Compatibility percentages reflect documented overlap and heuristic ATS signals. They do **not** calculate probabilistic job offer likelihood.

4. **Hardware Performance**:
   - On standard CPU architectures (e.g. Ryzen 5), dense vector inference on batches >100 resumes should be processed asynchronously to avoid UI latency.
