import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Producto } from './entities/producto.entity.js';
import { CreateProductoDto } from './dto/create-producto.dto.js';
import { UpdateProductoDto } from './dto/update-producto.dto.js';

@Injectable()
export class ProductosService {
  constructor(
    @InjectRepository(Producto)
    private readonly productoRepository: Repository<Producto>,
  ) {}

  async create(createProductoDto: CreateProductoDto): Promise<Producto> {
    const producto = this.productoRepository.create({
      ...createProductoDto,
      activo: createProductoDto.activo ?? true,
    });
    return await this.productoRepository.save(producto);
  }

  async findAll(incluirInactivos = false): Promise<Producto[]> {
    if (incluirInactivos) {
      return await this.productoRepository.find({
        order: { id: 'DESC' },
      });
    }
    return await this.productoRepository.find({
      where: { activo: true },
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number, soloActivos = false): Promise<Producto> {
    const producto = await this.productoRepository.findOne({
      where: soloActivos ? { id, activo: true } : { id },
    });

    if (!producto) {
      throw new NotFoundException(`Producto con ID ${id} no encontrado`);
    }

    return producto;
  }

  async update(id: number, updateProductoDto: UpdateProductoDto): Promise<Producto> {
    const producto = await this.findOne(id);
    Object.assign(producto, updateProductoDto);
    return await this.productoRepository.save(producto);
  }

  // Eliminación lógica: marca activo = false sin borrar de MySQL
  async remove(id: number): Promise<{ message: string; producto: Producto }> {
    const producto = await this.findOne(id);
    producto.activo = false;
    const actualizado = await this.productoRepository.save(producto);

    return {
      message: `Producto #${id} desactivado (eliminación lógica aplicada)`,
      producto: actualizado,
    };
  }

  async restore(id: number): Promise<{ message: string; producto: Producto }> {
    const producto = await this.findOne(id);
    producto.activo = true;
    const actualizado = await this.productoRepository.save(producto);

    return {
      message: `Producto #${id} reactivado correctamente`,
      producto: actualizado,
    };
  }
}