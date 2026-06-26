import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./components/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ChatWidget from "./components/ChatWidget";

import Home from "./pages/Home";
import Destinations from "./pages/Destinations";
import DestinationDetail from "./pages/DestinationDetail";
import Tours from "./pages/Tours";
import Bookings from "./pages/Bookings";
import Listings from "./pages/Listings";
import ListingDetail from "./pages/ListingDetail";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import GuideProfile from "./pages/GuideProfile";
import CompanyDashboard from "./pages/CompanyDashboard";

// Аялагчийн жирийн сайт (нэвтэрсэн аялагчид)
function TravelerSite() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/destinations" element={<Destinations />} />
        <Route path="/destinations/:id" element={<DestinationDetail />} />
        <Route path="/listings" element={<Listings />} />
        <Route path="/listings/:id" element={<ListingDetail />} />
        <Route path="/tours" element={<Tours />} />
        <Route path="/bookings" element={<Bookings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
      <ChatWidget />
    </>
  );
}

// Нэвтрээгүй хэрэглэгч — зөвхөн login/register
function AuthOnly() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

function RoleRouter() {
  const { user, ready } = useAuth();
  if (!ready) return null;

  // Нэвтрээгүй бол → login эхэлнэ
  if (!user) return <AuthOnly />;

  // Админ → зөвхөн хяналтын самбар
  if (user.role === "admin") {
    return (
      <Routes>
        <Route path="*" element={<AdminDashboard />} />
      </Routes>
    );
  }

  // Гайд → зөвхөн өөрийн профайл + зар
  if (user.role === "guide") {
    return (
      <Routes>
        <Route path="*" element={<GuideProfile />} />
      </Routes>
    );
  }

  // Компани → зөвхөн зар удирдах самбар
  if (user.role === "company") {
    return (
      <Routes>
        <Route path="*" element={<CompanyDashboard />} />
      </Routes>
    );
  }

  // Аялагч → жирийн сайт
  return <TravelerSite />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <RoleRouter />
      </BrowserRouter>
    </AuthProvider>
  );
}
