import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class Database {
  constructor() {
    const dbPath = path.resolve(__dirname, process.env.DB_PATH || '../../sopachuy.sqlite');
    this.db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Error opening database:', err);
      } else {
        console.log('✅ Connected to SQLite database (Persistent)');
        console.log(`📂 Database file: ${dbPath}`);
        this.initialize();
      }
    });
  }

  initialize() {
    this.db.serialize(() => {
      // Tabla de usuarios
      this.db.run(`CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        is_active BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // Tabla de productos
      this.db.run(`CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        category TEXT NOT NULL,
        description TEXT,
        image TEXT,
        is_available BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // Asegurar columna image en productos para bases existentes
      this.db.all(`PRAGMA table_info(products)`, (err, rows) => {
        if (!err && rows && !rows.some(r => r.name === 'image')) {
          this.db.run(`ALTER TABLE products ADD COLUMN image TEXT`);
        }
      });

      // Tabla de pedidos
      this.db.run(`CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        table_number INTEGER NOT NULL,
        status TEXT DEFAULT 'pending',
        total REAL NOT NULL,
        notes TEXT,
        order_type TEXT DEFAULT 'takeaway',
        daily_order_number INTEGER,
        created_by TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(created_by) REFERENCES users(id)
      )`);

      // Asegurar columnas nuevas en pedidos
      this.db.all(`PRAGMA table_info(orders)`, (err, rows) => {
        if (!err && rows) {
          if (!rows.some(r => r.name === 'order_type')) {
            this.db.run(`ALTER TABLE orders ADD COLUMN order_type TEXT DEFAULT 'takeaway'`);
          }
          if (!rows.some(r => r.name === 'daily_order_number')) {
            this.db.run(`ALTER TABLE orders ADD COLUMN daily_order_number INTEGER`);
          }
          // Índice por número diario y fecha
          this.db.run(`CREATE INDEX IF NOT EXISTS idx_orders_daily_date ON orders(daily_order_number, created_at)`);
        }
      });

      // Tabla de items del pedido
      this.db.run(`CREATE TABLE IF NOT EXISTS order_items (
        id TEXT PRIMARY KEY,
        order_id TEXT,
        product_id TEXT,
        quantity INTEGER NOT NULL,
        special_instructions TEXT,
        price REAL NOT NULL,
        FOREIGN KEY(order_id) REFERENCES orders(id),
        FOREIGN KEY(product_id) REFERENCES products(id)
      )`);

      // Índices recomendados
      this.db.run(`CREATE INDEX IF NOT EXISTS idx_orders_status_created_at ON orders(status, created_at)`);
      this.db.run(`CREATE INDEX IF NOT EXISTS idx_products_category_name ON products(category, name)`);
      this.db.run(`CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id)`);

      // Tabla auxiliar: order_counters para fichas diarias
      this.db.run(`CREATE TABLE IF NOT EXISTS order_counters (
        date TEXT PRIMARY KEY,
        last_number INTEGER
      )`);

      // Insertar datos iniciales
      this.insertInitialData();
    });
  }

  insertInitialData() {
    // Insertar usuarios (contraseñas: Admin123, Mozo123, Caja123)
    const users = [
      { id: 'user_1', username: 'admin', password: '$2a$10$MSp8UavxVc8JoPbNzRMlceHKrQDrk7CK.d1a9VdidujxdPNT3yzpC', name: 'Administrador', role: 'admin' },
      { id: 'user_2', username: 'mozo', password: '$2a$10$B.QElyRygs90GlycEiBs3eqVsYyfS24/ATsMAtfHagal3bdkGOLci', name: 'Juan Pérez', role: 'waiter' },
      { id: 'user_3', username: 'caja', password: '$2a$10$dK2zLPFIWzTGzyln461Mb.F2jQwXf6cFoTaM3RF0Jhv0ijnCNtpvW', name: 'María García', role: 'cashier' }
    ];

    users.forEach(user => {
      this.db.run(
        'INSERT OR IGNORE INTO users (id, username, password, name, role) VALUES (?, ?, ?, ?, ?)',
        [user.id, user.username, user.password, user.name, user.role]
      );
    });

    // Insertar productos de ejemplo
    const products = [
      { id: 'prod_1', name: 'Pollo', price: 10, category: 'plato', description: 'Plato principal' },
      { id: 'prod_2', name: 'Sopa', price: 5, category: 'plato', description: 'Plato principal' },
      { id: 'prod_3', name: 'Corte Español', price: 37, category: 'plato', description: 'Plato principal' },
      { id: 'prod_4', name: 'Cuadril', price: 47, category: 'plato', description: 'Plato principal' },
      { id: 'prod_5', name: 'Tablita Mixta 2p', price: 67, category: 'plato', description: 'Plato principal' },
      { id: 'prod_6', name: 'Tablita Mixta 3p', price: 97, category: 'plato', description: 'Plato principal' },
      { id: 'prod_7', name: 'Mixto 2 en 1', price: 35, category: 'plato', description: 'Plato principal' },
      { id: 'prod_8', name: 'Mixto 3 en 1', price: 37, category: 'plato', description: 'Plato principal' },
      { id: 'prod_9', name: 'Presa de Pollo', price: 8, category: 'extra', description: 'Extra' },
      { id: 'prod_10', name: 'Yuca', price: 7, category: 'extra', description: 'Extra' },
      { id: 'prod_11', name: 'Arroz', price: 7, category: 'extra', description: 'Extra' },
      { id: 'prod_12', name: 'Tripa', price: 7, category: 'extra', description: 'Extra' },
      { id: 'prod_13', name: 'Chorizo', price: 7, category: 'extra', description: 'Extra' },
      { id: 'prod_14', name: 'Chorizada', price: 14, category: 'plato', description: 'Plato principal' },
      { id: 'prod_15', name: 'Chuleta de Chancho', price: 10, category: 'plato', description: 'Plato principal' },
      { id: 'prod_16', name: 'Coca Cola 2L', price: 18, category: 'bebida', description: 'Bebida' },
      { id: 'prod_17', name: 'Coca Cola 3L', price: 22, category: 'bebida', description: 'Bebida' },
      { id: 'prod_18', name: 'Coca Cola 500ml', price: 8, category: 'bebida', description: 'Bebida' },
      { id: 'prod_19', name: 'Frutin 500ml', price: 8, category: 'bebida', description: 'Bebida' },
      { id: 'prod_20', name: 'Frutin 1L', price: 12, category: 'bebida', description: 'Bebida' },
      { id: 'prod_21', name: 'Vaso de Limo', price: 3, category: 'bebida', description: 'Bebida' },
      { id: 'prod_22', name: 'Jarra de Limo Media', price: 8, category: 'bebida', description: 'Bebida' },
      { id: 'prod_23', name: 'Jarra de Limo Grande', price: 12, category: 'bebida', description: 'Bebida' },
      { id: 'prod_24', name: 'Vino', price: 35, category: 'bebida', description: 'Bebida' },
      { id: 'prod_25', name: 'Agua Media', price: 8, category: 'bebida', description: 'Bebida' },
      { id: 'prod_26', name: 'Coca Cola 190ml', price: 3, category: 'bebida', description: 'Bebida' },
      { id: 'prod_27', name: 'Ensalada Personal', price: 2, category: 'extra', description: 'Extra' }
    ];

    const productStmt = this.db.prepare(
      'INSERT OR IGNORE INTO products (id, name, price, category, description) VALUES (?, ?, ?, ?, ?)'
    );

    products.forEach(product => {
      productStmt.run([product.id, product.name, product.price, product.category, product.description]);
    });

    productStmt.finalize();
    console.log('✅ Datos iniciales insertados');
  }

  getDB() {
    return this.db;
  }
}

export default new Database();
