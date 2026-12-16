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
    <h2 class="mb-3"><i class="bi bi-box-seam"></i> Products</h2>
    <div class="card shadow-sm">
      <div class="card-header bg-white text-muted small">
        GET http://localhost:8087/api/products
      </div>
      <div class="card-body p-0">
        <table class="table table-striped table-hover align-middle mb-0">
          <thead class="table-dark">
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Price</th>
              <th>Quantity</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let p of products">
              <td><span class="badge text-bg-secondary">{{ p.id }}</span></td>
              <td>{{ p.name }}</td>
              <td>{{ p.price | number: '1.2-2' }}</td>
              <td>{{ p.quantity }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <p class="text-muted small mt-2">{{ products.length }} product(s) loaded from inventory-service.</p>
  `,
})
export class Products implements OnInit {
  products: Product[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.http.get<Product[]>('http://localhost:8087/api/products').subscribe({
      next: (data) => (this.products = data),
      error: (err) => console.error(err),
    });
  }
}
