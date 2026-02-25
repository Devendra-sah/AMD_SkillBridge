import os
import requests
import math
import re

SKILL_KEYWORDS = [
    # Languages
    "Python", "JavaScript", "TypeScript", "Java", "C++", "C#", "Go", "Rust", "Ruby", "PHP",
    "Swift", "Kotlin", "Scala", "R", "MATLAB", "Dart", "Elixir", "Haskell",
    # Frontend
    "React", "Vue", "Angular", "Next.js", "Nuxt.js", "Svelte", "HTML", "CSS", "Tailwind",
    "Bootstrap", "Redux", "GraphQL", "Apollo", "Webpack", "Vite",
    # Backend
    "Node.js", "Express", "Django", "Flask", "FastAPI", "Spring Boot", "Laravel", "Rails",
    "ASP.NET", "NestJS", "Fastify", "Gin", "Echo",
    # Database
    "PostgreSQL", "MySQL", "MongoDB", "Redis", "SQLite", "Oracle", "Cassandra", "DynamoDB",
    "Elasticsearch", "Neo4j", "Firestore", "Supabase", "Neon",
    # Cloud & DevOps
    "AWS", "GCP", "Azure", "Docker", "Kubernetes", "Terraform", "Ansible", "Jenkins",
    "GitHub Actions", "CI/CD", "Nginx", "Linux", "Bash",
    # AI/ML
    "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "scikit-learn", "Pandas",
    "NumPy", "OpenCV", "NLP", "LLM", "Hugging Face", "BERT", "GPT",
    # Mobile
    "React Native", "Flutter", "Android", "iOS", "Expo",
    # Other
    "REST API", "WebSocket", "Microservices", "System Design", "Agile", "Scrum",
    "Git", "GitHub", "Jira", "Figma",
]

README_TECH_REGEX = re.compile(
    r'\b(' + '|'.join(re.escape(k) for k in SKILL_KEYWORDS) + r')\b',
    re.IGNORECASE
)

def analyze_repo(repo_full_name: str, token: str) -> dict:
    headers = {"Authorization": f"Bearer {token}", "Accept": "application/vnd.github.v3+json"}
    base = f"https://api.github.com/repos/{repo_full_name}"

    # Basic repo info
    repo_data = requests.get(base, headers=headers).json()
    stars = repo_data.get("stargazers_count", 0)
    forks = repo_data.get("forks_count", 0)
    default_branch = repo_data.get("default_branch", "main")

    # Languages
    langs_data = requests.get(f"{base}/languages", headers=headers).json()
    total_bytes = sum(langs_data.values()) if langs_data else 1
    languages = {lang: round(bytes_ / total_bytes * 100, 1) for lang, bytes_ in langs_data.items()}

    # Estimate LOC from language bytes (rough: 1 byte ≈ 0.04 LOC for most languages)
    loc = max(0, int(total_bytes * 0.04))

    # Commit frequency (last 30 days)
    commits_data = requests.get(
        f"{base}/commits?per_page=100&since=" +
        __import__('datetime').datetime.utcnow().replace(
            day=__import__('datetime').datetime.utcnow().day - min(28, __import__('datetime').datetime.utcnow().day - 1)
        ).isoformat() + "Z",
        headers=headers
    )
    commit_count = len(commits_data.json()) if commits_data.status_code == 200 and isinstance(commits_data.json(), list) else 0
    commit_frequency = round(commit_count / 4, 2)  # commits per week

    # README keywords
    readme_res = requests.get(f"{base}/readme", headers={**headers, "Accept": "application/vnd.github.raw"})
    readme_text = readme_res.text if readme_res.status_code == 200 else ""
    readme_keywords = list(set(
        m.group(0) for m in README_TECH_REGEX.finditer(readme_text)
    ))[:20]

    # Tech stack = union of languages + readme keywords
    tech_stack = list(set(list(languages.keys()) + readme_keywords))

    # Skill Credibility Score
    lang_diversity = min(1.0, len(languages) / 5)
    commit_score = min(1.0, commit_frequency / 10)
    stars_score = min(1.0, math.log2(stars + 1) / 10)
    readme_score = min(1.0, len(readme_keywords) / 10)
    loc_normalized = min(1.0, loc / 50000)

    score = round(
        lang_diversity * 20 +
        commit_score * 25 +
        stars_score * 15 +
        readme_score * 20 +
        loc_normalized * 20,
        1
    )

    # Complexity
    if score >= 70:
        complexity = "High"
    elif score >= 40:
        complexity = "Medium"
    else:
        complexity = "Low"

    return {
        "repo_full_name": repo_full_name,
        "languages": languages,
        "loc": loc,
        "stars": stars,
        "forks": forks,
        "commit_frequency": commit_frequency,
        "readme_keywords": readme_keywords,
        "tech_stack": tech_stack,
        "complexity": complexity,
        "score": score,
        "breakdown": {
            "language_diversity": round(lang_diversity * 20, 1),
            "commit_activity": round(commit_score * 25, 1),
            "community_stars": round(stars_score * 15, 1),
            "documentation": round(readme_score * 20, 1),
            "codebase_size": round(loc_normalized * 20, 1),
        }
    }
