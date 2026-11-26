import { isValidIsoDate } from '@sweety/shared';
import { useSearchParams } from 'react-router';

import { localToday } from '../utils/format.js';

/** Selected report date, kept in ?date= so reports can be bookmarked and survive a reload. */
export function useReportDate() {
  const [searchParams, setSearchParams] = useSearchParams();
  const fromUrl = searchParams.get('date');
  const date = isValidIsoDate(fromUrl) ? fromUrl : localToday();

  const setDate = (next) => setSearchParams({ date: next }, { replace: true });
  return [date, setDate];
}
