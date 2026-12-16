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

    <p class="text-muted" *ngIf="!order">Loading...</p>

    @if (order) {
      <ul class="list-group mb-3 shadow-sm">
        <li class="list-group-item"><b>ID:</b> {{ order.id }}</li>
        <li class="list-group-item"><b>Date:</b> {{ order.date | date: 'dd/MM/yyyy' }}</li>
        <li class="list-group-item">
          <b>State:</b>
          <span class="badge text-bg-secondary">{{ order.state }}</span>
        </li>
      </ul>

      <div class="card shadow-sm">
        <div class="card-body p-0">
          <table class="table table-bordered align-middle mb-0">
            <thead class="table-dark">
              <tr>
                <th>Product</th>
                <th>Product ID</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of order.productItems">
                <td>{{ item.product?.name || item.productId }}</td>
                <td><span class="badge text-bg-secondary">{{ item.productId }}</span></td>
                <td>{{ item.price | number: '1.2-2' }}</td>
                <td>{{ item.quantity }}</td>
                <td>{{ item.price * item.quantity | number: '1.2-2' }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="table-active">
                <td colspan="4" class="text-end fw-bold">Total</td>
                <td class="fw-bold">{{ getTotalOrder(order) | number: '1.2-2' }}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    }
  `,
})
export class OrderDetails implements OnInit {
  order?: Order;

  constructor(private route: ActivatedRoute, private http: HttpClient) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.http.get<Order>(`http://localhost:8088/api/orders/${id}`).subscribe({
      next: (data) => (this.order = data),
      error: (err) => console.error(err),
    });
  }

  getTotalOrder(order: Order): number {
    return order.productItems.reduce((total, item) => total + item.price * item.quantity, 0);
  }
}
