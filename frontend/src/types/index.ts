export type ApiError = {
  message: string;
  status: number;
  errors?: Record<string, string[]>;
};

export type PaginatedResponse<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};
