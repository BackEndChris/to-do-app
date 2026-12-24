/** @jest-environment jsdom */
import { fireEvent, render, screen } from '@testing-library/react';
import { Popup } from './Popup';

describe('Popup', () => {
  it('shows today’s tasks and closes with its single button', async () => {
    const noted = jest.fn();
    window.desktop = { noted, resizePopup: jest.fn(), settingsChanged: jest.fn() };
    window.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ tasks: [{ id: 1, title: 'Sample task' }], more: 2, reminders: [] }),
    });

    render(<Popup />);

    expect(await screen.findByText('Sample task')).toBeTruthy();
    expect(screen.getByText('+2 more')).toBeTruthy();
    expect(screen.getAllByRole('button')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Noted' }));
    expect(noted).toHaveBeenCalled();
  });
});
