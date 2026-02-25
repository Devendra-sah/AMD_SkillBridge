import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional

from analyzer import analyze_repo
from nlp_extractor import extract_skills
from skill_gap import analyze_skill_gap
from scraper import scrape_linkedin_jobs

app = FastAPI(title="SkillBridge AI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Models ────────────────────────────────────────────────────────────────────

class RepoAnalyzeRequest(BaseModel):
    repo_full_name: str
    token: str = ""

class SkillExtractRequest(BaseModel):
    description: str

class SkillGapRequest(BaseModel):
    user_skills: List[str]
    required_skills: List[str]
    preferred_skills: Optional[List[str]] = []
    job_title: Optional[str] = ""

class ScrapeJobsRequest(BaseModel):
    search_term: str = "software engineer"
    location: str = "India"
    results_wanted: int = 10

# ─── Endpoints ─────────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"message": "SkillBridge AI Service is running 🚀"}

@app.post("/analyze-repo")
def analyze_repo_endpoint(req: RepoAnalyzeRequest):
    try:
        result = analyze_repo(req.repo_full_name, req.token)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/extract-skills")
def extract_skills_endpoint(req: SkillExtractRequest):
    try:
        result = extract_skills(req.description)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/skill-gap")
def skill_gap_endpoint(req: SkillGapRequest):
    try:
        result = analyze_skill_gap(
            req.user_skills,
            req.required_skills,
            req.preferred_skills,
            req.job_title,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/scrape-jobs")
def scrape_jobs_endpoint(req: ScrapeJobsRequest):
    try:
        jobs = scrape_linkedin_jobs(req.search_term, req.location, req.results_wanted)
        return {"jobs": jobs, "count": len(jobs)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
