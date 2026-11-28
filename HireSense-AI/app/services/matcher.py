from __future__ import annotations

import re
from app.config import settings


def _token_overlap_score(text1: str, text2: str) -> float:
    """Zero-dependency token overlap fallback when sklearn/scipy has C-extension conflicts."""
    tokens1 = set(re.findall(r"\b[a-zA-Z0-9_-]{2,}\b", text1.lower()))
    tokens2 = set(re.findall(r"\b[a-zA-Z0-9_-]{2,}\b", text2.lower()))
    if not tokens1 or not tokens2:
        return 0.0
    intersection = tokens1.intersection(tokens2)
    return round((len(intersection) / (len(tokens1) ** 0.5 * len(tokens2) ** 0.5)) * 100, 2)


class SemanticMatcher:
    def __init__(self) -> None:
        self._model = None
        if settings.use_sentence_transformers:
            self._model = self._load_sentence_transformer()

    def score(self, resume_text: str, job_text: str) -> float:
        if not resume_text.strip() or not job_text.strip():
            return 0.0

        if self._model is not None:
            try:
                import numpy as np
                embeddings = self._model.encode([resume_text, job_text], normalize_embeddings=True)
                similarity = float(np.dot(embeddings[0], embeddings[1]))
                return round(max(0.0, min(similarity, 1.0)) * 100, 2)
            except Exception:
                pass

        try:
            from sklearn.feature_extraction.text import TfidfVectorizer
            from sklearn.metrics.pairwise import cosine_similarity

            vectors = TfidfVectorizer(stop_words="english", ngram_range=(1, 2)).fit_transform(
                [resume_text, job_text]
            )
            similarity = float(cosine_similarity(vectors[0], vectors[1])[0][0])
            return round(max(0.0, min(similarity, 1.0)) * 100, 2)
        except Exception:
            return _token_overlap_score(resume_text, job_text)

    def _load_sentence_transformer(self):
        try:
            from sentence_transformers import SentenceTransformer

            return SentenceTransformer(settings.hiresense_embedding_model)
        except Exception:
            return None
