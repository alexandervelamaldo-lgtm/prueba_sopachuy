import database from '../config/database.js';

class Product {
  static async findAll() {
    return new Promise((resolve, reject) => {
      database.getDB().all(
        'SELECT * FROM products WHERE is_available = 1 ORDER BY category, name',
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });
  }

  static async findById(id) {
    return new Promise((resolve, reject) => {
      database.getDB().get(
        'SELECT * FROM products WHERE id = ? AND is_available = 1',
        [id],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static async create(productData) {
    return new Promise((resolve, reject) => {
      const { id, name, price, category, description, image } = productData;
      
      database.getDB().run(
        `INSERT INTO products (id, name, price, category, description, image) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id, name, price, category, description, image],
        function(err) {
          if (err) reject(err);
          else resolve({ id, ...productData });
        }
      );
    });
  }

  static async update(id, updates) {
    return new Promise((resolve, reject) => {
      const { name, price, category, description, image } = updates;
      
      database.getDB().run(
        `UPDATE products 
         SET name = ?, price = ?, category = ?, description = ?, image = ?, updated_at = CURRENT_TIMESTAMP 
         WHERE id = ?`,
        [name, price, category, description, image, id],
        function(err) {
          if (err) reject(err);
          else if (this.changes === 0) reject(new Error('Producto no encontrado'));
          else resolve({ id, ...updates });
        }
      );
    });
  }

  static async delete(id) {
    return new Promise((resolve, reject) => {
      database.getDB().run(
        'UPDATE products SET is_available = 0 WHERE id = ?',
        [id],
        function(err) {
          if (err) reject(err);
          else if (this.changes === 0) reject(new Error('Producto no encontrado'));
          else resolve({ message: 'Producto eliminado correctamente' });
        }
      );
    });
  }

  static async findByCategory(category) {
    return new Promise((resolve, reject) => {
      database.getDB().all(
        'SELECT * FROM products WHERE category = ? AND is_available = 1 ORDER BY name',
        [category],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });
  }
}

export default Product;
