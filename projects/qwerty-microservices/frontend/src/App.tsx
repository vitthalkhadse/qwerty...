import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Layout from './components/layout/Layout';
import Home from './pages/Home/Home';
import Products from './pages/Products/Products';
import ProductDetail from './pages/ProductDetail/ProductDetail';
import Cart from './pages/Cart/Cart';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import Profile from './pages/profile/Profile';
import Orders from './pages/Orders/Orders';
import Checkout from './pages/Checkout/Checkout';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';

const INK = '#182028';
const PAPER = '#F6F1E7';
const CARD = '#FFFDF8';
const GREEN = '#4CC38A';
const SKY = '#8EC5F0';
const SUN = '#FFD25E';

const hard = (n: number) => `${n}px ${n}px 0 ${INK}`;
const HEAD = '"Bricolage Grotesque", "Inter", "Segoe UI", sans-serif';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: INK, light: '#3a4652', dark: '#0d1217', contrastText: PAPER },
    secondary: { main: GREEN, light: '#8fdcb8', dark: '#1f8f63', contrastText: INK },
    info: { main: SKY },
    warning: { main: SUN },
    background: { default: PAPER, paper: CARD },
    text: { primary: INK, secondary: '#4d5a64' },
    divider: 'rgba(24,32,40,0.25)',
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: '"Inter", "Segoe UI", Roboto, Arial, sans-serif',
    h1: { fontFamily: HEAD, fontWeight: 800, fontSize: '3.6rem', lineHeight: 1.02, letterSpacing: '-0.03em' },
    h2: { fontFamily: HEAD, fontWeight: 800, fontSize: '2.6rem', lineHeight: 1.1, letterSpacing: '-0.025em' },
    h3: { fontFamily: HEAD, fontWeight: 800, fontSize: '2.1rem', lineHeight: 1.15, letterSpacing: '-0.02em' },
    h4: { fontFamily: HEAD, fontWeight: 700, fontSize: '1.6rem', letterSpacing: '-0.01em' },
    h5: { fontFamily: HEAD, fontWeight: 700, fontSize: '1.3rem' },
    h6: { fontFamily: HEAD, fontWeight: 700, fontSize: '1.05rem' },
    button: { fontWeight: 700, textTransform: 'none' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: PAPER,
          backgroundImage: 'radial-gradient(rgba(24,32,40,0.10) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
        },
        '::selection': { background: SUN },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 10, padding: '9px 20px', transition: 'transform .12s ease, box-shadow .12s ease' },
        contained: {
          border: `2px solid ${INK}`,
          boxShadow: hard(3),
          '&:hover': { transform: 'translate(2px, 2px)', boxShadow: hard(1) },
          '&:active': { transform: 'translate(3px, 3px)', boxShadow: 'none' },
          '&.Mui-disabled': { boxShadow: 'none', borderColor: '#aab3b9' },
        },
        containedPrimary: { backgroundColor: INK, color: PAPER, '&:hover': { backgroundColor: INK } },
        containedSecondary: { backgroundColor: GREEN, color: INK, '&:hover': { backgroundColor: GREEN } },
        outlined: {
          border: `2px solid ${INK}`,
          color: INK,
          backgroundColor: CARD,
          boxShadow: hard(3),
          '&:hover': { border: `2px solid ${INK}`, backgroundColor: SUN, transform: 'translate(2px, 2px)', boxShadow: hard(1) },
        },
        text: { color: INK, '&:hover': { backgroundColor: 'rgba(255,210,94,0.55)' } },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: CARD,
          border: `2px solid ${INK}`,
          boxShadow: hard(5),
          transition: 'transform .15s ease, box-shadow .15s ease',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
        rounded: { borderRadius: 12 },
        outlined: { border: `2px solid ${INK}`, boxShadow: hard(4) },
        elevation1: { border: `2px solid ${INK}`, boxShadow: hard(4) },
        elevation2: { border: `2px solid ${INK}`, boxShadow: hard(4) },
        elevation3: { border: `2px solid ${INK}`, boxShadow: hard(4) },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: '#ffffff',
          borderRadius: 10,
          '& .MuiOutlinedInput-notchedOutline': { borderWidth: 2, borderColor: INK },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: INK },
          '&.Mui-focused': { boxShadow: hard(3) },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: INK, borderWidth: 2 },
        },
      },
    },
    MuiInputLabel: { styleOverrides: { root: { '&.Mui-focused': { color: INK } } } },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 6, fontWeight: 700, border: `1.5px solid ${INK}` },
        colorSecondary: { backgroundColor: GREEN, color: INK },
      },
    },
    MuiBadge: { styleOverrides: { badge: { border: `2px solid ${INK}`, fontWeight: 800 } } },
    MuiAccordion: {
      styleOverrides: {
        root: {
          border: `2px solid ${INK}`,
          borderRadius: 10,
          boxShadow: 'none',
          backgroundColor: CARD,
          marginBottom: 12,
          '&:before': { display: 'none' },
          '&.Mui-expanded': { margin: '0 0 12px 0' },
          '&:first-of-type, &:last-of-type': { borderRadius: 10 },
        },
      },
    },
    MuiAlert: { styleOverrides: { root: { border: `2px solid ${INK}`, borderRadius: 10 } } },
    MuiDrawer: { styleOverrides: { paper: { backgroundColor: PAPER, borderRight: `2px solid ${INK}` } } },
    MuiFab: { styleOverrides: { root: { border: `2px solid ${INK}`, boxShadow: hard(3) } } },
    MuiDivider: { styleOverrides: { root: { borderColor: 'rgba(24,32,40,0.3)' } } },
    MuiAppBar: {
      styleOverrides: {
        root: { backgroundColor: PAPER, color: INK, boxShadow: 'none', borderBottom: `2px solid ${INK}` },
      },
    },
    MuiToolbar: { styleOverrides: { root: { minHeight: 68 } } },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <CartProvider>
          <Router>
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="products" element={<Products />} />
                <Route path="products/:id" element={<ProductDetail />} />
                <Route path="cart" element={<Cart />} />
                <Route
                  path="checkout"
                  element={
                    <ProtectedRoute>
                      <Checkout />
                    </ProtectedRoute>
                  }
                />
                <Route path="login" element={<Login />} />
                <Route path="register" element={<Register />} />
                <Route
                  path="profile"
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="orders"
                  element={
                    <ProtectedRoute>
                      <Orders />
                    </ProtectedRoute>
                  }
                />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;