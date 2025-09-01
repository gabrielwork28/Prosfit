// fix: Change imports to use explicit types from 'express' to avoid conflicts.
import express from 'express';
import { supabaseAdmin } from '../lib/supabaseAdmin';

// fix: Use express.Request, express.Response, and express.NextFunction for correct typing.
export const authMiddleware = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Authentication required: No token provided.' });
    }

    try {
        const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);

        if (error || !user) {
            return res.status(401).json({ message: 'Authentication failed: Invalid token.' });
        }

        // Attach user to the request object
        (req as any).user = user;
        next();

    } catch (error) {
        return res.status(500).json({ message: 'Internal server error during authentication.' });
    }
};