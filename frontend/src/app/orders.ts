import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

interface Order {
  id: string;
  date: string;
  state: string;
  productItems: Array<{
    id: number;
    productId: string;
    price: number;
    quantity: number;
    product?: { id: string; name: string; price: number; quantity: number };
  }>;
}

@Component({
  selector: 'app-orders',
  imports: [CommonModule],
  template: `
    <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
      <h2 class="mb-0"><i class="bi bi-cart3"></i> Orders</h2>
      <span class="badge rounded-pill text-bg-secondary">{{ orders.length }} order(s)</span>
    </div>

    <div class="card shadow-sm border-0">
      <div class="card-header bg-white text-muted small">
        <i class="bi bi-hdd-network"></i> GET http://localhost:8088/api/orders
      </div>
      <div class="card-body p-0">
        @if (loading) {
          <div class="text-center py-5">
            <div class="spinner-border text-primary" role="status"></div>
            <p class="text-muted mt-2 mb-0">Loading orders...</p>
          </div>
        } @else if (error) {
          <div class="alert alert-danger m-3 mb-0">
            <i class="bi bi-exclamation-triangle"></i> {{ error }}
          </div>
        } @else if (orders.length === 0) {
          <div class="text-center py-5 text-muted">
            <i class="bi bi-inbox display-6 d-block mb-2"></i>
            No orders found.
          </div>
        } @else {
          <div class="table-responsive">
            <table class="table table-striped table-hover align-middle mb-0">
              <thead class="table-dark">
                <tr>
                  <th>ID</th>
                  <th>Date</th>
                  <th>State</th>
                  <th class="text-end">Product items</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let o of orders">
                  <td><span class="badge text-bg-secondary">{{ o.id }}</span></td>
                  <td>{{ o.date | date: 'dd/MM/yyyy' }}</td>
                  <td>
                    <span
                      class="badge"
                      [ngClass]="{
                        'text-bg-warning': o.state === 'PENDING',
                        'text-bg-success': o.state === 'CONFIRMED',
                        'text-bg-danger': o.state === 'CANCELLED'
                      }">
                      {{ o.state }}
                    </span>
                  </td>
                  <td class="text-end">{{ o.productItems.length }}</td>
                  <td class="text-end">
                    <button class="btn btn-primary btn-sm" (click)="openDetails(o.id)">
                      <i class="bi bi-eye"></i> Order details
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>
  `,
})
export class Orders implements OnInit {
  orders: Order[] = [];
  loading = true;
  error = '';

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    this.http.get<Order[]>('http://localhost:8088/api/orders').subscribe({
      next: (data) => {
        this.orders = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Could not load orders from order-service (is it running on :8088?).';
        this.loading = false;
        console.error(err);
      },
    });
  }

  openDetails(id: string): void {
    this.router.navigate(['/order-details', id]);
  }
}
