import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router'; // <-- UPDATE: Tambah RouterModule di sini
import { AuthService } from '../services/auth.service';
import { ToastController, IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, RouterModule] // <-- UPDATE: Daftarkan di sini
})
export class LoginPage {
  username = '';
  password = '';
  constructor(
    private auth: AuthService,
    private router: Router,
    private toastCtrl: ToastController
  ) { }

  async login() {
    if (!this.username || !this.password) return;
    this.auth.login({ username: this.username, password: this.password})
      .subscribe({
        next: async (res) => {
          // 1. Simpan Token JWT ke memori HP
          await this.auth.setToken(res.token);
          // 2. Munculkan pesan sukses
          const toast = await this.toastCtrl.create({
          message: 'Login Berhasil!', duration: 1500, color: 'success' });
          toast.present();
          // 3. Masuk ke halaman Rahasia (Home)
          this.router.navigate(['/home']);
        },
        error: async (err) => {
          const toast = await this.toastCtrl.create({
          message: err.error.error || 'Gagal Login', duration: 2000, color: 'danger' });
          toast.present();
        }
      });
  }
}