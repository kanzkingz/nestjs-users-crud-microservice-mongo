import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument } from 'mongoose'
import { ROLES, ROLE_USER, STATUSES, STATUS_ACTIVE } from '../../constants'

export type UserDocument = HydratedDocument<User>

@Schema({
  timestamps: true,
  versionKey: false,
  collection: 'users',
})
export class User {
  @Prop({
    index: true,
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  })
  username: string

  @Prop({
    type: String,
    required: true,
    select: false,
  })
  password: string

  @Prop({ type: String, default: '' })
  name?: string

  @Prop({ type: String, default: '', lowercase: true, trim: true })
  email?: string

  @Prop({ type: String, default: '', trim: true })
  mobile?: string

  @Prop({ type: String, default: '', trim: true })
  location?: string

  /** Small data-URL image (resized in the browser). */
  @Prop({ type: String, default: '' })
  avatar?: string

  @Prop({
    type: [String],
    enum: ROLES,
    default: [ROLE_USER],
    index: true,
  })
  roles: string[]

  @Prop({
    type: String,
    enum: STATUSES,
    default: STATUS_ACTIVE,
  })
  status: string

  @Prop({ type: Date, default: null })
  latestLogin?: Date

  @Prop({ type: Date, default: null })
  latestChangePassword?: Date
}

export const UserSchema = SchemaFactory.createForClass(User)
