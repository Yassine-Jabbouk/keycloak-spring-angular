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
    <h2>Orders (order-service @ :8088)</h2>
    <table>
      <tr><th>ID</th><th>Date</th><th>State</th><th>Items</th><th></th></tr>
      <tr *ngFor="let o of orders">
        <td>{{ o.id }}</td>
        <td>{{ o.date }}</td>
        <td>{{ o.state }}</td>
        <td>{{ o.productItems.length }}</td>
        <td><button (click)="openDetails(o.id)">Details</button></td>
      </tr>
    </table>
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
