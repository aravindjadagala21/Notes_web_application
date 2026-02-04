import mongoose, { Schema, Document } from 'mongoose';

export interface INote extends Document {
  title: string;
  content: string;
  userId: string; 
  createdAt: Date;
  updatedAt: Date;
}

const NoteSchema: Schema = new Schema(
  {
    title: { 
      type: String, 
      required: [true, "Title is required"], 
      trim: true 
    },
    content: { 
      type: String, 
      default: "" 
    },
    userId: { 
      type: String, 
      required: true 
    },
  },
  { 
    timestamps: true
  }
);
NoteSchema.index({ title: 'text', content: 'text' });

export default mongoose.models.Note || mongoose.model<INote>('Note', NoteSchema);