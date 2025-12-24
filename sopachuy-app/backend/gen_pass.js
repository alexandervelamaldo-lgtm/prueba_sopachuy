
import bcrypt from 'bcryptjs';

const passwords = ['Admin123', 'Mozo123', 'Caja123'];
passwords.forEach(p => {
  console.log(`${p}: ${bcrypt.hashSync(p, 10)}`);
});
