import { render, screen, fireEvent } from '@testing-library/react';
import { describe, test, expect } from 'vitest';
import { Button } from '../Button';

describe('Button', () => {
  test('renders button with children', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeDefined();
  });

  test('applies primary variant by default', () => {
    render(<Button>Primary Button</Button>);
    const button = screen.getByText('Primary Button');
    expect(button.className).toContain('bg-polygon-purple');
  });

  test('applies secondary variant', () => {
    render(<Button variant="secondary">Secondary Button</Button>);
    const button = screen.getByText('Secondary Button');
    expect(button.className).toContain('bg-gray-200');
  });

  test('applies danger variant', () => {
    render(<Button variant="danger">Danger Button</Button>);
    const button = screen.getByText('Danger Button');
    expect(button.className).toContain('bg-red-600');
  });

  test('applies different sizes', () => {
    render(<Button size="lg">Large Button</Button>);
    const button = screen.getByText('Large Button');
    expect(button.className).toContain('h-12');
  });

  test('shows loading state', () => {
    render(<Button loading={true}>Loading Button</Button>);
    expect(screen.getByText('Loading...')).toBeDefined();
  });

  test('is disabled when loading', () => {
    const handleClick = vi.fn();
    render(
      <Button loading={true} onClick={handleClick}>
        Loading Button
      </Button>
    );
    // The button text will be "Loading..." when loading, so look for the button differently
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });
});