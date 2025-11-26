import Fastify from 'fastify';
import cors from '@fastify/cors';
import { musicRoutes } from './routes/musicRoutes';
import { libraryService } from './services/libraryService';

const fastify = Fastify({
    logger: true
});

fastify.register(cors, {
    origin: true // Allow all for dev
});

fastify.register(musicRoutes);

const start = async () => {
    try {
        // Scan library on startup
        await libraryService.scanLibrary();

        await fastify.listen({ port: 3000, host: '0.0.0.0' });
        console.log('Server running at http://localhost:3000');
    } catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
};

start();
