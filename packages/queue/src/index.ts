import { JobPayload } from '@n8n-clone/types';
import { EventEmitter } from 'events';

// In-memory job queue using EventEmitter
class InMemoryQueue extends EventEmitter {
  private jobs: Map<string, JobPayload> = new Map();

  
  async addJob(job: JobPayload): Promise<void> {
    const jobId = `${job.executionId}-${job.nodeId}`;
    this.jobs.set(jobId, job);
    this.emit('job', job);
  }

  onJob(handler: (job: JobPayload) => Promise<void>): void {
    this.on('job', async (job: JobPayload) => {
      try {
        await handler(job);
        const jobId = `${job.executionId}-${job.nodeId}`;
        this.jobs.delete(jobId);
      } catch (error) {
        console.error('Job processing error:', error);
      }
    });
  }

  getJobCount(): number {
    return this.jobs.size;
  }
}

export const jobQueue = new InMemoryQueue();
