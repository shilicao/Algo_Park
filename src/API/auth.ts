export type AccountUser = {
  id: number;
  username: string;
  email: string;
};

// Change this address through Vite's environment settings when deploying.
const apiUrl = (import.meta.env.VITE_API_URL ?? "http://localhost:3001").replace(/\/+$/, "");

async function request(path: string, options: RequestInit = {}): Promise<Response> {
  try {
    return await fetch(`${apiUrl}/api/auth${path}`, {
      ...options,
      // Let the browser receive and send the HttpOnly session cookie.
      credentials: "include",
    });
  } catch (error) {
    if (options.signal?.aborted) throw error;
    throw new Error("Unable to reach the server. Please try again shortly.", { cause: error });
  }
}

async function readResponse<T>(response: Response): Promise<T> {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message ?? "The request could not be completed.");
  }

  return data as T;
}

export async function getCurrentUser(signal?: AbortSignal): Promise<AccountUser | null> {
  const response = await request("/me", { signal });
  // A guest has no session. This is an expected response.
  if (response.status === 401) return null;
  const data = await readResponse<{ user: AccountUser }>(response);
  return data.user;
}

export async function signIn(email: string, password: string): Promise<AccountUser> {
  const response = await request("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await readResponse<{ user: AccountUser }>(response);
  return data.user;
}

export async function register(username: string, email: string, password: string): Promise<void> {
  const response = await request("/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, email, password }),
  });
  await readResponse(response);
}

export async function signOut(): Promise<void> {
  const response = await request("/logout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  await readResponse(response);
}
