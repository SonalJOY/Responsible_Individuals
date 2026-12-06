import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    ShieldCheck,
    User,
    Mail,
    Phone,
    Lock,
    AlertCircle,
    ArrowRight,
    CheckCircle2,
    Circle,
    Eye,
    EyeOff,
    HeartHandshake,
    TrendingUp,
    Check,
} from 'lucide-react';

import api from '../../services/api';
import './RegisterPage.css';

export default function RegisterPage() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
    });

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'phone') {
            const stripped = value.replace(/^\+91[\s-]*/, '');
            setForm((prev) => ({
                ...prev,
                phone: stripped,
            }));
            return;
        }

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Live password requirement checks
    const passwordRequirements = [
        {
            label: 'At least 12 characters',
            met: form.password.length >= 12,
        },
        {
            label: 'One uppercase letter',
            met: /[A-Z]/.test(form.password),
        },
        {
            label: 'One lowercase letter',
            met: /[a-z]/.test(form.password),
        },
        {
            label: 'One number',
            met: /[0-9]/.test(form.password),
        },
        {
            label: 'One special character',
            met: /[^A-Za-z0-9\\s]/.test(form.password),
        },
        {
            label: 'No spaces',
            met: !/\\s/.test(form.password),
        },
    ];

    const handleRegister = async (e) => {
        e.preventDefault();

        setError('');

        if (form.name.trim().length < 2) {
            setError('Please enter your full name.');
            return;
        }

        const emailTrimmed = form.email.trim();
        if (!emailTrimmed) {
            setError('Please enter your email address.');
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailTrimmed)) {
            setError('Please enter a valid email address (e.g. name@example.com).');
            return;
        }

        const phoneTrimmed = form.phone.trim();
        if (!phoneTrimmed) {
            setError('Please enter your phone number.');
            return;
        }

        if (/[a-zA-Z]/.test(phoneTrimmed)) {
            setError('Phone number cannot contain letters. Please enter a valid 10-digit mobile number.');
            return;
        }

        if (/[^\d\s()+ -]/.test(phoneTrimmed)) {
            setError('Please enter a valid phone number containing digits only.');
            return;
        }

        const digits = phoneTrimmed.replace(/\D/g, '');
        let coreDigits = digits;
        if (phoneTrimmed.startsWith('+91') && digits.startsWith('91')) {
            coreDigits = digits.slice(2);
        } else if (digits.length === 12 && digits.startsWith('91')) {
            coreDigits = digits.slice(2);
        } else if (digits.length === 11 && digits.startsWith('0')) {
            coreDigits = digits.slice(1);
        }

        if (coreDigits.length > 10) {
            setError('Phone number cannot exceed 10 digits. Please enter a valid 10-digit mobile number.');
            return;
        }

        if (coreDigits.length < 10) {
            setError('Phone number must be at least 10 digits. Please enter a valid mobile number.');
            return;
        }

        if (coreDigits.startsWith('0')) {
            setError('Please enter a valid 10-digit mobile number.');
            return;
        }

        if (passwordRequirements.some((requirement) => !requirement.met)) {
            setError('Please meet all the password requirements.');
            return;
        }

        if (form.password !== form.confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        const cleanPhone = phoneTrimmed.startsWith('+') ? ('+' + digits) : ('+91' + coreDigits);

        setLoading(true);

        try {
            const response = await api.post('/auth/register/', {
                name: form.name.trim(),
                email: form.email.trim(),
                phone: cleanPhone,
                identifier: form.email.trim(),
                password: form.password,
            });

            /*
             * Django returns the identifier after successful registration.
             * We temporarily store it so the OTP page knows which
             * account is being verified.
             */
            sessionStorage.setItem(
                'ri_verification_identifier',
                response.data.identifier || form.email.trim()
            );

            // Go to OTP verification page
            navigate('/verify-otp');

        } catch (err) {
            console.error('Registration error:', err);

            const data = err?.response?.data;

            if (data?.email) {
                setError(
                    Array.isArray(data.email)
                        ? data.email[0]
                        : data.email
                );
            } else if (data?.phone) {
                setError(
                    Array.isArray(data.phone)
                        ? data.phone[0]
                        : data.phone
                );
            } else if (data?.identifier) {
                setError(
                    Array.isArray(data.identifier)
                        ? data.identifier[0]
                        : data.identifier
                );
            } else if (data?.password) {
                setError(
                    Array.isArray(data.password)
                        ? data.password[0]
                        : data.password
                );
            } else if (data?.name) {
                setError(
                    Array.isArray(data.name)
                        ? data.name[0]
                        : data.name
                );
            } else if (data?.detail) {
                setError(data.detail);
            } else {
                setError(
                    'Registration failed. Please check your details.'
                );
            }

        } finally {
            setLoading(false);
        }
    };

    const passwordsMatch =
        form.password && form.confirmPassword && form.password === form.confirmPassword;
    const passwordsMismatch =
        form.password && form.confirmPassword && form.password !== form.confirmPassword;

    return (
        <div className="ri-reg-wrapper">
            <div className="ri-reg-ambient-orb ri-reg-ambient-orb-1" aria-hidden="true" />
            <div className="ri-reg-ambient-orb ri-reg-ambient-orb-2" aria-hidden="true" />

            <div className="ri-reg-container">
                {/* LEFT PANEL: Community Impact Showcase */}
                <div className="ri-reg-showcase">
                    <div className="ri-reg-showcase-bg" aria-hidden="true" />
                    <div className="ri-reg-showcase-gradient" aria-hidden="true" />

                    <div className="ri-reg-showcase-content">
                        <div>
                            <div className="ri-reg-badge">
                                <span className="ri-reg-badge-dot" />
                                <span>Join the Changemaker Network</span>
                            </div>

                            <div className="ri-reg-hero">
                                <h2 className="ri-reg-showcase-heading">
                                    Turn Compassion Into <br />
                                    <span>Lasting Community Action.</span>
                                </h2>
                                <p className="ri-reg-showcase-sub">
                                    Create your Responsible Individuals account to join local volunteer drives, support verified initiatives, and track measurable grassroots impact.
                                </p>
                            </div>
                        </div>

                        <div className="ri-reg-highlights">
                            <div className="ri-reg-highlight-item">
                                <div className="ri-reg-highlight-icon">
                                    <HeartHandshake size={18} />
                                </div>
                                <div className="ri-reg-highlight-text">
                                    <h3>Volunteer Drives & Events</h3>
                                    <p>Register for weekend community drives and log verified volunteer hours.</p>
                                </div>
                            </div>

                            <div className="ri-reg-highlight-item">
                                <div className="ri-reg-highlight-icon">
                                    <TrendingUp size={18} />
                                </div>
                                <div className="ri-reg-highlight-text">
                                    <h3>Transparent Impact Tracking</h3>
                                    <p>Follow project KPIs, 80G tax receipts, and field updates in real time.</p>
                                </div>
                            </div>

                            <div className="ri-reg-highlight-item">
                                <div className="ri-reg-highlight-icon">
                                    <ShieldCheck size={18} />
                                </div>
                                <div className="ri-reg-highlight-text">
                                    <h3>OTP-Verified Account Security</h3>
                                    <p>Every account is protected with verified email and multi-factor checks.</p>
                                </div>
                            </div>
                        </div>

                        <div className="ri-reg-showcase-footer">
                            <ShieldCheck size={18} />
                            <span>Verified Non-Profit Community • End-to-End Encrypted • Free to Join</span>
                        </div>
                    </div>
                </div>

                {/* RIGHT PANEL: Registration Form */}
                <div className="ri-reg-form-panel">
                    <div className="ri-reg-header">
                        <div className="ri-reg-brand-row">
                            <div className="ri-reg-logo-box">
                                <ShieldCheck size={25} strokeWidth={2.2} />
                            </div>
                            <span className="ri-reg-tag">New Member Registration</span>
                        </div>

                        <h1 className="ri-reg-title">Create Your Account</h1>
                        <p className="ri-reg-sub">
                            Join Responsible Individuals and get involved in meaningful community initiatives.
                        </p>
                    </div>

                    {error && (
                        <div className="ri-reg-error-alert" role="alert">
                            <AlertCircle size={17} />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleRegister}>
                        {/* Full Name & Email Row */}
                        <div className="ri-reg-form-row-2">
                            <div className="form-group">
                                <label className="form-label" htmlFor="register_name">
                                    Full Name
                                </label>
                                <div className="input-icon-wrap">
                                    <User size={16} className="input-icon" />
                                    <input
                                        type="text"
                                        id="register_name"
                                        name="name"
                                        required
                                        className="form-control"
                                        placeholder="Your full name"
                                        value={form.name}
                                        onChange={handleChange}
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="register_email">
                                    Email Address
                                </label>
                                <div className="input-icon-wrap">
                                    <Mail size={16} className="input-icon" />
                                    <input
                                        type="email"
                                        id="register_email"
                                        name="email"
                                        required
                                        className="form-control"
                                        placeholder="name@example.com"
                                        value={form.email}
                                        onChange={handleChange}
                                        disabled={loading}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Phone Number with Built-in +91 */}
                        <div className="form-group">
                            <label className="form-label" htmlFor="register_phone">
                                Phone Number
                            </label>

                            <div className="input-icon-wrap">
                                <Phone size={16} className="input-icon" />
                                <span className="ri-reg-phone-prefix" aria-hidden="true">
                                    +91
                                </span>
                                <input
                                    type="tel"
                                    id="register_phone"
                                    name="phone"
                                    inputMode="numeric"
                                    required
                                    className="form-control phone-input"
                                    placeholder="98765 43210"
                                    value={form.phone}
                                    onChange={handleChange}
                                    disabled={loading}
                                />
                            </div>

                            <p className="ri-reg-field-hint">
                                Enter your 10-digit mobile number. You will receive a verification code.
                            </p>
                        </div>

                        {/* Password */}
                        <div className="form-group">
                            <label className="form-label" htmlFor="register_password">
                                Password
                            </label>

                            <div className="input-icon-wrap with-trailing-icon">
                                <Lock size={16} className="input-icon" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    id="register_password"
                                    name="password"
                                    required
                                    minLength={12}
                                    className="form-control"
                                    placeholder="Create a strong password"
                                    value={form.password}
                                    onChange={handleChange}
                                    disabled={loading}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    className="ri-reg-password-toggle"
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    title={showPassword ? 'Hide password' : 'Show password'}
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>

                            <div className="ri-reg-password-requirements">
                                <h4>Password Requirements</h4>
                                <div className="ri-reg-requirements-grid">
                                    {passwordRequirements.map((requirement) => (
                                        <div
                                            key={requirement.label}
                                            className={`ri-reg-requirement ${requirement.met ? 'met' : ''}`}
                                        >
                                            {requirement.met ? (
                                                <CheckCircle2 size={15} />
                                            ) : (
                                                <Circle size={15} />
                                            )}
                                            <span>{requirement.label}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Confirm Password */}
                        <div className="form-group">
                            <div className="ri-reg-label-row">
                                <label className="form-label" htmlFor="register_confirm_password">
                                    Confirm Password
                                </label>
                                {passwordsMatch && (
                                    <span className="ri-reg-match-pill match">
                                        <Check size={12} /> Passwords match
                                    </span>
                                )}
                                {passwordsMismatch && (
                                    <span className="ri-reg-match-pill mismatch">
                                        Passwords do not match
                                    </span>
                                )}
                            </div>

                            <div className="input-icon-wrap with-trailing-icon">
                                <Lock size={16} className="input-icon" />
                                <input
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    id="register_confirm_password"
                                    name="confirmPassword"
                                    required
                                    className="form-control"
                                    placeholder="Re-enter your password"
                                    value={form.confirmPassword}
                                    onChange={handleChange}
                                    disabled={loading}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                                    className="ri-reg-password-toggle"
                                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                                    title={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                                >
                                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="ri-reg-submit-btn"
                        >
                            <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
                            {!loading && <ArrowRight size={17} />}
                        </button>
                    </form>

                    <div className="ri-reg-footer">
                        <span>Already have an account?</span>
                        <Link to="/login" className="ri-reg-login-link">
                            Sign In
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
