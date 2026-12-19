import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Adoption from "./Adoption";
import Admin from "./pages/Admin";
import { AuthProvider } from "./auth/AuthContext";
import {
  About,
  Contact,
  Donation,
  NotFound,
  Rescue,
  Services,
} from "./pages/InfoPages";
import { Login, Register } from "./pages/AuthPages";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/adoption" element={<Adoption />} />
          <Route path="/rescue" element={<Rescue />} />
          <Route path="/donation" element={<Donation />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;