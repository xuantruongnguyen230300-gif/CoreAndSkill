import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { ClassificationNode } from '../models/classification.model';
import { ClassificationService } from './classification.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO = {
  id: 'g1',
  parentId: 'g0',
  parentName: 'Loại 1',
  level: 2,
  name: 'Hạng A',
  isActive: true,
  sortOrder: 10,
  isLeaf: true,
  inUse: true,
  version: '3',
};

describe('ClassificationService — card produce-classifications.md', () => {
  let service: ClassificationService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting(), ClassificationService],
    });
    service = TestBed.inject(ClassificationService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('list đọc cả cây (data là { items }) và map cấp 1, 2', () => {
    let nodes: readonly ClassificationNode[] = [];
    service.list().subscribe((n) => (nodes = n));
    http
      .expectOne('/nong-nghiep/product-classifications')
      .flush(ok({ items: [{ ...DTO, id: 'g0', parentId: null, parentName: null, level: 1 }, DTO] }));
    expect(nodes.map((n) => [n.id, n.level])).toEqual([
      ['g0', 1],
      ['g1', 2],
    ]);
    expect(nodes[1]).toMatchObject({ parentName: 'Loại 1', inUse: true, version: '3' });
  });

  it('create POST thân { parentId, name, isActive }; update PUT kèm version và sortOrder; delete DELETE', () => {
    let id = '';
    service.create({ parentId: null, name: 'Loại 2', isActive: true }).subscribe((r) => (id = r.id));
    const post = http.expectOne('/nong-nghiep/product-classifications');
    expect(post.request.method).toBe('POST');
    expect(post.request.body).toEqual({ parentId: null, name: 'Loại 2', isActive: true });
    post.flush(ok({ id: 'g2' }));
    expect(id).toBe('g2');

    service.update('g2', { name: 'Loại 2', isActive: false, sortOrder: 20, version: '1' }).subscribe();
    const put = http.expectOne('/nong-nghiep/product-classifications/g2');
    expect(put.request.method).toBe('PUT');
    expect(put.request.body).toEqual({ name: 'Loại 2', isActive: false, sortOrder: 20, version: '1' });
    put.flush(ok(null));

    service.delete('g2').subscribe();
    const del = http.expectOne('/nong-nghiep/product-classifications/g2');
    expect(del.request.method).toBe('DELETE');
    del.flush(ok(null));
  });
});
