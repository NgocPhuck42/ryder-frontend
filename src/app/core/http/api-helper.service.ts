import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { IBaseResponse } from '../models/base-response.interface';
import { IApiRequestOptions } from '../models/api-request-options.interface';

@Injectable({ providedIn: 'root' })
export class ApiHelper {
  private http = inject(HttpClient);

  async get<T>(params: {
    path: string;
    data?: Record<string, unknown>;
    options?: IApiRequestOptions;
  }): Promise<IBaseResponse<T>> {
    const { path, data, options } = params;
    let httpParams = new HttpParams();
    if (data) {
      for (const [key, value] of Object.entries(data)) {
        if (value !== undefined && value !== null && value !== '') {
          httpParams = httpParams.set(key, String(value));
        }
      }
    }

    const headers = this.buildHeaders(options);
    const res$ = this.http.get<IBaseResponse<T>>(path, {
      params: httpParams,
      headers,
    });
    return firstValueFrom(res$);
  }

  async post<T>(params: {
    path: string;
    data?: unknown;
    options?: IApiRequestOptions;
  }): Promise<IBaseResponse<T>> {
    const { path, data, options } = params;
    const headers = this.buildHeaders(options);
    const res$ = this.http.post<IBaseResponse<T>>(path, data ?? {}, { headers });
    return firstValueFrom(res$);
  }

  async put<T>(params: {
    path: string;
    data?: unknown;
    options?: IApiRequestOptions;
  }): Promise<IBaseResponse<T>> {
    const { path, data, options } = params;
    const headers = this.buildHeaders(options);
    const res$ = this.http.put<IBaseResponse<T>>(path, data ?? {}, { headers });
    return firstValueFrom(res$);
  }

  async delete<T>(params: {
    path: string;
    data?: unknown;
    options?: IApiRequestOptions;
  }): Promise<IBaseResponse<T>> {
    const { path, data, options } = params;
    const headers = this.buildHeaders(options);
    const res$ = this.http.delete<IBaseResponse<T>>(path, {
      headers,
      body: data,
    });
    return firstValueFrom(res$);
  }

  private buildHeaders(options?: IApiRequestOptions): HttpHeaders {
    let headers = new HttpHeaders();
    if (options?.headers) {
      for (const [key, value] of Object.entries(options.headers)) {
        headers = headers.set(key, value);
      }
    }
    return headers;
  }
}
