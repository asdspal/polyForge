import { useState } from 'react';
import { useAppStore } from '@/store/index';
import { compileContract } from '@/services/compiler';
import { handleError } from '@/utils/errorHandler';

export const useCompilation = () => {
  const [isCompiling, setIsCompiling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const {
    code,
    compilerVersion,
    setCompilationResult,
    setDeploymentStatus,
    setDeploymentError
  } = useAppStore();

  const compile = async () => {
    // Prevent multiple simultaneous compilations by checking the store status
    if (useAppStore.getState().deploymentStatus === 'compiling') {
      console.log('Compilation already in progress, skipping duplicate request');
      return;
    }
    
    // Check if code is empty
    if (!code.trim()) {
      setError('Please enter Solidity code to compile');
      return;
    }

    try {
      // Set status to 'compiling'
      setDeploymentStatus('compiling');
      setIsCompiling(true);
      setError(null);
      setDeploymentError(null);

      // Log compilation event
      console.log('Starting compilation with version:', compilerVersion);

      // Call compileContract() from service
      const result = await compileContract(code, compilerVersion);
      
      // Adapt the service result to the store's expected format
      const adaptedResult = {
        success: true,
        abi: result.abi,
        bytecode: result.bytecode,
        errors: result.errors?.map(e => ({
          message: e.message,
          lineNumber: e.line,
          type: e.severity,
          severity: e.severity
        })),
        warnings: result.warnings?.map(w => ({
          message: w.message,
          lineNumber: w.line,
          type: w.severity,
          severity: w.severity
        }))
      };
      
      // Update store with results
      setCompilationResult(adaptedResult);
      
      // Set success status
      setDeploymentStatus('success');
      
      // Log success
      console.log('Compilation completed successfully');
    } catch (err) {
      // Handle errors with handleError()
      const handledError = handleError(err);
      
      // Extract user-friendly error message
      const userMessage = handledError.message || 'Compilation failed';
      setError(userMessage);
      setDeploymentError(userMessage);
      
      // Set error status
      setDeploymentStatus('error');
      
      // Log error
      console.error('Compilation error:', err);
    } finally {
      // Set status back to 'idle'
      setIsCompiling(false);
      if (useAppStore.getState().deploymentStatus !== 'error' && useAppStore.getState().deploymentStatus !== 'success') {
        setDeploymentStatus('idle');
      }
    }
  };

  return {
    compile,
    isCompiling,
    error
  };
};