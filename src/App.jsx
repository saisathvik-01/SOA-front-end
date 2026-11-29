import { BrowserRouter, Link, Navigate, NavLink, Outlet, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import { applicationApi } from './api/applicationApi'
import { authApi } from './api/authApi'
import { certificateApi } from './api/certificateApi'
import { institutionApi } from './api/institutionApi'
import { userApi } from './api/userApi'
import { verificationApi } from './api/verificationApi'
import { applications, auditLogs, notifications, serviceStatus } from './mockData'

const sidebarNav = {
  USER: [
    { to: '/user/dashboard', label: 'Dashboard', icon: '▦' },
    { to: '/user/applications', label: 'My applications', icon: '▤' },
    { to: '/user/certificates', label: 'My certificates', icon: '◇' },
    { to: '/user/profile', label: 'Profile', icon: '♙' },
    { to: '/verify', label: 'Verify certificate', icon: '✓' },
  ],
  ISSUER: [
    { to: '/issuer/dashboard', label: 'Institution overview', icon: '▦' },
    { to: '/issuer/applications', label: 'Applications', icon: '▤' },
    { to: '/issuer/certificates', label: 'Issued certificates', icon: '◇' },
    { to: '/issuer/profile', label: 'Profile', icon: '♙' },
    { to: '/verify', label: 'Verify certificate', icon: '✓' },
  ],
}

function Brand({ dark = false }) {
  return (
    <div className="brand">
      <span className={dark ? 'brand-mark dark-mark' : 'brand-mark'}>✓</span>
      <span>
        CertiVerify <b>Global</b>
      </span>
    </div>
  )
}

function StatusBadge({ children }) {
  const text = String(children || '').toUpperCase()
  let type = 'success'

  if (text.includes('PENDING') || text.includes('REVIEW') || text.includes('DEGRADED')) {
    type = 'pending'
  } else if (
    text.includes('REJECTED') ||
    text.includes('REVOKED') ||
    text.includes('INVALID') ||
    text.includes('FAILED') ||
    text.includes('NOT FOUND')
  ) {
    type = 'danger'
  } else if (text.includes('EXPIRED')) {
    type = 'warning'
  }

  return (
    <span className={`status ${type}`}>
      <i />
      {children}
    </span>
  )
}

function Topbar({ title, subtitle }) {
  const profilePath = authApi.getCurrentUser()?.role === 'ISSUER' ? '/issuer/profile' : '/user/profile'
  return (
    <header className="topbar">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="top-actions">
        <div className="search">
          <span>⌕</span>
          <input placeholder="Search anything..." aria-label="Search anything" />
        </div>
        <Link to={profilePath} className="bell" aria-label="Profile">
          ◌
          <i />
        </Link>
        <div className="avatar">AM</div>
        <span className="chevron">⌄</span>
      </div>
    </header>
  )
}

function Sidebar() {
  const navigate = useNavigate()
  const user = authApi.getCurrentUser()
  const role = user?.role === 'ISSUER' ? 'ISSUER' : 'USER'

  const handleLogout = async () => {
    await authApi.logout()
    navigate('/login')
  }

  return (
    <aside className="sidebar">
      <Brand dark />
      <div className="workspace">
        <div className="institution-avatar">{role === 'ISSUER' ? (user?.institution?.[0] || 'I') : (user?.name?.[0] || 'U')}</div>
        <div>
          <b>{role === 'ISSUER' ? user?.institution : user?.name}</b>
          <small>{role === 'ISSUER' ? 'Issuer workspace' : 'User account'}</small>
        </div>
        <span>⌄</span>
      </div>

      <nav>
        {sidebarNav[role].map(({ to, label, icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'active' : '')}>
            <span>{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="side-bottom">
        <button type="button">
          <span>?</span> Help &amp; support
        </button>
        <div className="account">
          <div className="avatar">AM</div>
          <div>
            <b>{user?.name || 'Account'}</b>
            <small>{role}</small>
          </div>
          <span>⋮</span>
        </div>
        <button type="button" onClick={handleLogout}>
          <span>↪</span> Sign out
        </button>
      </div>
    </aside>
  )
}

function AppShell() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}

function RequireAuth() {
  const location = useLocation()
  if (!authApi.isAuthenticated()) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <AppShell />
}

function RequireRole({ role }) {
  if (authApi.getCurrentUser()?.role !== role) {
    return <Navigate to={authApi.getHomePath()} replace />
  }
  return <Outlet />
}

function HomeRedirect() {
  return <Navigate to={authApi.getHomePath()} replace />
}

function RoleRedirect({ userPath, issuerPath }) {
  return <Navigate to={authApi.getCurrentUser()?.role === 'ISSUER' ? issuerPath : userPath} replace />
}

function LegacyApplicationRedirect() {
  const { id } = useParams()
  const base = authApi.getCurrentUser()?.role === 'ISSUER' ? '/issuer' : '/user'
  return <Navigate to={`${base}/applications/${encodeURIComponent(id)}`} replace />
}

function LegacyCertificateRedirect() {
  const { id } = useParams()
  const base = authApi.getCurrentUser()?.role === 'ISSUER' ? '/issuer' : '/user'
  return <Navigate to={`${base}/certificates/${encodeURIComponent(id)}`} replace />
}

function PublicRoute({ children }) {
  const location = useLocation()
  if (authApi.isAuthenticated()) {
    return <Navigate to={location.state?.from || authApi.getHomePath()} replace />
  }
  return children
}

function LandingPage() {
  return (
    <div className="public-shell">
      <header className="landing-nav">
        <Brand />
        <nav>
          <Link to="/">Home</Link>
          <Link to="/verify">Verify certificate</Link>
          <a href="#about">About</a>
          <a href="#security">Security</a>
        </nav>
        <div className="nav-actions">
          <Link className="link-btn" to="/login">Log in</Link>
          <Link className="btn primary" to="/login">Get started <b>→</b></Link>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span /> SECURE CREDENTIAL INFRASTRUCTURE</div>
            <h1>Trusted digital<br /><em>credentials.</em> Instantly<br />verifiable.</h1>
            <p>Securely issue, manage, and verify digital certificates with confidence.</p>
            <div className="hero-actions">
              <Link className="btn primary" to="/verify">Verify a certificate <b>→</b></Link>
              <Link className="btn secondary" to="/login">Institution login</Link>
            </div>
            <div className="microproof"><span>✓</span> Trusted by 340+ credentialing institutions</div>
          </div>

          <div className="credential-stage">
            <div className="orbit orbit-a" />
            <div className="orbit orbit-b" />
            <div className="floating-chip chip-top">✦ <span>SECURELY ISSUED</span></div>
            <div className="certificate-hero">
              <div className="cert-top">
                <Brand />
                <span>ISSUED 2026</span>
              </div>
              <div className="cert-copy">
                <small>THIS CERTIFIES THAT</small>
                <h2>Alexandra<br />Morrison</h2>
                <p>has successfully completed the prescribed program in</p>
                <h3>Digital Strategy<br />&amp; Innovation</h3>
              </div>
              <div className="cert-bottom">
                <span>CVG-9X72-4M8P</span>
                <div className="mini-qr">▦</div>
                <b>✓ VERIFIED</b>
              </div>
            </div>
          </div>
        </section>

        <section className="proof-strip">
          <div><b>99.99%</b><span>platform uptime</span></div>
          <div><b>10M+</b><span>credentials verified</span></div>
          <div><b>150+</b><span>countries supported</span></div>
          <div><b>ISO 27001</b><span>security standards</span></div>
        </section>
      </main>

      <footer>
        <Brand />
        <span>© 2026 CertiVerify Global</span>
        <nav>
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="#security">Security</a>
          <a href="#">Contact</a>
        </nav>
      </footer>
    </div>
  )
}

function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.')
      return
    }

    try {
      setLoading(true)
      await authApi.login({ email, password })
      navigate(authApi.getHomePath())
    } catch (loginError) {
      setError(loginError.message || 'Invalid credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-panel">
        <Brand />
        <form className="login-box" onSubmit={handleSubmit} noValidate>
          <div className="eyebrow"><span /> INSTITUTIONAL ACCESS</div>
          <h1>Welcome back.</h1>
          <p>Sign in to manage your credential program.</p>

          <label htmlFor="email">Work email</label>
          <input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />

          <label htmlFor="password">Password</label>
          <div className="password">
            <input id="password" type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} />
            <button type="button" onClick={() => setShowPassword((value) => !value)}>{showPassword ? 'Hide' : 'Show'}</button>
          </div>

          {error && <div className="field-error">{error}</div>}

          <button className="btn primary wide" type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in securely'}
            <b>→</b>
          </button>
          <p className="auth-switch">Don&apos;t have an account? <Link to="/signup">Sign up</Link></p>
        </form>
      </div>

      <aside className="login-aside">
        <div className="login-art">
          <span className="lock">⌑</span>
          <div className="login-art-card">
            <span>YOUR CREDENTIALS</span>
            <b>Protected by design.</b>
            <p>Built with secure access, audit trails, and verified issuance workflows.</p>
          </div>
        </div>
      </aside>
    </div>
  )
}

function SignupPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const updateField = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }))

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    if (!form.name.trim() || !emailIsValid) {
      setError('Enter your name and a valid email address.')
      return
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    try {
      setLoading(true)
      const response = await authApi.register({ name: form.name, email: form.email, password: form.password })
      setSuccess(response.message || 'Registration successful. Redirecting to sign in...')
      window.setTimeout(() => navigate('/login'), 800)
    } catch (registrationError) {
      setError(registrationError.message || 'Registration could not be completed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-panel">
        <Brand />
        <form className="login-box" onSubmit={handleSubmit} noValidate>
          <div className="eyebrow"><span /> NEW ACCOUNT</div>
          <h1>Create your account.</h1>
          <p>Join CertiVerify Global to manage your credentials securely.</p>

          <label htmlFor="signup-name">Full name</label>
          <input id="signup-name" type="text" value={form.name} onChange={updateField('name')} autoComplete="name" />

          <label htmlFor="signup-email">Email address</label>
          <input id="signup-email" type="email" value={form.email} onChange={updateField('email')} autoComplete="email" />

          <label htmlFor="signup-password">Password</label>
          <input id="signup-password" type="password" value={form.password} onChange={updateField('password')} autoComplete="new-password" />

          <label htmlFor="signup-confirm-password">Confirm password</label>
          <input id="signup-confirm-password" type="password" value={form.confirmPassword} onChange={updateField('confirmPassword')} autoComplete="new-password" />

          {error && <div className="field-error">{error}</div>}
          {success && <div className="field-success">{success}</div>}

          <button className="btn primary wide" type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
            <b>→</b>
          </button>
          <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
        </form>
      </div>

      <aside className="login-aside">
        <div className="login-art">
          <span className="lock">⌑</span>
          <div className="login-art-card">
            <span>YOUR CREDENTIALS</span>
            <b>Protected by design.</b>
            <p>Built with secure access, audit trails, and verified issuance workflows.</p>
          </div>
        </div>
      </aside>
    </div>
  )
}

function KpiCard({ icon, label, value, trend, tone = 'blue' }) {
  return (
    <div className="kpi">
      <div className={`kpi-icon ${tone}`}>{icon}</div>
      <p>{label}</p>
      <h3>{value}</h3>
      <small><b className="up">↗ {trend}</b> vs previous period</small>
    </div>
  )
}

function DashboardPage() {
  const user = authApi.getCurrentUser()
  const isIssuer = user?.role === 'ISSUER'
  const [rows, setRows] = useState([])
  const [certificates, setCertificates] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([applicationApi.list(), certificateApi.list()])
      .then(([applicationResponse, certificateResponse]) => {
        if (active) {
          setRows(applicationResponse.data)
          setCertificates(certificateResponse.data)
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Dashboard data could not be loaded.')
      })
    return () => { active = false }
  }, [])

  const stats = isIssuer
    ? [
      ['Pending applications', rows.filter((item) => item.status === 'PENDING').length],
      ['Under review', rows.filter((item) => item.status === 'UNDER_REVIEW').length],
      ['Approved applications', rows.filter((item) => item.status === 'APPROVED').length],
      ['Issued certificates', certificates.length],
    ]
    : [
      ['My applications', rows.length],
      ['Pending or in review', rows.filter((item) => ['PENDING', 'UNDER_REVIEW'].includes(item.status)).length],
      ['Approved applications', rows.filter((item) => item.status === 'APPROVED').length],
      ['My certificates', certificates.length],
    ]

  return (
    <>
      <Topbar
        title={isIssuer ? `Institution overview${user?.institution ? `: ${user.institution}` : ''}` : `Welcome, ${user?.name || 'User'}`}
        subtitle={isIssuer ? 'Review applications and manage certificates issued by your institution.' : 'Track your applications and issued certificates.'}
      />
      <div className="content">
        <section className="kpi-grid">
          {stats.map(([label, value]) => (
            <div className="kpi" key={label}>
              <p>{label}</p>
              <h3>{value}</h3>
            </div>
          ))}
        </section>

        {error && <div className="field-error">{error}</div>}
        <section className="panel table-panel">
          <div className="panel-head">
            <div>
              <h2>{isIssuer ? 'Applications for your institution' : 'My recent applications'}</h2>
              <p>{isIssuer ? 'Review and process assigned requests.' : 'Follow the latest status of your submissions.'}</p>
            </div>
            <Link className="btn secondary small" to={isIssuer ? '/issuer/applications' : '/user/applications'}>
              {isIssuer ? 'View applications →' : 'View my applications →'}
            </Link>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {['Application ID', 'Applicant', 'Course', 'Submitted', 'Status', 'Reviewer', 'Action'].map((column) => (
                    <th key={column}>{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 5).map((item) => (
                  <tr key={item.id}>
                    <td className="mono">{item.id}</td>
                    <td>{item.applicant}</td>
                    <td>{item.course}</td>
                    <td>{item.submittedAt}</td>
                    <td><StatusBadge>{item.status}</StatusBadge></td>
                    <td>{item.reviewer}</td>
                    <td><Link className="table-action" to={`${isIssuer ? '/issuer' : '/user'}/applications/${item.id}`}>View →</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length === 0 && !error && <p className="state-panel">No applications yet.</p>}
          </div>
        </section>
        {!isIssuer && (
          <div className="page-actions">
            <Link className="btn primary" to="/user/applications/new">Submit a new application</Link>
            <Link className="btn secondary" to="/user/profile">Manage profile</Link>
          </div>
        )}
      </div>
    </>
  )
}

function ApplicationsPage() {
  const [rows, setRows] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('ALL')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const isIssuer = authApi.getCurrentUser()?.role === 'ISSUER'

  useEffect(() => {
    let active = true
    applicationApi.list()
      .then((response) => {
        if (active) setRows(response.data)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Applications could not be loaded.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const filtered = rows.filter((row) => {
    const matchesText = [row.applicant, row.id, row.course].join(' ').toLowerCase().includes(search.toLowerCase())
    const matchesStatus = status === 'ALL' || row.status === status
    return matchesText && matchesStatus
  })

  return (
    <>
      <Topbar
        title={isIssuer ? 'Institution applications' : 'My applications'}
        subtitle={isIssuer ? 'Review requests assigned to your institution.' : 'Review your submitted certificate applications and their status.'}
      />
      <div className="content">
        <div className="page-actions">
          <div className="filter-search">
            <span>⌕</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search applications" />
          </div>
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="ALL">Status: All</option>
            <option value="PENDING">Pending</option>
            <option value="UNDER_REVIEW">Under review</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="CERTIFICATE ISSUED">Certificate issued</option>
          </select>
          {isIssuer
            ? <Link className="btn secondary" to="/issuer/certificates">Issued certificates</Link>
            : <Link className="btn primary" to="/user/applications/new">Submit new application</Link>}
        </div>

        {error && <div className="field-error">{error}</div>}
        {loading ? (
          <div className="state-panel">Loading applications...</div>
        ) : (
          <section className="panel table-panel">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    {['Application ID', 'Applicant', 'Course', 'Submitted', 'Status', 'Reviewer', 'Action'].map((column) => (
                      <th key={column}>{column}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item) => (
                    <tr key={item.id}>
                      <td className="mono">{item.id}</td>
                      <td>{item.applicant}</td>
                      <td>{item.course}</td>
                      <td>{item.submittedAt}</td>
                      <td><StatusBadge>{item.status}</StatusBadge></td>
                      <td>{item.reviewer}</td>
                      <td><Link className="table-action" to={`${isIssuer ? '/issuer' : '/user'}/applications/${item.id}`}>View →</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && !loading && <p className="state-panel">No applications match this filter.</p>}
            </div>
          </section>
        )}
      </div>
    </>
  )
}

function ApplicationDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isIssuer = authApi.getCurrentUser()?.role === 'ISSUER'
  const [application, setApplication] = useState(null)
  const [documents, setDocuments] = useState([])
  const [rejectionReason, setRejectionReason] = useState('')
  const [actionError, setActionError] = useState('')
  const [loadingError, setLoadingError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    Promise.all([applicationApi.getById(id), applicationApi.listDocuments(id)])
      .then(([applicationResponse, documentResponse]) => {
        if (active) {
          setApplication(applicationResponse.data)
          setDocuments(documentResponse)
        }
      })
      .catch((error) => {
        if (active) setLoadingError(error.message || 'Application could not be loaded.')
      })
    return () => { active = false }
  }, [id])

  const updateStatus = async (status) => {
    setSaving(true)
    setActionError('')
    try {
      const response = await applicationApi.updateStatus(id, status, rejectionReason)
      setApplication(response.data)
    } catch (error) {
      setActionError(error.message || 'Could not update the application.')
    } finally {
      setSaving(false)
    }
  }

  const startReview = async () => {
    setSaving(true)
    setActionError('')
    try {
      setApplication(await applicationApi.review(id))
    } catch (error) {
      setActionError(error.message || 'Could not start the review.')
    } finally {
      setSaving(false)
    }
  }

  const issueCertificate = async () => {
    setSaving(true)
    setActionError('')
    try {
      const result = await applicationApi.issue(id)
      setApplication(result.application)
    } catch (error) {
      setActionError(error.message || 'Could not issue the certificate.')
    } finally {
      setSaving(false)
    }
  }

  const resubmit = async () => {
    setSaving(true)
    setActionError('')
    try {
      setApplication(await applicationApi.resubmit(id, {
        course: application.course,
        comments: application.comments,
      }))
    } catch (error) {
      setActionError(error.message || 'Could not resubmit the application.')
    } finally {
      setSaving(false)
    }
  }

  const downloadDocument = async (document) => {
    try {
      const blob = await applicationApi.downloadDocument(id, document.id)
      const url = URL.createObjectURL(blob)
      const anchor = window.document.createElement('a')
      anchor.href = url
      anchor.download = document.fileName
      anchor.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      setActionError(error.message || 'Could not download the document.')
    }
  }

  if (!application) {
    return <PageEmpty title="Application detail" message={loadingError || 'Application not found.'} />
  }

  return (
    <>
      <Topbar title={`Application ${application.id}`} subtitle={isIssuer ? 'Review this institution application and record your decision.' : 'Review your application details and status.'} />
      <div className="content detail-layout">
        <div className="detail-card">
          <div className="detail-head">
            <div>
              <span className="eyebrow-sub">Application ID</span>
              <h2>{application.id}</h2>
            </div>
            <StatusBadge>{application.status}</StatusBadge>
          </div>

          <div className="detail-grid">
            <div><span>Applicant</span><b>{application.applicant}</b></div>
            <div><span>Email</span><b>{application.email}</b></div>
            <div><span>Course</span><b>{application.course}</b></div>
            <div><span>Institution</span><b>{application.institution}</b></div>
            <div><span>Submitted</span><b>{application.submittedAt}</b></div>
            <div><span>Reviewer</span><b>{application.reviewer}</b></div>
          </div>

          <div className="detail-block">
            <h3>Supporting documents</h3>
            <ul className="check-list">
              {documents.map((document) => (
                <li key={document.id}>
                  <button type="button" className="table-action" onClick={() => downloadDocument(document)}>
                    Download {document.fileName}
                  </button>
                </li>
              ))}
              {documents.length === 0 && application.documents.map((item) => <li key={item}>{item}</li>)}
              {documents.length === 0 && application.documents.length === 0 && <li>No uploaded documents.</li>}
            </ul>
          </div>

          {application.rejectionReason && (
            <div className="detail-block">
              <h3>Rejection reason</h3>
              <p>{application.rejectionReason}</p>
            </div>
          )}

          {isIssuer && (
            <div className="action-row">
              {application.status === 'PENDING' && (
                <button type="button" className="btn secondary" onClick={startReview} disabled={saving}>Start review</button>
              )}
              {['PENDING', 'UNDER_REVIEW'].includes(application.status) && (
                <>
                  <button type="button" className="btn primary" onClick={() => updateStatus('APPROVED')} disabled={saving}>Approve</button>
                  <label>
                    <span>Rejection reason</span>
                    <textarea value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} maxLength={1000} required />
                  </label>
                  <button type="button" className="btn secondary" onClick={() => updateStatus('REJECTED')} disabled={saving || !rejectionReason.trim()}>Reject</button>
                </>
              )}
              {application.status === 'APPROVED' && (
                <button type="button" className="btn primary" onClick={issueCertificate} disabled={saving}>Issue certificate</button>
              )}
              {application.status === 'CERTIFICATE ISSUED' && (
                <Link className="btn primary" to="/issuer/certificates">View issued certificates</Link>
              )}
            </div>
          )}
          {!isIssuer && application.status === 'REJECTED' && (
            <div className="action-row">
              <button type="button" className="btn primary" onClick={resubmit} disabled={saving}>Resubmit application</button>
            </div>
          )}
          {actionError && <div className="field-error">{actionError}</div>}
        </div>
      </div>
    </>
  )
}

function NewApplicationPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ institution: '', course: '', comments: '' })
  const [files, setFiles] = useState([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [createdId, setCreatedId] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setSaving(true)
    let applicationId = ''
    try {
      const application = await applicationApi.create(form)
      applicationId = application.id
      setCreatedId(applicationId)
      for (const file of files) {
        await applicationApi.uploadDocument(applicationId, file)
      }
      navigate(`/user/applications/${applicationId}`)
    } catch (requestError) {
      setError(applicationId
        ? `Application ${applicationId} was created, but a document upload failed: ${requestError.message}`
        : requestError.message || 'Application could not be submitted.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Topbar title="Submit a certificate application" subtitle="Provide the issuing institution and attach supporting records." />
      <div className="content detail-layout">
        <form className="detail-card" onSubmit={submit}>
          <label htmlFor="application-institution">Institution</label>
          <input id="application-institution" value={form.institution} onChange={(event) => setForm({ ...form, institution: event.target.value })} required />
          <label htmlFor="application-course">Certificate or course</label>
          <input id="application-course" value={form.course} onChange={(event) => setForm({ ...form, course: event.target.value })} required />
          <label htmlFor="application-comments">Additional details</label>
          <textarea id="application-comments" value={form.comments} onChange={(event) => setForm({ ...form, comments: event.target.value })} />
          <label htmlFor="application-files">Supporting documents (PDF, PNG, JPEG; up to 10 MB each)</label>
          <input id="application-files" type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" multiple onChange={(event) => setFiles(Array.from(event.target.files || []))} />
          {error && <div className="field-error">{error}</div>}
          <div className="action-row">
            {createdId
              ? <Link className="btn primary" to={`/user/applications/${createdId}`}>View application {createdId}</Link>
              : <button className="btn primary" type="submit" disabled={saving}>{saving ? 'Submitting...' : 'Submit application'}</button>}
            <Link className="btn secondary" to="/user/applications">Cancel</Link>
          </div>
        </form>
      </div>
    </>
  )
}

function ProfilePage() {
  const [profile, setProfile] = useState(null)
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    userApi.getMe().then(setProfile).catch((requestError) => setError(requestError.message || 'Profile could not be loaded.'))
  }, [])

  const save = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    try {
      const response = await userApi.updateMe({ name: profile.name, email: profile.email, ...(password ? { password } : {}) })
      setProfile(response.user)
      authApi.updateSession(response.token, response.user)
      setPassword('')
      setMessage('Profile updated.')
    } catch (requestError) {
      setError(requestError.message || 'Profile could not be updated.')
    }
  }

  if (!profile) return <PageEmpty title="Profile" message={error || 'Loading profile...'} />
  return (
    <>
      <Topbar title="Profile" subtitle="Update your account information." />
      <div className="content detail-layout">
        <form className="detail-card" onSubmit={save}>
          <label htmlFor="profile-name">Name</label>
          <input id="profile-name" value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} required />
          <label htmlFor="profile-email">Email</label>
          <input id="profile-email" type="email" value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} required />
          <label htmlFor="profile-password">New password (optional)</label>
          <input id="profile-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} autoComplete="new-password" />
          {error && <div className="field-error">{error}</div>}
          {message && <div className="field-success">{message}</div>}
          <button className="btn primary" type="submit">Save profile</button>
        </form>
      </div>
    </>
  )
}

function CertificatesPage() {
  const [rows, setRows] = useState([])
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const isIssuer = authApi.getCurrentUser()?.role === 'ISSUER'

  useEffect(() => {
    certificateApi.list()
      .then((response) => setRows(response.data))
      .catch((requestError) => setError(requestError.message || 'Certificates could not be loaded.'))
  }, [])

  const filtered = rows.filter((row) => [row.id, row.recipient, row.course].join(' ').toLowerCase().includes(search.toLowerCase()))

  return (
    <>
      <Topbar title={isIssuer ? 'Issued certificates' : 'My certificates'} subtitle={isIssuer ? 'View and manage credentials issued by your institution.' : 'View the certificates issued to your account.'} />
      <div className="content">
        <div className="page-actions">
          <div className="filter-search">
            <span>⌕</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search certificates" />
          </div>
          <Link className="btn secondary" to="/verify">Verify a certificate</Link>
        </div>

        {error && <div className="field-error">{error}</div>}
        <section className="panel table-panel">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {['Certificate ID', 'Recipient', 'Course', 'Issue date', 'Status', 'Verification', 'Action'].map((column) => (
                    <th key={column}>{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td className="mono">{item.id}</td>
                    <td>{item.recipient}</td>
                    <td>{item.course}</td>
                    <td>{item.issuedAt}</td>
                    <td><StatusBadge>{item.status}</StatusBadge></td>
                    <td>{item.verificationCount}</td>
                    <td><Link className="table-action" to={`${isIssuer ? '/issuer' : '/user'}/certificates/${item.id}`}>View →</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length === 0 && !error && <p className="state-panel">No certificates found.</p>}
          </div>
        </section>
      </div>
    </>
  )
}

function CertificateDetailPage() {
  const { id } = useParams()
  const [certificate, setCertificate] = useState(null)
  const [error, setError] = useState('')
  const [revokeReason, setRevokeReason] = useState('')
  const [saving, setSaving] = useState(false)
  const isIssuer = authApi.getCurrentUser()?.role === 'ISSUER'

  useEffect(() => {
    certificateApi.getById(id)
      .then((response) => setCertificate(response.data))
      .catch((requestError) => setError(requestError.message || 'Certificate could not be loaded.'))
  }, [id])

  if (!certificate) {
    return <PageEmpty title="Certificate detail" message={error || 'Certificate not found.'} />
  }

  const downloadRecord = () => {
    const record = [
      'CertiVerify Global - Certificate Record',
      `Certificate ID: ${certificate.id}`,
      `Recipient: ${certificate.recipient}`,
      `Course: ${certificate.course}`,
      `Institution: ${certificate.institution}`,
      `Issue date: ${certificate.issuedAt}`,
      `Status: ${certificate.status}`,
    ].join('\r\n')
    const url = URL.createObjectURL(new Blob([record], { type: 'text/plain;charset=utf-8' }))
    const anchor = window.document.createElement('a')
    anchor.href = url
    anchor.download = `${certificate.id}-record.txt`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const revoke = async () => {
    setError('')
    setSaving(true)
    try {
      setCertificate(await certificateApi.revoke(id, revokeReason))
      setRevokeReason('')
    } catch (requestError) {
      setError(requestError.message || 'Certificate could not be revoked.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Topbar title={`Certificate ${certificate.id}`} subtitle="Certificate details and public verification status." />
      <div className="content detail-layout">
        <div className="detail-card certificate-print-card">
          <div className="detail-head">
            <div>
              <span className="eyebrow-sub">Certificate</span>
              <h2>{certificate.id}</h2>
            </div>
            <StatusBadge>{certificate.status}</StatusBadge>
          </div>

          <div className="detail-grid">
            <div><span>Recipient</span><b>{certificate.recipient}</b></div>
            <div><span>Course</span><b>{certificate.course}</b></div>
            <div><span>Institution</span><b>{certificate.institution}</b></div>
            <div><span>Issue date</span><b>{certificate.issuedAt}</b></div>
            <div><span>Verification URL</span><b>{window.location.origin}/verify/{certificate.id}</b></div>
          </div>

          <div className="action-row">
            <button type="button" className="btn primary" onClick={() => window.print()}>Print / Save as PDF</button>
            <button type="button" className="btn secondary" onClick={downloadRecord}>Download details</button>
            <Link className="btn primary" to={`/verify/${certificate.id}`}>Verify</Link>
          </div>
          {certificate.revocationReason && <p>Revocation reason: {certificate.revocationReason}</p>}
          {isIssuer && certificate.status !== 'REVOKED' && (
            <div className="action-row">
              <label>
                <span>Revocation reason</span>
                <textarea value={revokeReason} onChange={(event) => setRevokeReason(event.target.value)} maxLength={1000} required />
              </label>
              <button type="button" className="btn secondary" onClick={revoke} disabled={saving || !revokeReason.trim()}>
                {saving ? 'Revoking...' : 'Revoke certificate'}
              </button>
            </div>
          )}
          {error && <div className="field-error">{error}</div>}
        </div>
      </div>
    </>
  )
}

function VerifyPage() {
  const navigate = useNavigate()
  const params = useParams()
  const [value, setValue] = useState(params.certificateId || '')
  const [loading, setLoading] = useState(Boolean(params.certificateId))
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const certId = params.certificateId
    if (!certId) {
      setLoading(false)
      setResult(null)
      return
    }

    let active = true
    setLoading(true)
    certificateApi.verify(certId).then((response) => {
      if (active) {
        setResult(response)
        setError('')
      }
    }).catch(() => {
      if (active) {
        setResult({ status: 'INVALID' })
        setError('Verification could not be completed.')
      }
    }).finally(() => {
      if (active) setLoading(false)
    })

    return () => { active = false }
  }, [params.certificateId])

  const handleSubmit = async (event) => {
    event.preventDefault()
    const certId = value.trim()
    if (!certId) {
      setError('Please enter a certificate ID or verification code.')
      return
    }
    navigate(`/verify/${encodeURIComponent(certId)}`)
  }

  return (
    <div className="verify-page">
      <header className="verify-nav">
        <Brand />
        <Link to="/" className="btn secondary small">← Back to site</Link>
      </header>

      <main>
        <div className="verify-eyebrow"><span>✓</span> PUBLIC CREDENTIAL VERIFICATION</div>
        <h1>Verify a certificate.</h1>
        <p>Instantly confirm whether a CertiVerify Global credential is authentic and issued by a registered institution.</p>

        <form className="verify-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="verify-input">Certificate ID</label>
          <div>
            <input id="verify-input" value={value} onChange={(event) => setValue(event.target.value)} placeholder="CVG-12345678" />
            <button type="submit" className="btn primary" disabled={loading}>{loading ? 'Verifying...' : 'Verify credential'} <b>→</b></button>
          </div>
        </form>

        {error && <div className="field-error">{error}</div>}

        {!loading && result && (
          <div className="verification-result">
            <div className={`verified-seal ${result.status.toLowerCase()}`}>
              {result.status === 'VALID' ? '✓' : result.status === 'REVOKED' ? '⚠' : '✕'}
            </div>
            <h2>{result.status === 'VALID' ? 'Certificate verified' : result.status === 'REVOKED' ? 'Certificate revoked' : 'Verification failed'}</h2>
            <p>{result.message || (result.status === 'VALID' ? 'This credential is authentic and issued by a registered institution.' : 'The certificate could not be authenticated.')}</p>

            {result.data && (
              <div className="result-grid">
                {[
                  ['Certificate ID', result.data.id],
                  ['Recipient', result.data.recipient],
                  ['Course', result.data.course],
                  ['Institution', result.data.institution],
                  ['Issue date', result.data.issuedAt],
                  ['Notes', result.data.notes || 'Verified'],
                ].map(([label, value]) => (
                  <div key={label}><span>{label}</span><b>{value}</b></div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

function VerificationHistoryPage() {
  const [rows, setRows] = useState([])

  useEffect(() => {
    verificationApi.list().then((response) => setRows(response.data))
  }, [])

  return (
    <>
      <Topbar title="Verification history" subtitle="Review all verification activity and outcomes." />
      <div className="content">
        <section className="panel table-panel">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {['Verification ID', 'Certificate ID', 'Date/time', 'Result', 'Source'].map((column) => (
                    <th key={column}>{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td className="mono">{row.id}</td>
                    <td className="mono">{row.certificateId}</td>
                    <td>{row.checkedAt}</td>
                    <td><StatusBadge>{row.result}</StatusBadge></td>
                    <td>{row.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  )
}

function UsersPage() {
  const [rows, setRows] = useState([])
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', password: '', institution: '', role: 'USER' })

  const refresh = () => userApi.list().then(setRows).catch((requestError) => setError(requestError.message))

  useEffect(() => {
    refresh()
  }, [])

  const save = async (event) => {
    event.preventDefault()
    setError('')
    try {
      const payload = { ...form }
      if (!payload.password) delete payload.password
      if (editing) await userApi.update(editing.id, payload)
      else await userApi.create(payload)
      setEditing(null)
      setForm({ name: '', email: '', password: '', institution: '', role: 'USER' })
      await refresh()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const edit = (user) => {
    setEditing(user)
    setForm({ name: user.name, email: user.email, password: '', institution: user.institution || '', role: user.role })
  }

  const deactivate = async (user) => {
    if (!window.confirm(`Deactivate ${user.name}?`)) return
    setError('')
    try {
      await userApi.remove(user.id)
      await refresh()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <>
      <Topbar title="Users" subtitle="Manage user access and institutional roles." />
      <div className="content">
        <section className="panel setting-section">
          <h2>{editing ? 'Edit user' : 'Add user'}</h2>
          <form onSubmit={save}>
            <div className="form-grid">
              <label>Name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
              <label>Email<input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
              <label>Password<input required={!editing} minLength={8} type="password" autoComplete="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></label>
              <label>Institution<input value={form.institution} onChange={(event) => setForm({ ...form, institution: event.target.value })} /></label>
              <label>Role<select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}><option>USER</option><option>INSTITUTION</option><option>INSTITUTION_ADMIN</option><option>ADMIN</option></select></label>
            </div>
            <button type="submit" className="btn primary small">{editing ? 'Save user' : 'Create user'}</button>
            {editing && <button type="button" className="btn secondary small" onClick={() => { setEditing(null); setForm({ name: '', email: '', password: '', institution: '', role: 'USER' }) }}>Cancel</button>}
          </form>
        </section>
        {error && <p role="alert" className="field-error">{error}</p>}
        <section className="panel table-panel">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {['User ID', 'Name', 'Email', 'Institution', 'Role', 'Status', 'Actions'].map((column) => <th key={column}>{column}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((user) => (
                  <tr key={user.id}>
                    <td className="mono">{user.id}</td>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.institution}</td>
                    <td>{user.role}</td>
                    <td><StatusBadge>{user.status}</StatusBadge></td>
                    <td><button type="button" className="table-action" onClick={() => edit(user)}>Edit</button><button type="button" className="table-action" onClick={() => deactivate(user)}>Deactivate</button></td>
                  </tr>
                ))}
                {!rows.length && <tr><td colSpan="7">No users returned by the service.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  )
}

function InstitutionsPage() {
  const [rows, setRows] = useState([])
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', contactEmail: '', region: '' })

  const refresh = () => institutionApi.list().then(setRows).catch((requestError) => setError(requestError.message))

  useEffect(() => {
    refresh()
  }, [])

  const save = async (event) => {
    event.preventDefault()
    setError('')
    try {
      if (editing) await institutionApi.update(editing.id, form)
      else await institutionApi.create(form)
      setEditing(null)
      setForm({ name: '', contactEmail: '', region: '' })
      await refresh()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const deactivate = async (institution) => {
    if (!window.confirm(`Deactivate ${institution.name}?`)) return
    setError('')
    try {
      await institutionApi.remove(institution.id)
      await refresh()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <>
      <Topbar title="Institutions" subtitle="Track institution profiles and operational status." />
      <div className="content">
        <section className="panel setting-section">
          <h2>{editing ? 'Edit institution' : 'Add institution'}</h2>
          <form onSubmit={save}>
            <div className="form-grid">
              <label>Institution name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
              <label>Contact email<input required type="email" value={form.contactEmail} onChange={(event) => setForm({ ...form, contactEmail: event.target.value })} /></label>
              <label>Region<input required value={form.region} onChange={(event) => setForm({ ...form, region: event.target.value })} /></label>
            </div>
            <button type="submit" className="btn primary small">{editing ? 'Save institution' : 'Create institution'}</button>
            {editing && <button type="button" className="btn secondary small" onClick={() => { setEditing(null); setForm({ name: '', contactEmail: '', region: '' }) }}>Cancel</button>}
          </form>
        </section>
        {error && <p role="alert" className="field-error">{error}</p>}
        <section className="panel table-panel">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {['Institution ID', 'Institution name', 'Contact', 'Status', 'Region', 'Actions'].map((column) => <th key={column}>{column}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((institution) => (
                  <tr key={institution.id}>
                    <td className="mono">{institution.id}</td>
                    <td>{institution.name}</td>
                    <td>{institution.contactEmail}</td>
                    <td><StatusBadge>{institution.status}</StatusBadge></td>
                    <td>{institution.region}</td>
                    <td><button type="button" className="table-action" onClick={() => { setEditing(institution); setForm({ name: institution.name, contactEmail: institution.contactEmail, region: institution.region || '' }) }}>Edit</button><button type="button" className="table-action" onClick={() => deactivate(institution)}>Deactivate</button></td>
                  </tr>
                ))}
                {!rows.length && <tr><td colSpan="6">No institutions returned by the service.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  )
}

function AuditLogsPage() {
  return (
    <>
      <Topbar title="Audit logs" subtitle="Review platform action history across institutional workflows." />
      <div className="content">
        <section className="panel table-panel">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {['Timestamp', 'User', 'Action', 'Resource', 'Resource ID', 'Result'].map((column) => <th key={column}>{column}</th>)}
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={`${log.timestamp}-${log.resourceId}`}>
                    <td>{log.timestamp}</td>
                    <td>{log.user}</td>
                    <td>{log.action}</td>
                    <td>{log.resource}</td>
                    <td className="mono">{log.resourceId}</td>
                    <td><StatusBadge>{log.result}</StatusBadge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  )
}

function ApiIntegrationsPage() {
  return (
    <>
      <Topbar title="API & integrations" subtitle="Operational overview of connected platform services and request health." />
      <div className="content">
        <section className="kpi-grid">
          {[
            { icon: '◌', label: 'API status', value: 'Healthy', trend: '99.9%', tone: 'green' },
            { icon: '▣', label: 'Request volume', value: '42.6k', trend: '12.4%', tone: 'blue' },
            { icon: '✓', label: 'Successful requests', value: '41.7k', trend: '15.1%', tone: 'green' },
            { icon: '⌁', label: 'Failed requests', value: '148', trend: '2.7%', tone: 'amber' },
          ].map((item) => <KpiCard key={item.label} {...item} />)}
        </section>

        <section className="service-grid">
          {serviceStatus.map((service) => (
            <article className="service-card" key={service.name}>
              <div>
                <span className="icon">⌁</span>
                <StatusBadge>{service.status}</StatusBadge>
              </div>
              <h3>{service.name}</h3>
              <p>Service responding with monitored operational status.</p>
              <div className="service-stats">
                <span><b>{service.responseTime}</b> Response</span>
                <span><b>{service.requestCount}</b> Requests</span>
                <span><b>{service.errorRate}</b> Errors</span>
              </div>
            </article>
          ))}
        </section>
      </div>
    </>
  )
}

function SystemHealthPage() {
  return (
    <>
      <Topbar title="System health" subtitle="Track health and resilience of the certificate platform ecosystem." />
      <div className="content">
        <div className="health-banner">
          <div><span className="pulse" /> ALL SYSTEMS OPERATIONAL</div>
          <p>Last health check: moments ago</p>
        </div>
        <section className="service-grid">
          {serviceStatus.map((service) => (
            <article className="service-card" key={service.name}>
              <div>
                <span className="icon">⌁</span>
                <StatusBadge>{service.status}</StatusBadge>
              </div>
              <h3>{service.name}</h3>
              <p>Service responding normally.</p>
              <div className="service-stats">
                <span><b>{service.responseTime}</b> Response</span>
                <span><b>{service.requestCount}</b> Requests</span>
                <span><b>{service.errorRate}</b> Errors</span>
              </div>
            </article>
          ))}
        </section>
      </div>
    </>
  )
}

function NotificationsPage() {
  return (
    <>
      <Topbar title="Notifications" subtitle="Review alerts and institution updates." />
      <div className="content">
        <section className="panel table-panel">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {[' ', 'Title', 'Detail', 'Timestamp', 'Action'].map((column) => <th key={column}>{column}</th>)}
                </tr>
              </thead>
              <tbody>
                {notifications.map((notification) => (
                  <tr key={notification.id}>
                    <td>{notification.read ? '✓' : '•'}</td>
                    <td>{notification.title}</td>
                    <td>{notification.detail}</td>
                    <td>{notification.timestamp}</td>
                    <td><button type="button" className="table-action">{notification.read ? 'Open' : 'Mark as read'}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  )
}

function SettingsPage() {
  return (
    <>
      <Topbar title="Settings" subtitle="Manage account, institution, and security preferences." />
      <div className="content settings">
        <div className="settings-nav">
          <button className="active" type="button">Account</button>
          <button type="button">Security</button>
          <button type="button">Institution</button>
        </div>

        <div className="settings-main">
          <section className="panel setting-section">
            <h2>Account details</h2>
            <p>Update profile information associated with your institutional account.</p>
            <div className="profile-row">
              <div className="profile-avatar">AM</div>
              <div>
                <b>Profile photo</b>
                <small>PNG or JPG up to 2MB</small>
              </div>
              <button type="button" className="btn secondary small">Change photo</button>
            </div>
            <div className="form-grid">
              <label>
                Full name
                <input defaultValue="Alex Morgan" />
              </label>
              <label>
                Email address
                <input defaultValue="admin@northbridge.edu" />
              </label>
            </div>
            <button type="button" className="btn primary">Save changes</button>
          </section>
        </div>
      </div>
    </>
  )
}

function PageEmpty({ title, message }) {
  return (
    <>
      <Topbar title={title} subtitle="Secure institutional operations dashboard." />
      <div className="content">
        <div className="empty">
          <span>◈</span>
          <h2>{title}</h2>
          <p>{message}</p>
          <Link className="btn primary" to="/dashboard">Return to dashboard</Link>
        </div>
      </div>
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><SignupPage /></PublicRoute>} />
        <Route path="/verify" element={<VerifyPage />} />
        <Route path="/verify/:certificateId" element={<VerifyPage />} />

        <Route element={<RequireAuth />}>
          <Route path="/dashboard" element={<HomeRedirect />} />
          <Route path="/applications" element={<RoleRedirect userPath="/user/applications" issuerPath="/issuer/applications" />} />
          <Route path="/applications/:id" element={<LegacyApplicationRedirect />} />
          <Route path="/certificates" element={<RoleRedirect userPath="/user/certificates" issuerPath="/issuer/certificates" />} />
          <Route path="/certificates/:id" element={<LegacyCertificateRedirect />} />

          <Route element={<RequireRole role="USER" />}>
            <Route path="/user/dashboard" element={<DashboardPage />} />
            <Route path="/user/applications" element={<ApplicationsPage />} />
            <Route path="/user/applications/new" element={<NewApplicationPage />} />
            <Route path="/user/applications/:id" element={<ApplicationDetailPage />} />
            <Route path="/user/certificates" element={<CertificatesPage />} />
            <Route path="/user/certificates/:id" element={<CertificateDetailPage />} />
            <Route path="/user/profile" element={<ProfilePage />} />
          </Route>

          <Route element={<RequireRole role="ISSUER" />}>
            <Route path="/issuer/dashboard" element={<DashboardPage />} />
            <Route path="/issuer/applications" element={<ApplicationsPage />} />
            <Route path="/issuer/applications/:id" element={<ApplicationDetailPage />} />
            <Route path="/issuer/certificates" element={<CertificatesPage />} />
            <Route path="/issuer/certificates/:id" element={<CertificateDetailPage />} />
            <Route path="/issuer/profile" element={<ProfilePage />} />
          </Route>
        </Route>

        <Route path="*" element={<PageEmpty title="Page not found" message="The requested CertiVerify page does not exist." />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
