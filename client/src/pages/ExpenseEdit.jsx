import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api.js';
import ExpenseForm from '../components/ExpenseForm.jsx';

export default function ExpenseEdit() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [expense, setExpense] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        api.get(`/expenses/${id}`)
            .then(({ data }) => setExpense(data.data))
            .catch((err) => setError(err.response?.status === 403 ? 'You cannot edit this expense.' : errorMessage(err)));
    }, [id]);

    const save = async (payload) => {
        await api.put(`/expenses/${id}`, payload);
        navigate('/expenses', { state: { flash: 'Expense updated.' } });
    };

    return (
        <div className="row justify-content-center">
            <div className="col-lg-6">
                <h1 className="h4 mb-3">Edit expense</h1>
                <div className="card shadow-sm"><div className="card-body">
                    {error && <div className="alert alert-danger mb-0">{error} <Link to="/expenses">Back to expenses</Link></div>}
                    {!error && !expense && <div className="text-center py-4"><div className="spinner-border text-primary" /></div>}
                    {expense && (
                        <ExpenseForm
                            onSubmit={save}
                            initial={{
                                title: expense.title,
                                amount: expense.amount,
                                spent_on: expense.spent_on,
                                category_id: expense.category_id ?? '',
                                notes: expense.notes ?? '',
                            }}
                        />
                    )}
                </div></div>
            </div>
        </div>
    );
}
