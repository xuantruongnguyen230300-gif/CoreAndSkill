import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';

import type { HomeOverview } from '../models/home.model';
import { HomeService } from '../services/home.service';
import { HomeLoadStore } from './home-load.store';

/** Mười một chỉ số của dashboard đơn vị — một lời đọc `home/overview`. */
@Injectable()
export class HomeOverviewStore extends HomeLoadStore<HomeOverview> {
  private readonly service = inject(HomeService);

  protected fetch(): Observable<HomeOverview> {
    return this.service.overview();
  }
}
