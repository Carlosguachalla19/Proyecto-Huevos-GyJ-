import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { DataStoreService } from '../common/store/data-store.service.js';
import { Product } from '../common/interfaces/domain.types.js';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto.js';

@Injectable()
export class ProductsService {
  constructor(@Inject(DataStoreService) private readonly store: DataStoreService) {}

  findAll(): Product[] {
    return this.store.getProducts().filter((p) => !p.isDeleted);
  }

  findDeleted(): Product[] {
    return this.store.getProducts().filter((p) => Boolean(p.isDeleted));
  }

  findZones() {
    return this.store.getZones();
  }

  create(dto: CreateProductDto): Product {
    const products = this.store.getProducts();
    const newProduct: Product = {
      ...dto,
      id: dto.id && !products.some((p) => p.id === dto.id) ? dto.id : `prod-${Date.now()}`,
      rating: dto.rating ?? 5.0,
      reviewsCount: dto.reviewsCount ?? 1,
      isDeleted: false,
      deletedAt: undefined,
    };
    this.store.setProducts([newProduct, ...products]);
    return newProduct;
  }

  update(id: string, dto: UpdateProductDto): Product {
    const products = this.store.getProducts();
    const index = products.findIndex((p) => p.id === id);
    if (index === -1 || products[index].isDeleted) {
      throw new NotFoundException('Producto no encontrado o eliminado lógicamente.');
    }

    const updated: Product = {
      ...products[index],
      ...dto,
    };
    const next = [...products];
    next[index] = updated;
    this.store.setProducts(next);
    return updated;
  }

  remove(id: string) {
    const products = this.store.getProducts();
    const index = products.findIndex((p) => p.id === id);
    if (index === -1 || products[index].isDeleted) {
      throw new NotFoundException('Producto no encontrado.');
    }

    const deletedAt = new Date().toISOString();
    const next = [...products];
    next[index] = {
      ...products[index],
      isDeleted: true,
      deletedAt,
    };
    this.store.setProducts(next);
    return { deleted: true, logical: true, id, deletedAt };
  }

  restore(id: string): Product {
    const products = this.store.getProducts();
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) {
      throw new NotFoundException('Producto no encontrado.');
    }

    const restored: Product = {
      ...products[index],
      isDeleted: false,
      deletedAt: undefined,
    };
    const next = [...products];
    next[index] = restored;
    this.store.setProducts(next);
    return restored;
  }

  resetDefaults(): Product[] {
    return this.store.resetProducts();
  }
}
