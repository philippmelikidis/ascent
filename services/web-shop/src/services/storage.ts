import * as Minio from 'minio';
import { promises as fs } from 'fs';
import path from 'path';
import { Readable } from 'stream';
import { config } from '../config';

/**
 * Object storage adapter backed by MinIO (S3-compatible).
 *
 * All binary media assets (product photography, community designs and
 * impression imagery) are stored in a MinIO bucket rather than on the
 * application container's filesystem. This decouples large binary assets from
 * the stateless web-shop container so the container can be scaled horizontally
 * and replaced without losing media.
 *
 * The files shipped under `public/images` act purely as the initial seed for
 * the bucket. On startup they are uploaded once (idempotently); afterwards the
 * web-shop streams every image straight out of MinIO via the `/images/*` route.
 */

const client = new Minio.Client({
    endPoint: config.minio.endPoint,
    port: config.minio.port,
    useSSL: config.minio.useSSL,
    accessKey: config.minio.accessKey,
    secretKey: config.minio.secretKey,
});

const BUCKET = config.minio.bucket;

const CONTENT_TYPES: Record<string, string> = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp',
    '.avif': 'image/avif',
    '.ico': 'image/x-icon',
};

function contentTypeFor(key: string): string {
    return CONTENT_TYPES[path.extname(key).toLowerCase()] || 'application/octet-stream';
}

/** Recursively lists every file under a directory, returning absolute paths. */
async function listFiles(dir: string): Promise<string[]> {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    const files = await Promise.all(
        entries.map(async (entry) => {
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) {
                return listFiles(full);
            }
            // Skip macOS metadata files.
            if (entry.name === '.DS_Store') {
                return [];
            }
            return [full];
        })
    );
    return files.flat();
}

/** True if an object already exists in the bucket. */
async function objectExists(key: string): Promise<boolean> {
    try {
        await client.statObject(BUCKET, key);
        return true;
    } catch {
        return false;
    }
}

/**
 * Ensures the bucket exists and seeds it (once) with the local image assets.
 * Safe to run on every startup: existing objects are left untouched.
 */
export async function ensureBucketSeeded(imagesDir: string): Promise<void> {
    const exists = await client.bucketExists(BUCKET).catch(() => false);
    if (!exists) {
        await client.makeBucket(BUCKET, '');
        console.log(`[web-shop] Created MinIO bucket "${BUCKET}"`);
    }

    let uploaded = 0;
    let skipped = 0;

    const files = await listFiles(imagesDir);
    for (const file of files) {
        // Key mirrors the path under public/images, e.g. "products/oversized-tee.png".
        const key = path.relative(imagesDir, file).split(path.sep).join('/');
        if (await objectExists(key)) {
            skipped++;
            continue;
        }
        const stat = await fs.stat(file);
        const stream = (await import('fs')).createReadStream(file);
        await client.putObject(BUCKET, key, stream, stat.size, {
            'Content-Type': contentTypeFor(key),
        });
        uploaded++;
    }

    console.log(`[web-shop] MinIO assets ready (uploaded ${uploaded}, already present ${skipped})`);
}

/**
 * Streams a single object out of the bucket. The caller is responsible for
 * setting response headers; this returns the readable stream and its
 * content-type, or `null` when the object does not exist.
 */
export async function getObjectStream(
    key: string
): Promise<{ stream: Readable; contentType: string } | null> {
    try {
        const stream = await client.getObject(BUCKET, key);
        return { stream, contentType: contentTypeFor(key) };
    } catch {
        return null;
    }
}

/** Blocks until MinIO is reachable, retrying with a fixed backoff. */
export async function waitForMinio(maxAttempts = 30): Promise<void> {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            await client.bucketExists(BUCKET);
            return;
        } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            // bucketExists throws only on connection errors; a missing bucket
            // resolves to `false`, so reaching here means MinIO is unreachable.
            console.warn(
                `[web-shop] MinIO not ready (attempt ${attempt}/${maxAttempts}): ${message}`
            );
            await new Promise((resolve) => setTimeout(resolve, 1000));
        }
    }
    throw new Error('Could not connect to MinIO after multiple attempts');
}
