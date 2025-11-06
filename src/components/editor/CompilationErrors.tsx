import React from 'react';
import { Button } from '../ui/Button';
import { cn } from '@/utils/cn';
import type { CompilationResult } from '../../types';

interface CompilationErrorsProps {
  compilationResult: CompilationResult | null;
  onNavigateToLine?: (line: number) => void;
}

const CompilationErrors: React.FC<CompilationErrorsProps> = ({
  compilationResult,
  onNavigateToLine
}) => {
  // Don't render if there are no errors or warnings
  if (!compilationResult || (!compilationResult.errors?.length && !compilationResult.warnings?.length)) {
    return null;
  }

  const errors = compilationResult.errors || [];
  const warnings = compilationResult.warnings || [];

  // Sort errors first, then warnings
  const sortedIssues = [
    ...errors.map(error => ({ ...error, severity: 'error' as const })),
    ...warnings.map(warning => ({ ...warning, severity: 'warning' as const }))
  ];

  const handleLineClick = (line: number) => {
    onNavigateToLine?.(line);
  };

  return (
    <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-2 max-h-40 overflow-y-auto">
      <div className="text-sm">
        {sortedIssues.map((item, index) => (
          <div 
            key={index} 
            className={cn(
              'flex items-start py-2 border-b border-gray-100 dark:border-gray-700 last:border-0',
              item.severity === 'error' ? 'text-red-700 dark:text-red-300' : 'text-yellow-700 dark:text-yellow-300'
            )}
          >
            <Button
              variant="secondary"
              size="sm"
              className={cn(
                'h-6 p-1 mr-2 mt-0.5',
                item.severity === 'error' 
                  ? 'text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30' 
                  : 'text-yellow-600 dark:text-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-900/30'
              )}
              onClick={() => handleLineClick(item.lineNumber || 0)}
              aria-label={`Go to line ${item.lineNumber} for ${item.severity}`}
            >
              {item.lineNumber || 0}
            </Button>
            <div className="flex-1">
              <div className="font-medium capitalize">{item.severity}</div>
              <div className="text-xs mt-1">{item.message}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CompilationErrors;