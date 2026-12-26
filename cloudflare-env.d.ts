// The Cloudflare bindings in wrangler.jsonc, plus secrets. Only the parts this project uses are described.
interface D1Result<T> { results: T[]; meta: { changes: number } }
interface D1Statement {
  bind(...values: (string | number | null)[]): D1Statement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<D1Result<T>>;
  run(): Promise<D1Result<unknown>>;
}
interface CloudflareEnv {
  DB: { prepare(sql: string): D1Statement; batch<T>(statements: D1Statement[]): Promise<D1Result<T>[]> };
  PHOTOS: {
    get(key: string): Promise<{ body: ReadableStream; size: number } | null>;
    put(key: string, data: Uint8Array, options: { httpMetadata: { contentType: string } }): Promise<unknown>;
    delete(keys: string[]): Promise<void>;
  };
  /** The site's address, without a slash at the end. */
  SITE_URL: string;
  ADMIN_KEY?: string;
  BETTER_AUTH_SECRET?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  /** The Gmail account that sends welcome emails, and its app password. */
  GMAIL_ADDRESS?: string;
  GMAIL_APP_PASSWORD?: string;
}
declare module "cloudflare:sockets" {
  export function connect(address: { hostname: string; port: number }, options: { secureTransport: "on"; allowHalfOpen: boolean }): { readable: ReadableStream<Uint8Array>; writable: WritableStream<Uint8Array>; close(): Promise<void> };
}
