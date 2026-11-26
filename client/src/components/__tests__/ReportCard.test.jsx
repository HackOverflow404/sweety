import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import ReportCard from '../ReportCard.jsx';

describe('ReportCard', () => {
  it('shows a friendly empty state when there are no readings', () => {
    render(
      <ReportCard
        title="Previous month"
        report={{ from: '2026-09-01', to: '2026-09-30', count: 0, min: null, max: null, avg: null }}
      />,
    );

    expect(screen.getByText('No readings in this period.')).toBeInTheDocument();
    expect(screen.getByText('1 Sep – 30 Sep 2026')).toBeInTheDocument();
    expect(screen.queryByText('Average')).not.toBeInTheDocument();
  });

  it('shows the summary with the average to one decimal place', () => {
    render(
      <ReportCard
        title="Month to date"
        report={{ from: '2026-10-01', to: '2026-10-15', count: 3, min: 100, max: 101, avg: 101 }}
      />,
    );

    expect(screen.getByText('Average').nextSibling).toHaveTextContent('101.0');
    expect(screen.getByText('Highest').nextSibling).toHaveTextContent('101');
    expect(screen.getByText('Lowest').nextSibling).toHaveTextContent('100');
    expect(screen.getByText('Readings').nextSibling).toHaveTextContent('3');
  });
});
