import { parseOrThrow } from '../../lib/validation.js';
import { loginSchema, registerSchema } from './auth.schemas.js';
import * as authService from './auth.service.js';

export async function register(req, res) {
  const input = parseOrThrow(registerSchema, req.body);
  const result = await authService.register(input);
  res.status(201).json(result);
}

export async function login(req, res) {
  const input = parseOrThrow(loginSchema, req.body);
  const result = await authService.login(input);
  res.json(result);
}

export function getCurrentUser(req, res) {
  res.json({ user: req.user });
}
