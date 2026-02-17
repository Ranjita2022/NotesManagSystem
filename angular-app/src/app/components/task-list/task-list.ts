import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../services/task.service';
import { Task } from '../../models/task';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-task-list',
  imports: [CommonModule, FormsModule],
  templateUrl: './task-list.html',
  styleUrl: './task-list.scss',
})
export class TaskList implements OnInit {

  tasks: Task[] = [];
  allTasks: Task[] = [];
  loading: boolean = false;
  
  // Sorting
  sortField: string = 'id';
  sortDirection: 'asc' | 'desc' = 'asc';
  
  // Pagination
  currentPage: number = 1;
  itemsPerPage: number = 10;
  itemsPerPageOptions: number[] = [5, 10, 25, 50, 100];
  totalPages: number = 1;
  
  // Sort field options
  sortFieldOptions = [
    { value: 'id', label: 'ID' },
    { value: 'title', label: 'Title' },
    { value: 'status', label: 'Status' },
    { value: 'createdDate', label: 'Created Date' }
  ];
  
  // Edit modal
  showEditModal: boolean = false;
  editingTask: Task | null = null;
  
  private taskService = inject(TaskService);
  private toastr = inject(ToastrService);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.loadAllTasks();
  }

  loadAllTasks(): void {
    this.loading = true;
    this.cdr.detectChanges();
    this.taskService.getAllTasks()
      .subscribe({
        next: (data: Task[]) => {
          this.allTasks = data || [];
          this.applySortingAndPagination();
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          console.error('Error loading tasks:', err);
          this.toastr.error('Failed to load tasks. Please check if the backend is running.', 'Error');
          this.loading = false;
          this.allTasks = [];
          this.tasks = [];
          this.cdr.detectChanges();
        }
      });
  }

  applySortingAndPagination(): void {
    // Sort the tasks
    let sortedTasks = [...this.allTasks];
    sortedTasks.sort((a: any, b: any) => {
      const aValue = a[this.sortField];
      const bValue = b[this.sortField];
      
      if (aValue === bValue) return 0;
      
      const comparison = aValue > bValue ? 1 : -1;
      return this.sortDirection === 'asc' ? comparison : -comparison;
    });
    
    // Calculate pagination
    this.totalPages = Math.ceil(sortedTasks.length / this.itemsPerPage);
    
    // Ensure currentPage is valid
    if (this.currentPage > this.totalPages) {
      this.currentPage = Math.max(1, this.totalPages);
    }
    
    // Paginate
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.tasks = sortedTasks.slice(startIndex, endIndex);
    this.cdr.detectChanges();
  }

  onSortFieldChange(): void {
    this.applySortingAndPagination();
  }

  toggleSortDirection(): void {
    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    this.applySortingAndPagination();
  }

  onItemsPerPageChange(): void {
    this.currentPage = 1;
    this.applySortingAndPagination();
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.applySortingAndPagination();
    }
  }

  openEditModal(task: Task): void {
    this.editingTask = { ...task };
    this.showEditModal = true;
  }

  closeEditModal(): void {
    this.showEditModal = false;
    this.editingTask = null;
  }

  updateTask(): void {
    if (this.editingTask && this.editingTask.id) {
      this.taskService.updateTask(this.editingTask.id, this.editingTask)
        .subscribe({
          next: () => {
            this.toastr.success('Task updated successfully', 'Success');
            this.closeEditModal();
            this.loadAllTasks();
          },
          error: (err: any) => {
            console.error('Error updating task:', err);
            this.toastr.error('Failed to update task', 'Error');
          }
        });
    }
  }

  deleteTask(id: number | undefined): void {
    if (!id) return;
    
    if (confirm('Are you sure you want to delete this task?')) {
      this.taskService.deleteTask(id)
        .subscribe({
          next: () => {
            this.toastr.success('Task deleted successfully', 'Success');
            this.loadAllTasks();
          },
          error: (err: any) => {
            console.error('Error deleting task:', err);
            this.toastr.error('Failed to delete task', 'Error');
          }
        });
    }
  }

  getPaginationPages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  getSerialNumber(index: number): number {
    return (this.currentPage - 1) * this.itemsPerPage + index + 1;
  }
}