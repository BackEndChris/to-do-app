import { fireEvent, render, screen } from '@testing-library/react';
import { Notes } from './Notes';

describe('Notes', () => {
  it('keeps typed text when switching to another note and back', async () => {
    // The server list stays stale on purpose, as when a reload overtakes a save.
    window.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [
        { id: 1, title: 'First', body: '' },
        { id: 2, title: 'Second', body: '' },
      ],
    });
    render(<Notes />);

    fireEvent.change(await screen.findByLabelText('Note text'), { target: { value: 'Draft' } });
    fireEvent.click(screen.getByRole('button', { name: 'Second' }));
    fireEvent.click(screen.getByRole('button', { name: 'First' }));

    expect((screen.getByLabelText('Note text') as HTMLTextAreaElement).value).toBe('Draft');
  });
});
