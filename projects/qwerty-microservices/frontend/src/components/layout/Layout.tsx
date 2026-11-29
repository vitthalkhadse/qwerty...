import React from 'react';
import { Link as RouterLink, Outlet } from 'react-router-dom';
import { AppBar, Badge, Box, Button, Container, Toolbar, Typography } from '@mui/material';
import { ShoppingCart as ShoppingCartIcon } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const HEAD = '"Bricolage Grotesque", "Inter", sans-serif';
const HAND = '"Caveat", cursive';

const Layout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user, logout } = useAuth();
  const { itemCount } = useCart();

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="sticky" elevation={0}>
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ gap: 0.5 }}>
            <Box
              component={RouterLink}
              to="/"
              sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', gap: 1.2, textDecoration: 'none', color: 'inherit' }}
            >
              <Box component="img" src={`${process.env.PUBLIC_URL}/logo.png`} alt="qwerty logo" sx={{ height: 36 }} />
              <Typography sx={{ fontFamily: HEAD, fontWeight: 800, fontSize: '1.7rem', letterSpacing: '-0.04em' }}>
                qwerty
              </Typography>
            </Box>

            <Button component={RouterLink} to="/products">
              Shop
            </Button>

            {isAuthenticated && (
              <Button component={RouterLink} to="/orders">
                Orders
              </Button>
            )}

            <Button component={RouterLink} to="/cart" variant="outlined" sx={{ mx: 1, minWidth: 0, px: 1.6 }}>
              <Badge badgeContent={itemCount} color="warning">
                <ShoppingCartIcon />
              </Badge>
            </Button>

            {isAuthenticated ? (
              <>
                <Button component={RouterLink} to="/profile">
                  {user?.firstName || 'Profile'}
                </Button>
                <Button onClick={() => logout()}>Logout</Button>
              </>
            ) : (
              <>
                <Button component={RouterLink} to="/login">
                  Login
                </Button>
                <Button component={RouterLink} to="/register" variant="contained" color="secondary">
                  Sign up
                </Button>
              </>
            )}
          </Toolbar>
        </Container>
      </AppBar>

      <Box component="main" sx={{ flex: 1 }}>
        {children ?? <Outlet />}
      </Box>

      <Box component="footer" sx={{ bgcolor: '#182028', color: '#F6F1E7', mt: 10, borderTop: '2px solid #182028' }}>
        <Container maxWidth="lg" sx={{ py: 5 }}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box
                  component="img"
                  src={`${process.env.PUBLIC_URL}/logo.png`}
                  alt=""
                  sx={{ height: 40, bgcolor: '#F6F1E7', borderRadius: 1, p: 0.6 }}
                />
                <Typography sx={{ fontFamily: HEAD, fontWeight: 800, fontSize: '2.2rem', letterSpacing: '-0.04em' }}>
                  qwerty
                </Typography>
              </Box>
              <Typography sx={{ fontFamily: HAND, fontSize: '1.6rem', color: '#FFD25E', transform: 'rotate(-2deg)', mt: 0.5 }}>
                made for campus life
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: '#a9b5bd' }}>
              © {new Date().getFullYear()} qwerty. Tees, hoodies, caps, bottles &amp; bags for students.
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default Layout;
