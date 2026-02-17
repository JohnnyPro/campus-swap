import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TagInput } from './tag-input';

// Mock the API
vi.mock('@/lib/api', () => ({
  tagsApi: {
    search: vi.fn().mockResolvedValue([]),
  },
}));

describe('TagInput', () => {
  const onChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders with placeholder when empty', () => {
    render(<TagInput value={[]} onChange={onChange} />);

    const input = screen.getByPlaceholderText('Type a tag and press comma...');
    expect(input).toBeInTheDocument();
  });

  it('renders existing tags as bubbles', () => {
    render(<TagInput value={['rare', 'vintage']} onChange={onChange} />);

    expect(screen.getByText('rare')).toBeInTheDocument();
    expect(screen.getByText('vintage')).toBeInTheDocument();
  });

  it('hides placeholder when tags exist', () => {
    render(<TagInput value={['rare']} onChange={onChange} />);

    const input = screen.getByRole('textbox');
    expect(input).not.toHaveAttribute('placeholder', 'Type a tag and press comma...');
  });

  it('calls onChange when tag added via comma', async () => {
    const user = userEvent.setup();
    render(<TagInput value={[]} onChange={onChange} />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'rare,');

    expect(onChange).toHaveBeenCalledWith(['rare']);
  });

  it('calls onChange when tag added via Enter', async () => {
    const user = userEvent.setup();
    render(<TagInput value={[]} onChange={onChange} />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'rare');
    await user.keyboard('{Enter}');

    expect(onChange).toHaveBeenCalledWith(['rare']);
  });

  it('does not add duplicate tags', async () => {
    const user = userEvent.setup();
    render(<TagInput value={['rare']} onChange={onChange} />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'rare,');

    // onChange should not be called since 'rare' is already in value
    expect(onChange).not.toHaveBeenCalled();
  });

  it('removes tag when X button clicked', async () => {
    const user = userEvent.setup();
    render(<TagInput value={['rare', 'vintage']} onChange={onChange} />);

    // Find X buttons (should be 2)
    const removeButtons = screen.getAllByRole('button');
    await user.click(removeButtons[0]);

    expect(onChange).toHaveBeenCalledWith(['vintage']);
  });

  it('removes last tag on Backspace when input is empty', async () => {
    const user = userEvent.setup();
    render(<TagInput value={['rare', 'vintage']} onChange={onChange} />);

    const input = screen.getByRole('textbox');
    await user.click(input);
    await user.keyboard('{Backspace}');

    expect(onChange).toHaveBeenCalledWith(['rare']);
  });

  it('normalizes tags to lowercase', async () => {
    const user = userEvent.setup();
    render(<TagInput value={[]} onChange={onChange} />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'RARE,');

    expect(onChange).toHaveBeenCalledWith(['rare']);
  });

  it('trims whitespace from tags', async () => {
    const user = userEvent.setup();
    render(<TagInput value={[]} onChange={onChange} />);

    const input = screen.getByRole('textbox');
    await user.type(input, '  rare  ,');

    expect(onChange).toHaveBeenCalledWith(['rare']);
  });

  it('does not add empty tags', async () => {
    const user = userEvent.setup();
    render(<TagInput value={[]} onChange={onChange} />);

    const input = screen.getByRole('textbox');
    await user.type(input, ',');

    expect(onChange).not.toHaveBeenCalled();
  });

  it('renders remove button for each tag', () => {
    render(<TagInput value={['rare', 'vintage', 'collectable']} onChange={onChange} />);

    const removeButtons = screen.getAllByRole('button');
    expect(removeButtons).toHaveLength(3);
  });
});
