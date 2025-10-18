import { JobPayload, LLMActionConfig, LLMProvider } from '@n8n-clone/types';
import { db } from '@n8n-clone/db';
import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import axios from 'axios';

export async function executeLLMAction(job: JobPayload): Promise<any> {
  const config = job.config as LLMActionConfig;

  if (!job.credentialId) {
    throw new Error('LLM credential not provided');
  }

  const credential = db.getCredential(job.credentialId);
  if (!credential) {
    throw new Error('LLM credential not found');
  }

  console.log(`🤖 Calling ${config.provider} LLM`);

  switch (config.provider) {
    case LLMProvider.ANTHROPIC:
      return executeAnthropicLLM(config, credential.data.apiKey);
    case LLMProvider.OPENAI:
      return executeOpenAILLM(config, credential.data.apiKey);
    case LLMProvider.GEMINI:
      return executeGeminiLLM(config, credential.data.apiKey);
    default:
      throw new Error(`Unknown LLM provider: ${config.provider}`);
  }
}

async function executeAnthropicLLM(
  config: LLMActionConfig,
  apiKey: string
): Promise<any> {
  const anthropic = new Anthropic({ apiKey });

  const response = await anthropic.messages.create({
    model: config.model || 'claude-3-5-sonnet-20241022',
    max_tokens: config.maxTokens || 1024,
    messages: [
      {
        role: 'user',
        content: config.prompt,
      },
    ],
  });

  const content = response.content[0];
  const text = content.type === 'text' ? content.text : '';

  return {
    success: true,
    provider: 'anthropic',
    model: response.model,
    response: text,
    usage: {
      inputTokens: response.usage.input_tokens,
      outputTokens: response.usage.output_tokens,
    },
  };
}

async function executeOpenAILLM(
  config: LLMActionConfig,
  apiKey: string
): Promise<any> {
  const openai = new OpenAI({ apiKey });

  const response = await openai.chat.completions.create({
    model: config.model || 'gpt-4-turbo-preview',
    messages: [
      {
        role: 'user',
        content: config.prompt,
      },
    ],
    temperature: config.temperature || 0.7,
    max_tokens: config.maxTokens || 1024,
  });

  return {
    success: true,
    provider: 'openai',
    model: response.model,
    response: response.choices[0].message.content,
    usage: {
      inputTokens: response.usage?.prompt_tokens,
      outputTokens: response.usage?.completion_tokens,
      totalTokens: response.usage?.total_tokens,
    },
  };
}

async function executeGeminiLLM(
  config: LLMActionConfig,
  apiKey: string
): Promise<any> {
  const model = config.model || 'gemini-pro';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const response = await axios.post(url, {
    contents: [
      {
        parts: [
          {
            text: config.prompt,
          },
        ],
      },
    ],
    generationConfig: {
      temperature: config.temperature || 0.7,
      maxOutputTokens: config.maxTokens || 1024,
    },
  });

  const text = response.data.candidates[0].content.parts[0].text;

  return {
    success: true,
    provider: 'gemini',
    model,
    response: text,
    usage: response.data.usageMetadata,
  };
}
