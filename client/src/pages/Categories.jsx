import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import api, { errorMessage, validationErrors } from '../api.js';
import { formatMoney, plural } from '../format.js';

export default function Categories() {
    const { flash } = useOutletContext();
    const [categories, setCategories] = useState(null);
    const [name, setName] = useState('');
    const [error, setError] = useState(null);

    const load = () => api.get('/categories').then(({ data }) => setCategories(data.data));

    useEffect(() => {
        load();
    }, []);

    const add = async (event) => {
        event.preventDefault();
        setError(null);
        try {
            await api.post('/categories', { name });
            setName('');
            flash('Category added.');
            load();
        } catch (err) {
            setError(validationErrors(err).name ?? errorMessage(err));
        }
    };

    const remove = async (category) => {
        if (!window.confirm('Delete this category? Its expenses will become Uncategorised.')) return;
        try {
            await api.delete(`/categories/${category.id}`);
            flash('Category deleted.');
            load();
        } catch (err) {
            window.alert(errorMessage(err));
        }
    };

    return (
        <div className="row justify-content-center">
            <div className="col-lg-8">
                <h1 className="h4 mb-3">Categories</h1>

                <form onSubmit={add} className="card card-body shadow-sm mb-3">
                    <div className="input-group has-validation">
                        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={50} required
                               placeholder="New category name" className={`form-control${error ? ' is-invalid' : ''}`} />
                        <button className="btn btn-primary"><i className="bi bi-plus-lg" /> Add</button>
                        {error && <div className="invalid-feedback">{error}</div>}
                    </div>
                </form>

                <div className="card shadow-sm">
                    <ul className="list-group list-group-flush">
                        {categories === null && <li className="list-group-item text-muted">Loading...</li>}
                        {categories?.length === 0 && <li className="list-group-item text-muted">No categories yet.</li>}
                        {categories?.map((category) => (
                            <li key={category.id} className="list-group-item d-flex justify-content-between align-items-center">
                                <div>
                                    <Link to={`/expenses?category_id=${category.id}`} className="fw-semibold text-decoration-none">
                                        {category.name}
                                    </Link>
                                    <div className="small text-muted">
                                        {plural(category.expenses_count, 'expense')} · {formatMoney(category.expenses_total)} total
                                    </div>
                                </div>
                                <button className="btn btn-sm btn-outline-danger" onClick={() => remove(category)} title="Delete">
                                    <i className="bi bi-trash" />
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}
