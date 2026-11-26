import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ApiError } from '../../api/client.js';
import { localToday } from '../../utils/format.js';
import ReadingForm from '../ReadingForm.jsx';

function renderForm(props = {}) {
  const onSubmit = props.onSubmit ?? vi.fn().mockResolvedValue(undefined);
  const user = userEvent.setup();
  render(<ReadingForm onSubmit={onSubmit} onCancel={vi.fn()} {...props} />);
  return { user, onSubmit };
}

const valueInput = () => screen.getByLabelText(/glucose/i);
const slotSelect = () => screen.getByLabelText(/time slot/i);
const submitButton = () => screen.getByRole('button', { name: /add reading/i });

describe('ReadingForm', () => {
  it('asks for a value when it is left empty', async () => {
    const { user, onSubmit } = renderForm();

    await user.click(submitButton());

    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a glucose value.');
    expect(valueInput()).toHaveAttribute('aria-invalid', 'true');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('rejects values outside 40-600', async () => {
    const { user, onSubmit } = renderForm();

    await user.type(valueInput(), '700');
    await user.selectOptions(slotSelect(), 'after_lunch');
    await user.click(submitButton());

    expect(screen.getByRole('alert')).toHaveTextContent('Value must be between 40 and 600 mg/dl.');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('requires a slot', async () => {
    const { user } = renderForm();

    await user.type(valueInput(), '120');
    await user.click(submitButton());

    expect(screen.getByRole('alert')).toHaveTextContent('Please choose a time slot.');
  });

  it('submits clean data and clears value and slot afterwards', async () => {
    const { user, onSubmit } = renderForm();

    await user.type(valueInput(), '120');
    await user.selectOptions(slotSelect(), 'after_lunch');
    await user.click(submitButton());

    expect(onSubmit).toHaveBeenCalledWith({ date: localToday(), slot: 'after_lunch', value: 120 });
    expect(valueInput()).toHaveValue(null);
    expect(slotSelect()).toHaveValue('');
  });

  it('shows the server message next to the field it belongs to', async () => {
    const onSubmit = vi
      .fn()
      .mockRejectedValue(
        new ApiError(409, 'You already have an After lunch reading for this date.', 'slot'),
      );
    const { user } = renderForm({ onSubmit });

    await user.type(valueInput(), '120');
    await user.selectOptions(slotSelect(), 'after_lunch');
    await user.click(submitButton());

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'You already have an After lunch reading for this date.',
    );
    expect(slotSelect()).toHaveAttribute('aria-invalid', 'true');
    // The user's input is kept so they can fix it.
    expect(valueInput()).toHaveValue(120);
  });

  it('disables the button while saving', async () => {
    let finish;
    const onSubmit = vi.fn(() => new Promise((resolve) => (finish = resolve)));
    const { user } = renderForm({ onSubmit });

    await user.type(valueInput(), '120');
    await user.selectOptions(slotSelect(), 'morning_fasting');
    await user.click(submitButton());

    expect(screen.getByRole('button', { name: /saving/i })).toBeDisabled();
    finish();
    expect(await screen.findByRole('button', { name: /add reading/i })).toBeEnabled();
  });

  it('pre-fills the form when editing', () => {
    renderForm({ reading: { id: 1, date: '2026-10-15', slot: 'after_dinner', value: 180 } });

    expect(screen.getByLabelText(/date/i)).toHaveValue('2026-10-15');
    expect(slotSelect()).toHaveValue('after_dinner');
    expect(valueInput()).toHaveValue(180);
    expect(screen.getByRole('button', { name: /save changes/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
  });
});
