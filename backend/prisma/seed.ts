import { PrismaClient, Category } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Clean existing data
  await prisma.item.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);

  // Create tags
  const tagNames = [
    'collectable', 'rare', 'vintage', 'limited', 'bargain',
    'mint', 'used', 'popular', 'imported', 'handmade',
    'organic', 'refurbished', 'sealed', 'signed', 'antique',
  ];

  const tags: Record<string, { id: string }> = {};
  for (const name of tagNames) {
    tags[name] = await prisma.tag.create({ data: { name } });
  }

  // Create users
  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: 'alice@campus.edu',
        password: passwordHash,
        name: 'Alice Johnson',
        dormRoom: 'Maple Hall 204',
      },
    }),
    prisma.user.create({
      data: {
        email: 'bob@campus.edu',
        password: passwordHash,
        name: 'Bob Smith',
        dormRoom: 'Oak Hall 112',
      },
    }),
    prisma.user.create({
      data: {
        email: 'carol@campus.edu',
        password: passwordHash,
        name: 'Carol Davis',
        dormRoom: 'Pine Hall 308',
      },
    }),
    prisma.user.create({
      data: {
        email: 'dan@campus.edu',
        password: passwordHash,
        name: 'Dan Lee',
        dormRoom: 'Elm Hall 101',
      },
    }),
    prisma.user.create({
      data: {
        email: 'emma@campus.edu',
        password: passwordHash,
        name: 'Emma Wilson',
        dormRoom: 'Birch Hall 415',
      },
    }),
  ]);

  const [alice, bob, carol, dan, emma] = users;

  // Alice's items
  await prisma.item.createMany({
    data: [
      {
        title: 'Calculus Textbook 4th Edition',
        description: 'Used for MATH 201, some highlighting but otherwise in great shape.',
        category: Category.BOOKS,
        condition: 'Good',
        userId: alice.id,
      },
      {
        title: 'Sony WH-1000XM4 Headphones',
        description: 'Noise-cancelling headphones, perfect for studying in the library.',
        category: Category.ELECTRONICS,
        condition: 'Like New',
        userId: alice.id,
      },
      {
        title: 'IKEA Desk Lamp LED',
        description: 'Adjustable white desk lamp, works perfectly.',
        category: Category.FURNITURE,
        condition: 'Good',
        userId: alice.id,
      },
      {
        title: 'North Face Winter Jacket',
        description: 'Women\'s medium, black, very warm. Worn one season.',
        category: Category.CLOTHING,
        condition: 'Like New',
        userId: alice.id,
      },
    ],
  });

  // Bob's items
  await prisma.item.createMany({
    data: [
      {
        title: 'Python Programming Crash Course',
        description: 'Great intro to Python, includes exercises. Barely used.',
        category: Category.BOOKS,
        condition: 'Like New',
        userId: bob.id,
      },
      {
        title: 'Logitech Mechanical Keyboard',
        description: 'Cherry MX Brown switches, RGB backlit. Amazing for coding.',
        category: Category.ELECTRONICS,
        condition: 'Good',
        userId: bob.id,
      },
      {
        title: 'Basketball Official Size',
        description: 'Spalding indoor/outdoor ball. Good grip, used for one semester.',
        category: Category.SPORTS,
        condition: 'Good',
        userId: bob.id,
      },
      {
        title: 'Standing Desk Converter',
        description: 'Adjustable height desk riser. Fits on any table.',
        category: Category.FURNITURE,
        condition: 'Fair',
        userId: bob.id,
      },
    ],
  });

  // Carol's items
  await prisma.item.createMany({
    data: [
      {
        title: 'Organic Chemistry Model Kit',
        description: 'Complete molecular model set for CHEM 301.',
        category: Category.OTHER,
        condition: 'New',
        userId: carol.id,
      },
      {
        title: 'Yoga Mat Premium Thick',
        description: 'Purple 6mm thick yoga mat, non-slip surface.',
        category: Category.SPORTS,
        condition: 'Like New',
        userId: carol.id,
      },
      {
        title: 'Vintage Levi\'s Denim Jacket',
        description: 'Classic 80s trucker jacket, size S. Authentic vintage.',
        category: Category.CLOTHING,
        condition: 'Good',
        userId: carol.id,
      },
      {
        title: 'iPad Air 4th Gen 64GB',
        description: 'Space gray with Apple Pencil 2. Perfect for note-taking.',
        category: Category.ELECTRONICS,
        condition: 'Good',
        userId: carol.id,
      },
    ],
  });

  // Dan's items
  await prisma.item.createMany({
    data: [
      {
        title: 'Dumbbell Set 5-25lb Pairs',
        description: 'Rubber hex dumbbells with rack. Full set.',
        category: Category.SPORTS,
        condition: 'Good',
        userId: dan.id,
      },
      {
        title: 'Computer Science Algorithms Book',
        description: 'CLRS Introduction to Algorithms, 3rd edition. The classic.',
        category: Category.BOOKS,
        condition: 'Fair',
        userId: dan.id,
      },
      {
        title: 'Mini Fridge Compact 3.2 Cu Ft',
        description: 'Black mini fridge, fits perfectly in a dorm. Quiet operation.',
        category: Category.FURNITURE,
        condition: 'Good',
        userId: dan.id,
      },
      {
        title: 'Arduino Starter Kit Complete',
        description: 'Includes board, sensors, LEDs, wires, and project book.',
        category: Category.ELECTRONICS,
        condition: 'New',
        userId: dan.id,
      },
    ],
  });

  // Emma's items
  await prisma.item.createMany({
    data: [
      {
        title: 'Patagonia Fleece Pullover',
        description: 'Better Sweater quarter-zip, size M. Soft and cozy.',
        category: Category.CLOTHING,
        condition: 'Like New',
        userId: emma.id,
      },
      {
        title: 'Texas Instruments TI-84 Plus',
        description: 'Graphing calculator, required for many math/science courses.',
        category: Category.ELECTRONICS,
        condition: 'Good',
        userId: emma.id,
      },
      {
        title: 'Art History Survey Textbook',
        description: 'Gardner\'s Art Through the Ages, 16th edition. Full color.',
        category: Category.BOOKS,
        condition: 'Good',
        userId: emma.id,
      },
      {
        title: 'Tennis Racket Wilson Pro',
        description: 'Lightweight racket with carrying case. Strung and ready.',
        category: Category.SPORTS,
        condition: 'Like New',
        userId: emma.id,
      },
    ],
  });

  // Now connect tags to items (need to fetch items since createMany doesn't return them)
  const allItems = await prisma.item.findMany({ orderBy: { title: 'asc' } });

  const tagMap: Record<string, string[]> = {
    'Calculus Textbook 4th Edition': ['used', 'popular'],
    'Sony WH-1000XM4 Headphones': ['popular', 'mint'],
    'IKEA Desk Lamp LED': ['bargain'],
    'North Face Winter Jacket': ['popular', 'mint'],
    'Python Programming Crash Course': ['popular', 'mint'],
    'Logitech Mechanical Keyboard': ['popular', 'refurbished'],
    'Basketball Official Size': ['used'],
    'Standing Desk Converter': ['bargain', 'used'],
    'Organic Chemistry Model Kit': ['sealed'],
    'Yoga Mat Premium Thick': ['mint', 'bargain'],
    'Vintage Levi\'s Denim Jacket': ['vintage', 'rare', 'collectable'],
    'iPad Air 4th Gen 64GB': ['popular', 'refurbished'],
    'Dumbbell Set 5-25lb Pairs': ['used', 'bargain'],
    'Computer Science Algorithms Book': ['popular', 'used'],
    'Mini Fridge Compact 3.2 Cu Ft': ['bargain'],
    'Arduino Starter Kit Complete': ['sealed', 'popular'],
    'Patagonia Fleece Pullover': ['popular', 'mint'],
    'Texas Instruments TI-84 Plus': ['popular', 'used'],
    'Art History Survey Textbook': ['collectable', 'rare'],
    'Tennis Racket Wilson Pro': ['mint', 'bargain'],
  };

  for (const item of allItems) {
    const itemTags = tagMap[item.title];
    if (itemTags) {
      await prisma.item.update({
        where: { id: item.id },
        data: {
          tags: {
            connect: itemTags.map((name) => ({ name })),
          },
        },
      });
    }
  }

  console.log('Seed data created successfully!');
  console.log(`  - ${users.length} users`);
  console.log(`  - ${allItems.length} items`);
  console.log(`  - ${tagNames.length} tags`);
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
