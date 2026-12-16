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
    <h2 class="mb-3"><i class="bi bi-cart3"></i> Orders</h2>
    <div class="card shadow-sm">
      <div class="card-header bg-white text-muted small">
        GET http://localhost:8088/api/orders
      </div>
      <div class="card-body p-0">
        <table class="table table-striped table-hover align-middle mb-0">
          <thead class="table-dark">
            <tr>
              <th>ID</th>
              <th>Date</th>
              <th>State</th>
              <th>Product items</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let o of orders">
              <td><span class="badge text-bg-secondary">{{ o.id }}</span></td>
              <td>{{ o.date | date: 'dd/MM/yyyy' }}</td>
              <td>
                <span class="badge"
                      [ngClass]="{
                        'text-bg-warning': o.state === 'PENDING',
                        'text-bg-success': o.state === 'CONFIRMED',
                        'text-bg-danger': o.state === 'CANCELLED'
                      }">
                  {{ o.state }}
                </span>
              </td>
              <td>{{ o.productItems.length }}</td>
              <td class="text-end">
                <button class="btn btn-primary btn-sm" (click)="openDetails(o.id)">
                  <i class="bi bi-eye"></i> Order details
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <p class="text-muted small mt-2">{{ orders.length }} order(s) loaded from order-service.</p>
  `,
})
export class Orders implements OnInit {
  orders: Order[] = [];

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    this.http.get<Order[]>('http://localhost:8088/api/orders').subscribe({
      next: (data) => (this.orders = data),
      error: (err) => console.error(err),
    });
  }

  openDetails(id: string): void {
    this.router.navigate(['/order-details', id]);
  }
}
