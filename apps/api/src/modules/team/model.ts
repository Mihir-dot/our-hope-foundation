import mongoose, { Schema } from 'mongoose';
import { contentStatuses } from '@ohf/shared';

const seoSchema = new Schema(
  {
    title: { type: String, default: '' },
    description: { type: String, default: '' },
  },
  { _id: false },
);

const teamMemberSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    position: { type: String, default: '' },
    bio: { type: String, default: '' },
    photoId: { type: Schema.Types.ObjectId, ref: 'Media', default: null },
    sortOrder: { type: Number, default: 0 },
    status: { type: String, enum: [...contentStatuses], default: 'draft' },
    seo: { type: seoSchema, default: () => ({}) },
  },
  { timestamps: true, collection: 'team_members' },
);

export const TeamMember = mongoose.models.TeamMember ?? mongoose.model('TeamMember', teamMemberSchema);
