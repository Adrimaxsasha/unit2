import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type SubmissionDocument = HydratedDocument<Submission>;

@Schema()
export class Submission {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  coder: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Challenge', required: true })
  challenge: Types.ObjectId;

  @Prop({ required: true, enum: ['passed', 'failed'] })
  status: string;
}

export const SubmissionSchema = SchemaFactory.createForClass(Submission);