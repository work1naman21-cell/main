// src/types/job.ts

import { JobStatusValue } from '../components/constants/jobStatus';

export interface Job {
  job_id: string;
  job_title: string;
  job_description: string;
  job_url: string;
  scraped_at: string;
  status: JobStatusValue | null;
  reason: string | null;
  keywords: string[];
}

export interface JobListResponse {
  jobs: Job[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface JobStatsResponse {
  total: number;
  applied: number;
  pending: number;
}
