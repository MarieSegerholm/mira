import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  // Get user ID from localStorage for API requests
  const backendUser = localStorage.getItem('mira_backend_user');
  const userId = backendUser ? JSON.parse(backendUser).id : null;
  
  const headers: Record<string, string> = {
    ...(data ? { "Content-Type": "application/json" } : {}),
    ...(userId ? { "x-user-id": userId } : {})
  };

  const res = await fetch(url, {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    // Get user ID from localStorage for query requests
    const backendUser = localStorage.getItem('mira_backend_user');
    const userId = backendUser ? JSON.parse(backendUser).id : null;
    
    const headers: Record<string, string> = {
      ...(userId ? { "x-user-id": userId } : {})
    };

    const res = await fetch(queryKey.join("/") as string, {
      headers,
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes - balance between freshness and performance
      gcTime: 10 * 60 * 1000, // 10 minutes - keep in cache longer
      retry: (failureCount, error: any) => {
        // Don't retry auth errors or client errors
        if (error?.message?.includes('401') || error?.message?.includes('403')) return false;
        if (error?.message?.includes('400')) return false;
        return failureCount < 2; // Retry up to 2 times for network issues
      },
    },
    mutations: {
      retry: false,
    },
  },
});
