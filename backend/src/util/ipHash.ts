import { createHash } from 'node:crypto';
import type { IncomingHttpHeaders } from 'node:http';

/**
 * One-way hash of a client IP for audit correlation without storing raw IPs.
 * Optional salt (AUDIT_IP_SALT) reduces rainbow-table risk across deployments.
 */
export function hashClientIp(ip: string | undefined, salt: string | undefined): string | undefined {
  if (!ip || ip.trim() === '') return undefined;
  const normalized = ip.trim().toLowerCase();
  const h = createHash('sha256');
  h.update(salt ?? 'e-call-audit-ip');
  h.update('|');
  h.update(normalized);
  return h.digest('hex').slice(0, 32);
}

type HandshakeLike = {
  address?: string;
  headers: IncomingHttpHeaders;
};

/**
 * Remote address for Socket.IO handshake. With TRUST_PROXY, uses the last X-Forwarded-For entry
 * (the one added by our own proxy), matching Express's 'trust proxy' = 1.
 */
export function clientIpFromHandshake(handshake: HandshakeLike, trustProxy: boolean): string | undefined {
  const xff = handshake.headers['x-forwarded-for'];
  if (trustProxy && xff) {
    const raw = Array.isArray(xff) ? xff.join(',') : xff;
    const last = raw.split(',').at(-1)?.trim();
    if (last) return last;
  }
  return handshake.address;
}
