import mongoose, { Schema, Document } from 'mongoose';
import validator from 'validator';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  tokens: { token: string }[];
}

const userSchema = new Schema<IUser>({
  name: {
    type: String,
    minlength: 2,
    maxlength: 30,
    default: 'Ё-мое',
  },
  email: {
    type: String,
    required: true,
    unique: true,
    validate: {
      validator: (v: string) => validator.isEmail(v),
      message: (props: { value: string }) => `"${props.value}" is not a valid email`,
    },
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
    select: false,
  },
  tokens: {
    type: [
      {
        token: { type: String, required: true },
      },
    ],
    select: false,
  },
});

export default mongoose.model<IUser>('User', userSchema);
