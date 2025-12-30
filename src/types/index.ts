export type QuestionType = 'text' | 'number' | 'select' | 'checkbox' | 'textarea';

export interface Question {
  id: string;
  type: QuestionType;
  label: string;
  required: boolean;
  placeholder?: string;
  options?: string[];
}

export interface AnamnesisTemplate {
  id: string;
  title: string;
  description: string;
  questions: Question[];
  nutricionista_id: string;
}
