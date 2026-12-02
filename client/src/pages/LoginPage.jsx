
import { useState } from 'react';
import { Link } from 'react-router-dom';
import './LoginPage.css';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    // Connect authentication API here later.
    setMessage('Form validated. Authentication API is not connected yet.');
  };

  const handleUnavailable = (e) => {
    e.preventDefault();
    setMessage('This feature will be available soon.');
  };

  return (
    <div className="rt-login-page">

      {/* Left Side - Login Form */}
      <section className="rt-login-left">

        {/* Brand */}
        <header className="rt-login-header">
          <Link to="/" className="rt-brand">
            ReThread<span>.</span>
          </Link>

          <Link to="/shop" className="rt-shop-link">
            Back to shop ↗
          </Link>
        </header>

        {/* Login Content */}
        <main className="rt-login-content">

          <div className="rt-login-container">

            <span className="rt-eyebrow">
              GOOD TO HAVE YOU BACK
            </span>

            <h1 className="rt-login-heading">
              Welcome
              <br />
              back<span>.</span>
            </h1>

            <p className="rt-login-description">
              Good to see you again. Sign in to pick up
              where your next great find begins.
            </p>

            {message && (
              <div className="rt-form-message" role="status">
                {message}
              </div>
            )}

            <form
              className="rt-login-form"
              onSubmit={handleSubmit}
            >

              {/* Email */}
              <div className="rt-form-group">

                <label htmlFor="email">
                  Email address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setMessage('');
                  }}
                  required
                />

              </div>

              {/* Password */}
              <div className="rt-form-group">

                <div className="rt-label-row">

                  <label htmlFor="password">
                    Password
                  </label>

                  <button
                    type="button"
                    className="rt-forgot-password"
                    onClick={handleUnavailable}
                  >
                    Forgot password?
                  </button>

                </div>

                <div className="rt-password-wrapper">

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setMessage('');
                    }}
                    required
                  />

                  <button
                    type="button"
                    className="rt-password-toggle"
                    aria-label={
                      showPassword
                        ? 'Hide password'
                        : 'Show password'
                    }
                    aria-controls="password"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>

                </div>

              </div>

              {/* Remember Me */}
              <label className="rt-remember-me">

                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />

                <span>Keep me signed in</span>

              </label>

              {/* Submit */}
              <button
                type="submit"
                className="rt-sign-in-button"
              >
                Sign in
                <span aria-hidden="true">↗</span>
              </button>

            </form>

            {/* Register */}
            <p className="rt-register-text">
              Don't have an account?{' '}
              <Link to="/register">
                Join the community
              </Link>
            </p>

          </div>

        </main>

        {/* Footer */}
        <footer className="rt-login-footer">

          <span>
            © {new Date().getFullYear()} ReThread
          </span>

          <div className="rt-footer-links">

            <button type="button" onClick={handleUnavailable}>
              Privacy
            </button>

            <button type="button" onClick={handleUnavailable}>
              Need help?
            </button>

          </div>

        </footer>

      </section>

      {/* Right Side - Fashion Panel */}
      <aside className="rt-login-right">

        <div className="rt-fashion-panel">

          <div className="rt-fashion-image">

            <img
              src="/images/login-fashion.jpg"
              alt="Vintage sage green clothing in a sustainable fashion editorial"
            />

          </div>

          <div className="rt-fashion-content">

            <span className="rt-fashion-star" aria-hidden="true">
              ✳
            </span>

            <span className="rt-fashion-eyebrow">
              STYLE THAT COMES AROUND
            </span>

            <h2>
              Good clothes.
              <br />
              Better stories.
            </h2>

            <p>
              Find one-of-a-kind pieces with a past —
              and give them a future.
            </p>

          </div>

          <div className="rt-fashion-footer">

            <span>
              THOUGHTFULLY THRIFTED, ALWAYS.
            </span>

            <div className="rt-fashion-dots" aria-hidden="true">
              <span className="active"></span>
              <span></span>
              <span></span>
            </div>

          </div>

        </div>

      </aside>

    </div>
  );
}

export default LoginPage;
