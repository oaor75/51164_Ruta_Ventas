'use server';

import { db } from '../db/client';
import { ProductSchema } from '../db/schema';
import { Product } from '@/types';

export async function getProducts(onlyActive = false) {
  const products = db.products.findMany();
  if (onlyActive) {
    return products.filter(p => p.is_active);
  }
  return products;
}

export async function getProductById(id: string) {
  return db.products.findFirst({ id });
}

export async function createProduct(formData: any) {
  const result = ProductSchema.safeParse(formData);
  
  if (!result.success) {
    return {
      success: false,
      error: 'Formulario incorrecto',
      fieldErrors: result.error.flatten().fieldErrors,
    };
  }

  try {
    const newProduct = db.products.create(result.data);
    return { success: true, product: newProduct };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error al guardar el producto' };
  }
}

export async function updateProduct(id: string, formData: any) {
  const schema = ProductSchema.partial();
  const result = schema.safeParse(formData);
  
  if (!result.success) {
    return {
      success: false,
      error: 'Formulario incorrecto',
      fieldErrors: result.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = db.products.update(id, result.data);
    return { success: true, product: updated };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error al actualizar el producto' };
  }
}

export async function toggleProductStatus(id: string) {
  try {
    const product = db.products.findFirst({ id });
    if (!product) return { success: false, error: 'Producto no encontrado' };
    
    const updated = db.products.update(id, { is_active: !product.is_active });
    return { success: true, product: updated };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error al cambiar estado' };
  }
}
