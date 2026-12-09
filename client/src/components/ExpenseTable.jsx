import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api.js';
import { formatDate, formatMoney, truncate } from '../format.js';

/** Table of expenses with edit and delete buttons. Calls onDeleted() after a delete. */
export default function ExpenseTable({ expenses, onDeleted }) {
    const handleDelete = async (expense) => {
        if (!window.confirm('Delete this expense?')) return;
        try {
            await api.delete(`/expenses/${expense.id}`);
            onDeleted?.();
        } catch (error) {
            window.alert(errorMessage(error));
        }
    };

    if (expenses.length === 0) {
        return (
            <p className="text-muted text-center my-4">
                No expenses found. <Link to="/expenses/create">Add one</Link>.
            </p>
        );
    }

    return (
        <div className="table-responsive">
            <table className="table table-hover mb-0">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Title</th>
                        <th>Category</th>
                        <th className="text-end">Amount</th>
                        <th className="text-end">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {expenses.map((expense) => (
                        <tr key={expense.id}>
                            <td>{formatDate(expense.spent_on)}</td>
                            <td>
                                {expense.title}
                                {expense.notes && <div className="small text-muted">{truncate(expense.notes, 60)}</div>}
                            </td>
                            <td>
                                <span className="badge text-bg-light border">{expense.category?.name ?? 'Uncategorised'}</span>
                            </td>
                            <td className="text-end fw-semibold">{formatMoney(expense.amount)}</td>
                            <td className="text-end text-nowrap">
                                <Link to={`/expenses/${expense.id}/edit`} className="btn btn-sm btn-outline-secondary me-1" title="Edit">
                                    <i className="bi bi-pencil" />
                                </Link>
                                <button className="btn btn-sm btn-outline-danger" title="Delete" onClick={() => handleDelete(expense)}>
                                    <i className="bi bi-trash" />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
