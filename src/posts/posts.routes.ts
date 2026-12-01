import { Router } from 'express';
import { validateBody } from '#middleware';
import { requireAuth } from '../auth/auth.middleware.ts';
import { createPost, deletePost, getAllPosts, getSinglePost, updatePost } from './posts.controller.ts';
import { postSchema } from './posts.schemas.ts';

export const postRoutes = Router();

postRoutes.route('/').get(getAllPosts).post(requireAuth, validateBody(postSchema), createPost);

postRoutes
  .route('/:id')
  .get(getSinglePost)
  .put(requireAuth, validateBody(postSchema), updatePost)
  .delete(requireAuth, deletePost);
