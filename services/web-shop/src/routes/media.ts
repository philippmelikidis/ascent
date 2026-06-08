import { Router } from 'express';
import { getObjectStream } from '../services/storage';

const router = Router();

/**
 * Serves image assets straight from MinIO object storage.
 *
 * Every `<img src="/images/...">` in the application resolves here. The path
 * after `/images/` is used as the object key (e.g. `products/oversized-tee.png`).
 * If the object cannot be found in MinIO the request falls through to the
 * static file middleware, which serves the bundled seed copy as a fallback.
 */
router.get('/images/*', async (req, res, next) => {
    const key = (req.params as Record<string, string>)[0];
    if (!key) {
        return next();
    }

    try {
        const object = await getObjectStream(key);
        if (!object) {
            return next(); // fall through to express.static
        }

        res.setHeader('Content-Type', object.contentType);
        res.setHeader('Cache-Control', 'public, max-age=86400');

        object.stream.on('error', () => {
            if (!res.headersSent) {
                next();
            } else {
                res.destroy();
            }
        });

        object.stream.pipe(res);
    } catch {
        next();
    }
});

export default router;
