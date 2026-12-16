import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

interface Product {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

@Component({
  selector: 'app-products',
  imports: [CommonModule],
  template: `
    <h3>Products</h3>

    @if (error) {
      <div class="alert alert-danger">{{ error }}</div>
    }

    <table class="table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Name</th>
          <th>Price</th>
          <th>Quantity</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let p of products">
          <td>{{ p.id }}</td>
          <td>{{ p.name }}</td>
          <td>{{ p.price | number: '1.2-2' }}</td>
          <td>{{ p.quantity }}</td>
        </tr>
      </tbody>
    </table>
  `,
})
export class Products implements OnInit {
  products: Product[] = [];
  error = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.http.get<Product[]>('http://localhost:8087/api/products').subscribe({
      next: (data) => (this.products = data),
      error: (err) => {
        this.error = 'Could not load products from inventory-service (is it running on :8087?).';
        console.error(err);
      },
    });
  }
}
