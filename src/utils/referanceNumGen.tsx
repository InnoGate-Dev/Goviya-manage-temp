export function generateReferenceNumber(): string {
  return crypto.randomUUID().replace(/-/g, "").substring(0, 10).toUpperCase();
}
