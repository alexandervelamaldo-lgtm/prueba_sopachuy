import database from '../config/database.js';
import bcrypt from 'bcryptjs';

class User {
  static async findAll() {
    return new Promise((resolve, reject) => {
      database.getDB().all(
        'SELECT id, username, name, role, created_at FROM users WHERE is_active = 1 ORDER BY name',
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
        'SELECT id, username, name, role, created_at FROM users WHERE id = ? AND is_active = 1',
        [id],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static async findByUsername(username) {
    return new Promise((resolve, reject) => {
      database.getDB().get(
        'SELECT * FROM users WHERE username = ? AND is_active = 1',
        [username],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static async findByIdWithPassword(id) {
    return new Promise((resolve, reject) => {
      database.getDB().get(
        'SELECT * FROM users WHERE id = ? AND is_active = 1',
        [id],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static async updatePassword(id, hashedPassword) {
    return new Promise((resolve, reject) => {
      database.getDB().run(
        'UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [hashedPassword, id],
        function(err) {
          if (err) reject(err);
          else if (this.changes === 0) reject(new Error('Usuario no encontrado'));
          else resolve({ message: 'Contraseña actualizada' });
        }
      );
    });
  }

  static async create(userData) {
    return new Promise(async (resolve, reject) => {
      const { username, password, name, role } = userData;
      const id = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      try {
        const hashedPassword = await bcrypt.hash(password, 10);
        
        database.getDB().run(
          'INSERT INTO users (id, username, password, name, role) VALUES (?, ?, ?, ?, ?)',
          [id, username, hashedPassword, name, role],
          function(err) {
            if (err) reject(err);
            else resolve({ id, username, name, role });
          }
        );
      } catch (error) {
        reject(error);
      }
    });
  }

  static async verifyPassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  static async update(id, updates) {
    return new Promise(async (resolve, reject) => {
      const { username, name, role, password } = updates;
      
      try {
        let query = 'UPDATE users SET username = ?, name = ?, role = ?';
        let params = [username, name, role];

        if (password) {
          const hashedPassword = await bcrypt.hash(password, 10);
          query += ', password = ?';
          params.push(hashedPassword);
        }

        query += ' WHERE id = ?';
        params.push(id);

        database.getDB().run(query, params, function(err) {
          if (err) reject(err);
          else if (this.changes === 0) reject(new Error('Usuario no encontrado'));
          else resolve({ id, username, name, role });
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  static async delete(id) {
    return new Promise((resolve, reject) => {
      database.getDB().run(
        'UPDATE users SET is_active = 0 WHERE id = ?',
        [id],
        function(err) {
          if (err) reject(err);
          else if (this.changes === 0) reject(new Error('Usuario no encontrado'));
          else resolve({ message: 'Usuario eliminado correctamente' });
        }
      );
    });
  }
}

export default User;