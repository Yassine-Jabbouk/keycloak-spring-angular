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
    <h3>Orders</h3>

    @if (error) {
      <div class="alert alert-danger">{{ error }}</div>
    }

    <table class="table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Date</th>
          <th>State</th>
          <th>Product Items</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let o of orders">
          <td>{{ o.id }}</td>
          <td>{{ o.date | date: 'dd/MM/yyyy' }}</td>
          <td>{{ o.state }}</td>
          <td>{{ o.productItems.length }}</td>
          <td>
            <button class="btn btn-outline-primary btn-sm" (click)="openDetails(o.id)">
              order details
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  `,
})
export class Orders implements OnInit {
  orders: Order[] = [];
  error = '';

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    this.http.get<Order[]>('http://localhost:8088/api/orders').subscribe({
      next: (data) => (this.orders = data),
      error: (err) => {
        this.error = 'Could not load orders from order-service (is it running on :8088?).';
        console.error(err);
      },
    });
  }

  openDetails(id: string): void {
    this.router.navigate(['/order-details', id]);
  }
}
