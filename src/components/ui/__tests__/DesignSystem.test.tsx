import { render, screen } from '@testing-library/react';
import { describe, test, expect } from 'vitest';

// Import all our UI components
import { Button } from '../Button';
import { Input } from '../Input';
import { Select } from '../Select';
import { Card, CardHeader, CardTitle, CardContent } from '../Card';
import { Badge } from '../Badge';

describe('Design System', () => {
  test('all components render correctly together', () => {
    const options = [
      { value: '1', label: 'Option 1' },
      { value: '2', label: 'Option 2' }
    ];

    render(
      <div className="p-4">
        <Card>
          <CardHeader>
            <CardTitle>Design System Test</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Input label="Test Input" placeholder="Enter text" />
              <Select label="Test Select" options={options} />
              <div className="flex space-x-2">
                <Button variant="primary">Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="danger">Danger</Button>
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large</Button>
                <Button loading={true}>Loading</Button>
              </div>
              <div className="flex space-x-2">
                <Badge variant="success">Success</Badge>
                <Badge variant="error">Error</Badge>
                <Badge variant="warning">Warning</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );

    // Verify that all components are rendered
    expect(screen.getByText('Design System Test')).toBeDefined();
    expect(screen.getByText('Test Input')).toBeDefined();
    expect(screen.getByText('Test Select')).toBeDefined();
    expect(screen.getByText('Primary')).toBeDefined();
    expect(screen.getByText('Secondary')).toBeDefined();
    expect(screen.getByText('Danger')).toBeDefined();
    expect(screen.getByText('Success')).toBeDefined();
    expect(screen.getByText('Error')).toBeDefined();
    expect(screen.getByText('Warning')).toBeDefined();
 });

  test('custom colors are applied correctly', () => {
    render(
      <div>
        <Button variant="primary">Primary Button</Button>
        <Badge variant="success">Success Badge</Badge>
      </div>
    );

    const button = screen.getByText('Primary Button');
    const badge = screen.getByText('Success Badge');
    
    // Check that the button has the primary color (polygon-purple)
    expect(button.className).toContain('bg-polygon-purple');
    // Check that the badge has the success color (green)
    expect(badge.className).toContain('bg-green-100');
  });
});