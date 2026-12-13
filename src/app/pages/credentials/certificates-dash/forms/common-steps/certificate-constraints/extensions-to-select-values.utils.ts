// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=truenas-webui
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
/**
 * Given an object, returns boolean keys that are true.
 * E.g. {
 *  digital_signature: true;
 *  content_commitment: false;
 * }
 * becomes
 * ['digital_signature']
 */
export function extensionsToSelectValues(extensions: Record<string, boolean>): string[] {
  return Object.entries(extensions)
    .filter(([, value]) => value)
    .map(([key]) => key);
}
