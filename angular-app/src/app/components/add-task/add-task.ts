import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TaskService } from '../../services/task.service';
import { UserService } from '../../services/user.service';
import { Task } from '../../models/task';
import { User } from '../../models/user';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-add-task',
  imports: [CommonModule, FormsModule],
  templateUrl: './add-task.html',
  styleUrl: './add-task.scss',
})
export class AddTaskComponent implements OnInit {

  task: Task = {
    title: '',
    description: '',
    status: 'OPEN'
  };

  userId: number | undefined = undefined;
  users: User[] = [];
  private taskService = inject(TaskService);
  private userService = inject(UserService);
  private toastr = inject(ToastrService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.loadUsers();
    console.log('AddTaskComponent initialized. Users loaded:', this.users);
  }

  loadUsers() {
    this.userService.getUsers()
      .subscribe({
        next: (data: User[]) => {
          this.users = data;
          this.cdr.markForCheck();
          console.log('Users loaded for assignment:', this.users);
        },
        error: (err: any) => {
          console.error('Error loading users for assignment:', err);
          this.toastr.error('Failed to load users', 'Error');
        }
      });
  }

  addTask() {
    if (!this.userId || !this.task.title || !this.task.description) {
      this.toastr.warning('Please fill in all fields', 'Validation');
      return;
    }

    this.taskService.createTask(this.userId, this.task)
      .subscribe({
        next: () => {
          this.toastr.success('Task created successfully!', 'Success');
          // Reset form
          this.task = {
            title: '',
            description: '',
            status: 'OPEN'
          };
          this.userId = undefined;
          // Navigate to task list after 1 second
          setTimeout(() => {
            this.router.navigate(['/tasks']);
          }, 1000);
        },
        error: (err: any) => {
          console.error(err);
          this.toastr.error('Error creating task. Make sure the user exists.', 'Error');
        }
      });
  }
}

