import api from '../utils/axios';

// Types for submissions
export interface Submission {
  id: string;
  name: string;
  email: string;
  note: string;
  imageUrl: string;
  reportUrl?: string;
  annotationData?: any;
  annotatedImageUrl?: string;
  status: 'uploaded' | 'annotated' | 'reported';
  createdAt: string;
  updatedAt: string;
  annotatedAt?: string;
  patientId?: {
    _id: string;
    name: string;
    email: string;
    role: string;
    createdAt: string;
  };
}

export interface SubmissionResponse {
  success: boolean;
  message: string;
  data: {
    submission: Submission;
  };
}

export interface SubmissionsListResponse {
  success: boolean;
  data: {
    submissions: Submission[];
    count: number;
  };
}

export interface AdminSubmissionsResponse {
  success: boolean;
  data: {
    submissions: Submission[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalCount: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  };
}

export interface StatsResponse {
  success: boolean;
  data: {
    stats: {
      total: number;
      uploaded: number;
      annotated: number;
      reported: number;
      recent: number;
    };
  };
}

// Patient API functions
export const uploadSubmission = async (
  name: string,
  email: string,
  note: string,
  imageFile: File
): Promise<SubmissionResponse> => {
  const formData = new FormData();
  formData.append('name', name);
  formData.append('email', email);
  formData.append('note', note);
  formData.append('image', imageFile);

  const response = await api.post('/patient/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const getPatientSubmissions = async (): Promise<SubmissionsListResponse> => {
  const response = await api.get('/patient/submissions');
  return response.data;
};

export const getPatientSubmission = async (id: string): Promise<SubmissionResponse> => {
  const response = await api.get(`/patient/submission/${id}`);
  return response.data;
};

// Admin API functions
export const getAllSubmissions = async (
  page: number = 1,
  limit: number = 10,
  status?: string,
  sortBy: string = 'createdAt',
  sortOrder: string = 'desc'
): Promise<AdminSubmissionsResponse> => {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
    sortBy,
    sortOrder,
  });
  
  if (status) {
    params.append('status', status);
  }

  const response = await api.get(`/admin/submissions?${params}`);
  return response.data;
};

export const getSubmissionDetails = async (id: string): Promise<SubmissionResponse> => {
  const response = await api.get(`/admin/submission/${id}`);
  return response.data;
};

export const saveAnnotation = async (
  submissionId: string,
  annotationData: any,
  annotatedImageFile: File
): Promise<SubmissionResponse> => {
  const formData = new FormData();
  formData.append('annotationData', JSON.stringify(annotationData));
  formData.append('annotatedImage', annotatedImageFile);

  const response = await api.post(`/admin/annotate/${submissionId}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const getStats = async (): Promise<StatsResponse> => {
  const response = await api.get('/admin/stats');
  return response.data;
};

// Utility function to download PDF report
export const downloadReport = async (submissionId: string): Promise<Blob> => {
  const response = await api.get(`/admin/report/${submissionId}`, {
    responseType: 'blob',
  });
  return response.data;
};
