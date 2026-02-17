import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { User } from '../../models/user';

@Component({
  selector: 'app-add-user',
  imports: [FormsModule],
  templateUrl: './add-user.html',
  styleUrl: './add-user.scss',
})
export class AddUser {
  user: User = {
    name: '',
    email: ''
  };
  private userService = inject(UserService);

  addUser(): void {
    if (!this.user.name || !this.user.email) {
      alert('Please fill in all fields!');
      return;
    }
    
    this.userService.createUser(this.user)
      .subscribe({
        next: (response) => {
          console.log('User created:', response);
          alert('User created successfully!');
          this.resetForm();
        },
        error: (err: any) => {
          console.error('Error creating user:', err);
          alert('Error creating user: ' + (err.error?.message || err.message || 'Unknown error'));
        }
      });
  }

  resetForm(): void {
    this.user = {
      name: '',
      email: ''
    };
  }
}
