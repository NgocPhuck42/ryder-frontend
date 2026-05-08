import { Component, input, output, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { IRoleDto } from '../../models/user.interface';

@Component({
  selector: 'app-role-assignment',
  imports: [
    FormsModule,
    MatAutocompleteModule,
    MatChipsModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
  ],
  templateUrl: './role-assignment.component.html',
  styleUrls: ['./role-assignment.component.scss'],
})
export class RoleAssignmentComponent {
  assignedRoles = model<IRoleDto[]>([]);
  availableRoles = input.required<IRoleDto[]>();

  searchText = '';

  get filteredRoles(): IRoleDto[] {
    const assignedIds = new Set(this.assignedRoles().map((r) => r.id));
    const text = this.searchText.toLowerCase();
    return this.availableRoles().filter(
      (r) => !assignedIds.has(r.id) && r.name.toLowerCase().includes(text)
    );
  }

  addRole(role: IRoleDto): void {
    this.assignedRoles.update((roles) => [...roles, role]);
    this.searchText = '';
  }

  removeRole(role: IRoleDto): void {
    this.assignedRoles.update((roles) => roles.filter((r) => r.id !== role.id));
  }
}
