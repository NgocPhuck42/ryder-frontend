export interface IApiRequestOptions {
  skipAuth?: boolean;
  headers?: Record<string, string>;
  loadingFn?: (loading: boolean) => void;
}
