import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import NavBar from "./Layout/NavBar";
import Footer from "./Layout/Footer";
import Dashboard from "./Pages/Dashboard";
import Login from "./Pages/Login";
import Register from "./Pages/Register";
import Signout from "./conponents/Signout";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Hero from "./Pages/Hero";
import Promise from "./Pages/Promise";
import Profile from "./Pages/Profile";
import About from "./Pages/About";
import Contact from "./Pages/Contact";
import ResetPassword from "./Pages/ResetPassword";
import { storeContext } from "./context/storeContext";
import { useContext } from "react";

function App() {
  const { isAuth } = useContext(storeContext);

  return (
    <Router>
      <NavBar />
      <ToastContainer />

      <Routes>
        <Route path="/" element={isAuth ? <Dashboard /> : <Hero />} />
        <Route
          path="/register"
          element={isAuth ? <Dashboard /> : <Register />}
        />
        <Route path="/login" element={isAuth ? <Dashboard /> : <Login />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/signout" element={isAuth ? <Signout /> : <Login />} />
        <Route path="/hero" element={isAuth ? <Dashboard /> : <Hero />} />
        <Route
          path="/promise/:promiseId"
          element={isAuth ? <Promise /> : <Login />}
        />
        <Route path="/profile" element={isAuth ? <Profile /> : <Login />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>

      <Footer />
    </Router>
  );
}

export default App;
