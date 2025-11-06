import { render, screen } from '@testing-library/react';
import { describe, test, expect } from 'vitest';
import { Input } from '../Input';

describe('Input', () => {
 test('renders input with label', () => {
    render(<Input label="Test Label" />);
    expect(screen.getByText('Test Label')).toBeDefined();
 });

  test('renders input without label', () => {
    render(<Input placeholder="Test Placeholder" />);
    expect(screen.getByPlaceholderText('Test Placeholder')).toBeDefined();
  });

  test('shows error message', () => {
    render(<Input error="Error message" />);
    expect(screen.getByText('Error message')).toBeDefined();
  });

  test('is disabled when disabled prop is true', () => {
    render(<Input disabled={true} />);
    const input = screen.getByRole('textbox');
    expect(input).toBeDisabled();
  });
});