# WBS Travel Journal API (solution)

Solution for the Travel Journal API authentication and authorization exercises at WBS Coding School. The API stores travel posts with Mongoose and handles sign-up, sign-in and sessions with [Better Auth](https://www.better-auth.com/docs), mounted at `/api/auth`.

`main` holds the state after the authorization exercise: only the author of a post or an admin can update or delete it. The `authentication` branch holds the state after the authentication exercise, where any signed-in user can still change any post.

## Setup

- Clone the repo and `cd` into it
- `npm i` to install dependencies
- Create a `.env.development.local` file with:
  - `MONGO_URI` set to a MongoDB connection string
  - `BETTER_AUTH_SECRET` set to a random string of at least 32 characters, for example the output of `openssl rand -base64 32`
  - `BETTER_AUTH_URL` set to the URL of this API, `http://localhost:8000` locally
  - `DB_NAME` only if you want to override the default `travel-journal`
  - `PORT` only if you want to override the default `8000` (change `BETTER_AUTH_URL` to match)

## Commands

- `npm run dev`: starts the development server with the variables from `.env.development.local`
- `npm start`: builds and starts the production server with the variables from `.env.production.local`

## Endpoints

| Method   | Path                      | Access                                      |
| -------- | ------------------------- | ------------------------------------------- |
| `POST`   | `/api/auth/sign-up/email` | public, body `name`, `email`, `password`    |
| `POST`   | `/api/auth/sign-in/email` | public, body `email`, `password`            |
| `GET`    | `/api/auth/get-session`   | returns the session and user, or `null`     |
| `POST`   | `/api/auth/sign-out`      | signed in                                   |
| `GET`    | `/posts`                  | public, authors populated with their name   |
| `GET`    | `/posts/:id`              | public                                      |
| `POST`   | `/posts`                  | signed in; the author is the signed-in user |
| `PUT`    | `/posts/:id`              | the post's author or an admin               |
| `DELETE` | `/posts/:id`              | the post's author or an admin               |

Better Auth rejects a `POST` to `/api/auth/*` that carries a cookie but no `Origin` header (`403 MISSING_OR_NULL_ORIGIN`). Browsers send the header on their own. In Postman or curl, add `Origin: http://localhost:8000` to those requests.

## Make an admin

Better Auth's admin plugin gives every new user the role `user`, and sign-up cannot set it. To make a user an admin, set `role` to `admin` on their document in the `user` collection, in MongoDB Compass or in mongosh:

```js
db.user.updateOne({ email: 'you@example.com' }, { $set: { role: 'admin' } });
```

The new role applies to the user's next request.

## Structure

```bash
src
├── app.ts                    # Entry point, mounts Better Auth and the routers
├── auth
│   ├── auth.middleware.ts    # requireAuth and authorize
│   ├── auth.ts               # Better Auth instance
│   └── express.d.ts          # Types of req.user and res.locals.post
├── config
│   └── index.ts              # Validates environment variables (shared, #config)
├── db
│   └── index.ts              # Mongoose connection, exports db for Better Auth (shared, #db)
├── middleware                # Shared middleware (#middleware)
│   ├── errorHandler.ts
│   ├── index.ts
│   ├── notFoundHandler.ts
│   └── validateBody.ts
├── posts                     # Feature: posts
│   ├── posts.controller.ts
│   ├── posts.model.ts
│   ├── posts.routes.ts
│   └── posts.schemas.ts
└── users
    └── users.model.ts        # Read-only model on Better Auth's user collection
```

Better Auth writes the `user`, `account` and `session` collections. The hashed password is in `account`. Features import the auth code with relative paths (`../auth/auth.middleware.ts`).

The JWT and auth-server version of this solution is tagged `jwt-auth-final`.
