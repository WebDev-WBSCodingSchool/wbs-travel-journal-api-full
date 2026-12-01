import { model, Schema } from 'mongoose';

// Better Auth creates and updates the documents in the user collection.
// This model only reads them, so posts can populate their author.
const userSchema = new Schema(
  {
    name: String,
    email: String,
    role: String
  },
  { collection: 'user' }
);

export const User = model('User', userSchema);
