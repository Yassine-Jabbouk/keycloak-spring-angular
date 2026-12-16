import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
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
  imports: [CommonModule],
  template: `
    @if (error) {
      <div class="alert alert-danger">{{ error }}</div>
    }

    @if (order) {
      <div class="card">
        <h5 class="card-header">Order Details : {{ order.id }}</h5>
        <div class="card-body">
          <div class="border rounded-1 mb-3">
            <div class="px-3 py-2">Date : {{ order.date | date: 'dd/MM/yyyy' }}</div>
            <hr class="my-0" />
            <div class="px-3 py-2">State : {{ order.state }}</div>
          </div>

          <table class="table align-middle mb-0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Product Name</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of order.productItems">
                <td>{{ item.id }}</td>
                <td>{{ item.product?.name || item.productId }}</td>
                <td>{{ item.price | number: '1.2-2' }}</td>
                <td>{{ item.quantity }}</td>
                <td>{{ item.price * item.quantity | number: '1.2-2' }}</td>
              </tr>
              <tr>
                <td>Total</td>
                <td colspan="3"></td>
                <td>{{ getTotalOrder(order) | number: '1.2-2' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    }
  `,
})
export class OrderDetails implements OnInit {
  order?: Order;
  error = '';

  constructor(private route: ActivatedRoute, private http: HttpClient) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.http.get<Order>(`http://localhost:8088/api/orders/${id}`).subscribe({
      next: (data) => (this.order = data),
      error: (err) => {
        this.error = `Could not load order ${id} from order-service.`;
        console.error(err);
      },
    });
  }

  getTotalOrder(order: Order): number {
    return order.productItems.reduce((total, item) => total + item.price * item.quantity, 0);
  }
}
