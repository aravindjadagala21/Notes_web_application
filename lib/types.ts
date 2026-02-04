export interface Note {
  id: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface NoteFormData {
  title: string;
  content: string;
}

export interface ApiResponse {
  message: string;
  data?: Note | Note[];
  error?: string;
}
export interface Note {
  _id: string;
  userId: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse {
  message: string;
  id?: string;
  error?: string;
  user?: {
    email: string;
    id: string;
  };
}

export interface NoteFormProps {
  initialData?: NoteFormData;
  onSave: (data: NoteFormData) => Promise<void>;
}