import { Routes } from '@angular/router';
import { requireUser } from './auth.guard';
import { Home } from './home';
import { Products } from './products';
import { Orders } from './orders';
import { OrderDetails } from './order-details';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'products', component: Products, canActivate: [requireUser], data: { role: ['user'] } },
  { path: 'orders', component: Orders, canActivate: [requireUser], data: { role: ['user'] } },
  { path: 'order-details/:id', component: OrderDetails, canActivate: [requireUser], data: { role: ['user'] } },
];
