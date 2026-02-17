import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface ColumnConfig {
  key: string;
  label: string;
  sortable?: boolean;
  type?: 'text' | 'date' | 'badge' | 'custom';
  // For badge type
  badgeClasses?: (value: any) => { [key: string]: boolean };
  // For custom rendering
  template?: (item: any) => string;
}

export interface SortOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './data-table.html',
  styleUrl: './data-table.scss',
})
export class DataTable implements OnInit, OnChanges {
  @Input() title: string = '';
  @Input() data: any[] = [];
  @Input() columns: ColumnConfig[] = [];
  @Input() sortFieldOptions: SortOption[] = [];
  @Input() loading: boolean = false;
  @Input() noDataMessage: string = 'No data found';
  @Input() showSerialNumber: boolean = true;
  @Input() actions: string[] = ['edit', 'delete']; // List of actions to show
  
  @Output() edit = new EventEmitter<any>();
  @Output() delete = new EventEmitter<number>();
  @Output() dataChange = new EventEmitter<any[]>();
  
  // Displayed data (after pagination)
  displayedData: any[] = [];
  allData: any[] = [];
  
  // Pagination
  currentPage: number = 1;
  itemsPerPage: number = 5;
  totalPages: number = 1;
  itemsPerPageOptions: number[] = [5, 10, 15, 20, 25, 50];
  
  // Sorting
  sortField: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  ngOnInit(): void {
    if (this.sortFieldOptions.length > 0) {
      this.sortField = this.sortFieldOptions[0].value;
    }
    this.processData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']) {
      this.processData();
    }
  }

  processData(): void {
    this.allData = [...this.data];
    this.applySorting();
    this.currentPage = 1;
    this.updatePagination();
  }

  applySorting(): void {
    if (!this.sortField) return;
    
    this.allData.sort((a: any, b: any) => {
      let aValue = this.getNestedValue(a, this.sortField);
      let bValue = this.getNestedValue(b, this.sortField);
      
      // Handle null/undefined values
      if (aValue === null || aValue === undefined) return 1;
      if (bValue === null || bValue === undefined) return -1;
      
      // Handle dates
      if (aValue instanceof Date || typeof aValue === 'string' && !isNaN(Date.parse(aValue))) {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      }
      
      // Compare values
      let compareValue = 0;
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        compareValue = aValue - bValue;
      } else {
        compareValue = String(aValue).localeCompare(String(bValue));
      }
      
      return this.sortDirection === 'asc' ? compareValue : -compareValue;
    });
  }

  getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  updatePagination(): void {
    this.totalPages = Math.ceil(this.allData.length / this.itemsPerPage) || 1;
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.displayedData = this.allData.slice(startIndex, endIndex);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  onItemsPerPageChange(): void {
    this.currentPage = 1;
    this.updatePagination();
  }

  onSortFieldChange(): void {
    this.applySorting();
    this.currentPage = 1;
    this.updatePagination();
  }

  toggleSortDirection(): void {
    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    this.applySorting();
    this.updatePagination();
  }

  getSerialNumber(index: number): number {
    return (this.currentPage - 1) * this.itemsPerPage + index + 1;
  }

  getCellValue(item: any, column: ColumnConfig): any {
    return this.getNestedValue(item, column.key);
  }

  getBadgeClasses(item: any, column: ColumnConfig): { [key: string]: boolean } {
    if (column.badgeClasses) {
      return column.badgeClasses(this.getCellValue(item, column));
    }
    return {};
  }

  onEdit(item: any): void {
    this.edit.emit(item);
  }

  onDelete(item: any): void {
    if (item.id !== undefined) {
      this.delete.emit(item.id);
    }
  }

  getPaginationPages(): number[] {
    const pages: number[] = [];
    const maxVisiblePages = 5;
    
    if (this.totalPages <= maxVisiblePages) {
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (this.currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push(-1); // Ellipsis
        pages.push(this.totalPages);
      } else if (this.currentPage >= this.totalPages - 2) {
        pages.push(1);
        pages.push(-1);
        for (let i = this.totalPages - 3; i <= this.totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push(-1);
        for (let i = this.currentPage - 1; i <= this.currentPage + 1; i++) pages.push(i);
        pages.push(-1);
        pages.push(this.totalPages);
      }
    }
    
    return pages;
  }
}
