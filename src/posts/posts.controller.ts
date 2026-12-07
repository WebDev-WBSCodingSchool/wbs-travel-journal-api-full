import type { RequestHandler } from 'express';
import { isValidObjectId, type Types } from 'mongoose';
import type { z } from 'zod';
import { Post } from './posts.model.ts';
import type { postSchema } from './posts.schemas.ts';

type PostInputDTO = z.infer<typeof postSchema>;
type PostDTO = PostInputDTO & {
  _id: InstanceType<typeof Types.ObjectId>;
  updatedAt: Date;
  createdAt: Date;
  __v: number;
};

type IdParams = { id: string };

export const getAllPosts: RequestHandler<{}, PostDTO[]> = async (_req, res) => {
  const posts = await Post.find().populate('author', 'name').lean();
  res.json(posts);
};

export const createPost: RequestHandler<{}, PostDTO, PostInputDTO> = async (req, res) => {
  const newPost = await Post.create({ ...req.body, author: req.user!.id });
  res.status(201).json(newPost);
};

export const getSinglePost: RequestHandler<IdParams, PostDTO> = async (req, res) => {
  const {
    params: { id }
  } = req;
  if (!isValidObjectId(id)) throw new Error('Invalid id', { cause: { status: 400 } });
  const post = await Post.findById(id).populate('author', 'name').lean();
  if (!post) throw new Error(`Post with id of ${id} doesn't exist`, { cause: { status: 404 } });
  res.send(post);
};

export const updatePost: RequestHandler<IdParams, PostDTO, PostInputDTO> = async (req, res) => {
  const {
    params: { id }
  } = req;
  if (!isValidObjectId(id)) throw new Error('Invalid id', { cause: { status: 400 } });
  // authorize has already loaded the post for its author; admins skip that query
  const post = res.locals.post ?? (await Post.findById(id));
  if (!post) throw new Error(`Post with id of ${id} doesn't exist`, { cause: { status: 404 } });
  post.set(req.body);
  await post.save();
  // Populate the author as the GET routes do, so clients can store the response as it is
  await post.populate('author', 'name');
  res.json(post);
};

export const deletePost: RequestHandler<IdParams, { message: string }> = async (req, res) => {
  const {
    params: { id }
  } = req;
  if (!isValidObjectId(id)) throw new Error('Invalid id', { cause: { status: 400 } });
  const post = res.locals.post ?? (await Post.findById(id));
  if (!post) throw new Error(`Post with id of ${id} doesn't exist`, { cause: { status: 404 } });
  await post.deleteOne();
  res.json({ message: `Post with id of ${id} was deleted` });
};
