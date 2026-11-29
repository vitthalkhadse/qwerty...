import React, { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Container, Grid, Typography } from '@mui/material';
import { productService } from '../../services/productService';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import ProductCard from '../../components/common/ProductCard';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

const INK = '#182028';
const PAPER = '#F6F1E7';
const GREEN = '#4CC38A';
const SKY = '#8EC5F0';
const SUN = '#FFD25E';
const HEAD = '"Bricolage Grotesque", "Inter", sans-serif';
const HAND = '"Caveat", cursive';
const hard = (n: number) => `${n}px ${n}px 0 ${INK}`;
const img = (name: string) => `${process.env.PUBLIC_URL}/product-images/${name}`;

const categories = [
  { no: '01', name: 'Clothing', hint: 'tees & hoodies', bg: GREEN, tilt: -1.2 },
  { no: '02', name: 'Accessories', hint: 'caps & extras', bg: SKY, tilt: 1 },
  { no: '03', name: 'Bags', hint: 'carry your day', bg: SUN, tilt: -0.8 },
  { no: '04', name: 'Drinkware', hint: 'bottles & mugs', bg: '#FFFDF8', tilt: 1.2 },
];

const perks = [
  { no: '1', title: 'Student-friendly prices', text: 'Good stuff that fits a pocket-money budget.' },
  { no: '2', title: 'Free shipping over $50', text: 'Order together with your hostel gang.' },
  { no: '3', title: 'Pay on delivery', text: 'No card needed. Pay when it reaches you.' },
];

const Polaroid: React.FC<{ src: string; label: string; sx?: object; tape?: string }> = ({ src, label, sx, tape = SUN }) => (
  <Box
    sx={{
      position: 'absolute',
      bgcolor: '#fff',
      border: `2px solid ${INK}`,
      boxShadow: hard(6),
      p: 1.2,
      pb: 0.5,
      ...sx,
    }}
  >
    <Box
      sx={{
        position: 'absolute',
        top: -14,
        left: '50%',
        width: 70,
        height: 26,
        ml: '-35px',
        bgcolor: tape,
        opacity: 0.9,
        transform: 'rotate(-4deg)',
        border: `1.5px solid ${INK}`,
      }}
    />
    <Box component="img" src={src} alt={label} sx={{ width: '100%', aspectRatio: '4 / 5', objectFit: 'cover', display: 'block' }} />
    <Typography sx={{ fontFamily: HAND, fontSize: '1.5rem', textAlign: 'center', lineHeight: 1.3 }}>{label}</Typography>
  </Box>
);

const Squiggle: React.FC = () => (
  <svg viewBox="0 0 300 18" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, bottom: -10, width: '100%', height: 14 }}>
    <path d="M3 10 C 30 0, 45 18, 75 9 S 120 2, 150 10 S 205 18, 235 8 S 280 4, 297 10" fill="none" stroke={GREEN} strokeWidth="6" strokeLinecap="round" />
  </svg>
);

const Home: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const all = await productService.getAll();
        setProducts(all.slice(0, 8));
      } catch (error) {
        console.error('[Home] Error loading products:', error);
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, []);

  return (
    <>
      {/* Hero */}
      <Container maxWidth="lg" sx={{ pt: { xs: 5, md: 8 }, pb: { xs: 6, md: 9 } }}>
        <Grid container spacing={6} alignItems="center">
          <Grid size={{ xs: 12, md: 6 }}>
            <Box
              component="span"
              sx={{
                display: 'inline-block',
                fontFamily: HAND,
                fontSize: '1.7rem',
                bgcolor: SUN,
                border: `2px solid ${INK}`,
                px: 1.5,
                transform: 'rotate(-2.5deg)',
                mb: 3,
              }}
            >
              new campus drop is here
            </Box>
            <Typography variant="h1" sx={{ fontSize: { xs: '2.9rem', md: '4.4rem' }, mb: 3 }}>
              Wear it to{' '}
              <Box component="span" sx={{ position: 'relative', display: 'inline-block' }}>
                class.
                <Squiggle />
              </Box>
              <br />
              Wear it to{' '}
              <Box component="span" sx={{ position: 'relative', display: 'inline-block' }}>
                chill.
              </Box>
            </Typography>
            <Typography sx={{ fontSize: '1.15rem', maxWidth: 480, mb: 4, color: 'text.secondary' }}>
              Tees, hoodies, caps, bottles and bags for school and college students. Simple stuff with the qwerty mark.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Button component={RouterLink} to="/products" variant="contained" color="secondary" size="large">
                Shop the drop
              </Button>
              <Button component="a" href="#categories" variant="outlined" size="large">
                Browse categories
              </Button>
            </Box>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }} sx={{ display: { xs: 'none', md: 'block' } }}>
            <Box sx={{ position: 'relative', height: 520 }}>
              <Polaroid src={img('huddy.jpg')} label="campus hoodie" sx={{ width: 250, left: 10, top: 20, transform: 'rotate(-5deg)' }} />
              <Polaroid src={img('cap.jpg')} label="snapback cap" tape={SKY} sx={{ width: 215, right: 10, top: 0, transform: 'rotate(4deg)' }} />
              <Polaroid src={img('t-shirt.jpg')} label="classic tee" tape={GREEN} sx={{ width: 230, right: 70, bottom: 0, transform: 'rotate(-2deg)' }} />
              <Box
                sx={{
                  position: 'absolute',
                  left: 40,
                  bottom: 40,
                  width: 112,
                  height: 112,
                  borderRadius: '50%',
                  bgcolor: SUN,
                  border: `2px solid ${INK}`,
                  boxShadow: hard(4),
                  display: 'grid',
                  placeItems: 'center',
                  textAlign: 'center',
                  transform: 'rotate(-12deg)',
                  fontFamily: HAND,
                  fontSize: '1.7rem',
                  lineHeight: 1,
                }}
              >
                100%
                <br />
                campus
                <br />
                approved
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Container>

      {/* Strip */}
      <Box sx={{ bgcolor: INK, color: PAPER, py: 1.6, overflow: 'hidden', whiteSpace: 'nowrap', borderTop: `2px solid ${INK}` }}>
        <Typography sx={{ fontFamily: HEAD, fontWeight: 800, fontSize: '1.3rem', letterSpacing: '0.06em', textAlign: 'center' }}>
          T-SHIRTS &nbsp;/&nbsp; HOODIES &nbsp;/&nbsp; CAPS &nbsp;/&nbsp; BOTTLES &nbsp;/&nbsp; BAGS &nbsp;/&nbsp; T-SHIRTS &nbsp;/&nbsp; HOODIES
        </Typography>
      </Box>

      {/* Categories */}
      <Container maxWidth="lg" id="categories" sx={{ pt: 9 }}>
        <Typography variant="h3" sx={{ mb: 4 }}>
          Pick your <Box component="span" sx={{ fontFamily: HAND, fontSize: '1.25em', fontWeight: 700 }}>aisle</Box>
        </Typography>
        <Grid container spacing={3}>
          {categories.map((c) => (
            <Grid key={c.name} size={{ xs: 6, md: 3 }}>
              <Box
                component={RouterLink}
                to="/products"
                sx={{
                  display: 'block',
                  textDecoration: 'none',
                  color: INK,
                  bgcolor: c.bg,
                  border: `2px solid ${INK}`,
                  boxShadow: hard(5),
                  borderRadius: 3,
                  p: 2.5,
                  minHeight: 170,
                  transform: `rotate(${c.tilt}deg)`,
                  transition: 'transform .15s ease, box-shadow .15s ease',
                  '&:hover': { transform: 'rotate(0deg) translate(-2px, -2px)', boxShadow: hard(8) },
                }}
              >
                <Typography sx={{ fontFamily: HAND, fontSize: '1.7rem', lineHeight: 1 }}>{c.no}</Typography>
                <Typography sx={{ fontFamily: HEAD, fontWeight: 800, fontSize: '1.55rem', letterSpacing: '-0.02em', mt: 2 }}>
                  {c.name}
                </Typography>
                <Typography sx={{ fontFamily: HAND, fontSize: '1.4rem', lineHeight: 1.1 }}>{c.hint} →</Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Featured products */}
      <Container maxWidth="lg" sx={{ pt: 10 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 4, flexWrap: 'wrap', gap: 1 }}>
          <Typography variant="h3">Fresh drops</Typography>
          <Button component={RouterLink} to="/products">
            See everything →
          </Button>
        </Box>

        {loading ? (
          <LoadingSkeleton count={4} />
        ) : products.length === 0 ? (
          <Typography color="text.secondary">No products yet. Check back soon!</Typography>
        ) : (
          <Grid container spacing={4}>
            {products.map((product) => (
              <Grid key={product.id} size={{ xs: 12, sm: 6, md: 3 }}>
                <ProductCard product={product} onAddToCart={addItem} />
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      {/* Perks */}
      <Container maxWidth="lg" sx={{ pt: 10 }}>
        <Grid container spacing={3}>
          {perks.map((perk, i) => (
            <Grid key={perk.title} size={{ xs: 12, md: 4 }}>
              <Box
                sx={{
                  bgcolor: '#FFFDF8',
                  border: `2px solid ${INK}`,
                  boxShadow: hard(4),
                  borderRadius: 3,
                  p: 3,
                  height: '100%',
                  transform: `rotate(${i === 1 ? 0.8 : -0.6}deg)`,
                }}
              >
                <Typography sx={{ fontFamily: HAND, fontSize: '2.4rem', lineHeight: 1, color: '#1f8f63' }}>{perk.no}.</Typography>
                <Typography variant="h5" sx={{ mt: 1 }}>
                  {perk.title}
                </Typography>
                <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                  {perk.text}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Container>
    </>
  );
};

export default Home;
