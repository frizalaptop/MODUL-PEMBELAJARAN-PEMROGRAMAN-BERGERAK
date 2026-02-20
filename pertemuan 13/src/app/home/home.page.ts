import { Component, ElementRef, ViewChild } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';

import { Geolocation } from '@capacitor/geolocation';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { BarcodeScanner } from '@capacitor-mlkit/barcode-scanning';
import { Capacitor } from '@capacitor/core';
import * as L from 'leaflet';

import { addIcons } from 'ionicons';
import { scanCircleOutline } from 'ionicons/icons';

delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'assets/leaflet/marker-icon.png',
  iconUrl: 'assets/leaflet/marker-icon.png',
  shadowUrl: 'assets/leaflet/marker-shadow.png',
});

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule],
})
export class HomePage {
  @ViewChild('map', { static: true }) mapRef!: ElementRef;
  map!: L.Map;

  latitude = 0;
  longitude = 0;
  barcodeResult: string = '-';
  capturedImage?: string;
  normalLayer!: L.TileLayer;
  satelliteLayer!: L.TileLayer;
  currentLayer: string = 'satellite';
  address: any;

  constructor() {
    addIcons({
    scanCircleOutline
  });
  }

  ionViewDidEnter() {
    this.initMap();
  }

  // ✅ MAP + GPS (Leaflet)
  async initMap() {
    const pos = await Geolocation.getCurrentPosition();
    this.latitude = pos.coords.latitude;
    this.longitude = pos.coords.longitude;

    this.map = L.map(this.mapRef.nativeElement).setView(
      [this.latitude, this.longitude],
      17
    );

    this.normalLayer = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
    );

    this.satelliteLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
    );

    this.satelliteLayer.addTo(this.map);

    L.marker([this.latitude, this.longitude])
      .addTo(this.map)
      .bindPopup('Posisi Petugas')
      .openPopup();

    setTimeout(() => {
      this.map.invalidateSize();
    }, 600);
  }

  async getAddress(lat: number, lon: number) {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
    );

    const data = await res.json();
    this.address = data.display_name || 'Alamat tidak ditemukan';
  }

  changeLayer(event: any) {
    const value = event.detail.value;

    if (value === 'normal') {
      this.map.removeLayer(this.satelliteLayer);
      this.normalLayer.addTo(this.map);
    } else {
      this.map.removeLayer(this.normalLayer);
      this.satelliteLayer.addTo(this.map);
    }
  }

  // ✅ Scan Barcode → Foto
  async mulaiPatroli() {

    if (Capacitor.getPlatform() === 'web') {
      alert('Scan barcode hanya tersedia di Android');
      this.barcodeResult = 'WEB-DEMO-LOCATION';
      await this.ambilFotoBukti();
      return;
    }

    const { barcodes } = await BarcodeScanner.scan();

    if (barcodes.length > 0) {
      this.barcodeResult = barcodes[0].rawValue || '-';
      await this.ambilFotoBukti();
    }
  }

  // ✅ Kamera
  async ambilFotoBukti() {
    const image = await Camera.getPhoto({
      quality: 90,
      resultType: CameraResultType.Uri,
      source: CameraSource.Camera,
    });

    this.capturedImage = image.webPath!;

    // 📍 Ambil alamat dari GPS saat foto
    await this.getAddress(this.latitude, this.longitude);
  }
}

