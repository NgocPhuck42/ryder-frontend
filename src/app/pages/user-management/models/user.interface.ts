export interface IUserDto {
  id: string;
  userName: string;
  email: string;
  fullName: string | null;
  isActive: boolean;
  emailConfirmed: boolean;
  roles: IRoleDto[];
  createdAt: string;
  updatedAt: string | null;
}

export interface IRoleDto {
  id: string;
  name: string;
  description: string | null;
}

export interface ICreateUserRequest {
  userName: string;
  email: string;
  fullName: string | null;
  password: string;
  isActive: boolean;
  roleIds: string[];
}

export interface IUpdateUserRequest {
  userName: string;
  email: string;
  fullName: string | null;
  isActive: boolean;
  roleIds: string[];
}
