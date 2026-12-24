import { Body, Controller, Get, Module, Patch } from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { IsBoolean, IsInt, Max, Min } from 'class-validator';
import { Repository } from 'typeorm';
import { Optional } from '../common/optional';
import { Settings } from './settings.entity';

export class UpdateSettingsDto {
  @Optional() @IsBoolean()
  afterSleep?: boolean;

  @Optional() @IsBoolean()
  afterStartup?: boolean;

  @Optional() @IsBoolean()
  intervalEnabled?: boolean;

  @Optional() @IsInt() @Min(1) @Max(24)
  intervalHours?: number;

  @Optional() @IsBoolean()
  startWithWindows?: boolean;
}

@Controller('api/settings')
export class SettingsController {
  constructor(@InjectRepository(Settings) private readonly settings: Repository<Settings>) {}

  @Get()
  get() {
    return this.settings.findOneByOrFail({ id: 1 });
  }

  @Patch()
  async update(@Body() dto: UpdateSettingsDto) {
    return this.settings.save(Object.assign(await this.get(), dto));
  }
}

@Module({ imports: [TypeOrmModule.forFeature([Settings])], controllers: [SettingsController] })
export class SettingsModule {}
