import { render, screen } from '@testing-library/react';
import { describe, test, expect } from 'vitest';
import { Badge } from '../Badge';

describe('Badge', () => {
  test('renders badge with children', () => {
    render(<Badge>Test Badge</Badge>);
    expect(screen.getByText('Test Badge')).toBeDefined();
  });

  test('applies success variant by default', () => {
    render(<Badge>Success Badge</Badge>);
    const badge = screen.getByText('Success Badge');
    expect(badge.className).toContain('bg-green-100');
  });

  test('applies error variant', () => {
    render(<Badge variant="error">Error Badge</Badge>);
    const badge = screen.getByText('Error Badge');
    expect(badge.className).toContain('bg-red-100');
  });

  test('applies warning variant', () => {
    render(<Badge variant="warning">Warning Badge</Badge>);
    const badge = screen.getByText('Warning Badge');
    expect(badge.className).toContain('bg-yellow-100');
  });

  test('applies custom className', () => {
    render(<Badge className="custom-class">Custom Badge</Badge>);
    const badge = screen.getByText('Custom Badge');
    expect(badge.className).toContain('custom-class');
  });
});