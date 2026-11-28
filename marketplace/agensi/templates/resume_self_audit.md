# TalentVerity Pro — Verified Resume Audit Template

## Candidate Overview
- **Name**: {{ candidate_name }}
- **Target Role**: {{ job_title }}
- **Content Hash**: `{{ content_hash }}`
- **Analysis Timestamp**: {{ timestamp }}

---

## 1. Requirement Verification Matrix

| Requirement | Category | Status | Supporting Excerpt | Location |
| :--- | :--- | :--- | :--- | :--- |
{% for item in requirements %}
| **{{ item.name }}** | {{ item.category }} | `{{ item.status }}` | "{{ item.excerpt }}" | {{ item.location }} |
{% endfor %}

---

## 2. Documented Strengths
{% for strength in strengths %}
- **{{ strength.skill }}**: Verified in {{ strength.section }} ({{ strength.details }}).
{% endfor %}

---

## 3. Verified Skill Gaps & Clarifications
{% for gap in gaps %}
- **{{ gap.skill }}**: Undocumented on resume. Suggested action: {{ gap.recommendation }}.
{% endfor %}

---

## 4. Truthful Enhancement Recommendations
- {{ recommendation_1 }}
- {{ recommendation_2 }}
