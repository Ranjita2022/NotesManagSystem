import { Routes } from '@angular/router';
import { TaskList } from './components/task-list/task-list';
import { AddTaskComponent } from './components/add-task/add-task';
import { UserList } from './components/user-list/user-list';

export const routes: Routes = [
  { path: '', redirectTo: '/tasks', pathMatch: 'full' },
  { path: 'tasks', component: TaskList },
  { path: 'add-task', component: AddTaskComponent },
  { path: 'users', component: UserList }
];
