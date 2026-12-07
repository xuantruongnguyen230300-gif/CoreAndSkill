import type { AbstractControl, FormGroup } from '@angular/forms';

/** Form của một màn danh mục: mỗi ô là một control theo khoá, mỗi khối dòng lặp là một `FormArray` các `FormGroup`. */
export type CatalogForm = FormGroup<Record<string, AbstractControl>>;

/** Một dòng của khối dòng lặp. */
export type CatalogRowGroup = FormGroup<Record<string, AbstractControl>>;
