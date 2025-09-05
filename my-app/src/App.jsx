import React from "react";
import { Link } from "react-router-dom";
import "./App.css";
import Navbar from "./navbar";
import logo from "./assets/logo3.png";

const images = [
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600",
  "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=600",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600",
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=600",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=600",
  "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=600",
  "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=600",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600",
];

const App = () => {
  const loopImages = [...images, ...images];

  return (
    <div className="main">
      <Navbar />

      <div className="content-wrapper">
        <div className="content text-center">
          <img className="logo" src={logo} alt="logo" />

          <h1 className="title mt-3">
            Welcome to <span className="text-highlight">TECH WORKER</span>
          </h1>
          <p className="subtitle">Connecting the best freelancers with clients.</p>

          <div className="buttons mt-4">
            <Link to="/freelancer-login">
              <button className="btn">Login</button>
            </Link>
            <Link to="/freelancer-signup">
              <button className="btn btn-secondary">Sign Up</button>
            </Link>
          </div>
        </div>
      </div>

      <div className="image-strip">
        <div className="image-track">
          {loopImages.map((src, i) => (
            <img key={i} src={src} className="scroll-img" alt={`scroll-${i}`} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default App;
