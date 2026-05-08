export interface IBaseResponse<T> {
  succeeded: boolean;
  data: T;
  statusCode: number;
  message: string;
  errors?: string[];
}
