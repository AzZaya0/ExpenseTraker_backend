import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { errorMessage, validationErrors } from '../api.js';

const FIELDS = [
    { name: 'name', label: 'Name', type: 'text', autoFocus: true },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'password', label: 'Password', type: 'password', minLength: 8, hint: 'At least 8 characters.' },
    { name: 'password_confirmation', label: 'Confirm password', type: 'password', minLength: 8 },
];

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [values, setValues] = useState({ name: '', email: '', password: '', password_confirmation: '' });
    const [errors, setErrors] = useState({});
    const [busy, setBusy] = useState(false);

    const change = (event) => setValues({ ...values, [event.target.name]: event.target.value });

    const submit = async (event) => {
        event.preventDefault();
        setBusy(true);
        setErrors({});
        try {
            const user = await register(values);
            navigate('/dashboard', { replace: true, state: { flash: `Welcome, ${user.name}!` } });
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
                        <h2 className="h5 mb-3">Create an account</h2>
                        <form onSubmit={submit}>
                            {FIELDS.map(({ name, label, hint, ...input }) => (
                                <div className="mb-3" key={name}>
                                    <label className="form-label" htmlFor={name}>{label}</label>
                                    <input id={name} name={name} value={values[name]} onChange={change} required {...input}
                                           className={`form-control${errors[name] ? ' is-invalid' : ''}`} />
                                    {errors[name]
                                        ? <div className="invalid-feedback">{errors[name]}</div>
                                        : hint && <div className="form-text">{hint}</div>}
                                </div>
                            ))}
                            <button className="btn btn-primary w-100" disabled={busy}>{busy ? 'Creating account...' : 'Register'}</button>
                        </form>
                    </div>
                </div>
                <p className="text-center mt-3">Already registered? <Link to="/login">Log in</Link></p>
            </div>
        </div>
    );
}
