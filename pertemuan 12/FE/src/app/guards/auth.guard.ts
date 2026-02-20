import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {

  constructor(private authService: AuthService, private router: Router) {}

  async canActivate(): Promise<boolean> {
    const isLogged = await this.authService.isLoggedIn();
    if (isLogged) {
      return true; // Boleh masuk
    } else {
      this.router.navigate(['/login']); // Tendang ke halaman Login
      return false;
    }
  }
}

