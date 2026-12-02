import type { RequestHandler } from 'express';
import { fromNodeHeaders } from 'better-auth/node';
import { isValidObjectId } from 'mongoose';
import { Post } from '../posts/posts.model.ts';
import { auth } from './auth.ts';

export const requireAuth: RequestHandler = async (req, _res, next) => {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  if (!session) return next(new Error('Not signed in', { cause: { status: 401 } }));
  req.user = session.user;
  next();
};

export const authorize = (...allowedRoles: string[]): RequestHandler<{ id: string }> => {
  return async (req, res, next) => {
    if (!req.user) return next(new Error('Not signed in', { cause: { status: 401 } }));
    if (req.user.role && allowedRoles.includes(req.user.role)) return next();

    if (allowedRoles.includes('self')) {
      const { id } = req.params;
      if (!isValidObjectId(id)) return next(new Error('Invalid id', { cause: { status: 400 } }));
      const post = await Post.findById(id);
      if (!post) return next(new Error(`Post with id of ${id} doesn't exist`, { cause: { status: 404 } }));
      if (post.author.toString() === req.user.id) {
        // Keep the post for the controller, so it does not query it again
        res.locals.post = post;
        return next();
      }
    }

    next(new Error('Forbidden', { cause: { status: 403 } }));
  };
};
