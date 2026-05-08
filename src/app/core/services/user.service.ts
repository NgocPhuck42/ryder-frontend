import { Injectable, inject } from '@angular/core';
import { ApiHelper } from '../http/api-helper.service';
import { IBaseResponse } from '../models/base-response.interface';
import { IPagedList } from '../models/paged-list.interface';
import { IUserDto, ICreateUserRequest, IUpdateUserRequest, IRoleDto } from '../../pages/user-management/models/user.interface';

@Injectable({ providedIn: 'root' })
export class UserService {
  private api = inject(ApiHelper);
  private basePath = '/api/v1/users';

  getList(params?: Record<string, unknown>): Promise<IBaseResponse<IPagedList<IUserDto>>> {
    return this.api.get({ path: this.basePath, data: params });
  }

  getById(id: string): Promise<IBaseResponse<IUserDto>> {
    return this.api.get({ path: `${this.basePath}/${id}` });
  }

  create(data: ICreateUserRequest): Promise<IBaseResponse<IUserDto>> {
    return this.api.post({ path: this.basePath, data });
  }

  update(id: string, data: IUpdateUserRequest): Promise<IBaseResponse<IUserDto>> {
    return this.api.put({ path: `${this.basePath}/${id}`, data });
  }

  delete(id: string): Promise<IBaseResponse<void>> {
    return this.api.delete({ path: `${this.basePath}/${id}` });
  }
}

@Injectable({ providedIn: 'root' })
export class RoleService {
  private api = inject(ApiHelper);
  private basePath = '/api/v1/roles';

  getList(): Promise<IBaseResponse<IPagedList<IRoleDto>>> {
    return this.api.get({ path: this.basePath, data: { pageSize: 100 } });
  }
}
