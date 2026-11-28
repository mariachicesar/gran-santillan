import 'server-only';
import { headers } from 'next/headers';
import { checkBotId } from 'botid/server';
import { hashIp } from './rate-limit';

export async function clientIpHash(): Promise<string> {
  const h = await headers();
  const ip = h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? '0.0.0.0';
  return hashIp(ip);
}

/** BotID only works on Vercel; locally (dev, e2e) it is skipped. */
export async function isBot(): Promise<boolean> {
  if (process.env.VERCEL !== '1') return false;
  const verdict = await checkBotId();
  return verdict.isBot;
}
