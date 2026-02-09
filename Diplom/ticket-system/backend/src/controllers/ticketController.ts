import { Request, Response } from 'express';
import { pool } from '../config/db';
import { AuthRequest } from '../middleware/authMiddleware';
import { Ticket, Comment } from '../models';

export async function createTicket(req: AuthRequest, res: Response) {
  try {
    const { title, description } = req.body as { title: string; description: string };
    if (!title || !description) {
      return res.status(400).json({ message: 'title and description are required' });
    }
    const userId = req.user!.userId;

    const result = await pool.query<Ticket>(
      'INSERT INTO tickets (title, description, status, created_by) VALUES ($1, $2, $3, $4) RETURNING *',
      [title, description, 'open', userId]
    );

    return res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to create ticket' });
  }
}

export async function getTickets(req: AuthRequest, res: Response) {
  try {
    const userId = req.user!.userId;
    const role = req.user!.role;

    let query = 'SELECT * FROM tickets';
    const params: any[] = [];

    if (role === 'user') {
      query += ' WHERE created_by = $1';
      params.push(userId);
    }

    const result = await pool.query<Ticket>(query, params);
    return res.json(result.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to load tickets' });
  }
}

export async function getTicketById(req: AuthRequest, res: Response) {
  try {
    const id = Number(req.params.id);
    const userId = req.user!.userId;
    const role = req.user!.role;

    const result = await pool.query<Ticket>('SELECT * FROM tickets WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    const ticket = result.rows[0];

    if (role === 'user' && ticket.created_by !== userId) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    return res.json(ticket);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to load ticket' });
  }
}

export async function updateTicketStatus(req: AuthRequest, res: Response) {
  try {
    const id = Number(req.params.id);
    const { status } = req.body as { status: string };

    const result = await pool.query<Ticket>(
      'UPDATE tickets SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    return res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to update ticket status' });
  }
}

export async function addCommentToTicket(req: AuthRequest, res: Response) {
  try {
    const ticketId = Number(req.params.id);
    const userId = req.user!.userId;
    const { content } = req.body as { content: string };

    if (!content) {
      return res.status(400).json({ message: 'content is required' });
    }

    const result = await pool.query<Comment>(
      'INSERT INTO comments (ticket_id, author_id, content) VALUES ($1, $2, $3) RETURNING *',
      [ticketId, userId, content]
    );

    return res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to add comment' });
  }
}

export async function getTicketComments(req: Request, res: Response) {
  try {
    const ticketId = Number(req.params.id);

    const result = await pool.query<Comment>(
      'SELECT * FROM comments WHERE ticket_id = $1 ORDER BY created_at ASC',
      [ticketId]
    );

    return res.json(result.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to load comments' });
  }
}
