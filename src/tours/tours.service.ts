import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tour } from './entities/tour.entity';
import { CreateTourDto } from './dto/create-tour.dto';
import { UpdateTourDto } from './dto/update-tour.dto';

@Injectable()
export class ToursService {
  constructor(@InjectRepository(Tour) private readonly repo: Repository<Tour>) {}

  async create(dto: CreateTourDto) {
    const tour = this.repo.create({ ...dto, precio: dto.precio.toFixed(2) });
    return this.repo.save(tour);
  }

  findAll() {
    return this.repo.find();
  }

  async findOne(id: string) {
    const tour = await this.repo.findOne({ where: { id } });
    if (!tour) throw new NotFoundException('Tour no encontrado');
    return tour;
  }

  async update(id: string, dto: UpdateTourDto) {
    const tour = await this.findOne(id);
    const payload: Partial<Tour> = { ...dto } as any;
    if (dto.precio !== undefined) payload.precio = dto.precio.toFixed(2);
    Object.assign(tour, payload);
    return this.repo.save(tour);
  }

  async remove(id: string) {
    const tour = await this.findOne(id);
    await this.repo.remove(tour);
    return { deleted: true };
  }
}
