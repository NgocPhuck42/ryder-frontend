import { Component, input, output, inject, signal, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { IUserDto, IRoleDto } from '../../models/user.interface';
import { RoleAssignmentComponent } from '../role-assignment/role-assignment.component';

@Component({
  selector: 'app-user-form',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSlideToggleModule,
    MatButtonModule,
    MatIconModule,
    RoleAssignmentComponent,
  ],
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.scss'],
})
export class UserFormComponent implements OnInit {
  user = input<IUserDto | null>(null);
  allRoles = input.required<IRoleDto[]>();

  saved = output<{
    userName: string;
    email: string;
    fullName: string | null;
    password?: string;
    isActive: boolean;
    roleIds: string[];
  }>();
  cancelled = output<void>();

  private fb = inject(FormBuilder);

  form!: FormGroup;
  assignedRoles = signal<IRoleDto[]>([]);

  get isCreate(): boolean {
    return !this.user();
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      userName: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      fullName: [''],
      password: ['', [Validators.minLength(8)]],
      isActive: [true],
    });

    const u = this.user();
    if (u) {
      this.form.patchValue({
        userName: u.userName,
        email: u.email,
        fullName: u.fullName ?? '',
        isActive: u.isActive,
      });
      this.form.get('password')?.clearValidators();
      this.form.get('password')?.updateValueAndValidity();
      this.assignedRoles.set(u.roles);
    } else {
      this.form.get('password')?.setValidators([Validators.required, Validators.minLength(8)]);
      this.form.get('password')?.updateValueAndValidity();
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    this.saved.emit({
      userName: raw.userName,
      email: raw.email,
      fullName: raw.fullName || null,
      password: this.isCreate ? raw.password : undefined,
      isActive: raw.isActive,
      roleIds: this.assignedRoles().map((r) => r.id),
    });
  }
}
