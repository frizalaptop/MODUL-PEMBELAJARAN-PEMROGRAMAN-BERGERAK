import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router'; // <-- UPDATE: Tambah RouterModule di sini
import { AuthService } from '../services/auth.service';
import { ToastController, IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, RouterModule] // <-- UPDATE: Daftarkan di sini
})
export class RegisterPage {
  username = '';
  password = '';

  constructor(
    private auth: AuthService,
    private router: Router,
    private toastCtrl: ToastController
  ) { }

  async register() {
    if (!this.username || !this.password) return;
    this.auth.register({ username: this.username, password: this.password })
      .subscribe({
        next: async (res) => {
          const toast = await this.toastCtrl.create({
            message: 'Berhasil Daftar! Silakan Login.', duration: 2000, color: 'success'
          });

          toast.present();
          this.router.navigate(['/login']); // Langsung arahkan ke halaman login
        },
        error: async (err) => {
          const toast = await this.toastCtrl.create({
          message: err.error.error || 'Gagal Daftar', duration: 2000, color: 'danger'
          });
          toast.present();
        }
      });
  }
}