import type { Post } from '../posts/posts.model.ts';
import type { auth } from './auth.ts';

declare global {
  namespace Express {
    interface Request {
      // Set by requireAuth
      user?: typeof auth.$Infer.Session.user;
    }
    interface Locals {
      // Set by authorize when it loads the post for its author
      post?: InstanceType<typeof Post>;
    }
  }
}
