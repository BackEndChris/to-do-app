import { Column, Entity, PrimaryColumn } from 'typeorm';

/** A single row (id 1). */
@Entity('settings')
export class Settings {
  @PrimaryColumn()
  id: number;

  @Column({ name: 'after_sleep' })
  afterSleep: boolean;

  @Column({ name: 'after_startup' })
  afterStartup: boolean;

  @Column({ name: 'interval_enabled' })
  intervalEnabled: boolean;

  @Column({ name: 'interval_hours', type: 'int' })
  intervalHours: number;

  @Column({ name: 'start_with_windows' })
  startWithWindows: boolean;
}
