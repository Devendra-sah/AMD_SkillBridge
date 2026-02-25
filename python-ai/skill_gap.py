"""
Skill Gap Analyzer
Computes match score, missing skills, and generates a learning roadmap.
"""

ROADMAP_DATA = {
    "Docker": {
        "steps": [
            "Understand containerization concepts and Docker architecture",
            "Install Docker Desktop, create your first Dockerfile",
            "Learn Docker Compose for multi-container apps",
            "Build and push images to Docker Hub",
        ],
        "weeks": 2,
        "resources": ["docs.docker.com", "Docker Mastery - Udemy"],
    },
    "Kubernetes": {
        "steps": [
            "Understand Pods, Deployments, Services, and Ingress",
            "Set up a local cluster with Minikube or Kind",
            "Deploy a containerized app end-to-end",
            "Learn Helm charts and ConfigMaps",
        ],
        "weeks": 3,
        "resources": ["kubernetes.io/docs", "KodeKloud - Kubernetes"],
    },
    "AWS": {
        "steps": [
            "Get AWS Free Tier account, learn IAM and S3",
            "Deploy apps on EC2, learn VPC basics",
            "Use RDS for managed PostgreSQL",
            "Explore Lambda (serverless) and API Gateway",
        ],
        "weeks": 4,
        "resources": ["AWS Skill Builder (free)", "acloudguru.com"],
    },
    "GCP": {
        "steps": ["Set up GCP project", "Learn Cloud Run and Cloud Functions", "Use BigQuery for analytics", "Explore Vertex AI"],
        "weeks": 3,
        "resources": ["cloud.google.com/learn", "Google Cloud Skills Boost"],
    },
    "Azure": {
        "steps": ["Create Azure free account", "Learn Azure App Service", "Use Azure SQL Database", "Explore Azure DevOps"],
        "weeks": 3,
        "resources": ["learn.microsoft.com", "AZ-900 certification prep"],
    },
    "CI/CD": {
        "steps": [
            "Understand CI/CD pipelines and their benefits",
            "Set up GitHub Actions for automated testing",
            "Add build and deployment stages",
            "Configure environment secrets and notifications",
        ],
        "weeks": 1,
        "resources": ["docs.github.com/actions", "GitHub Actions Bootcamp"],
    },
    "GitHub Actions": {
        "steps": ["Learn workflow YAML syntax", "Create a CI pipeline for Node.js/Python", "Add deployment to AWS or Vercel", "Use reusable workflows"],
        "weeks": 1,
        "resources": ["docs.github.com/actions"],
    },
    "TypeScript": {
        "steps": ["Learn types, interfaces, and generics", "Convert a JS project to TS", "Use TS with React", "Explore advanced patterns"],
        "weeks": 2,
        "resources": ["typescriptlang.org/docs", "Matt Pocock's Total TypeScript"],
    },
    "GraphQL": {
        "steps": ["Understand queries, mutations, and subscriptions", "Build a GraphQL API with Apollo Server", "Use Apollo Client on the frontend"],
        "weeks": 2,
        "resources": ["graphql.org/learn", "The Guild tutorials"],
    },
    "PostgreSQL": {
        "steps": ["Install and connect to PostgreSQL", "Write CRUD queries, joins, and indexes", "Use transactions and stored procedures", "Learn query optimization with EXPLAIN"],
        "weeks": 2,
        "resources": ["postgresql.org/docs", "pgexercises.com"],
    },
    "MongoDB": {
        "steps": ["Understand document model vs SQL", "CRUD with Mongoose or native driver", "Aggregation pipelines", "Indexing and performance"],
        "weeks": 1,
        "resources": ["university.mongodb.com (free)"],
    },
    "Redis": {
        "steps": ["Learn Redis data structures (strings, hashes, lists)", "Implement caching in Node.js", "Use Redis for session storage", "Pub/Sub messaging"],
        "weeks": 1,
        "resources": ["redis.io/docs", "Redis University (free)"],
    },
    "React": {
        "steps": ["Learn JSX, props, state, and hooks", "Build a CRUD app with React", "State management with Redux or Zustand", "Performance optimization"],
        "weeks": 3,
        "resources": ["react.dev", "Scrimba React course (free)"],
    },
    "Next.js": {
        "steps": ["Understand SSR vs SSG vs ISR", "Build a full-stack Next.js app", "API routes and middleware", "Deploy on Vercel"],
        "weeks": 2,
        "resources": ["nextjs.org/learn"],
    },
    "Node.js": {
        "steps": ["Event loop, async/await basics", "Build a REST API with Express", "File system and streams", "Authentication with JWT"],
        "weeks": 2,
        "resources": ["nodejs.org/docs", "The Odin Project"],
    },
    "Python": {
        "steps": ["Core syntax, data structures, OOP", "File I/O and error handling", "Build a REST API with FastAPI", "Testing with pytest"],
        "weeks": 3,
        "resources": ["python.org/doc", "Real Python"],
    },
    "Machine Learning": {
        "steps": ["Linear/logistic regression fundamentals", "Scikit-learn for classification/regression", "Model evaluation and tuning", "Build an end-to-end ML project"],
        "weeks": 6,
        "resources": ["fast.ai (free)", "Andrew Ng's ML Specialization - Coursera"],
    },
    "Deep Learning": {
        "steps": ["Neural network fundamentals", "CNNs for image tasks", "RNNs and Transformers", "PyTorch project end-to-end"],
        "weeks": 8,
        "resources": ["fast.ai Part 2", "d2l.ai (free textbook)"],
    },
    "System Design": {
        "steps": ["Learn CAP theorem, load balancing, caching", "Design URL shortener and Twitter clone", "Database sharding and replication", "Practice on Grokking System Design"],
        "weeks": 4,
        "resources": ["systemdesignprimer.com", "ByteByteGo newsletter"],
    },
    "Microservices": {
        "steps": ["Understand service decomposition", "Inter-service communication (REST, gRPC)", "API Gateway pattern", "Event-driven with RabbitMQ or Kafka"],
        "weeks": 3,
        "resources": ["microservices.io patterns"],
    },
    "Go": {
        "steps": ["Goroutines and channels", "Build a REST API in Go", "Error handling and interfaces", "Testing in Go"],
        "weeks": 3,
        "resources": ["go.dev/tour", "Learn Go with Tests"],
    },
    "Rust": {
        "steps": ["Ownership and borrowing", "Structs, enums, pattern matching", "Build a CLI tool", "Concurrency with async/await"],
        "weeks": 5,
        "resources": ["doc.rust-lang.org/book"],
    },
}

DEFAULT_ROADMAP = {
    "steps": ["Research official documentation", "Complete a beginner tutorial", "Build a small project using this skill"],
    "weeks": 2,
    "resources": ["Official docs", "YouTube tutorials", "freeCodeCamp"],
}


def analyze_skill_gap(user_skills: list, required_skills: list, preferred_skills: list = None, job_title: str = "") -> dict:
    if preferred_skills is None:
        preferred_skills = []

    user_skills_lower = [s.lower() for s in user_skills]
    required_lower = [s.lower() for s in required_skills]

    # Find matches and misses
    matched_skills = [s for s in required_skills if s.lower() in user_skills_lower]
    missing_skills = [s for s in required_skills if s.lower() not in user_skills_lower]
    preferred_missing = [s for s in preferred_skills if s.lower() not in user_skills_lower]

    # Match score
    if required_skills:
        match_score = round((len(matched_skills) / len(required_skills)) * 100, 1)
    else:
        match_score = 100.0

    # Build roadmap for missing skills
    roadmap = []
    total_weeks = 0
    step_num = 1

    for skill in missing_skills[:6]:  # Focus on top 6 missing
        skill_data = ROADMAP_DATA.get(skill, DEFAULT_ROADMAP)
        roadmap.append({
            "step": step_num,
            "skill": skill,
            "steps": skill_data["steps"],
            "estimated_weeks": skill_data["weeks"],
            "resources": skill_data["resources"],
            "priority": "required",
        })
        total_weeks += skill_data["weeks"]
        step_num += 1

    for skill in preferred_missing[:3]:  # Top 3 preferred
        skill_data = ROADMAP_DATA.get(skill, DEFAULT_ROADMAP)
        roadmap.append({
            "step": step_num,
            "skill": skill,
            "steps": skill_data["steps"],
            "estimated_weeks": skill_data["weeks"],
            "resources": skill_data["resources"],
            "priority": "preferred",
        })
        total_weeks += skill_data["weeks"]
        step_num += 1

    return {
        "match_score": match_score,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "preferred_missing": preferred_missing,
        "roadmap": roadmap,
        "estimated_weeks": total_weeks,
        "job_title": job_title,
    }
