import fs from 'fs/promises';
import path from 'path';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import { pool } from './pool.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function seedDatabase() {
  const client = await pool.connect();

  try {
    const schemaPath = path.join(__dirname, '../../sql/schema.sql');
    const schemaSql = await fs.readFile(schemaPath, 'utf-8');
    await client.query(schemaSql);

    const passwordHash = await bcrypt.hash('password123', 10);
    const adminPasswordHash = await bcrypt.hash('Admin123', 10);

    const usersResult = await client.query(
      `INSERT INTO users (full_name, email, password_hash, role)
       VALUES
         ('Marlen Student', 'marlen@student.edu', $1, 'user'),
         ('Arsen Student', 'arsen@student.edu', $1, 'user'),
         ('Aida Student', 'aida@student.edu', $1, 'user'),
         ('Campus Admin', 'admin@astanait.edu.kz', $2, 'admin')
       RETURNING id, email`,
      [passwordHash, adminPasswordHash]
    );

    const users = usersResult.rows;
    const marlen = users.find((user) => user.email === 'marlen@student.edu');
    const arsen = users.find((user) => user.email === 'arsen@student.edu');
    const aida = users.find((user) => user.email === 'aida@student.edu');
    const admin = users.find((user) => user.email === 'admin@astanait.edu.kz');

    await client.query(
      `INSERT INTO profiles (user_id, bio, phone, faculty)
       VALUES
         ($1, 'Computer science student selling used textbooks and gadgets.', '+77010000001', 'Computer Science'),
         ($2, 'Engineering student looking for affordable electronics.', '+77010000002', 'Engineering'),
         ($3, 'Business student selling neatly maintained personal items.', '+77010000003', 'Business'),
         ($4, 'Marketplace demo administrator account.', '', 'Campus Marketplace')`,
      [marlen.id, arsen.id, aida.id, admin.id]
    );

    const listingsResult = await client.query(
      `INSERT INTO listings (seller_id, title, description, price, category, item_condition, image_url)
       VALUES
         ($1, 'Data Structures Textbook', 'Latest course edition with light notes and no torn pages.', 18.00, 'textbooks', 'Good', 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80'),
         ($2, 'Scientific Calculator', 'Works well for engineering exams. Includes cover case.', 25.00, 'electronics', 'Very Good', 'https://images.unsplash.com/photo-1564473185935-58113cba1e80?w=800&auto=format&fit=crop&q=80'),
         ($3, 'Adjustable Desk Lamp', 'Compact lamp for dorm study sessions with adjustable brightness.', 12.50, 'dorm items', 'Good', 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80'),
         ($1, 'Campus Hoodie', 'University hoodie in medium size, washed and clean.', 20.00, 'clothes', 'Good', 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&auto=format&fit=crop&q=80'),
         ($2, 'Wireless Mouse', 'Lightweight Bluetooth mouse with quiet clicks for library work.', 14.00, 'electronics', 'Very Good', 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=800&auto=format&fit=crop&q=80'),
         ($3, 'Intro to Economics Book', 'Clean paperback for first-year economics classes.', 16.00, 'textbooks', 'Good', 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=800&auto=format&fit=crop&q=80'),
         ($1, 'Mini Dorm Kettle', 'Small electric kettle, perfect for tea and instant noodles.', 19.00, 'dorm items', 'Very Good', 'https://images.unsplash.com/photo-1594213114663-d94db9b17125?w=800&auto=format&fit=crop&q=80'),
         ($2, 'Yoga Mat', 'Non-slip mat for gym classes or dorm workouts.', 11.00, 'sport', 'Good', 'https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=800&auto=format&fit=crop&q=80'),
         ($3, 'Black Backpack', 'Durable laptop backpack with several pockets.', 28.00, 'accessories', 'Very Good', 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80'),
         ($1, 'Notebook Set', 'Pack of five ruled notebooks, mostly unused.', 7.50, 'stationery', 'New', 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=800&auto=format&fit=crop&q=80'),
         ($2, 'USB-C Hub', 'Seven-in-one adapter with HDMI, USB, and card reader.', 22.00, 'electronics', 'Good', 'https://images.unsplash.com/photo-1625842268584-8f3296236761?w=800&auto=format&fit=crop&q=80'),
         ($3, 'Bedside Storage Basket', 'Soft fabric organizer for chargers, books, and small dorm items.', 9.00, 'dorm items', 'Good', 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=800&auto=format&fit=crop&q=80'),
         ($1, 'Running Shoes', 'Light running shoes, size 42, used for one semester.', 35.00, 'sport', 'Good', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80'),
         ($2, 'Denim Jacket', 'Classic denim jacket, size M, clean and ready to wear.', 24.00, 'clothes', 'Very Good', 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=800&auto=format&fit=crop&q=80'),
         ($3, 'Laptop Stand', 'Foldable aluminum stand for a cleaner desk setup.', 17.00, 'electronics', 'Very Good', 'https://images.unsplash.com/photo-1616711906333-23cf8d3b7b04?w=800&auto=format&fit=crop&q=80'),
         ($1, 'Thermal Water Bottle', 'Insulated bottle, 750 ml, keeps drinks warm during classes.', 10.00, 'accessories', 'Good', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=80'),
         ($2, 'Linear Algebra Notes', 'Printed lecture notes with summaries and solved examples.', 6.00, 'textbooks', 'Fair', 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&auto=format&fit=crop&q=80'),
         ($3, 'Desk Plant', 'Small low-maintenance plant for a dorm desk.', 8.00, 'dorm items', 'Good', 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=800&auto=format&fit=crop&q=80'),
         ($1, 'Highlighter Pack', 'Six pastel highlighters for notes and exam prep.', 5.00, 'stationery', 'New', 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800&auto=format&fit=crop&q=80'),
         ($2, 'Beanie Hat', 'Warm black beanie for winter walks across campus.', 9.50, 'clothes', 'Good', 'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?w=800&auto=format&fit=crop&q=80')
       RETURNING id, title`,
      [marlen.id, arsen.id, aida.id]
    );

    const textbook = listingsResult.rows.find((listing) => listing.title === 'Data Structures Textbook');
    const calculator = listingsResult.rows.find((listing) => listing.title === 'Scientific Calculator');

    await client.query(
      `INSERT INTO messages (listing_id, sender_id, receiver_id, content)
       VALUES
         ($1, $2, $3, 'Hi, is the textbook still available this week?'),
         ($1, $3, $2, 'Yes, it is still available. We can meet near the library.'),
         ($4, $5, $6, 'Is the calculator available for pickup tomorrow?')`,
      [textbook.id, arsen.id, marlen.id, calculator.id, aida.id, arsen.id]
    );

    console.log('Database initialized with demo data.');
    console.log('Demo users: marlen@student.edu / password123, arsen@student.edu / password123, aida@student.edu / password123');
    console.log('Admin user: admin@astanait.edu.kz / Admin123');
  } finally {
    client.release();
  }
}

async function run() {
  try {
    await seedDatabase();
  } catch (error) {
    console.error('Failed to seed database:', error.message || error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

if (process.argv[1] && __filename === process.argv[1]) {
  run();
}
