import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export const REPEATS = ['none', 'monthly', 'yearly'] as const;
export type Repeat = (typeof REPEATS)[number];

@Entity('reminders')
export class Reminder {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text' })
  title: string;

  @Column({ type: 'date' })
  date: string;

  @Column({ type: 'text', default: 'none' })
  repeat: Repeat;

  @Column({ name: 'lead_days', type: 'int', default: 0 })
  leadDays: number;
}
