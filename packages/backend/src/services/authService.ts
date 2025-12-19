import bcrypt from 'bcrypt';
import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { generateToken } from '../utils/jwt.js';

const SALT_ROUNDS = 10;

export interface SignupData {
  email: string;
  password: string;
  username: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export const signup = async (data: SignupData) => {
  // Check if user already exists
  const existingUser = await db.select().from(users).where(eq(users.email, data.email));

  if (existingUser.length > 0) {
    throw new Error('User with this email already exists');
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);

  // Create user
  const [newUser] = await db.insert(users).values({
    email: data.email,
    password: hashedPassword,
    username: data.username,
  }).returning();

  // Generate token
  const token = generateToken({
    userId: newUser.id,
    email: newUser.email,
    isAdmin: newUser.isAdmin,
  });

  return {
    user: {
      id: newUser.id,
      email: newUser.email,
      username: newUser.username,
      isAdmin: newUser.isAdmin,
    },
    token,
  };
};

export const login = async (data: LoginData) => {
  // Find user
  const [user] = await db.select().from(users).where(eq(users.email, data.email));

  if (!user) {
    throw new Error('Invalid email or password');
  }

  // Verify password
  const isPasswordValid = await bcrypt.compare(data.password, user.password);

  if (!isPasswordValid) {
    throw new Error('Invalid email or password');
  }

  // Generate token
  const token = generateToken({
    userId: user.id,
    email: user.email,
    isAdmin: user.isAdmin,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      isAdmin: user.isAdmin,
    },
    token,
  };
};

export const getUserById = async (userId: number) => {
  const [user] = await db.select({
    id: users.id,
    email: users.email,
    username: users.username,
    isAdmin: users.isAdmin,
    createdAt: users.createdAt,
  }).from(users).where(eq(users.id, userId));

  if (!user) {
    throw new Error('User not found');
  }

  return user;
};
