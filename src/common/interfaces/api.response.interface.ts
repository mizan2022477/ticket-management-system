export interface ApiResponse<T> {
    success: boolean;
    statusCode: number;
    message: string;
    data?: T;
    errors?: ApiError[];
    timestamp: string;
    path: string;
  }
  
  export interface ApiError {
    field?: string;
    messages: string[];
  }