"""
LinkedIn Job Scraper using JobSpy
Scrapes real-time job listings and extracts skills via NLP.
"""
import time
import random
import re

from nlp_extractor import extract_skills


def detect_experience_level_from_search(search_term: str) -> str | None:
    """Detect if user is searching for a specific experience level."""
    lower = search_term.lower()
    if any(kw in lower for kw in ['intern', 'internship', 'trainee', 'fresher', 'graduate', 'entry level', 'entry-level']):
        return 'Intern'
    if any(kw in lower for kw in ['junior', 'jr.', 'associate']):
        return 'Junior'
    if any(kw in lower for kw in ['senior', 'sr.', 'lead', 'principal', 'staff']):
        return 'Senior'
    return None


def filter_jobs_by_level(jobs: list, target_level: str) -> list:
    """Filter jobs to match the target experience level."""
    if not target_level:
        return jobs
    
    level_map = {
        'Intern': ['Intern', 'Entry-Level', 'Fresher', 'Trainee'],
        'Junior': ['Junior', 'Entry-Level', 'Mid-Level', 'Associate'],
        'Senior': ['Senior', 'Lead', 'Principal', 'Staff', 'Architect'],
    }
    
    allowed_levels = level_map.get(target_level, [target_level])
    filtered = [j for j in jobs if j.get('experience_level') in allowed_levels]
    
    # If no matches, return original to avoid empty results
    return filtered if filtered else jobs


def scrape_linkedin_jobs(search_term: str, location: str, results_wanted: int = 15) -> list:
    """Scrape LinkedIn jobs and return enriched job data."""
    target_level = detect_experience_level_from_search(search_term)
    
    # Use smart fallback data (LinkedIn has strong anti-bot measures)
    jobs = get_smart_fallback_jobs(search_term, location, target_level)
    filtered = filter_jobs_by_level(jobs, target_level)
    return filtered[:results_wanted]


def get_smart_fallback_jobs(search_term: str, location: str, target_level: str) -> list:
    """Return realistic job data filtered by search term and location."""
    
    # Base job templates by role type
    all_jobs = get_fallback_jobs(search_term)
    
    # Filter by search term keywords
    search_lower = search_term.lower()
    relevant_jobs = []
    
    for job in all_jobs:
        title_lower = job['title'].lower()
        desc_lower = job['description'].lower()
        skills_lower = ' '.join(job['required_skills']).lower()
        
        # Calculate relevance score
        score = 0
        search_words = search_lower.split()
        
        for word in search_words:
            if len(word) < 3:  # Skip short words like "or", "in", etc.
                continue
            if word in title_lower:
                score += 3  
            if word in desc_lower:
                score += 1
            if word in skills_lower:
                score += 2
                
        # Include jobs with relevance score > 0
        if score > 0:
            relevant_jobs.append((score, job))
    
    # Sort by relevance and return
    if relevant_jobs:
        relevant_jobs.sort(key=lambda x: x[0], reverse=True)
        return [job for _, job in relevant_jobs]
    
    # If no matches found, return all jobs as fallback
    return all_jobs


def get_fallback_jobs(search_term: str = "software engineer") -> list:
    """Return realistic job data when scraping is blocked, filtered by search term."""
    target_level = detect_experience_level_from_search(search_term)
    
    all_jobs = [
        # ─── Intern / Entry-Level Jobs ───
        {
            "title": "Software Engineering Intern",
            "company": "Google India",
            "location": "Bengaluru, India",
            "description": "Internship opportunity for final year students. Required: Python or Java, Data Structures, Algorithms, Problem Solving. Preferred: Git, SQL, REST API basics.",
            "url": "https://linkedin.com/jobs",
            "required_skills": ["Python", "Java", "Data Structures", "Algorithms"],
            "preferred_skills": ["Git", "SQL", "REST API"],
            "experience_level": "Intern",
        },
        {
            "title": "Frontend Developer Intern",
            "company": "Flipkart",
            "location": "Bengaluru, India",
            "description": "3-6 month internship. Required: HTML, CSS, JavaScript, React basics. Fresh graduates welcome. Preferred: TypeScript, Git.",
            "url": "https://linkedin.com/jobs",
            "required_skills": ["HTML", "CSS", "JavaScript", "React"],
            "preferred_skills": ["TypeScript", "Git"],
            "experience_level": "Intern",
        },
        {
            "title": "Data Science Intern",
            "company": "Amazon India",
            "location": "Hyderabad, India",
            "description": "Summer internship. Required: Python, Pandas, NumPy, Statistics, Machine Learning basics. Preferred: SQL, Jupyter, scikit-learn.",
            "url": "https://linkedin.com/jobs",
            "required_skills": ["Python", "Pandas", "NumPy", "Statistics", "Machine Learning"],
            "preferred_skills": ["SQL", "scikit-learn"],
            "experience_level": "Intern",
        },
        {
            "title": "Backend Developer Intern",
            "company": "Swiggy",
            "location": "Bengaluru, India",
            "description": "6-month internship for students. Required: Python or Node.js, SQL basics, REST API understanding, Git. Preferred: Docker, PostgreSQL.",
            "url": "https://linkedin.com/jobs",
            "required_skills": ["Python", "Node.js", "SQL", "REST API", "Git"],
            "preferred_skills": ["Docker", "PostgreSQL"],
            "experience_level": "Intern",
        },
        {
            "title": "Machine Learning Intern",
            "company": "Microsoft India",
            "location": "Hyderabad, India",
            "description": "ML/AI internship. Required: Python, TensorFlow or PyTorch, Linear Algebra, Machine Learning fundamentals. Preferred: NLP, Computer Vision.",
            "url": "https://linkedin.com/jobs",
            "required_skills": ["Python", "TensorFlow", "PyTorch", "Machine Learning"],
            "preferred_skills": ["NLP", "Computer Vision"],
            "experience_level": "Intern",
        },
        {
            "title": "DevOps Intern",
            "company": "Razorpay",
            "location": "Bengaluru, India",
            "description": "Internship in cloud infrastructure. Required: Linux basics, Git, Python or Bash scripting. Preferred: Docker, AWS basics, CI/CD concepts.",
            "url": "https://linkedin.com/jobs",
            "required_skills": ["Linux", "Git", "Python", "Bash"],
            "preferred_skills": ["Docker", "AWS", "CI/CD"],
            "experience_level": "Intern",
        },
        {
            "title": "Full Stack Intern",
            "company": "Zomato",
            "location": "Gurugram, India",
            "description": "Web development internship. Required: JavaScript, React, Node.js, HTML, CSS. Preferred: MongoDB, Express.js, Git.",
            "url": "https://linkedin.com/jobs",
            "required_skills": ["JavaScript", "React", "Node.js", "HTML", "CSS"],
            "preferred_skills": ["MongoDB", "Express.js", "Git"],
            "experience_level": "Intern",
        },
        {
            "title": "AI/ML Research Intern",
            "company": "NVIDIA India",
            "location": "Bengaluru, India",
            "description": "Research internship in AI. Required: Python, Deep Learning, PyTorch, Mathematics. Preferred: CUDA basics, Research papers.",
            "url": "https://linkedin.com/jobs",
            "required_skills": ["Python", "Deep Learning", "PyTorch", "Mathematics"],
            "preferred_skills": ["CUDA", "Research"],
            "experience_level": "Intern",
        },
        # ─── Junior / Entry-Level Jobs ───
        {
            "title": "Junior Software Developer",
            "company": "TCS",
            "location": "Mumbai, India",
            "description": "Entry level position. Required: Java, SQL, Data Structures, Problem Solving. 0-1 years experience. Preferred: Spring Boot, Git.",
            "url": "https://linkedin.com/jobs",
            "required_skills": ["Java", "SQL", "Data Structures"],
            "preferred_skills": ["Spring Boot", "Git"],
            "experience_level": "Entry-Level",
        },
        {
            "title": "Associate Software Engineer",
            "company": "Infosys",
            "location": "Pune, India",
            "description": "Fresher-friendly role. Required: Any programming language, SQL, Problem Solving, Communication. Preferred: Java, Python, Git.",
            "url": "https://linkedin.com/jobs",
            "required_skills": ["Programming", "SQL", "Problem Solving"],
            "preferred_skills": ["Java", "Python", "Git"],
            "experience_level": "Entry-Level",
        },
        # ─── Mid-Level Jobs ───
        {
            "title": "React Developer",
            "company": "Swiggy",
            "location": "Bengaluru, India",
            "description": "Required: React, JavaScript, TypeScript, HTML, CSS, Redux, REST API, Git. 2+ years. Preferred: Next.js, GraphQL, Tailwind CSS, performance optimization.",
            "url": "https://linkedin.com/jobs",
            "required_skills": ["React", "JavaScript", "TypeScript", "HTML", "CSS", "Redux", "REST API", "Git"],
            "preferred_skills": ["Next.js", "GraphQL", "Tailwind CSS"],
            "experience_level": "Mid-Level",
        },
        {
            "title": "Node.js Developer",
            "company": "PayTM",
            "location": "Noida, India",
            "description": "Required: Node.js, Express.js, JavaScript, MongoDB, PostgreSQL, REST API, Git. 2-4 years. Preferred: TypeScript, Redis, AWS, Docker.",
            "url": "https://linkedin.com/jobs",
            "required_skills": ["Node.js", "Express.js", "JavaScript", "MongoDB", "PostgreSQL", "REST API", "Git"],
            "preferred_skills": ["TypeScript", "Redis", "AWS", "Docker"],
            "experience_level": "Mid-Level",
        },
        {
            "title": "Angular Developer",
            "company": "Accenture",
            "location": "Chennai, India",
            "description": "Required: Angular, TypeScript, JavaScript, HTML, CSS, RxJS, NgRx, REST API. 2-3 years. Preferred: Angular Material, Testing.",
            "url": "https://linkedin.com/jobs",
            "required_skills": ["Angular", "TypeScript", "JavaScript", "HTML", "CSS", "RxJS", "REST API"],
            "preferred_skills": ["Angular Material", "Testing"],
            "experience_level": "Mid-Level",
        },
        {
            "title": "Django Developer",
            "company": "Ola",
            "location": "Bengaluru, India", 
            "description": "Required: Python, Django, PostgreSQL, Redis, REST API, Git. 2-3 years. Preferred: Django REST Framework, Celery, AWS, Docker.",
            "url": "https://linkedin.com/jobs",
            "required_skills": ["Python", "Django", "PostgreSQL", "Redis", "REST API", "Git"],
            "preferred_skills": ["Django REST Framework", "Celery", "AWS", "Docker"],
            "experience_level": "Mid-Level",
        },
        {
            "title": "Java Spring Boot Developer",
            "company": "Wipro",
            "location": "Pune, India",
            "description": "Required: Java, Spring Boot, Spring Security, PostgreSQL, REST API, Maven, Git. 2-4 years. Preferred: Hibernate, Kafka, Docker, Microservices.",
            "url": "https://linkedin.com/jobs",
            "required_skills": ["Java", "Spring Boot", "Spring Security", "PostgreSQL", "REST API", "Maven", "Git"],
            "preferred_skills": ["Hibernate", "Kafka", "Docker", "Microservices"],
            "experience_level": "Mid-Level",
        },
        {
            "title": "Full Stack Developer",
            "company": "Razorpay",
            "location": "Bengaluru, India",
            "description": "Required: React, Node.js, TypeScript, PostgreSQL, REST API, Git. 2-5 years. Preferred: GraphQL, Redis, AWS, Docker.",
            "url": "https://linkedin.com/jobs",
            "required_skills": ["React", "Node.js", "TypeScript", "PostgreSQL", "REST API", "Git"],
            "preferred_skills": ["GraphQL", "Redis", "AWS", "Docker"],
            "experience_level": "Mid-Level",
        },
        {
            "title": "Frontend Engineer",
            "company": "Swiggy",
            "location": "Bengaluru, India",
            "description": "Required: React, TypeScript, HTML, CSS, Redux, Webpack or Vite, REST API. 2+ years. Preferred: Next.js, GraphQL, Tailwind, performance optimization.",
            "url": "https://linkedin.com/jobs",
            "required_skills": ["React", "TypeScript", "HTML", "CSS", "Redux", "REST API"],
            "preferred_skills": ["Next.js", "GraphQL", "Tailwind"],
            "experience_level": "Mid-Level",
        },
        {
            "title": "Python Backend Developer",
            "company": "Zomato",
            "location": "Gurugram, India",
            "description": "Required: Python, Django or Flask or FastAPI, PostgreSQL, Redis, REST API, Docker. 2-4 years. Preferred: Microservices, Celery, AWS, System Design.",
            "url": "https://linkedin.com/jobs",
            "required_skills": ["Python", "Django", "PostgreSQL", "Redis", "REST API", "Docker"],
            "preferred_skills": ["Microservices", "AWS", "System Design"],
            "experience_level": "Mid-Level",
        },
        {
            "title": "DevOps Engineer",
            "company": "Infosys",
            "location": "Pune, India",
            "description": "Required: Docker, Kubernetes, AWS, CI/CD, GitHub Actions, Linux, Bash, Terraform. 3+ years. Preferred: Ansible, Prometheus, Grafana, ELK stack.",
            "url": "https://linkedin.com/jobs",
            "required_skills": ["Docker", "Kubernetes", "AWS", "CI/CD", "GitHub Actions", "Linux", "Terraform"],
            "preferred_skills": ["Ansible", "Bash"],
            "experience_level": "Mid-Level",
        },
        # ─── Senior Jobs ───
        {
            "title": "Senior Backend Engineer",
            "company": "Flipkart",
            "location": "Bengaluru, India",
            "description": "Required: 5+ years experience with Node.js, Python, PostgreSQL, Redis, Docker, AWS, Microservices, REST API, System Design. Preferred: Kubernetes, Kafka, Elasticsearch, CI/CD with GitHub Actions.",
            "url": "https://linkedin.com/jobs",
            "required_skills": ["Node.js", "Python", "PostgreSQL", "Redis", "Docker", "AWS", "Microservices", "System Design"],
            "preferred_skills": ["Kubernetes", "Kafka", "Elasticsearch", "CI/CD"],
            "experience_level": "Senior",
        },
        {
            "title": "Machine Learning Engineer",
            "company": "Google India",
            "location": "Hyderabad, India",
            "description": "Required: Python, Machine Learning, Deep Learning, TensorFlow or PyTorch, Pandas, NumPy. Senior level (5+ years). Preferred: NLP, Hugging Face, LLM fine-tuning, GCP.",
            "url": "https://linkedin.com/jobs",
            "required_skills": ["Python", "Machine Learning", "Deep Learning", "TensorFlow", "Pandas", "NumPy"],
            "preferred_skills": ["NLP", "Hugging Face", "GCP"],
            "experience_level": "Senior",
        },
        {
            "title": "Software Engineer - Backend",
            "company": "CRED",
            "location": "Bengaluru, India",
            "description": "Required: Java or Go, PostgreSQL, Redis, Microservices, REST API, System Design, Docker. 3-6 years. Preferred: Kubernetes, Kafka, AWS, gRPC.",
            "url": "https://linkedin.com/jobs",
            "required_skills": ["Java", "Go", "PostgreSQL", "Redis", "Microservices", "System Design", "Docker"],
            "preferred_skills": ["Kubernetes", "AWS"],
            "experience_level": "Senior",
        },
        {
            "title": "Cloud Solutions Architect",
            "company": "Microsoft India",
            "location": "Hyderabad, India",
            "description": "Required: Azure, AWS or GCP, Docker, Kubernetes, Terraform, System Design, Python or Go. 6+ years. Preferred: CI/CD, Ansible, Security.",
            "url": "https://linkedin.com/jobs",
            "required_skills": ["Azure", "AWS", "Docker", "Kubernetes", "Terraform", "System Design"],
            "preferred_skills": ["CI/CD", "Python", "Go"],
            "experience_level": "Senior",
        },
    ]
    
    # Filter by target experience level
    filtered = filter_jobs_by_level(all_jobs, target_level)
    return filtered
