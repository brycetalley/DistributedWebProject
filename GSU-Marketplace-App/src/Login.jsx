import GusCircLogo from "./assets/GusCircLogo.png";
import EagleMarktetTitle from "./assets/EagleMarketTitle.png"
import Lock from "./assets/Lock.png"
import Email from "./assets/Email.png"
import Reveal from "./assets/Reveal.png"
import { useState } from "react";
import "./Login.css";

function Login(){
    const [showPassword, setShowPassword] = useState(false);

    return(
        <>
        <div className="LoginLeftUIBackground">
        <div className= "LoginCornerLogo">
        <img className = "LoginLogo1" src={GusCircLogo} alt="Logo" />
        <img className = "EagleMarkTitle1" src = {EagleMarktetTitle} alt = "Logo"/>
        <div  className = "LoginLeftDivider">
        <img className = "LoginLogo2" src={GusCircLogo} alt="Logo" />
        <img className = "EagleMarkTitle2" src = {EagleMarktetTitle} alt = "Logo"/>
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
        <div className = "LoginRightUi">
        <div className = "LoginWrapper">
        <div className = "Log_in">
        <h2>Log in</h2>
        <h4 span className = "emailtext">Use your @georgiasouthern.edu email.</h4>
        <h6>Student email</h6>

        <div className="InputField">
          <img className="InputIcon" src={Email} alt="" />
          <input className="Email_field" type="email" id="email" name="email" placeholder="Enter your @georgiasouthern.edu email" />
        </div>
         <h6>Password</h6>
        <div className="InputField PasswordField">
          <img className="InputIcon" src={Lock} alt="" />
          <input className="Password_field" type={showPassword ? "text" : "password"} id="password" name="password" placeholder="Enter your password" required />
          <button className="RevealButton" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"}>
            <img src={Reveal} alt="" />
          </button>
        </div>
          <h6 className = "Fgot_password">Forgot Password</h6>
          <div className= "Button_Layout">
          <button className= "Login_button">Login</button>
          <button className  = "Geust_button">Guest</button>
          </div>
        </div>
        
        </div>
        <div>
        </div>
        </div>
        </>
    );

    
}

export default Login