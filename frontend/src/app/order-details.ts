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
    <h2>Order {{ order?.id }}</h2>
    <p *ngIf="!order">Loading...</p>
    @if (order) {
      <p>Date: {{ order.date }}</p>
      <p>State: {{ order.state }}</p>
      <table>
        <tr><th>Product</th><th>Product ID</th><th>Price</th><th>Quantity</th><th>Amount</th></tr>
        <tr *ngFor="let item of order.productItems">
          <td>{{ item.product?.name || item.productId }}</td>
          <td>{{ item.productId }}</td>
          <td>{{ item.price }}</td>
          <td>{{ item.quantity }}</td>
          <td>{{ item.price * item.quantity }}</td>
        </tr>
      </table>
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
}
