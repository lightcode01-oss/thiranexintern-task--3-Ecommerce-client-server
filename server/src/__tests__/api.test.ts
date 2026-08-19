import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../app';

describe('NEXORA Full-Stack API Suite', () => {
  let adminToken: string;
  let userToken: string;
  let productId: string;
  let categoryId: string;

  beforeAll(async () => {
    // Login as Admin
    const adminRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@nexora.com', password: 'Admin123!' });
    adminToken = adminRes.body.token;

    // Login as User
    const userRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user@nexora.com', password: 'User123!' });
    userToken = userRes.body.token;
  });

  describe('1. Authentication', () => {
    it('should register a new user successfully', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test Buyer',
          email: `buyer_${Date.now()}@example.com`,
          password: 'Password123!',
        });
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
    });

    it('should reject login with invalid password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@nexora.com', password: 'WrongPassword' });
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should retrieve current user via /api/auth/me', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      expect(res.body.user.email).toBe('user@nexora.com');
    });
  });

  describe('2. Products & Categories', () => {
    it('should list products with pagination and category breakdown', async () => {
      const res = await request(app).get('/api/products');
      expect(res.status).toBe(200);
      expect(res.body.products.length).toBeGreaterThan(0);
      productId = res.body.products[0].id;
      categoryId = res.body.products[0].categoryId;
    });

    it('should allow admin to create a new product', async () => {
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'NEXORA Test Gadget Pro',
          description: 'A test gadget for unit testing',
          shortDescription: 'Test gadget short summary',
          price: 199.99,
          discountPrice: 179.99,
          sku: `SKU-TEST-${Date.now()}`,
          stock: 25,
          images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e'],
          categoryId: categoryId,
          featured: true,
        });
      expect(res.status).toBe(201);
      expect(res.body.product.name).toBe('NEXORA Test Gadget Pro');
    });

    it('should forbid non-admin user from creating products', async () => {
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: 'Hacked Product',
          description: 'Should fail',
          shortDescription: 'Fail',
          price: 1.99,
          sku: 'HACK-01',
          stock: 100,
          categoryId: categoryId,
        });
      expect(res.status).toBe(403);
    });
  });

  describe('3. Security & Role Authorization', () => {
    it('should block regular users from accessing admin analytics', async () => {
      const res = await request(app)
        .get('/api/admin/analytics')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(403);
    });

    it('should allow admin to access analytics', async () => {
      const res = await request(app)
        .get('/api/admin/analytics')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.stats.totalProducts).toBeGreaterThan(0);
    });
  });

  describe('4. Checkout & Pricing Integrity', () => {
    it('should calculate order price on server and prevent frontend price tampering', async () => {
      const orderRes = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          items: [
            {
              productId: productId,
              quantity: 1,
              // Attempting to send fake low price from frontend
              productPrice: 0.01,
            },
          ],
          shippingAddress: {
            fullName: 'Test Buyer',
            address: '123 Tech Lane',
            city: 'Silicon Valley',
            state: 'CA',
            postalCode: '94025',
            country: 'United States',
          },
          paymentMethod: 'COD',
        });

      expect(orderRes.status).toBe(201);
      // Server recalculated real subtotal using active product database price
      expect(orderRes.body.order.subtotal).toBeGreaterThan(1);
    });
  });
});
