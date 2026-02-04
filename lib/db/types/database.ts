import { DrawAction } from "@/app/types/draw";

export interface IUser {
  _id: string;
  email: string;
  password?: string;
  createdAt: Date;
}

export interface IBoard {
  _id: string;
  boardId: string;
  owner: string; // User ID
  history: DrawAction[];
  lastUpdated: Date;
}