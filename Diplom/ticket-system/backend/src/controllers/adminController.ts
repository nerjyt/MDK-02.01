import { Request, Response } from 'express';
import { pool } from '../config/db';
import { User, UserRole } from '../models';

export async function getUsers(_req: Request, res: Response) {
  try {
    const result = await pool.query<User>('SELECT id, email, full_name, role, created_at FROM users ORDER BY created_at DESC');
    return res.json(result.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to load users' });
  }
}

export async function updateUserRole(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const { role } = req.body as { role: UserRole };

    const result = await pool.query<User>(
      'UPDATE users SET role = $1 WHERE id = $2 RETURNING id, email, full_name, role, created_at',
      [role, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to update user role' });
  }
}

export async function getStats(_req: Request, res: Response) {
  try {
    const result = await pool.query(
      `SELECT status, COUNT(*)::int as count
       FROM tickets
       GROUP BY status`
    );

    return res.json(result.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to load stats' });
  }
}
