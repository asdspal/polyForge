import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { useAppStore } from '@/store/index';
import { useCompilation } from '@/hooks/useCompilation';
import { formatSolidityCode } from '@/utils/formatCode';
import Toast from '@/utils/toast';

const EditorToolbar = () => {
  const { compilerVersion, setCompilerVersion, code, setCode, deploymentStatus } = useAppStore();
  const [isFormatting, setIsFormatting] = useState(false);
  
  const { compile, isCompiling, error } = useCompilation();
  
  const compilerVersions = [
    { value: '0.8.20', label: '0.8.20' },
    { value: '0.8.19', label: '0.8.19' },
    { value: '0.8.18', label: '0.8.18' },
  ];

  const handleFormatCode = async () => {
    if (!code) return;
    
    setIsFormatting(true);
    try {
      const formattedCode = await formatSolidityCode(code);
      setCode(formattedCode);
      Toast.show('Code formatted successfully!', { type: 'success' });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to format code';
      Toast.show(errorMessage, { type: 'error' });
      // Preserve original code on format failure (already done by not updating state)
    } finally {
      setIsFormatting(false);
    }
  };

  const handleCompile = () => {
    void compile();
  };

  return (
    <div className="flex items-center justify-between px-4 py-2 bg-gray-800 text-white">
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <label htmlFor="compiler-version" className="text-sm">Compiler:</label>
          <Select
            id="compiler-version"
            className="w-[120px] bg-gray-700 text-white border-gray-600"
            value={compilerVersion}
            onChange={(e) => setCompilerVersion(e.target.value)}
            options={compilerVersions}
          />
        </div>
        
        <Button
          variant="secondary"
          onClick={() => {
            void handleFormatCode();
          }}
          disabled={isFormatting}
          className="border-gray-600 text-white hover:bg-gray-700 relative"
        >
          {isFormatting ? (
            <span className="flex items-center">
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Formatting...
            </span>
          ) : (
            'Format'
          )}
        </Button>
        
        <Button
          variant="primary"
          onClick={handleCompile}
          disabled={isCompiling}
        >
          {isCompiling ? (
            <span className="flex items-center">
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Compiling...
            </span>
          ) : (
            'Compile'
          )}
        </Button>
      </div>
      
      <div className="flex items-center space-x-4">
        {error && (
          <div className="text-sm text-red-400" data-testid="compilation-error">
            Error: {error}
          </div>
        )}
        <div className="text-sm text-gray-300">
          Status:
          {deploymentStatus === 'compiling' && <span className="text-yellow-400 ml-1">Compiling...</span>}
          {deploymentStatus === 'success' && <span className="text-green-400 ml-1">✓ Compiled</span>}
          {deploymentStatus === 'error' && <span className="text-red-400 ml-1">Error</span>}
          {(deploymentStatus === 'idle' || deploymentStatus === 'deploying') && <span className="text-gray-400 ml-1">Ready</span>}
        </div>
      </div>
    </div>
  );
};

export default EditorToolbar;