import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import api, { errorMessage } from '../api.js';
import { formatMoney, plural } from '../format.js';
import ExpenseTable from '../components/ExpenseTable.jsx';
import Pagination from '../components/Pagination.jsx';

const FILTERS = ['month', 'category_id', 'search'];

/** Current filters from the URL, without empty values */
const filtersFrom = (searchParams) =>
    Object.fromEntries(FILTERS.map((key) => [key, searchParams.get(key) ?? '']).filter(([, value]) => value !== ''));

export default function Expenses() {
    const { flash } = useOutletContext();
    const [searchParams, setSearchParams] = useSearchParams();
    const filters = filtersFrom(searchParams);
    const page = searchParams.get('page') ?? '1';
    const query = searchParams.toString();

    const [form, setForm] = useState({ month: '', category_id: '', search: '', ...filters });
    const [categories, setCategories] = useState([]);
    const [result, setResult] = useState(null);
    const [exporting, setExporting] = useState(false);

    const load = useCallback(() => {
        api.get(`/expenses?${query}`).then(({ data }) => setResult(data));
    }, [query]);

    useEffect(() => {
        load();
    }, [load]);

    useEffect(() => {
        api.get('/categories').then(({ data }) => setCategories(data.data));
    }, []);

    // Keep the filter form in step with the URL (e.g. after back/forward)
    useEffect(() => {
        setForm({ month: '', category_id: '', search: '', ...filtersFrom(new URLSearchParams(query)) });
    }, [query]);

    const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

    const applyFilters = (event) => {
        event.preventDefault();
        setSearchParams(Object.fromEntries(Object.entries(form).filter(([, value]) => value !== '')));
    };

    const goToPage = (number) => setSearchParams({ ...filters, page: String(number) });

    /** The CSV needs the auth token, so download it with axios rather than a plain link */
    const exportCsv = async () => {
        setExporting(true);
        try {
            const response = await api.get('/expenses/export', { params: filters, responseType: 'blob' });
            const name = /filename="?([^"]+)"?/.exec(response.headers['content-disposition'] ?? '')?.[1] ?? 'expenses.csv';
            const url = URL.createObjectURL(response.data);
            const link = Object.assign(document.createElement('a'), { href: url, download: name });
            link.click();
            URL.revokeObjectURL(url);
        } catch (error) {
            window.alert(errorMessage(error));
        } finally {
            setExporting(false);
        }
    };

    const total = result?.meta.total ?? 0;

    return (
        <>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h1 className="h4 mb-0">Expenses</h1>
                <div className="d-flex gap-2">
                    <button className="btn btn-outline-secondary" onClick={exportCsv} disabled={exporting}>
                        <i className="bi bi-download" /> Export CSV
                    </button>
                    <Link to="/expenses/create" className="btn btn-primary"><i className="bi bi-plus-lg" /> Add expense</Link>
                </div>
            </div>

            <form onSubmit={applyFilters} className="card card-body shadow-sm mb-3">
                <div className="row g-2 align-items-end">
                    <div className="col-md-3">
                        <label className="form-label small" htmlFor="month">Month</label>
                        <input type="month" id="month" name="month" value={form.month} onChange={change} className="form-control" />
                    </div>
                    <div className="col-md-3">
                        <label className="form-label small" htmlFor="category_id">Category</label>
                        <select id="category_id" name="category_id" value={form.category_id} onChange={change} className="form-select">
                            <option value="">All categories</option>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>{category.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="col-md-4">
                        <label className="form-label small" htmlFor="search">Search</label>
                        <input id="search" name="search" value={form.search} onChange={change} className="form-control" placeholder="e.g. Tesco" />
                    </div>
                    <div className="col-md-2 d-flex gap-2">
                        <button className="btn btn-primary w-100">Filter</button>
                        <button type="button" className="btn btn-outline-secondary" title="Clear" onClick={() => setSearchParams({})}>
                            <i className="bi bi-x-lg" />
                        </button>
                    </div>
                </div>
            </form>

            <div className="card shadow-sm">
                <div className="card-body">
                    {!result ? (
                        <div className="text-center py-4"><div className="spinner-border text-primary" /></div>
                    ) : (
                        <>
                            <p className="text-muted mb-2">
                                Total: <strong className="text-dark">{formatMoney(result.filtered_total)}</strong> ({plural(total, 'expense')})
                            </p>
                            <ExpenseTable
                                expenses={result.data}
                                onDeleted={() => {
                                    flash('Expense deleted.');
                                    // If that was the last row on this page, step back a page
                                    if (result.data.length === 1 && Number(page) > 1) goToPage(Number(page) - 1);
                                    else load();
                                }}
                            />
                            <div className="mt-3">
                                <Pagination current={result.meta.current_page} last={result.meta.last_page} onChange={goToPage} />
                            </div>
                        </>
                    )}
                </div>
            </div>
        </>
    );
}
