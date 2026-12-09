import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage, validationErrors } from '../api.js';
import { today } from '../format.js';

const EMPTY = { title: '', amount: '', spent_on: today(), category_id: '', notes: '' };

/** Add/edit form. onSubmit(payload) must return a promise; its validation errors are shown on the fields. */
export default function ExpenseForm({ initial, onSubmit }) {
    const [values, setValues] = useState({ ...EMPTY, ...initial });
    const [categories, setCategories] = useState([]);
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [failure, setFailure] = useState(null);

    useEffect(() => {
        api.get('/categories').then(({ data }) => setCategories(data.data));
    }, []);

    const change = (event) => setValues({ ...values, [event.target.name]: event.target.value });

    const submit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setErrors({});
        setFailure(null);
        try {
            await onSubmit({
                ...values,
                category_id: values.category_id === '' ? null : Number(values.category_id),
                notes: values.notes || null,
            });
        } catch (error) {
            const fieldErrors = validationErrors(error);
            setErrors(fieldErrors);
            if (Object.keys(fieldErrors).length === 0) setFailure(errorMessage(error));
            setSaving(false);
        }
    };

    const field = (name) => `form-control${errors[name] ? ' is-invalid' : ''}`;
    const feedback = (name) => errors[name] && <div className="invalid-feedback">{errors[name]}</div>;

    return (
        <form onSubmit={submit}>
            {failure && <div className="alert alert-danger">{failure}</div>}
            <div className="mb-3">
                <label className="form-label" htmlFor="title">Title</label>
                <input id="title" name="title" value={values.title} onChange={change} required maxLength={100}
                       className={field('title')} placeholder="e.g. Weekly shop" />
                {feedback('title')}
            </div>
            <div className="row">
                <div className="col-md-6 mb-3">
                    <label className="form-label" htmlFor="amount">Amount</label>
                    <div className="input-group has-validation">
                        <span className="input-group-text">£</span>
                        <input id="amount" type="number" step="0.01" min="0.01" name="amount" value={values.amount}
                               onChange={change} required className={field('amount')} />
                        {feedback('amount')}
                    </div>
                </div>
                <div className="col-md-6 mb-3">
                    <label className="form-label" htmlFor="spent_on">Date</label>
                    <input id="spent_on" type="date" name="spent_on" max={today()} value={values.spent_on}
                           onChange={change} required className={field('spent_on')} />
                    {feedback('spent_on')}
                </div>
            </div>
            <div className="mb-3">
                <label className="form-label" htmlFor="category_id">Category</label>
                <select id="category_id" name="category_id" value={values.category_id ?? ''} onChange={change}
                        className={`form-select${errors.category_id ? ' is-invalid' : ''}`}>
                    <option value="">Uncategorised</option>
                    {categories.map((category) => (
                        <option key={category.id} value={category.id}>{category.name}</option>
                    ))}
                </select>
                {feedback('category_id')}
            </div>
            <div className="mb-3">
                <label className="form-label" htmlFor="notes">Notes <small className="text-muted">(optional)</small></label>
                <textarea id="notes" name="notes" rows={3} maxLength={1000} value={values.notes ?? ''} onChange={change}
                          className={field('notes')} />
                {feedback('notes')}
            </div>
            <div className="d-flex gap-2">
                <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
                <Link to="/expenses" className="btn btn-outline-secondary">Cancel</Link>
            </div>
        </form>
    );
}
