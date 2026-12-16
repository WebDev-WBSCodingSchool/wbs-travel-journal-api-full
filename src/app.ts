import cors from 'cors';
import express from 'express';
import { toNodeHandler } from 'better-auth/node';
import '#db';
import { errorHandler, notFoundHandler } from '#middleware';
import { PORT } from '#config';
import { auth } from './auth/auth.ts';
import { postRoutes } from './posts/posts.routes.ts';

const app = express();

app.use(cors({ origin: '*' }));

// Better Auth reads the raw request body, so its handler comes before express.json()
app.all('/api/auth/*splat', toNodeHandler(auth));
app.use(express.json());

app.use('/api/posts', postRoutes);

app.use('*splat', notFoundHandler);
app.use(errorHandler);

app.listen(PORT, error => {
  if (error) throw error;
  console.log(`API Server listening on http://localhost:${PORT}`);
});
