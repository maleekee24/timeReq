export interface Student {
  id: string;
  student_name: string;
  student_class: string;
  student_room: string;
  student_number: string;
}

export interface Request {
  id: string;
  activity_type: 'internal' | 'external';
  ref_doc: string;
  requester: string;
  activity_name: string;
  start_date: string;
  start_hour: string;
  start_minute: string;
  end_date: string;
  end_hour: string;
  end_minute: string;
  location: string;
  student_count: string;
  student_ids: string;
  student_name: string;
  academic_year?: string;
  semester?: string;
  all_school: boolean;
  signature_data: string;
  status: 'pending' | 'approved' | 'edit';
  created_at: string;
}

export interface Admin {
  id: string;
  admin_user: string;
  admin_pass: string;
}

export interface SystemSettings {
  id?: string;
  schoolName: string;
  logoUrl: string;
  primaryColor: string;
  fontFamily?: string;
  requireRefDoc: boolean;
  requireLocation: boolean;
  enableEsignature?: boolean;
  approverSignatureUrl?: string;
  approverName?: string;
  approverTitle?: string;
  currentAcademicYear?: string;
  currentSemester?: string;
}
