# scripts/seed_jobs.py
from datetime import datetime
from app.database import SessionLocal
from app.models import Job, JobKeyword, JobKeywordMapping


def main():
    db = SessionLocal()
    try:
        # Get some keywords
        keywords = db.query(JobKeyword).all()
        if not keywords:
            print("No keywords found. Run seed_keywords first.")
            return

        # Simple demo jobs
        demo_jobs = [
            {
                "job_id": "JOB-1001",
                "title": "Python backend developer needed",
                "desc": "Looking for an experienced Python backend dev with FastAPI.",
                "url": "https://upwork.com/job/1001",
                "keywords": ["python"],
            },
            {
                "job_id": "JOB-1002",
                "title": "React frontend SPA project",
                "desc": "Single page application in React with TypeScript.",
                "url": "https://upwork.com/job/1002",
                "keywords": ["react"],
            },
            {
                "job_id": "JOB-1003",
                "title": "Blockchain dashboard UI",
                "desc": "Dashboard for blockchain analytics in React/Node.",
                "url": "https://upwork.com/job/1003",
                "keywords": ["blockchain", "react"],
            },
        ]

        kw_by_name = {k.keyword: k for k in keywords}

        for job in demo_jobs:
            existing = db.query(Job).filter(Job.job_id == job["job_id"]).first()
            if existing:
                print(f"Job {job['job_id']} already exists")
                continue

            j = Job(
                job_id=job["job_id"],
                job_title=job["title"],
                job_description=job["desc"],
                job_url=job["url"],
                scraped_at=datetime.utcnow(),
            )
            db.add(j)
            db.commit()
            db.refresh(j)
            print(f"Created job {j.job_id}")

            # Map to keywords
            for kw_name in job["keywords"]:
                kw_obj = kw_by_name.get(kw_name)
                if not kw_obj:
                    continue
                mapping = JobKeywordMapping(
                    job_id=j.job_id,
                    keyword_id=kw_obj.keyword_id,
                )
                db.add(mapping)
            db.commit()
            print(f"Mapped {j.job_id} to keywords {job['keywords']}")

    finally:
        db.close()


if __name__ == "__main__":
    main()
