import GusCircLogo from "./assets/GusCircLogo.png";
import EagleMarktetTitle from "./assets/EagleMarketTitle.png"
import "./Login.css";

function Login(){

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
        </div>
        </div>
        </div>
        </>
    );

    
}

export default Login