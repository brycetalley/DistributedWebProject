import GusCircLogo from "./assets/GusCircLogo.png";
import EagleMarktetTitle from "./assets/EagleMarketTitle.png"
import Lock from "./assets/Lock.png"
import Email from "./assets/Email.png"
import Reveal from "./assets/Reveal.png"
import { useState } from "react";
import "./Login.css";

function Login({ onContinue }){
    const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedEmail = email.trim().toLowerCase();
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);

    if (!isValidEmail) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 7) {
      setError("Password must be at least 7 characters.");
      return;
    }

    // Check the email and password against the database (server.js /api/login)
    try {
      const response = await fetch("http://localhost:3001/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Could not log in.");
        return;
      }

      // Remember who is logged in so other pages know (like which items are yours)
      localStorage.setItem("userRole", "user");
      localStorage.setItem("userId", data.id);
      localStorage.setItem("userName", data.name);
      localStorage.setItem("userEmail", data.email);
      alert(`Welcome back, ${data.name}!`);
      onContinue();
    } catch {
      setError("Can't reach the server. Is node server.js running?");
    }
  };

  const handleGuestLogin = () => {
    setError("");
    localStorage.setItem("userRole", "guest");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    alert("Continuing as Guest");
    onContinue();
  };

  return (
    <>
      <div className="LoginLeftUIBackground">
        <div className="LoginCornerLogo">
          <img className="LoginLogo1" src={GusCircLogo} alt="Georgia Southern logo" />
          <img className="EagleMarkTitle1" src={EagleMarktetTitle} alt="Eagle Market" />
          <div className="LoginLeftDivider">
            <img className="LoginLogo2" src={GusCircLogo} alt="" />
            <img className="EagleMarkTitle2" src={EagleMarktetTitle} alt="" />
            <h2 className="Heading1">Welcome back, eagle Gus Missed you.</h2>
            <h3 className="HailSouthern">HAIL SOUTHERN</h3>
          </div>
          <footer className="Footer">
            <span>Marketplace</span>
            <span>Meet the creators</span>
            <span>About us</span>
          </footer>
        </div>
      </div>
      <div className="LoginRightUi">
        <div className="LoginWrapper">
          <form className="Log_in" onSubmit={handleLogin}>
            <h2>Log in</h2>
            <h4 className="emailtext">Use your @georgiasouthern.edu email.</h4>
            <h6>Student email</h6>

            <div className="InputField">
              <img className="InputIcon" src={Email} alt="" />
              <input
                className="Email_field"
                type="email"
                id="email"
                name="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your @georgiasouthern.edu email"
                autoComplete="email"
                aria-describedby={error ? "login-error" : undefined}
              />
            </div>
            <h6>Password</h6>
            <div className="InputField PasswordField">
              <img className="InputIcon" src={Lock} alt="" />
              <input
                className="Password_field"
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                aria-describedby={error ? "login-error" : undefined}
                required
              />
              <button
                className="RevealButton"
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <img src={Reveal} alt="" />
              </button>
            </div>
            {error && <p className="LoginError" id="login-error" role="alert">{error}</p>}
            <h6 className="Fgot_password">Forgot Password</h6>
            <div className="Button_Layout">
              <button className="Login_button" type="submit">Login</button>
              <button className="Geust_button" type="button" onClick={handleGuestLogin}>Guest</button>
            </div>
          </form>
        </div>
      </div>
    </>
  );

    
}

export default Login