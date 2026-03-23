/* eslint-disable */

// @ts-check

import fastifyMiddie from '@fastify/middie';
import fastifyStatic from '@fastify/static';
import Fastify from 'fastify';
import { existsSync as fileExistsSync } from 'node:fs';
import { join as joinPaths } from 'node:path';
import { fileURLToPath } from 'node:url';

const relativeServicePath = './dist/server/entry.mjs';
if (!fileExistsSync(joinPaths(import.meta.dirname, relativeServicePath))) {
    throw new Error('The project has not yet been built. Please run \'npm run build\' before running the server.js file.');
}

// Use a dynamic import to load the server entrypoint. This entrypoint might not yet exist, but we check for that above.
// Using a static import would cause the server to fail to start if the file is missing.
// @ts-ignore
const { handler: ssrHandler } = await import('./dist/server/entry.mjs');

const app = Fastify({
    logger: true,
});

await app
    .register(fastifyStatic, {
        root: fileURLToPath(new URL('./dist/client/_astro', import.meta.url)),
        // Cache files in the _astro directory, as they have a content hash in their filename
        prefix: '/_astro/',
        maxAge: '30d',
        immutable: true,
    })
    .register(fastifyStatic, {
        root: fileURLToPath(new URL('./dist/client', import.meta.url)),
        maxAge: '5m',
        // The decorateReply option must be false for the non-first static middleware plugin
        decorateReply: false,
    })
    .register(fastifyMiddie);
app.use(ssrHandler);

void app.listen({
    port: 4321,
});
