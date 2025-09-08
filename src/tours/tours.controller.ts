import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ToursService } from './tours.service';
import { CreateTourDto } from './dto/create-tour.dto';
import { UpdateTourDto } from './dto/update-tour.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { PoliciesGuard } from 'src/casl/polices.guard';
import  {CheckPolicies} from '../common/decorators/polices.decorator';

import { Tour } from './entities/tour.entity';

@Controller('tours')
@UseGuards(JwtAuthGuard, PoliciesGuard)
export class ToursController {
  constructor(private readonly toursService: ToursService) {}

  @Post()
  @CheckPolicies((ability) => ability.can('create', Tour))
  create(@Body() dto: CreateTourDto) {
    return this.toursService.create(dto);
  }

  @Get()
  @CheckPolicies((ability) => ability.can('read', Tour))
  findAll() {
    return this.toursService.findAll();
  }

  @Get(':id')
  @CheckPolicies((ability) => ability.can('read', Tour))
  findOne(@Param('id') id: string) {
    return this.toursService.findOne(id);
  }

  @Patch(':id')
  @CheckPolicies((ability) => ability.can('update', Tour))
  update(@Param('id') id: string, @Body() dto: UpdateTourDto) {
    return this.toursService.update(id, dto);
  }

  @Delete(':id')
  @CheckPolicies((ability) => ability.can('delete', Tour))
  remove(@Param('id') id: string) {
    return this.toursService.remove(id);
  }
}
