import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';

import type { FarmerHome } from '../models/home.model';
import { HomeService } from '../services/home.service';
import { HomeLoadStore } from './home-load.store';

/** Trang của tài khoản Nông hộ — một lời đọc `home/farmer`; `data` `null` khi `view` đã `ready` nghĩa là liên kết đã bị gỡ. */
@Injectable()
export class HomeFarmerStore extends HomeLoadStore<FarmerHome | null> {
  private readonly service = inject(HomeService);

  protected fetch(): Observable<FarmerHome | null> {
    return this.service.farmer();
  }
}
