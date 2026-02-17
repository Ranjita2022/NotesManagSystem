import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { User } from '../../models/user';
import { ToastrService } from 'ngx-toastr';
import { DataTable, ColumnConfig, SortOption } from '../data-table/data-table';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, FormsModule, DataTable],
  templateUrl: './user-list.html',
  styleUrl: './user-list.scss',
})
export class UserList implements OnInit {
  users: User[] = [];
  loading: boolean = false;  
  
  // Table configuration
  columns: ColumnConfig[] = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true }
  ];
  
  sortFieldOptions: SortOption[] = [
    { value: 'id', label: 'ID' },
    { value: 'name', label: 'Name' },
    { value: 'email', label: 'Email' }
  ];
  
  // Add user form
  showAddForm: boolean = false;
  newUser: User = {
    name: '',
    email: ''
  };
  
  // Edit modal
  showEditModal: boolean = false;
  editingUser: User | null = null;
  
  private userService = inject(UserService);
  private toastr = inject(ToastrService);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers() {
    this.loading = true;
    this.cdr.detectChanges();
    
    this.userService.getUsers()
      .subscribe({
        next: (data: User[]) => {
          this.users = data || [];
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          console.error('Error loading users:', err);
          this.toastr.error('Failed to load users. Please check if the backend is running.', 'Error');
          this.loading = false;
          this.users = [];
          this.cdr.detectChanges();
        }
      });
  }

  toggleAddForm(): void {
    this.showAddForm = !this.showAddForm;
    if (!this.showAddForm) {
      this.resetAddForm();
    }
  }

  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  addUser(): void {
    if (!this.newUser.name || !this.newUser.email) {
      this.toastr.warning('Please fill in all fields', 'Validation');
      return;
    }

    if (!this.validateEmail(this.newUser.email)) {
      this.toastr.error('Please enter a valid email address', 'Invalid Email');
      return;
    }

    this.userService.createUser(this.newUser)
      .subscribe({
        next: () => {
          this.toastr.success('User created successfully', 'Success');
          this.resetAddForm();
          this.showAddForm = false;
          this.loadUsers();
        },
        error: (err: any) => {
          console.error('Error creating user:', err);
          this.toastr.error('Failed to create user', 'Error');
        }
      });
  }

  resetAddForm(): void {
    this.newUser = {
      name: '',
      email: ''
    };
  }

  openEditModal(user: User): void {
    this.editingUser = { ...user };
    this.showEditModal = true;
  }

  closeEditModal(): void {
    this.showEditModal = false;
    this.editingUser = null;
  }

  updateUser(): void {
    if (this.editingUser && this.editingUser.id) {
      if (!this.editingUser.name || !this.editingUser.email) {
        this.toastr.warning('Please fill in all fields', 'Validation');
        return;
      }

      if (!this.validateEmail(this.editingUser.email)) {
        this.toastr.error('Please enter a valid email address', 'Invalid Email');
        return;
      }

      this.userService.updateUser(this.editingUser.id, this.editingUser)
        .subscribe({
          next: () => {
            this.toastr.success('User updated successfully', 'Success');
            this.closeEditModal();
            this.loadUsers();
          },
          error: (err: any) => {
            console.error('Error updating user:', err);
            this.toastr.error('Failed to update user', 'Error');
          }
        });
    }
  }

  deleteUser(id: number): void {
    if (confirm('Are you sure you want to delete this user? This will also delete all their tasks.')) {
      this.userService.deleteUser(id)
        .subscribe({
          next: () => {
            this.toastr.success('User deleted successfully', 'Success');
            this.loadUsers();
          },
          error: (err: any) => {
            console.error('Error deleting user:', err);
            this.toastr.error('Failed to delete user', 'Error');
          }
        });
    }
  }
}
