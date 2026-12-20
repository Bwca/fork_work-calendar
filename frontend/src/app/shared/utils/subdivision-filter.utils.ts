import { ALL_ITEMS, NOT_SPECIFIED, NOT_SPECIFIED_OTHER } from '../const/subdivision-colors.const';
import { Employee } from '../models/employee.model';

/**
 * Whether a user passes a subdivision filter. Filters hold subdivision ids (names depend on the
 * UI language), or ALL_ITEMS, or NOT_SPECIFIED / NOT_SPECIFIED_OTHER for users without one.
 */
export function matchesSubdivision(user: Employee, filter: string): boolean {
  if (filter === ALL_ITEMS) {
    return true;
  }
  if (filter === NOT_SPECIFIED || filter === NOT_SPECIFIED_OTHER) {
    return !user?.subdivision;
  }
  return user?.subdivision?._id === filter;
}
