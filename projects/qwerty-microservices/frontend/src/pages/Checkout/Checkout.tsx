import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Divider,
  Grid,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import { CheckCircle as CheckCircleIcon } from '@mui/icons-material';
import { Link as RouterLink, Navigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { orderService } from '../../services/orderService';

const money = (n: number) => `$${n.toFixed(2)}`;

const Checkout: React.FC = () => {
  const { items, total, clearCart } = useCart();
  const { user } = useAuth();
  const [form, setForm] = useState({
    fullName: user ? `${user.firstName} ${user.lastName}`.trim() : '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
  });
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [orderId, setOrderId] = useState('');

  const subtotal = total;
  const shipping = subtotal >= 50 ? 0 : 4.99;
  const tax = subtotal * 0.08;
  const grandTotal = subtotal + shipping + tax;

  const handleChange = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [field]: e.target.value });

  const valid =
    form.fullName.trim() && form.phone.trim() && form.street.trim() && form.city.trim() && form.zipCode.trim();

  const handlePlaceOrder = async () => {
    setError('');
    setPlacing(true);
    try {
      const order = await orderService.createOrder({
        userId: user?.id,
        items: items.map((i) => ({ productId: i.id, quantity: i.quantity })),
        shippingAddress: { ...form, country: 'IN' },
      });
      setOrderId(order.id);
      clearCart();
    } catch (e: any) {
      setError(e?.response?.data?.error || 'Could not place your order. Please try again.');
    } finally {
      setPlacing(false);
    }
  };

  if (orderId) {
    return (
      <Container maxWidth="sm">
        <Box sx={{ py: 10, textAlign: 'center' }}>
          <CheckCircleIcon sx={{ fontSize: 84, color: 'secondary.dark', mb: 2 }} />
          <Typography variant="h3" gutterBottom>
            Order placed!
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 1 }}>
            Thanks for shopping with qwerty.
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 4 }}>
            Order #{orderId.slice(-8)} - pay cash on delivery.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button variant="contained" color="secondary" component={RouterLink} to="/orders">
              View my orders
            </Button>
            <Button variant="outlined" color="primary" component={RouterLink} to="/products">
              Keep shopping
            </Button>
          </Box>
        </Box>
      </Container>
    );
  }

  if (items.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 5 }}>
        <Typography variant="h3" gutterBottom>
          Checkout
        </Typography>
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 7 }}>
            <Paper sx={{ p: 3 }} elevation={0} variant="outlined">
              <Typography variant="h5" gutterBottom>
                Delivery details
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField fullWidth label="Full name" value={form.fullName} onChange={handleChange('fullName')} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField fullWidth label="Phone" value={form.phone} onChange={handleChange('phone')} />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="Address (hostel / street)"
                    value={form.street}
                    onChange={handleChange('street')}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField fullWidth label="City" value={form.city} onChange={handleChange('city')} />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField fullWidth label="State" value={form.state} onChange={handleChange('state')} />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField fullWidth label="PIN / ZIP" value={form.zipCode} onChange={handleChange('zipCode')} />
                </Grid>
              </Grid>
              <Alert severity="info" sx={{ mt: 3 }}>
                Payment: Cash on delivery.
              </Alert>
            </Paper>
          </Grid>

          <Grid size={{ xs: 12, md: 5 }}>
            <Paper sx={{ p: 3 }} elevation={0} variant="outlined">
              <Typography variant="h5" gutterBottom>
                Your order
              </Typography>
              {items.map((item) => (
                <Box key={item.id} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.8 }}>
                  <Typography>
                    {item.name} x {item.quantity}
                  </Typography>
                  <Typography>{money(Number(item.price) * item.quantity)}</Typography>
                </Box>
              ))}
              <Divider sx={{ my: 2 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography color="text.secondary">Subtotal</Typography>
                <Typography>{money(subtotal)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography color="text.secondary">Shipping</Typography>
                <Typography>{shipping === 0 ? 'FREE' : money(shipping)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography color="text.secondary">Tax</Typography>
                <Typography>{money(tax)}</Typography>
              </Box>
              <Divider sx={{ my: 2 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h6">Total</Typography>
                <Typography variant="h6">{money(grandTotal)}</Typography>
              </Box>

              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}

              <Button
                fullWidth
                size="large"
                variant="contained"
                color="secondary"
                disabled={!valid || placing}
                onClick={handlePlaceOrder}
              >
                {placing ? <CircularProgress size={22} color="inherit" /> : 'Place order'}
              </Button>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
};

export default Checkout;
