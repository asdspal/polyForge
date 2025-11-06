import { render, screen } from '@testing-library/react';
import { describe, test, expect } from 'vitest';
import { Select } from '../Select';

describe('Select', () => {
 test('renders select with label', () => {
    render(<Select label="Test Label" options={[{ value: '1', label: 'Option 1' }]} />);
    expect(screen.getByText('Test Label')).toBeDefined();
 });

  test('renders select with options', () => {
    const options = [
      { value: '1', label: 'Option 1' },
      { value: '2', label: 'Option 2' }
    ];
    render(<Select options={options} />);
    expect(screen.getByText('Option 1')).toBeDefined();
    expect(screen.getByText('Option 2')).toBeDefined();
  });

  test('is disabled when disabled prop is true', () => {
    const options = [{ value: '1', label: 'Option 1' }];
    render(<Select disabled={true} options={options} />);
    const select = screen.getByRole('combobox') as HTMLSelectElement;
    expect(select.disabled).toBe(true);
  });
});