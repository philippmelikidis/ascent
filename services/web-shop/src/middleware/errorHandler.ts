import { Request, Response, NextFunction } from 'express';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
    console.error('Unhandled error:', err.message);

    res.status(500).render('pages/error', {
        title: 'Error — ascent',
        message: 'Something went wrong. Please try again later.',
        cartCount: 0,
        currentPage: '',
    });
}
