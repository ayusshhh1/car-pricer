import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState } from "react";
import LandingPage  from "./pages/LandingPage.jsx";
import PredictPage  from "./pages/PredictPage.jsx";
import EDADashboard from "./pages/EDADashboard.jsx";
import About        from "./pages/About.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"        element={<LandingPage />}  />
        <Route path="/predict" element={<PredictPage />}  />
        <Route path="/eda"     element={<EDADashboard />} />
        <Route path="/about"   element={<About />}        />
      </Routes>
    </BrowserRouter>
  );
}
