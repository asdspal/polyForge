import { render, screen } from '@testing-library/react';
import { describe, test, expect } from 'vitest';
import { Card, CardHeader, CardTitle, CardContent } from '../Card';

describe('Card', () => {
  test('renders card component', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Card Title</CardTitle>
        </CardHeader>
        <CardContent>Card content</CardContent>
      </Card>
    );
    expect(screen.getByText('Card Title')).toBeDefined();
    expect(screen.getByText('Card content')).toBeDefined();
 });

  test('applies custom className', () => {
    render(<Card className="custom-class" data-testid="test-card" />);
    const card = screen.getByTestId('test-card');
    expect(card.className).toContain('custom-class');
  });
});