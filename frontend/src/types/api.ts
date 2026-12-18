export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiErrorPayload {
  message?: string;
  error?: string;
  statusCode?: number;
  details?: Record<string, unknown>;
}
