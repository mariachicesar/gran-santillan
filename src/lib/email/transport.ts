import type { ReactElement } from 'react';
import { render } from '@react-email/render';

export type EmailMessage = { to: string[]; subject: string; react: ReactElement };

export interface EmailTransport {
  send(m: EmailMessage): Promise<void>;
}

export type SentEmail = { to: string[]; subject: string; html: string };

/** Keeps rendered emails in memory (tests and e2e with EMAIL_TRANSPORT=memory). */
export function memoryTransport(): EmailTransport & { sent: SentEmail[] } {
  const sent: SentEmail[] = [];
  return {
    sent,
    async send(m) {
      sent.push({ to: m.to, subject: m.subject, html: await render(m.react) });
    },
  };
}

export function resendTransport(): EmailTransport {
  return {
    async send(m) {
      const { Resend } = await import('resend');
      const resend = new Resend(process.env.RESEND_API_KEY);
      const { error } = await resend.emails.send({
        from: process.env.EMAIL_FROM ?? 'El Gran Santillán <onboarding@resend.dev>',
        to: m.to,
        subject: m.subject,
        react: m.react,
      });
      if (error) throw new Error(`Resend: ${error.message}`);
    },
  };
}

const globalMemory = globalThis as unknown as { __gsMemoryTransport?: ReturnType<typeof memoryTransport> };

export function getTransport(): EmailTransport {
  if (process.env.EMAIL_TRANSPORT === 'memory') {
    return (globalMemory.__gsMemoryTransport ??= memoryTransport());
  }
  return resendTransport();
}
