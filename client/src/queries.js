import { useCallback } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import api from './api.js';
import { queryClient } from './queryClient.js';
import { currentMonth } from './format.js';

/** All cache keys in one place */
export const keys = {
    dashboard: (month) => ['dashboard', month],
    expenses: (query) => ['expenses', query],
    categories: ['categories'],
};

const dashboardQuery = (month) => ({
    queryKey: keys.dashboard(month),
    queryFn: ({ signal }) => api.get('/dashboard', { params: { month }, signal }).then((r) => r.data),
});

const expensesQuery = (query) => ({
    queryKey: keys.expenses(query),
    queryFn: ({ signal }) => api.get(`/expenses?${query}`, { signal }).then((r) => r.data),
});

const categoriesQuery = () => ({
    queryKey: keys.categories,
    queryFn: ({ signal }) => api.get('/categories', { signal }).then((r) => r.data.data),
});

export const useDashboard = (month) => useQuery(dashboardQuery(month));

/** `query` is the URL query string (filters + page). While a new page/filter loads, the previous rows stay on screen. */
export const useExpenses = (query) => useQuery({ ...expensesQuery(query), placeholderData: keepPreviousData });

export const useCategories = () => useQuery(categoriesQuery());

/**
 * Warm the cache for the other pages once the app is idle, so their first visit
 * shows data straight away instead of skeletons. Already-cached data is skipped.
 */
export function prefetchAppData() {
    const options = { staleTime: 60_000 };
    queryClient.prefetchQuery({ ...expensesQuery(''), ...options });
    queryClient.prefetchQuery({ ...categoriesQuery(), ...options });
}

/**
 * Start loading a page's data before it is opened (e.g. when its menu link is hovered).
 * Fresh data (under 10 s old) is not fetched again.
 */
export function usePrefetchPage() {
    const queryClient = useQueryClient();
    return useCallback((path) => {
        const options = { staleTime: 10_000 };
        if (path === '/dashboard') queryClient.prefetchQuery({ ...dashboardQuery(currentMonth()), ...options });
        if (path === '/expenses') queryClient.prefetchQuery({ ...expensesQuery(''), ...options });
        if (path === '/expenses' || path === '/categories') queryClient.prefetchQuery({ ...categoriesQuery(), ...options });
    }, [queryClient]);
}

/**
 * After a change, mark the affected data as out of date. Whatever is on screen
 * refetches in the background right away; other pages refetch when next opened.
 */
export function useInvalidate() {
    const queryClient = useQueryClient();
    return useCallback(
        (...groups) => Promise.all(
            (groups.length ? groups : ['dashboard', 'expenses', 'categories'])
                .map((group) => queryClient.invalidateQueries({ queryKey: [group] })),
        ),
        [queryClient],
    );
}
