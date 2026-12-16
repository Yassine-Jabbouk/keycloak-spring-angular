import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';

interface ProductItem {
  id: number;
  productId: string;
  price: number;
  quantity: number;
  product?: { id: string; name: string; price: number; quantity: number };
}

interface Order {
  id: string;
  date: string;
  state: string;
  productItems: ProductItem[];
}

@Component({
  selector: 'app-order-details',
  imports: [CommonModule, RouterLink],
  template: `
    <div class="d-flex align-items-center gap-2 mb-3">
      <a class="btn btn-outline-secondary btn-sm" routerLink="/orders">
        <i class="bi bi-arrow-left"></i> Back
      </a>
      <h2 class="mb-0"><i class="bi bi-receipt"></i> Order details</h2>
    </div>

    @if (loading) {
      <div class="text-center py-5">
        <div class="spinner-border text-primary" role="status"></div>
        <p class="text-muted mt-2 mb-0">Loading order...</p>
      </div>
    } @else if (error) {
      <div class="alert alert-danger"><i class="bi bi-exclamation-triangle"></i> {{ error }}</div>
    } @else if (order) {
      <div class="row g-4">
        <div class="col-lg-4">
          <div class="card shadow-sm border-0 h-100">
            <div class="card-header bg-white fw-semibold">
              <i class="bi bi-info-circle"></i> Order information
            </div>
            <ul class="list-group list-group-flush">
              <li class="list-group-item d-flex justify-content-between">
                <span class="text-muted">ID</span>
                <span class="badge text-bg-secondary">{{ order.id }}</span>
              </li>
              <li class="list-group-item d-flex justify-content-between">
                <span class="text-muted">Date</span>
                <span>{{ order.date | date: 'dd/MM/yyyy' }}</span>
              </li>
              <li class="list-group-item d-flex justify-content-between">
                <span class="text-muted">State</span>
                <span
                  class="badge"
                  [ngClass]="{
                    'text-bg-warning': order.state === 'PENDING',
                    'text-bg-success': order.state === 'CONFIRMED',
                    'text-bg-danger': order.state === 'CANCELLED'
                  }">
                  {{ order.state }}
                </span>
              </li>
              <li class="list-group-item d-flex justify-content-between">
                <span class="text-muted">Items</span>
                <span>{{ order.productItems.length }}</span>
              </li>
              <li class="list-group-item d-flex justify-content-between bg-body-tertiary">
                <span class="fw-semibold">Total</span>
                <span class="fw-bold text-success">{{ getTotalOrder(order) | number: '1.2-2' }}</span>
              </li>
            </ul>
          </div>
        </div>

        <div class="col-lg-8">
          <div class="card shadow-sm border-0 h-100">
            <div class="card-header bg-white fw-semibold">
              <i class="bi bi-list-check"></i> Product items
            </div>
            <div class="card-body p-0">
              <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                  <thead class="table-dark">
                    <tr>
                      <th>Product</th>
                      <th>Product ID</th>
                      <th class="text-end">Price</th>
                      <th class="text-end">Quantity</th>
                      <th class="text-end">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let item of order.productItems">
                      <td class="fw-semibold">{{ item.product?.name || item.productId }}</td>
                      <td><span class="badge text-bg-secondary">{{ item.productId }}</span></td>
                      <td class="text-end">{{ item.price | number: '1.2-2' }}</td>
                      <td class="text-end">{{ item.quantity }}</td>
                      <td class="text-end">{{ item.price * item.quantity | number: '1.2-2' }}</td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr class="table-active">
                      <td colspan="4" class="text-end fw-bold">Total</td>
                      <td class="text-end fw-bold">{{ getTotalOrder(order) | number: '1.2-2' }}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class OrderDetails implements OnInit {
  order?: Order;
  loading = true;
  error = '';

  constructor(private route: ActivatedRoute, private http: HttpClient) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.http.get<Order>(`http://localhost:8088/api/orders/${id}`).subscribe({
      next: (data) => {
        this.order = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = `Could not load order ${id} from order-service.`;
        this.loading = false;
        console.error(err);
      },
    });
  }

  getTotalOrder(order: Order): number {
    return order.productItems.reduce((total, item) => total + item.price * item.quantity, 0);
  }
}
