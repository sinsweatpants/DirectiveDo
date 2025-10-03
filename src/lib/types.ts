export type Task = {
  id: string;
  text: string;
  isCompleted: boolean;
  originalText: string;
  assessment?: string;
  isAssessing?: boolean;
};
