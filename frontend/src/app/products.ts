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
    <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
      <h2 class="mb-0"><i class="bi bi-box-seam"></i> Products</h2>
      <span class="badge rounded-pill text-bg-secondary">{{ filtered.length }} item(s)</span>
    </div>

    <div class="card shadow-sm border-0">
      <div class="card-header bg-white d-flex align-items-center justify-content-between flex-wrap gap-2">
        <span class="text-muted small">
          <i class="bi bi-hdd-network"></i> GET http://localhost:8087/api/products
        </span>
        <input
          class="form-control form-control-sm w-auto"
          placeholder="Search product..."
          (input)="onSearch($event)" />
      </div>
      <div class="card-body p-0">
        @if (loading) {
          <div class="text-center py-5">
            <div class="spinner-border text-primary" role="status"></div>
            <p class="text-muted mt-2 mb-0">Loading products...</p>
          </div>
        } @else if (error) {
          <div class="alert alert-danger m-3 mb-0">
            <i class="bi bi-exclamation-triangle"></i> {{ error }}
          </div>
        } @else if (filtered.length === 0) {
          <div class="text-center py-5 text-muted">
            <i class="bi bi-inbox display-6 d-block mb-2"></i>
            No product matches your search.
          </div>
        } @else {
          <div class="table-responsive">
            <table class="table table-striped table-hover align-middle mb-0">
              <thead class="table-dark">
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th class="text-end">Price</th>
                  <th class="text-end">Quantity</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let p of filtered">
                  <td><span class="badge text-bg-secondary">{{ p.id }}</span></td>
                  <td class="fw-semibold">{{ p.name }}</td>
                  <td class="text-end">{{ p.price | number: '1.2-2' }}</td>
                  <td class="text-end">{{ p.quantity }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>
  `,
})
export class Products implements OnInit {
  products: Product[] = [];
  filtered: Product[] = [];
  loading = true;
  error = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.http.get<Product[]>('http://localhost:8087/api/products').subscribe({
      next: (data) => {
        this.products = data;
        this.filtered = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Could not load products from inventory-service (is it running on :8087?).';
        this.loading = false;
        console.error(err);
      },
    });
  }

  onSearch(event: Event): void {
    const term = (event.target as HTMLInputElement).value.toLowerCase();
    this.filtered = this.products.filter(
      (p) => p.name.toLowerCase().includes(term) || p.id.toLowerCase().includes(term)
    );
  }
}
