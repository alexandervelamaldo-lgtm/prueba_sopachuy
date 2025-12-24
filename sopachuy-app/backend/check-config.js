import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔍 Verificando configuración de Sopachuy...\n');

let hasErrors = false;
let hasWarnings = false;

// Verificar archivo .env
const envPath = path.join(__dirname, '.env');
if (!fs.existsSync(envPath)) {
  console.error('❌ ERROR: Archivo .env no encontrado');
  console.log('   Copia .env.example a .env y configúralo');
  hasErrors = true;
} else {
  console.log('✅ Archivo .env encontrado');
}

// Verificar secretos JWT
const defaultSecrets = [
  'sopachuy_secret_key_2024_secure',
  'sopachuy_refresh_secret_key_2024',
  'your_super_secret_jwt_key_change_this_in_production',
  'your_super_secret_refresh_token_key_change_this'
];

const jwtSecret = process.env.JWT_SECRET;
const refreshSecret = process.env.REFRESH_TOKEN_SECRET;

if (!jwtSecret) {
  console.error('❌ ERROR: JWT_SECRET no configurado');
  hasErrors = true;
} else if (defaultSecrets.includes(jwtSecret)) {
  console.warn('⚠️  ADVERTENCIA: JWT_SECRET usa valor por defecto (inseguro en producción)');
  hasWarnings = true;
} else {
  console.log('✅ JWT_SECRET configurado');
}

if (!refreshSecret) {
  console.error('❌ ERROR: REFRESH_TOKEN_SECRET no configurado');
  hasErrors = true;
} else if (defaultSecrets.includes(refreshSecret)) {
  console.warn('⚠️  ADVERTENCIA: REFRESH_TOKEN_SECRET usa valor por defecto (inseguro en producción)');
  hasWarnings = true;
} else {
  console.log('✅ REFRESH_TOKEN_SECRET configurado');
}

// Verificar NODE_ENV
const nodeEnv = process.env.NODE_ENV || 'development';
console.log(`ℹ️  NODE_ENV: ${nodeEnv}`);

if (nodeEnv === 'production' && hasWarnings) {
  console.error('\n❌ ERROR: No puedes usar secretos por defecto en producción');
  hasErrors = true;
}

// Verificar CORS
const corsOrigin = process.env.CORS_ORIGIN;
if (!corsOrigin) {
  console.warn('⚠️  ADVERTENCIA: CORS_ORIGIN no configurado, usando valor por defecto');
  hasWarnings = true;
} else {
  console.log(`✅ CORS_ORIGIN: ${corsOrigin}`);
}

// Verificar directorio de logs
const logsDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logsDir)) {
  console.log('📁 Creando directorio de logs...');
  fs.mkdirSync(logsDir, { recursive: true });
  console.log('✅ Directorio de logs creado');
} else {
  console.log('✅ Directorio de logs existe');
}

// Verificar base de datos
const dbPath = process.env.DB_PATH || '../sopachuy.sqlite';
const fullDbPath = path.resolve(__dirname, dbPath);
if (!fs.existsSync(fullDbPath)) {
  console.warn(`⚠️  ADVERTENCIA: Base de datos no encontrada en ${fullDbPath}`);
  console.log('   Se creará automáticamente al iniciar el servidor');
  hasWarnings = true;
} else {
  console.log(`✅ Base de datos encontrada: ${fullDbPath}`);
}

// Resumen
console.log('\n' + '='.repeat(50));
if (hasErrors) {
  console.error('❌ Configuración incompleta. Corrige los errores antes de continuar.');
  process.exit(1);
} else if (hasWarnings) {
  console.warn('⚠️  Configuración completa con advertencias.');
  console.log('✅ Puedes continuar, pero revisa las advertencias.');
} else {
  console.log('✅ Configuración correcta. Todo listo para iniciar.');
}
console.log('='.repeat(50) + '\n');
