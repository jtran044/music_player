import { FastifyInstance } from 'fastify';
import fs from 'fs';
import { libraryService } from '../services/libraryService';

export async function musicRoutes(fastify: FastifyInstance) {

    fastify.get('/api/music', async (request, reply) => {
        return libraryService.getTracks().map(({ path, ...rest }) => rest); // Exclude internal path
    });

    fastify.get('/api/playlists', async (request, reply) => {
        return libraryService.getPlaylists();
    });

    fastify.get('/api/stream/:id', async (request, reply) => {
        const { id } = request.params as { id: string };
        const track = libraryService.getTrackById(id);

        if (!track) {
            return reply.code(404).send({ error: 'Track not found' });
        }

        const stat = await fs.promises.stat(track.path);
        const fileSize = stat.size;
        const range = request.headers.range;

        if (range) {
            const parts = range.replace(/bytes=/, "").split("-");
            const start = parseInt(parts[0], 10);
            const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
            const chunksize = (end - start) + 1;
            const file = fs.createReadStream(track.path, { start, end });

            reply.raw.writeHead(206, {
                'Content-Range': `bytes ${start}-${end}/${fileSize}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': chunksize,
                'Content-Type': 'audio/mpeg', // Simplified, ideally detect mime type
            });

            return reply.send(file);
        } else {
            reply.header('Content-Length', fileSize);
            reply.header('Content-Type', 'audio/mpeg');
            return reply.send(fs.createReadStream(track.path));
        }
    });
}
