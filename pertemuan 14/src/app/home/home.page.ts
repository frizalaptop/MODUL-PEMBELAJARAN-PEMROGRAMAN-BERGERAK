import { Component } from '@angular/core';
import { IonicModule, AlertController, ToastController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { BarcodeScanner } from '@capacitor-mlkit/barcode-scanning';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule],
})
export class HomePage {
  // 1. STATE AWAL (Simulasi Database)
  saldo = 100000;
  history: any[] = [];

  constructor(
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {}

  // 2. FUNGSI SCAN QRIS (AI Integration)
  async scanQR() {
    // A. Cek Izin Kamera
    const status = await BarcodeScanner.checkPermissions();
    if (status.camera !== 'granted') {
      await BarcodeScanner.requestPermissions();
    }

    // B. Sembunyikan WebView agar kamera terlihat (Penting di Capacitor!)
    document.querySelector('body')?.classList.add('barcode-scanner-active');

    // C. Mulai Scanning
    const { barcodes } = await BarcodeScanner.scan();

    // D. Kembalikan Tampilan
    document.querySelector('body')?.classList.remove('barcode-scanner-active');

    // E. Proses Hasil Scan
    if (barcodes.length > 0) {
      const scannedData = barcodes[0].rawValue || "Unknown Merchant";
      this.prosesPembayaran(scannedData);
    }
  }

  // 3. LOGIKA PEMBAYARAN (Clone Logic)
  async prosesPembayaran(merchant: string) {
    const bayar = 15000; // Anggap setiap jajan harganya 15rb


    if (this.saldo >= bayar) {
      // Kurangi Saldo
      this.saldo -= bayar;

      // Catat History
      this.history.unshift({
        waktu: new Date().toLocaleTimeString(),
        nominal: bayar
      });

      this.tampilkanToast(`Berhasil bayar ke ${merchant}`, 'success');
    } else {
      this.tampilkanToast('Saldo tidak cukup, Masbro!', 'danger');
    }
  }

  async tampilkanToast(msg: string, color: string) {
    const toast = await this.toastCtrl.create({
      message: msg, duration: 2000, color: color, position: 'top'
    });
    toast.present();
  }
}