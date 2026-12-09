import { lazy } from 'react';
import { prefetchAppData } from '../queries.js';

/**
 * Each page is its own code chunk. `preload` starts downloading a page before it is
 * opened, so switching pages never waits for code.
 */
const loaders = {
    login: () => import('./Login.jsx'),
    register: () => import('./Register.jsx'),
    dashboard: () => import('./Dashboard.jsx'),
    expenses: () => import('./Expenses.jsx'),
    categories: () => import('./Categories.jsx'),
    profile: () => import('./Profile.jsx'),
    notFound: () => import('./NotFound.jsx'),
};

export const pages = Object.fromEntries(Object.entries(loaders).map(([name, load]) => [name, lazy(load)]));

/** Once the browser is idle, download the other pages' code and data in the background */
export function preloadAppPages() {
    const run = () => {
        ['dashboard', 'expenses', 'categories', 'profile'].forEach((name) => loaders[name]());
        prefetchAppData();
    };
    if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 2000 });
    else setTimeout(run, 1000);
}
