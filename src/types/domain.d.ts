export type ProjectStatus = 'Planning' | 'Design' | 'Construction' | 'Completed' | 'On hold' | 'At risk';
export interface Project {
  id: number;
  code: string;
  name: string;
  client: string | null;
  contract_value: number | null;
  start_date: string | null;
  end_date: string | null;
  status: ProjectStatus | null;
}
export interface Milestone {
  id: number;
  project_id: number;
  number: string;
  name: string;
  weight: number;
  progress: number;
  checklist: string | null;
}
export interface RecordField {
  name: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'email' | 'textarea' | 'select' | 'ref';
  required?: boolean;
  table?: string;
  options?: string[];
  max?: number;
}
