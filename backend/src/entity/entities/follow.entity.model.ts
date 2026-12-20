import { Document } from 'mongoose';

export interface FollowEntity extends Document {
  followerId: string; // who follows
  followingId: string; // who is followed
  followType: FollowType; // whether the person was added or blocked
}

export enum FollowType {
  add = 'add',
  remove = 'remove',
}
