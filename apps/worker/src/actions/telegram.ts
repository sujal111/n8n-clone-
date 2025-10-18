import axios from 'axios';
import { JobPayload, TelegramActionConfig } from '@n8n-clone/types';
import { db } from '@n8n-clone/db';

export async function executeTelegramAction(job: JobPayload): Promise<any> {
  const config = job.config as TelegramActionConfig;

  if (!job.credentialId) {
    throw new Error('Telegram credential not provided');
  }

  const credential = db.getCredential(job.credentialId);
  if (!credential) {
    throw new Error('Telegram credential not found');
  }

  const botToken = credential.data.botToken;
  if (!botToken) {
    throw new Error('Bot token not found in credential');
  }

  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;

  const payload = {
    chat_id: config.chatId,
    text: config.message,
    parse_mode: config.parseMode || undefined,
  };

  console.log(`📱 Sending Telegram message to chat ${config.chatId}`);

  const response = await axios.post(url, payload);

  return {
    success: true,
    messageId: response.data.result.message_id,
    chatId: config.chatId,
  };
}
