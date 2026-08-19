import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting NEXORA database seeding...');

  // Clean existing data
  await prisma.review.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  // Create Users
  const adminPassword = await bcrypt.hash('Admin123!', 10);
  const userPassword = await bcrypt.hash('User123!', 10);

  const admin = await prisma.user.create({
    data: {
      name: 'Alex Mercer (Admin)',
      email: 'admin@nexora.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  const demoUser = await prisma.user.create({
    data: {
      name: 'Sarah Jenkins',
      email: 'user@nexora.com',
      password: userPassword,
      role: 'USER',
    },
  });

  console.log('👤 Created Users:', { admin: admin.email, demoUser: demoUser.email });

  // Create Categories
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: 'Audio',
        slug: 'audio',
        description: 'Studio-grade sound engineering, noise cancellation, and high-fidelity acoustics.',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Gaming',
        slug: 'gaming',
        description: 'Precision gaming gear designed for peak competitive performance.',
        image: 'https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?q=80&w=800&auto=format&fit=crop',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Smart Devices',
        slug: 'smart-devices',
        description: 'Intelligent hardware built to seamlessly harmonize with modern life.',
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Workstation',
        slug: 'workstation',
        description: 'Ergonomic tools and minimalist accessories for elevated productivity.',
        image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?q=80&w=800&auto=format&fit=crop',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Accessories',
        slug: 'accessories',
        description: 'Premium craftsmanship and connectivity solutions for your creative setup.',
        image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=800&auto=format&fit=crop',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Power',
        slug: 'power',
        description: 'High-speed fast chargers, GaN power bricks, and wireless charging hubs.',
        image: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?q=80&w=800&auto=format&fit=crop',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Lifestyle',
        slug: 'lifestyle',
        description: 'Thoughtfully designed daily essentials for modern living.',
        image: 'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?q=80&w=800&auto=format&fit=crop',
      },
    }),
  ]);

  const catMap = new Map(categories.map((c) => [c.slug, c.id]));
  console.log(`📁 Created ${categories.length} Categories.`);

  // Products Data
  const productsData = [
    {
      name: 'NEXORA SoundFlow Pro Wireless Headphones',
      slug: 'nexora-soundflow-pro-wireless-headphones',
      shortDescription: 'Active noise cancellation headphones with custom 40mm titanium drivers and 40-hour battery life.',
      description: 'Engineered for audiophiles and remote creators. Featuring hybrid active noise cancellation (ANC), spatial audio processing, ultra-soft memory foam earcups, and dual-device Bluetooth 5.3 connectivity. Enjoy up to 40 hours of continuous playback on a single charge.',
      price: 299.99,
      discountPrice: 249.99,
      sku: 'NX-AUDIO-001',
      stock: 45,
      categoryId: catMap.get('audio')!,
      featured: true,
      rating: 4.9,
      reviewCount: 38,
      images: [
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1484704849700-f032a568e944?q=80&w=1000&auto=format&fit=crop',
      ],
    },
    {
      name: 'NEXORA Apex Wireless Mechanical Keyboard',
      slug: 'nexora-apex-wireless-mechanical-keyboard',
      shortDescription: 'Low-profile CNC aluminum wireless mechanical keyboard with hot-swappable tactile switches.',
      description: 'Crafted from solid aircraft-grade anodized aluminum. Features hot-swappable custom switches, PBT double-shot keycaps, dynamic per-key RGB backlighting, and seamless tri-mode connectivity (2.4GHz ultra-low latency, Bluetooth 5.2, Type-C).',
      price: 189.99,
      discountPrice: 169.99,
      sku: 'NX-WORK-001',
      stock: 28,
      categoryId: catMap.get('workstation')!,
      featured: true,
      rating: 4.8,
      reviewCount: 24,
      images: [
        'https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=1000&auto=format&fit=crop',
      ],
    },
    {
      name: 'NEXORA Pulse Ultra Smartwatch',
      slug: 'nexora-pulse-ultra-smartwatch',
      shortDescription: 'Titanium smartwatch with AMOLED sapphire display, ECG tracking, and 7-day battery life.',
      description: 'The ultimate health and athletic companion. Includes continuous heart rate, SpO2 tracking, advanced sleep analytics, GPS route tracking, and water resistance up to 50 meters.',
      price: 349.99,
      discountPrice: 299.99,
      sku: 'NX-SMART-001',
      stock: 19,
      categoryId: catMap.get('smart-devices')!,
      featured: true,
      rating: 4.7,
      reviewCount: 52,
      images: [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?q=80&w=1000&auto=format&fit=crop',
      ],
    },
    {
      name: 'NEXORA Glide Pro Wireless Gaming Mouse',
      slug: 'nexora-glide-pro-wireless-gaming-mouse',
      shortDescription: 'Ultra-lightweight 58g esports wireless mouse with 26K DPI optical sensor and 8K polling.',
      description: 'Engineered for pixel-perfect precision in competitive titles. Weighs just 58 grams without honeycombing. Outfitted with optical switches rated for 90 million clicks and near-zero latency wireless connection.',
      price: 129.99,
      discountPrice: 109.99,
      sku: 'NX-GAME-001',
      stock: 35,
      categoryId: catMap.get('gaming')!,
      featured: true,
      rating: 4.9,
      reviewCount: 41,
      images: [
        'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?q=80&w=1000&auto=format&fit=crop',
      ],
    },
    {
      name: 'NEXORA CoreHub 11-in-1 USB-C Dock',
      slug: 'nexora-corehub-11-in-1-usb-c-dock',
      shortDescription: 'Aluminum 11-in-1 USB-C workstation hub with dual 4K 60Hz HDMI and 100W Power Delivery.',
      description: 'Expand a single USB-C port into a full desk command station. Features dual HDMI 4K@60Hz, Gigabit Ethernet, SD/MicroSD card reader, 3x USB-A 3.2 Gen 2, 3.5mm audio jack, and 100W PD pass-through charging.',
      price: 99.99,
      discountPrice: 79.99,
      sku: 'NX-ACC-001',
      stock: 60,
      categoryId: catMap.get('accessories')!,
      featured: false,
      rating: 4.6,
      reviewCount: 19,
      images: [
        'https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=1000&auto=format&fit=crop',
      ],
    },
    {
      name: 'NEXORA Lumina Smart LED Monitor Light Bar',
      slug: 'nexora-lumina-smart-led-monitor-light-bar',
      shortDescription: 'Asymmetric optical monitor lamp with wireless desktop touch controller and auto-dimming.',
      description: 'Eliminate screen glare and reduce eye fatigue. Asymmetric light design shines downward onto your desk surface without reflecting on your display screen. Touch remote allows smooth color temperature and brightness control.',
      price: 89.99,
      discountPrice: 74.99,
      sku: 'NX-WORK-002',
      stock: 40,
      categoryId: catMap.get('workstation')!,
      featured: true,
      rating: 4.8,
      reviewCount: 31,
      images: [
        'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?q=80&w=1000&auto=format&fit=crop',
      ],
    },
    {
      name: 'NEXORA PowerBank Pro 24000mAh GaN',
      slug: 'nexora-powerbank-pro-24000mah-gan',
      shortDescription: '140W fast-charging power bank with smart digital display and dual USB-C ports.',
      description: 'Charge your laptop, tablet, and phone simultaneously at maximum speeds. Packed with 24,000mAh capacity to power a MacBook Pro to 50% in just 30 minutes. Built-in smart OLED status screen displays real-time wattage.',
      price: 139.99,
      discountPrice: 119.99,
      sku: 'NX-PWR-001',
      stock: 22,
      categoryId: catMap.get('power')!,
      featured: true,
      rating: 4.9,
      reviewCount: 29,
      images: [
        'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?q=80&w=1000&auto=format&fit=crop',
      ],
    },
    {
      name: 'NEXORA Horizon Portable Bluetooth Speaker',
      slug: 'nexora-horizon-portable-bluetooth-speaker',
      shortDescription: 'IP67 waterproof outdoor speaker with 360-degree sound and 20-hour continuous playback.',
      description: 'Take immersive, room-filling sound anywhere. Dual passive radiators deliver punchy bass, while IP67 dustproof and waterproof construction withstands pool immersion and rugged travels.',
      price: 119.99,
      discountPrice: 94.99,
      sku: 'NX-AUDIO-002',
      stock: 30,
      categoryId: catMap.get('audio')!,
      featured: false,
      rating: 4.7,
      reviewCount: 15,
      images: [
        'https://images.unsplash.com/photo-1545454675-3531b543be5d?q=80&w=1000&auto=format&fit=crop',
      ],
    },
    {
      name: 'NEXORA AirBuds Pro ANC Wireless Earbuds',
      slug: 'nexora-airbuds-pro-anc-wireless-earbuds',
      shortDescription: 'True wireless earbuds with active noise cancellation, spatial audio, and wireless charge case.',
      description: 'Compact form factor meets rich audio clarity. Custom dynamic drivers, 6 beamforming microphones for crystal clear calls, IPX4 sweat resistance, and 30 hours total battery life with wireless charging case.',
      price: 179.99,
      discountPrice: 149.99,
      sku: 'NX-AUDIO-003',
      stock: 50,
      categoryId: catMap.get('audio')!,
      featured: true,
      rating: 4.8,
      reviewCount: 64,
      images: [
        'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=1000&auto=format&fit=crop',
      ],
    },
    {
      name: 'NEXORA ErgoVertical Wireless Ergonomic Mouse',
      slug: 'nexora-ergovertical-wireless-ergonomic-mouse',
      shortDescription: '57-degree natural handshake angle vertical mouse designed to reduce wrist strain.',
      description: 'Promotes an upright natural handshake position to eliminate forearm twisting and wrist pressure. Includes customizable thumb controls, dual device connection, and soft-touch textured rubber grip.',
      price: 79.99,
      discountPrice: 64.99,
      sku: 'NX-WORK-003',
      stock: 18,
      categoryId: catMap.get('workstation')!,
      featured: false,
      rating: 4.6,
      reviewCount: 22,
      images: [
        'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?q=80&w=1000&auto=format&fit=crop',
      ],
    },
    {
      name: 'NEXORA Vision 4K Ultra HD Streaming Webcam',
      slug: 'nexora-vision-4k-ultra-hd-streaming-webcam',
      shortDescription: '4K 60FPS webcam with Sony STARVIS sensor, auto-framing AI, and dual stereo mics.',
      description: 'Transform video calls and live streams into broadcast-quality visual productions. Features HDR exposure balancing, fast phase-detection autofocus, physical privacy shutter, and AI auto-framing.',
      price: 199.99,
      discountPrice: 169.99,
      sku: 'NX-ACC-002',
      stock: 14,
      categoryId: catMap.get('accessories')!,
      featured: false,
      rating: 4.7,
      reviewCount: 18,
      images: [
        'https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=1000&auto=format&fit=crop',
      ],
    },
    {
      name: 'NEXORA MagnetCharge 3-in-1 Wireless Stand',
      slug: 'nexora-magnetcharge-3-in-1-wireless-stand',
      shortDescription: '15W magnetic fast wireless charging station for phone, smartwatch, and wireless earbuds.',
      description: 'Sleek weighted metal stand charges your phone, smartwatch, and earbud case in one compact footprint. MagSafe compatible alignment locks your smartphone in landscape or portrait orientation.',
      price: 89.99,
      discountPrice: 69.99,
      sku: 'NX-PWR-002',
      stock: 35,
      categoryId: catMap.get('power')!,
      featured: false,
      rating: 4.8,
      reviewCount: 27,
      images: [
        'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?q=80&w=1000&auto=format&fit=crop',
      ],
    },
    {
      name: 'NEXORA Studio Mat Vegan Leather Desk Pad',
      slug: 'nexora-studio-mat-vegan-leather-desk-pad',
      shortDescription: 'Water-resistant micro-textured vegan leather mouse pad and desk organizer mat (900x400mm).',
      description: 'Protect your desk in refined style. Premium dual-sided vegan leather provides smooth mouse tracking and plush wrist comfort while remaining completely spill-proof and easy to wipe clean.',
      price: 49.99,
      discountPrice: 39.99,
      sku: 'NX-LIFE-001',
      stock: 75,
      categoryId: catMap.get('lifestyle')!,
      featured: false,
      rating: 4.9,
      reviewCount: 36,
      images: [
        'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?q=80&w=1000&auto=format&fit=crop',
      ],
    },
    {
      name: 'NEXORA HiFi DAC & Headphone Amplifier',
      slug: 'nexora-hifi-dac-headphone-amplifier',
      shortDescription: 'High-resolution ESS Sabre DAC with 32-bit/768kHz decoding and balanced 4.4mm output.',
      description: 'Unlock the full acoustic potential of high-impedance headphones. Supports DSD512 decoding, ultra-low distortion THD+N < 0.0001%, and crisp aluminum unibody shielding.',
      price: 229.99,
      discountPrice: 199.99,
      sku: 'NX-AUDIO-004',
      stock: 12,
      categoryId: catMap.get('audio')!,
      featured: false,
      rating: 4.9,
      reviewCount: 11,
      images: [
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1000&auto=format&fit=crop',
      ],
    },
    {
      name: 'NEXORA Tactile RGB Gaming Headset',
      slug: 'nexora-tactile-rgb-gaming-headset',
      shortDescription: '7.1 surround sound wireless gaming headset with haptic bass vibration and broadcast mic.',
      description: 'Immersion reimagined. Tactile haptic feedback drivers translate low frequencies into realistic physical vibrations. High-resolution detachable boom microphone isolates voice from room background noise.',
      price: 159.99,
      discountPrice: 129.99,
      sku: 'NX-GAME-002',
      stock: 25,
      categoryId: catMap.get('gaming')!,
      featured: false,
      rating: 4.6,
      reviewCount: 20,
      images: [
        'https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?q=80&w=1000&auto=format&fit=crop',
      ],
    },
  ];

  for (const p of productsData) {
    await prisma.product.create({
      data: {
        ...p,
        images: JSON.stringify(p.images),
      },
    });
  }

  console.log(`📦 Seeded ${productsData.length} Products.`);

  // Get created products for review & order seeding
  const createdProducts = await prisma.product.findMany();

  // Create sample reviews for demo user
  if (createdProducts.length >= 3) {
    await prisma.review.createMany({
      data: [
        {
          userId: demoUser.id,
          productId: createdProducts[0].id,
          rating: 5,
          comment: 'Outstanding sound quality and ANC! The build quality feels exceptionally premium.',
        },
        {
          userId: demoUser.id,
          productId: createdProducts[1].id,
          rating: 5,
          comment: 'Best mechanical keyboard I have used. Battery life is incredible on 2.4GHz mode.',
        },
        {
          userId: demoUser.id,
          productId: createdProducts[2].id,
          rating: 4,
          comment: 'Sleek design and battery easily lasts 7 days. Display is crystal clear outdoor.',
        },
      ],
    });
    console.log('⭐ Seeded product reviews.');
  }

  // Create sample orders for demo user
  const order1 = await prisma.order.create({
    data: {
      orderNumber: 'NEX-88214-9021',
      userId: demoUser.id,
      status: 'DELIVERED',
      paymentStatus: 'PAID',
      paymentMethod: 'CARD',
      subtotal: 419.98,
      shipping: 0,
      tax: 33.60,
      total: 453.58,
      shippingAddress: JSON.stringify({
        fullName: 'Sarah Jenkins',
        address: '742 Evergreen Terrace',
        city: 'San Francisco',
        state: 'CA',
        postalCode: '94107',
        country: 'United States',
        phone: '+1 (555) 234-5678',
      }),
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
      orderItems: {
        create: [
          {
            productId: createdProducts[0].id,
            productName: createdProducts[0].name,
            productPrice: createdProducts[0].discountPrice || createdProducts[0].price,
            quantity: 1,
            subtotal: createdProducts[0].discountPrice || createdProducts[0].price,
          },
          {
            productId: createdProducts[1].id,
            productName: createdProducts[1].name,
            productPrice: createdProducts[1].discountPrice || createdProducts[1].price,
            quantity: 1,
            subtotal: createdProducts[1].discountPrice || createdProducts[1].price,
          },
        ],
      },
    },
  });

  const order2 = await prisma.order.create({
    data: {
      orderNumber: 'NEX-99120-4412',
      userId: demoUser.id,
      status: 'SHIPPED',
      paymentStatus: 'PAID',
      paymentMethod: 'CARD',
      subtotal: 299.99,
      shipping: 0,
      tax: 24.00,
      total: 323.99,
      shippingAddress: JSON.stringify({
        fullName: 'Sarah Jenkins',
        address: '742 Evergreen Terrace',
        city: 'San Francisco',
        state: 'CA',
        postalCode: '94107',
        country: 'United States',
        phone: '+1 (555) 234-5678',
      }),
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      orderItems: {
        create: [
          {
            productId: createdProducts[2].id,
            productName: createdProducts[2].name,
            productPrice: createdProducts[2].discountPrice || createdProducts[2].price,
            quantity: 1,
            subtotal: createdProducts[2].discountPrice || createdProducts[2].price,
          },
        ],
      },
    },
  });

  console.log('🛒 Seeded Orders:', [order1.orderNumber, order2.orderNumber]);

  console.log('✅ NEXORA Database Seeding Complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
