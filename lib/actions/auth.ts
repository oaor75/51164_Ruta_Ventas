'use server';

import { db } from '../db/client';
import { LoginSchema } from '../db/schema';
import { cookies } from 'next/headers';

export async function loginUser(formData: any) {
  const result = LoginSchema.safeParse(formData);
  
  if (!result.success) {
    return {
      success: false,
      error: 'Formato de datos incorrecto',
      fieldErrors: result.error.flatten().fieldErrors,
    };
  }

  const { email, password } = result.data;
  const user = db.users.findFirst({ email });

  if (!user) {
    return { success: false, error: 'El usuario no está registrado en el sistema' };
  }

  // Simple password check for local v1.0
  if (user.password_hash !== password) {
    return { success: false, error: 'Contraseña incorrecta' };
  }

  const sessionUser = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    phone: user.phone,
  };

  // Set HTTP-only cookie for server-side middleware routing
  cookies().set('session_user', JSON.stringify(sessionUser), {
    path: '/',
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 7, // 1 week
    sameSite: 'lax',
  });

  // Success
  return {
    success: true,
    user: sessionUser
  };
}

export async function logoutUser() {
  cookies().delete('session_user');
  return { success: true };
}

