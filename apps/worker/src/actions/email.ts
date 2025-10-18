import axios from 'axios';
import { JobPayload, EmailActionConfig } from '@n8n-clone/types';
import { db } from '@n8n-clone/db';

export async function executeEmailAction(job: JobPayload): Promise<any> {
  const config = job.config as EmailActionConfig;

  if (!job.credentialId) {
    throw new Error('Email credential not provided');
  }

  const credential = db.getCredential(job.credentialId);
  if (!credential) {
    throw new Error('Email credential not found');
  }

  const apiKey = credential.data.apiKey;
  if (!apiKey) {
    throw new Error('API key not found in credential');
  }

  const url = 'https://api.resend.com/emails';

  const payload = {
    from: config.from || credential.data.fromEmail || 'onboarding@resend.dev',
    to: config.to,
    subject: config.subject,
    html: config.html,
  };

  console.log(`📧 Sending email to ${config.to}`);

  const response = await axios.post(url, payload, {
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
  });

  return {
    success: true,
    emailId: response.data.id,
    to: config.to,
  };
}
