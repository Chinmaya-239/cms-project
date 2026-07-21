const SERVER_API_URL = process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Thin wrapper around fetch for use in Server Components. Kept separate from
// the RTK Query client (apiSlice.ts) because RTK Query is designed for
// client-side cache/mutation management, while public pages are rendered on
// the server for better SEO and do not need that cache layer.
export async function serverFetch<T>(path: string, revalidate = 30): Promise<T | null> {
  try {
    const res = await fetch(`${SERVER_API_URL}${path}`, { next: { revalidate } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
