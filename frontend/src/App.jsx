import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { HelmetProvider, Helmet } from 'react-helmet-async';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Taller from './pages/Taller';
import ChapaPintura from './pages/ChapaPintura';
import CitaChapa from './pages/CitaChapa';
import Exportacion from './pages/Exportacion';
import RutaCoche from './pages/RutaCoche';
import Catalogo from './pages/Catalogo';
import CarDetailPage from './pages/CarDetailPage';
import AdminLogin from './pages/AdminLogin';
import AdminPanel from './pages/AdminPanel';
import NotFound from './pages/NotFound';
import WhatsAppButton from './components/WhatsAppButton';
import MobileActionBar from './components/MobileActionBar';
import './index.css';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Dirección oficial de cada página para Google (evita duplicados con ?parámetros o barras finales)
const DOMINIO = 'https://talleresmo.com';
function Canonica() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/admin')) return null;
  const ruta = pathname !== '/' ? pathname.replace(/\/+$/, '') : '/';
  return <Helmet><link rel="canonical" href={DOMINIO + ruta} /></Helmet>;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}
export default function App() {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Canonica />
            <Toaster position="top-right" toastOptions={{ style: { background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid var(--border)', fontFamily: 'var(--font-body)' } }} />
            <Navbar />
            <main>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/taller" element={<Taller />} />
                <Route path="/chapa-y-pintura" element={<ChapaPintura />} />
                <Route path="/chapa-y-pintura/cita" element={<CitaChapa />} />
                <Route path="/exportacion" element={<Exportacion />} />
                <Route path="/exportacion/ruta" element={<RutaCoche />} />
                <Route path="/catalogo" element={<Catalogo />} />
                <Route path="/catalogo/:id" element={<CarDetailPage />} />
                <Route path="/admin" element={<AdminLogin />} />
                <Route path="/admin/panel" element={<PrivateRoute><AdminPanel /></PrivateRoute>} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <Footer />
            <MobileActionBar />
            <WhatsAppButton />
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </HelmetProvider>
  );
}
