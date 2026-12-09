import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { errorMessage, validationErrors } from '../api.js';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [values, setValues] = useState({ email: '', password: '' });
    const [errors, setErrors] = useState({});
    const [busy, setBusy] = useState(false);

    const change = (event) => setValues({ ...values, [event.target.name]: event.target.value });

    const submit = async (event) => {
        event.preventDefault();
        setBusy(true);
        setErrors({});
        try {
            await login(values);
            // Back to the page the user first asked for, or the dashboard
            const from = location.state?.from;
            navigate(from ? from.pathname + from.search : '/dashboard', { replace: true });
        } catch (error) {
            const fieldErrors = validationErrors(error);
            setErrors(Object.keys(fieldErrors).length ? fieldErrors : { email: errorMessage(error) });
            setBusy(false);
        }
    };

    return (
        <div className="row justify-content-center">
            <div className="col-md-5">
                <h1 className="h3 text-center mb-4"><i className="bi bi-wallet2 text-primary" /> Expense Tracker</h1>
                <div className="card shadow-sm">
                    <div className="card-body p-4">
                        <h2 className="h5 mb-3">Log in</h2>
                        <form onSubmit={submit}>
                            <div className="mb-3">
                                <label className="form-label" htmlFor="email">Email</label>
                                <input id="email" type="email" name="email" value={values.email} onChange={change} required autoFocus
                                       className={`form-control${errors.email ? ' is-invalid' : ''}`} />
                                {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                            </div>
                            <div className="mb-3">
                                <label className="form-label" htmlFor="password">Password</label>
                                <input id="password" type="password" name="password" value={values.password} onChange={change} required
                                       className={`form-control${errors.password ? ' is-invalid' : ''}`} />
                                {errors.password && <div className="invalid-feedback">{errors.password}</div>}
                            </div>
                            <button className="btn btn-primary w-100" disabled={busy}>{busy ? 'Logging in...' : 'Log in'}</button>
                        </form>
                    </div>
                </div>
                <p className="text-center mt-3">No account? <Link to="/register">Register</Link></p>
            </div>
        </div>
    );
}
