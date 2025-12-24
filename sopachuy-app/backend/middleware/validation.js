import { body, param, validationResult } from 'express-validator';

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      error: 'Validación fallida', 
      details: errors.array() 
    });
  }
  next();
};

// Validaciones para autenticación
export const loginValidation = [
  body('username')
    .trim()
    .notEmpty().withMessage('El nombre de usuario es requerido')
    .isLength({ min: 3 }).withMessage('El nombre de usuario debe tener al menos 3 caracteres'),
  body('password')
    .notEmpty().withMessage('La contraseña es requerida')
    .isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
  validate
];

export const registerValidation = [
  body('username')
    .trim()
    .notEmpty().withMessage('El nombre de usuario es requerido')
    .isLength({ min: 3, max: 50 }).withMessage('El nombre de usuario debe tener entre 3 y 50 caracteres')
    .matches(/^[a-zA-Z0-9_]+$/).withMessage('El nombre de usuario solo puede contener letras, números y guiones bajos'),
  body('password')
    .notEmpty().withMessage('La contraseña es requerida')
    .isLength({ min: 8 }).withMessage('La contraseña debe tener al menos 8 caracteres')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('La contraseña debe contener al menos una mayúscula, una minúscula y un número'),
  body('name')
    .trim()
    .notEmpty().withMessage('El nombre es requerido')
    .isLength({ min: 2, max: 100 }).withMessage('El nombre debe tener entre 2 y 100 caracteres'),
  body('role')
    .isIn(['admin', 'waiter', 'cashier', 'kitchen']).withMessage('Rol inválido'),
  validate
];

// Validaciones para productos
export const productValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('El nombre del producto es requerido')
    .isLength({ min: 2, max: 100 }).withMessage('El nombre debe tener entre 2 y 100 caracteres'),
  body('price')
    .notEmpty().withMessage('El precio es requerido')
    .isNumeric().withMessage('El precio debe ser un número')
    .custom((value) => parseFloat(value) >= 0).withMessage('El precio debe ser positivo'),
  body('category')
    .trim()
    .notEmpty().withMessage('La categoría es requerida')
    .isIn(['plato', 'bebida', 'extra', 'postre']).withMessage('Categoría inválida (debe ser: plato, bebida, extra o postre)'),
  body('description')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isLength({ max: 500 }).withMessage('La descripción no puede exceder 500 caracteres'),
  body('image')
    .optional({ nullable: true, checkFalsy: true }),
  validate
];

export const productIdValidation = [
  param('id')
    .trim()
    .notEmpty().withMessage('El ID del producto es requerido'),
  validate
];

// Validaciones para pedidos
export const orderValidation = [
  body('items')
    .isArray({ min: 1 }).withMessage('Debe incluir al menos un item'),
  body('items.*.productId')
    .trim()
    .notEmpty().withMessage('El ID del producto es requerido'),
  body('items.*.quantity')
    .isInt({ min: 1 }).withMessage('La cantidad debe ser un entero positivo'),
  body('orderType')
    .exists().withMessage('El tipo de pedido es requerido')
    .isIn(['takeaway', 'table']).withMessage('Tipo de pedido inválido (debe ser: takeaway o table)'),
  body('tableNumber')
    .custom((value, { req }) => {
      const t = req.body.orderType;
      if (t === 'table') {
        if (value === undefined || value === null) return false;
        const num = parseInt(value, 10);
        return Number.isInteger(num) && num >= 1;
      }
      // takeaway: debe ser 0 o no enviado
      if (value === undefined || value === null || value === '' ) return true;
      const num = parseInt(value, 10);
      return Number.isInteger(num) && num === 0;
    }).withMessage('Número de mesa requerido (≥1) para mesa, 0 para llevar'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Las notas no pueden exceder 500 caracteres'),
  validate
];

export const orderStatusValidation = [
  param('id')
    .trim()
    .notEmpty().withMessage('El ID del pedido es requerido'),
  body('status')
    .isIn(['pending', 'preparing', 'ready', 'completed', 'cancelled']).withMessage('Estado inválido'),
  validate
];

export const orderIdValidation = [
  param('id')
    .trim()
    .notEmpty().withMessage('El ID del pedido es requerido'),
  validate
];

// Validaciones para usuarios
export const userValidation = [
  body('username')
    .trim()
    .notEmpty().withMessage('El nombre de usuario es requerido')
    .isLength({ min: 3, max: 50 }).withMessage('El nombre de usuario debe tener entre 3 y 50 caracteres')
    .matches(/^[a-zA-Z0-9_]+$/).withMessage('El nombre de usuario solo puede contener letras, números y guiones bajos'),
  body('password')
    .optional()
    .isLength({ min: 8 }).withMessage('La contraseña debe tener al menos 8 caracteres')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('La contraseña debe contener al menos una mayúscula, una minúscula y un número'),
  body('name')
    .trim()
    .notEmpty().withMessage('El nombre es requerido')
    .isLength({ min: 2, max: 100 }).withMessage('El nombre debe tener entre 2 y 100 caracteres'),
  body('role')
    .isIn(['admin', 'waiter', 'cashier', 'kitchen']).withMessage('Rol inválido'),
  validate
];

export const userIdValidation = [
  param('id')
    .trim()
    .notEmpty().withMessage('El ID del usuario es requerido'),
  validate
];

// Alias para compatibilidad
export const validateUser = userValidation;
