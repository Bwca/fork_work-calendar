/** Filter value that matches every subdivision. */
export const ALL_ITEMS = 'all-items';
/** Filter value for users without a subdivision; shown as common.notSpecified. */
export const NOT_SPECIFIED = 'not-specified';
/** Projects grid column for users without a subdivision; shown as common.notSpecifiedOther. */
export const NOT_SPECIFIED_OTHER = 'not-specified-other';

import { ToggleButtonDataModel } from '../components/radio-button-group/radio-button-group.model';

// Keyed by subdivision ids in the production database; titles are only for orientation.
export const subdivisionColors = [
  {
    title: 'Analytics',
    subdivision_id: '5e454e0ecd5ae500129ed283',
    color: '#ffb9c7',
  },
  {
    title: 'Project office',
    subdivision_id: '5e3d7163a1d401001269988f',
    color: '#ffdc7e',
  },
  {
    title: 'Development',
    subdivision_id: '5de66bd9d96c72001240557b',
    color: '#8bffa5',
  },
  {
    title: 'Support',
    subdivision_id: '5f644d11b12e720013569ad5',
    color: '#CCCCFF',
  },
];

export const radioButtonGroupCommonColor: ToggleButtonDataModel[] = [
  {
    title: 'common.all',
    color: '#EFECEC',
    value: ALL_ITEMS,
  },
  {
    title: 'common.notSpecified',
    color: '#8befed',
    value: NOT_SPECIFIED,
  },
];

// если в фильтре и карточках появился этот цвет,
// значит подразделений прибавилось,
// и в SubdivisionColors надо добавить информацию
export const notFindColor = '#ff4ac7';
