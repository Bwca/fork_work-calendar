import { DayType } from './day-type.const';
import { AgendaOptionsModel } from '../models/agenda-options.model';

export const AgendaOptions: AgendaOptionsModel[] = [
  {
    id: DayType.COMMON,
    title: 'taskTypes.COMMON.title',
    tooltip: 'taskTypes.COMMON.tooltip',
  },
  {
    id: DayType.CUSTOM,
    title: 'taskTypes.CUSTOM.title',
    tooltip: 'taskTypes.CUSTOM.tooltip',
  },
  {
    id: DayType.LEFT,
    title: 'taskTypes.LEFT.title',
    tooltip: 'taskTypes.LEFT.tooltip',
  },
  {
    id: DayType.VACATION,
    title: 'taskTypes.VACATION.title',
    tooltip: 'taskTypes.VACATION.tooltip',
  },
  {
    id: DayType.SICK,
    title: 'taskTypes.SICK.title',
    tooltip: 'taskTypes.SICK.tooltip',
  },
];
