import re

# Master skill keyword list by category
SKILL_MAP = {
    "languages": ["Python", "JavaScript", "TypeScript", "Java", "C++", "C#", "Go", "Rust", "Ruby", "PHP", "Swift", "Kotlin", "Scala", "R", "Dart"],
    "frontend": ["React", "Vue", "Angular", "Next.js", "Svelte", "jQuery", "HTML", "CSS", "Tailwind", "Redux", "GraphQL", "Webpack", "Vite"],
    "backend": ["Node.js", "Express", "Django", "Flask", "FastAPI", "Spring Boot", "Laravel", "Rails", "NestJS", "REST API", "Microservices"],
    "database": ["PostgreSQL", "MySQL", "MongoDB", "Redis", "SQLite", "DynamoDB", "Cassandra", "Elasticsearch", "Supabase", "Firebase"],
    "cloud": ["AWS", "GCP", "Azure", "EC2", "S3", "Lambda", "Cloud Functions", "DigitalOcean"],
    "devops": ["Docker", "Kubernetes", "Terraform", "Ansible", "Jenkins", "GitHub Actions", "CI/CD", "Nginx", "Linux", "Bash"],
    "ml": ["Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "scikit-learn", "Pandas", "NumPy", "NLP", "LLM", "OpenCV", "Hugging Face"],
    "mobile": ["React Native", "Flutter", "Android", "iOS", "Expo"],
    "tools": ["Git", "GitHub", "Jira", "Figma", "Postman", "VS Code", "Agile", "Scrum", "System Design"],
}

ALL_SKILLS = [skill for skills in SKILL_MAP.values() for skill in skills]

EXPERIENCE_PATTERNS = {
    "entry": r'\b(0[-–]?2\s*years?|entry.?level|junior|fresher|graduate|intern)\b',
    "mid": r'\b(2[-–]?5\s*years?|mid.?level|associate)\b',
    "senior": r'\b(5\+?\s*years?|senior|lead|principal|staff|architect)\b',
}

def extract_skills(description: str) -> dict:
    text = description.lower()
    required_skills = []
    preferred_skills = []

    # Identify required vs preferred sections
    required_section = ""
    preferred_section = description

    req_match = re.search(
        r'(required|must.have|mandatory|key.requirements?)(.+?)(?=preferred|nice.to.have|bonus|good.to.have|$)',
        description, re.IGNORECASE | re.DOTALL
    )
    pref_match = re.search(
        r'(preferred|nice.to.have|bonus|good.to.have|plus)(.+?)$',
        description, re.IGNORECASE | re.DOTALL
    )

    req_text = req_match.group(2) if req_match else description
    pref_text = pref_match.group(2) if pref_match else ""

    for skill in ALL_SKILLS:
        pattern = r'\b' + re.escape(skill) + r'\b'
        if re.search(pattern, req_text, re.IGNORECASE):
            required_skills.append(skill)
        elif pref_text and re.search(pattern, pref_text, re.IGNORECASE):
            preferred_skills.append(skill)

    # Deduplicate
    required_skills = list(dict.fromkeys(required_skills))
    preferred_skills = list(dict.fromkeys(s for s in preferred_skills if s not in required_skills))

    # If no split found, use frequency heuristic
    if not required_skills:
        all_found = []
        for skill in ALL_SKILLS:
            if re.search(r'\b' + re.escape(skill) + r'\b', description, re.IGNORECASE):
                all_found.append(skill)
        required_skills = all_found[:8]
        preferred_skills = all_found[8:14]

    # Experience level
    experience_level = "Mid-Level"
    for level, pattern in EXPERIENCE_PATTERNS.items():
        if re.search(pattern, description, re.IGNORECASE):
            experience_level = {"entry": "Entry-Level", "mid": "Mid-Level", "senior": "Senior"}[level]
            break

    return {
        "required_skills": required_skills[:12],
        "preferred_skills": preferred_skills[:8],
        "experience_level": experience_level,
    }
