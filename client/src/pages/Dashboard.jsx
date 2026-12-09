import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import api, { errorMessage, validationErrors } from '../api.js';
import { formatMoney, plural } from '../format.js';
import ExpenseTable from '../components/ExpenseTable.jsx';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Legend, Tooltip);

const COLOURS = ['#0d6efd', '#20c997', '#ffc107', '#dc3545', '#6f42c1', '#fd7e14', '#0dcaf0', '#6c757d'];

export default function Dashboard() {
    const { flash } = useOutletContext();
    const [searchParams, setSearchParams] = useSearchParams();
    const month = searchParams.get('month') ?? '';
    const [data, setData] = useState(null);
    const [budgetInput, setBudgetInput] = useState('');
    const [budgetError, setBudgetError] = useState(null);

    const load = useCallback(() => {
        api.get('/dashboard', { params: month ? { month } : {} }).then(({ data }) => {
            setData(data);
            setBudgetInput(data.budget ?? '');
        });
    }, [month]);

    useEffect(() => {
        load();
    }, [load]);

    const saveBudget = async (event) => {
        event.preventDefault();
        setBudgetError(null);
        try {
            await api.put('/budget', { month: data.month, amount: budgetInput });
            flash('Budget saved.');
            load();
        } catch (error) {
            setBudgetError(validationErrors(error).amount ?? errorMessage(error));
        }
    };

    if (!data) {
        return <div className="text-center py-5"><div className="spinner-border text-primary" /></div>;
    }

    const { total, count, budget } = data;
    const percent = budget ? Math.min(100, Math.round((total / budget) * 100)) : 0;
    const over = budget !== null && total > budget;
    const barColour = over ? 'bg-danger' : percent >= 80 ? 'bg-warning' : 'bg-success';

    return (
        <>
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
                <div className="d-flex align-items-center gap-2">
                    <button className="btn btn-outline-secondary btn-sm" onClick={() => setSearchParams({ month: data.prev_month })}>
                        <i className="bi bi-chevron-left" />
                    </button>
                    <h1 className="h4 mb-0">{data.month_label}</h1>
                    <button className="btn btn-outline-secondary btn-sm" onClick={() => setSearchParams({ month: data.next_month })}>
                        <i className="bi bi-chevron-right" />
                    </button>
                </div>
                <Link to="/expenses/create" className="btn btn-primary"><i className="bi bi-plus-lg" /> Add expense</Link>
            </div>

            {over ? (
                <div className="alert alert-danger">
                    <i className="bi bi-exclamation-triangle" /> You are <strong>{formatMoney(total - budget)}</strong> over
                    your budget for {data.month_label}.
                </div>
            ) : budget && percent >= 80 ? (
                <div className="alert alert-warning">
                    <i className="bi bi-exclamation-circle" /> You have used {percent}% of your budget for {data.month_label}.
                </div>
            ) : null}

            <div className="row g-3 mb-4">
                <div className="col-md-4">
                    <div className="card shadow-sm stat-card h-100"><div className="card-body">
                        <div className="text-muted">Spent this month</div>
                        <div className="value">{formatMoney(total)}</div>
                        <div className="small text-muted">{plural(count, 'expense')}</div>
                    </div></div>
                </div>
                <div className="col-md-4">
                    <div className="card shadow-sm stat-card h-100"><div className="card-body">
                        <div className="text-muted">Budget</div>
                        {budget !== null ? (
                            <>
                                <div className="value">{formatMoney(budget)}</div>
                                <div className="progress mt-2" style={{ height: 8 }}>
                                    <div className={`progress-bar ${barColour}`} style={{ width: `${percent}%` }} />
                                </div>
                            </>
                        ) : (
                            <div className="value text-muted">Not set</div>
                        )}
                        <form onSubmit={saveBudget} className="input-group input-group-sm mt-3 has-validation">
                            <span className="input-group-text">£</span>
                            <input type="number" step="0.01" min="0" required placeholder="Set budget" value={budgetInput}
                                   onChange={(e) => setBudgetInput(e.target.value)}
                                   className={`form-control${budgetError ? ' is-invalid' : ''}`} />
                            <button className="btn btn-outline-primary">Save</button>
                            {budgetError && <div className="invalid-feedback">{budgetError}</div>}
                        </form>
                    </div></div>
                </div>
                <div className="col-md-4">
                    <div className="card shadow-sm stat-card h-100"><div className="card-body">
                        <div className="text-muted">Remaining</div>
                        {budget !== null
                            ? <div className={`value ${over ? 'text-danger' : 'text-success'}`}>{formatMoney(budget - total)}</div>
                            : <div className="value text-muted">–</div>}
                    </div></div>
                </div>
            </div>

            <div className="row g-3 mb-4">
                <div className="col-lg-5">
                    <div className="card shadow-sm h-100"><div className="card-body">
                        <h2 className="h6">Spending by category</h2>
                        {data.by_category.length === 0 ? (
                            <p className="text-muted mt-4 text-center">No expenses this month yet.</p>
                        ) : (
                            <Doughnut
                                data={{
                                    labels: data.by_category.map((c) => c.name),
                                    datasets: [{ data: data.by_category.map((c) => c.total), backgroundColor: COLOURS }],
                                }}
                                options={{
                                    plugins: {
                                        legend: { position: 'bottom' },
                                        tooltip: { callbacks: { label: (ctx) => ` ${ctx.label}: ${formatMoney(ctx.parsed)}` } },
                                    },
                                }}
                            />
                        )}
                    </div></div>
                </div>
                <div className="col-lg-7">
                    <div className="card shadow-sm h-100"><div className="card-body">
                        <h2 className="h6">Last 6 months</h2>
                        <Bar
                            data={{
                                labels: data.monthly.map((m) => m.label),
                                datasets: [{ label: 'Total spent (£)', data: data.monthly.map((m) => m.total), backgroundColor: '#0d6efd' }],
                            }}
                            options={{ plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }}
                        />
                    </div></div>
                </div>
            </div>

            <div className="card shadow-sm">
                <div className="card-body">
                    <div className="d-flex justify-content-between">
                        <h2 className="h6">Recent expenses</h2>
                        <Link to="/expenses" className="small">View all</Link>
                    </div>
                    <ExpenseTable expenses={data.recent} onDeleted={() => { flash('Expense deleted.'); load(); }} />
                </div>
            </div>
        </>
    );
}
