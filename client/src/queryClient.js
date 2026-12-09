import { QueryClient } from '@tanstack/react-query';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';

/**
 * Stale-while-revalidate cache for API data.
 *  - First visit to a page: nothing cached yet, so the page shows a skeleton.
 *  - Later visits: cached data shows instantly while it is fetched again in the
 *    background. Only the parts that changed are swapped in (structural sharing),
 *    so unchanged rows and charts don't re-render.
 */
export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 0, // always re-check with the API when a page opens...
            gcTime: 24 * 60 * 60 * 1000, // ...but keep showing cached data for up to a day meanwhile
            refetchOnWindowFocus: true, // and re-check when the user comes back to the tab
            // Don't retry errors like 401/403/422 that won't change on a retry
            retry: (failureCount, error) => !error.response || error.response.status >= 500 ? failureCount < 2 : false,
        },
    },
});

/** Saves the cache to localStorage so even a full page reload is instant */
export const persister = createSyncStoragePersister({
    storage: window.localStorage,
    key: 'expense-tracker-cache',
    throttleTime: 1000,
});

export const PERSIST_OPTIONS = {
    persister,
    maxAge: 24 * 60 * 60 * 1000,
    buster: 'v1', // bump to throw away every saved cache after an API change
};

/** Forget every cached response (on logout, or when another user logs in) */
export function clearCache() {
    queryClient.clear();
    persister.removeClient();
}
