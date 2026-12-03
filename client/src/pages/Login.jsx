import { useState } from 'react'

const styles = `
  :root {
    color: #33362f;
    background: #fffefa;
    color-scheme: light;
    font-family: 'DM Sans', 'Segoe UI', sans-serif;
    font-synthesis: none;
    text-rendering: optimizeLegibility;
    -webkit-font-smoothing: antialiased;
    --sans: 'DM Sans', 'Segoe UI', sans-serif;
  }
  * { box-sizing: border-box; }
  body { min-width: 320px; min-height: 100vh; margin: 0; }
  button, input { font: inherit; }
  #root { width: 100%; max-width: none; min-height: 100vh; margin: 0; border: 0; text-align: left; }
  a:focus-visible, button:focus-visible, input:focus-visible { outline: 2px solid #718267; outline-offset: 3px; }
  .login-page { min-height: 100vh; padding: 0 7.15%; }
  .site-header { height: 88px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #eeece5; }
  .brand { display: inline-flex; align-items: center; gap: 10px; color: #252a22; font-size: 23px; font-weight: 750; letter-spacing: -1.2px; text-decoration: none; }
  .brand-mark { display: grid; width: 31px; height: 31px; place-items: center; border: 1.5px solid #58674d; border-radius: 50%; color: #58674d; font-family: Georgia, serif; font-size: 19px; font-weight: 500; }
  .brand-period, .heading-period { color: #9c6245; }
  .header-links { display: flex; align-items: center; gap: 22px; color: #76766d; font-size: 12px; }
  .header-links a, .form-footer a { color: inherit; text-decoration: none; }
  .header-links > a:first-child { margin-right: 20px; color: #363a32; font-size: 13px; font-weight: 600; }
  .header-links .create-account-link { padding: 10px 15px; border: 1px solid #dcded5; border-radius: 4px; color: #363a32; font-size: 12px; font-weight: 650; }
  .header-links .create-account-link:hover { background: #f3f4ef; }
  .login-layout { display: grid; min-height: calc(100vh - 89px); grid-template-columns: minmax(340px, .94fr) minmax(400px, 1.06fr); gap: 8%; align-items: stretch; }
  .form-panel { display: flex; min-height: 680px; flex-direction: column; justify-content: space-between; padding: 70px 0 28px; }
  .form-content { width: 100%; max-width: 410px; margin: auto; }
  .eyebrow { display: flex; align-items: center; gap: 9px; margin: 0 0 23px; color: #7a7c70; font-size: 10px; font-weight: 650; letter-spacing: 1.35px; text-transform: uppercase; }
  .eyebrow-line { width: 21px; height: 1px; background: #9b684d; }
  .form-content h1 { margin: 0; color: #292c25; font-size: clamp(48px, 5vw, 65px); font-weight: 540; letter-spacing: -3.8px; line-height: .98; }
  .intro-copy { max-width: 350px; margin: 19px 0 34px; color: #77786f; font-size: 13px; line-height: 1.75; }
  .login-form { display: flex; flex-direction: column; }
  .login-form > label:not(.remember-option), .password-label-row label { margin-bottom: 8px; color: #44463f; font-size: 12px; font-weight: 650; }
  .login-form input[type='email'], .password-field input { width: 100%; height: 47px; padding: 0 14px; border: 1px solid #e3e3dc; border-radius: 4px; outline: none; background: #fff; color: #31342d; font-size: 12px; }
  .login-form input::placeholder { color: #a4a49d; }
  .login-form input[type='email']:focus, .password-field input:focus { border-color: #7d8b72; box-shadow: 0 0 0 3px rgb(102 116 93 / 12%); }
  .password-label-row { display: flex; align-items: center; justify-content: space-between; margin-top: 21px; }
  .password-label-row a, .signup-prompt a { color: #6e7d61; font-size: 11px; font-weight: 650; text-decoration: none; }
  .password-field { position: relative; }
  .password-field input { padding-right: 62px; }
  .password-toggle { position: absolute; top: 50%; right: 13px; padding: 4px 0 4px 5px; transform: translateY(-50%); border: 0; background: transparent; color: #74786d; cursor: pointer; font-size: 11px; font-weight: 600; }
  .remember-option { display: inline-flex; align-items: center; gap: 8px; align-self: flex-start; margin: 17px 0 24px; color: #77786f; cursor: pointer; font-size: 11px; }
  .remember-option input { width: 14px; height: 14px; margin: 0; accent-color: #65745a; }
  .submit-button { display: flex; height: 48px; align-items: center; justify-content: center; gap: 10px; border: 1px solid #34402f; border-radius: 4px; background: #34402f; color: #fff; cursor: pointer; font-size: 12px; font-weight: 650; transition: background-color 160ms ease, transform 160ms ease; }
  .submit-button:hover { transform: translateY(-1px); background: #45553d; }
  .form-message { margin: 13px 0 0; padding: 10px 12px; border-left: 2px solid #7d8b72; background: #f3f5f0; color: #52594b; font-size: 11px; line-height: 1.5; }
  .signup-prompt { margin: 23px 0 0; color: #85857c; font-size: 11px; text-align: center; }
  .form-footer { display: flex; justify-content: space-between; color: #9a9a91; font-size: 10px; }
  .form-footer div { display: flex; gap: 21px; }
  .story-panel { position: relative; display: flex; min-height: 570px; flex-direction: column; align-self: center; justify-content: space-between; overflow: hidden; aspect-ratio: .92; max-height: 760px; margin: 32px 0; padding: 27px 30px 21px; border-radius: 5px; background: #e8e8dc; color: #34392e; }
  .story-panel::before, .story-panel::after { position: absolute; width: 78%; aspect-ratio: 1; border: 1px solid rgb(112 124 98 / 14%); border-radius: 50%; content: ''; }
  .story-panel::before { top: 14%; right: -14%; }
  .story-panel::after { right: 14%; bottom: -31%; width: 80%; }
  .story-topline, .story-bottom { z-index: 1; display: flex; align-items: center; justify-content: space-between; color: #77806b; font-size: 8px; font-weight: 700; letter-spacing: 1.35px; }
  .story-index { color: #99998b; }
  .artwork { position: absolute; top: 8%; right: 0; left: 0; height: 57%; }
  .sun-disc { position: absolute; top: 6%; left: 27%; width: 51%; aspect-ratio: 1; border-radius: 50%; background: #d7d9c8; }
  .orbit { position: absolute; top: 8%; left: 14%; width: 72%; height: 77%; border: 1px solid rgb(122 132 105 / 32%); border-radius: 50%; transform: rotate(-24deg); }
  .orbit-two { top: 11%; left: 18%; width: 65%; height: 70%; transform: rotate(28deg); }
  .garment-card { position: absolute; top: 3%; left: 50%; display: flex; width: 48%; height: 92%; align-items: center; justify-content: center; transform: translateX(-50%) rotate(-3deg); border: 1px solid rgb(65 75 55 / 9%); border-radius: 3px; background: #f4f1e8; box-shadow: 0 18px 34px rgb(69 74 59 / 13%); }
  .garment-card::before { position: absolute; inset: 9px; border: 1px solid rgb(65 75 55 / 9%); content: ''; }
  .garment-tag { position: absolute; top: 15%; left: 12%; z-index: 1; color: #727d66; font-size: 8px; font-weight: 800; letter-spacing: 1.1px; line-height: 1.7; }
  .garment-tag span { font-size: 5px; letter-spacing: 1.5px; }
  .sweater-art { position: absolute; top: 8%; width: 82%; height: 82%; filter: drop-shadow(4px 8px 5px rgb(43 53 38 / 13%)); }
  .garment-caption { position: absolute; right: 12%; bottom: 12%; color: #76796e; font-family: Georgia, serif; font-size: 9px; font-style: italic; line-height: 1.35; text-align: right; }
  .art-sparkle { position: absolute; color: #a47553; font-size: 23px; }
  .sparkle-one { top: 20%; right: 18%; }
  .sparkle-two { bottom: 8%; left: 18%; font-size: 15px; }
  .floating-note { position: absolute; right: 11%; bottom: 6%; padding: 10px 14px; border: 1px solid rgb(115 125 101 / 17%); border-radius: 3px; background: #f0efe5; box-shadow: 0 7px 17px rgb(69 74 59 / 8%); color: #707665; font-family: Georgia, serif; font-size: 10px; font-style: italic; line-height: 1.55; transform: rotate(4deg); }
  .floating-note span { margin-right: 4px; color: #748565; font-family: var(--sans); font-size: 12px; }
  .story-copy { z-index: 1; margin-top: auto; padding-bottom: 8%; }
  .story-kicker { margin: 0 0 11px; color: #7b846e; font-size: 8px; font-weight: 700; letter-spacing: 1.5px; }
  .story-copy h2 { margin: 0; color: #34392f; font-size: clamp(30px, 3.2vw, 44px); font-weight: 520; letter-spacing: -1.9px; line-height: 1.04; }
  .story-copy > p:last-child { max-width: 255px; margin: 12px 0 0; color: #77796f; font-size: 11px; line-height: 1.65; }
  .story-bottom { z-index: 1; padding-top: 14px; border-top: 1px solid rgb(112 124 98 / 19%); font-size: 7px; }
  .story-dots { display: flex; gap: 5px; }
  .story-dots i { width: 4px; height: 4px; border-radius: 50%; background: #aeb39f; }
  .story-dots i:first-child { background: #66745a; }
  @media (min-width: 1500px) { .login-page { max-width: 1500px; margin: 0 auto; } }
  @media (max-width: 1000px) {
    .login-page { padding: 0 5%; }
    .login-layout { grid-template-columns: minmax(300px, .95fr) minmax(340px, 1.05fr); gap: 5%; }
    .story-panel { min-height: 540px; padding-right: 22px; padding-left: 22px; }
  }
  @media (max-width: 740px) {
    .login-page { padding: 0 22px; }
    .site-header { height: 72px; }
    .header-links { gap: 12px; }
    .header-links > a:first-child, .header-links > span { display: none; }
    .header-links .create-account-link { padding: 9px 11px; }
    .login-layout { display: flex; min-height: auto; flex-direction: column; gap: 20px; }
    .form-panel { min-height: 630px; padding: 56px 0 24px; }
    .story-panel { min-height: 530px; max-height: 650px; margin: 0 0 24px; aspect-ratio: .95; }
  }
  @media (max-width: 420px) {
    .login-page { padding: 0 17px; }
    .brand { font-size: 21px; }
    .form-panel { min-height: 620px; }
    .story-panel { min-height: 490px; padding: 22px 18px 18px; }
  }
  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; } }
`

function Login() {
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    setMessage('Your sign-in form is ready. Connect it to the authentication API to enable account access.')
  }

  return (
    <>
      <style>{styles}</style>
      <main className="login-page">
      <header className="site-header">
        <a className="brand" href="/" aria-label="ReThread home">
          <span className="brand-mark" aria-hidden="true">R</span>
          <span>rethread<span className="brand-period">.</span></span>
        </a>
        <nav className="header-links" aria-label="Main navigation">
          <a href="#shop">Shop</a>
          <span>New here?</span>
          <a className="create-account-link" href="#create-account">Create an account</a>
        </nav>
      </header>

      <div className="login-layout">
        <section className="form-panel" aria-labelledby="welcome-heading">
          <div className="form-content">
            <p className="eyebrow"><span className="eyebrow-line" /> A little more you, a lot less waste</p>
            <h1 id="welcome-heading">Welcome<br />back<span className="heading-period">.</span></h1>
            <p className="intro-copy">Good to see you again. Sign in to pick up where your next great find begins.</p>

            <form className="login-form" onSubmit={handleSubmit}>
              <label htmlFor="email">Email address</label>
              <input
                autoComplete="email"
                id="email"
                name="email"
                placeholder="you@example.com"
                required
                type="email"
              />

              <div className="password-label-row">
                <label htmlFor="password">Password</label>
                <a href="#forgot-password">Forgot password?</a>
              </div>
              <div className="password-field">
                <input
                  autoComplete="current-password"
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  required
                  type={showPassword ? 'text' : 'password'}
                />
                <button
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  type="button"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>

              <label className="remember-option">
                <input name="remember" type="checkbox" />
                <span>Keep me signed in</span>
              </label>

              <button className="submit-button" type="submit">
                Sign in <span aria-hidden="true">↗</span>
              </button>
              {message && <p aria-live="polite" className="form-message">{message}</p>}
            </form>

            <p className="signup-prompt">
              Don&apos;t have an account? <a href="#create-account">Join the community</a>
            </p>
          </div>
          <footer className="form-footer">
            <span>© 2026 ReThread</span>
            <div><a href="#privacy">Privacy</a><a href="#help">Need help?</a></div>
          </footer>
        </section>

        <aside className="story-panel" aria-label="ReThread secondhand fashion">
          <div className="story-topline">
            <span>THE ART OF SECOND CHANCES</span>
            <span className="story-index">01 / 03</span>
          </div>

          <div className="artwork" aria-hidden="true">
            <div className="sun-disc" />
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="garment-card">
              <div className="garment-tag">RE:WORN<br /><span>EST. AGAIN</span></div>
              <svg className="sweater-art" viewBox="0 0 260 290" fill="none">
                <path d="M88 37 112 22h36l24 15 38 16 31 71-35 16-18-36 4 151H58l4-151-18 36-35-16 31-71 48-16Z" fill="#75836B" />
                <path d="m88 37 20 24 22 17 22-17 20-24M108 61l22 17 22-17M58 254h148M64 104l-2 150m138-150 2 150" stroke="#59684F" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M111 23c2 14 8 25 19 34 11-9 17-20 19-34" stroke="#D3D7C8" strokeWidth="3" />
                <path d="M104 121h52M104 137h52M104 153h52" stroke="#8D9984" strokeWidth="3" strokeLinecap="round" />
              </svg>
              <span className="garment-caption">A softer kind of<br />statement piece.</span>
            </div>
            <span className="art-sparkle sparkle-one">✳</span>
            <span className="art-sparkle sparkle-two">✳</span>
            <div className="floating-note"><span>♻</span> Worn before.<br />Loved again.</div>
          </div>

          <div className="story-copy">
            <p className="story-kicker">STYLE THAT COMES AROUND</p>
            <h2>Good clothes.<br />Better stories.</h2>
            <p>Find one-of-a-kind pieces with a past — and give them a future.</p>
          </div>
          <div className="story-bottom">
            <span>THOUGHTFULLY THRIFTED, ALWAYS</span>
            <div className="story-dots" aria-hidden="true"><i /><i /><i /></div>
          </div>
        </aside>
      </div>
      </main>
    </>
  )
}

export default Login
