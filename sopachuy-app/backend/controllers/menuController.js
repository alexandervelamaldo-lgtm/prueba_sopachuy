import Product from '../models/Product.js';

export const getProducts = async (req, res) => {
  try {
    const products = await Product.findAll();
    res.json(products);
  } catch (error) {
    console.error('Error obteniendo productos:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    
    if (!product) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    res.json(product);
  } catch (error) {
    console.error('Error obteniendo producto:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const createProduct = async (req, res) => {
  try {
    const { name, price, category, description, image } = req.body;
    const id = `prod_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const product = await Product.create({
      id,
      name: name.trim(),
      price: parseFloat(price),
      category,
      description: description?.trim(),
      image
    });
    
    res.status(201).json(product);
  } catch (error) {
    console.error('Error creando producto:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, category, description, image } = req.body;
    
    const product = await Product.update(id, {
      name: name.trim(),
      price: parseFloat(price),
      category,
      description: description?.trim(),
      image
    });
    
    res.json(product);
  } catch (error) {
    console.error('Error actualizando producto:', error);
    if (error.message === 'Producto no encontrado') {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    await Product.delete(id);
    res.json({ message: 'Producto eliminado correctamente' });
  } catch (error) {
    console.error('Error eliminando producto:', error);
    if (error.message === 'Producto no encontrado') {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const getProductsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const products = await Product.findByCategory(category);
    res.json(products);
  } catch (error) {
    console.error('Error obteniendo productos por categoría:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};
