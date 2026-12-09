import { useNavigate } from 'react-router-dom';
import api from '../api.js';
import ExpenseForm from '../components/ExpenseForm.jsx';

export default function ExpenseCreate() {
    const navigate = useNavigate();

    const save = async (payload) => {
        await api.post('/expenses', payload);
        navigate('/expenses', { state: { flash: 'Expense added.' } });
    };

    return (
        <div className="row justify-content-center">
            <div className="col-lg-6">
                <h1 className="h4 mb-3">Add expense</h1>
                <div className="card shadow-sm"><div className="card-body">
                    <ExpenseForm onSubmit={save} />
                </div></div>
            </div>
        </div>
    );
}
