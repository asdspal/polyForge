import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useAppStore } from './index';
import type { CompilationResult } from '@/types';

// Mock console for devtools
vi.spyOn(console, 'error').mockImplementation(() => {
  // Mock implementation to suppress console errors during tests
});

describe('useAppStore', () => {
 beforeEach(() => {
    // Reset store to initial state before each test
    useAppStore.setState({
      code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract HelloPolyForge {
    string public message;

    constructor(string memory initialMessage) {
        message = initialMessage;
    }

    function setMessage(string memory newMessage) public {
        message = newMessage;
    }

    function greet() public view returns (string memory) {
        return message;
    }
}`,
      compilerVersion: '0.8.20',
      compilationResult: null,
      selectedChainId: 80002,
      deployedAddress: null,
      deploymentStatus: 'idle',
      deploymentError: null,
      isAiPanelOpen: true,
      isSidebarOpen: true,
      user: null,
    });
  });

  it('should initialize with correct default state', () => {
    const state = useAppStore.getState();
    
    expect(state.code).toContain('HelloPolyForge');
    expect(state.compilerVersion).toBe('0.8.20');
    expect(state.compilationResult).toBeNull();
    expect(state.selectedChainId).toBe(80002);
    expect(state.deployedAddress).toBeNull();
    expect(state.deploymentStatus).toBe('idle');
    expect(state.deploymentError).toBeNull();
    expect(state.isAiPanelOpen).toBe(true);
    expect(state.isSidebarOpen).toBe(true);
    expect(state.user).toBeNull();
  });

  it('should update code with setCode', () => {
    const newCode = 'pragma solidity ^0.8.20; contract Test {}';
    useAppStore.getState().setCode(newCode);
    
    expect(useAppStore.getState().code).toBe(newCode);
  });

 it('should update compiler version with setCompilerVersion', () => {
    useAppStore.getState().setCompilerVersion('0.8.21');
    
    expect(useAppStore.getState().compilerVersion).toBe('0.8.21');
  });

  it('should update compilation result with setCompilationResult', () => {
    const result: CompilationResult = {
      success: true,
      abi: [{ type: 'function', name: 'test' }],
      bytecode: '0x1234',
    };
    
    useAppStore.getState().setCompilationResult(result);
    
    expect(useAppStore.getState().compilationResult).toEqual(result);
  });

 it('should update compilation result to null with setCompilationResult', () => {
    useAppStore.getState().setCompilationResult(null);
    
    expect(useAppStore.getState().compilationResult).toBeNull();
  });

 it('should update deployment status with setDeploymentStatus', () => {
    useAppStore.getState().setDeploymentStatus('compiling');
    
    expect(useAppStore.getState().deploymentStatus).toBe('compiling');
  });

 it('should update deployed address with setDeployedAddress', () => {
    const address = '0x1234567890123456789012345678901234567890';
    useAppStore.getState().setDeployedAddress(address);
    
    expect(useAppStore.getState().deployedAddress).toBe(address);
  });

  it('should update deployment error with setDeploymentError', () => {
    const error = 'Deployment failed';
    useAppStore.getState().setDeploymentError(error);
    
    expect(useAppStore.getState().deploymentError).toBe(error);
  });

  it('should toggle AI panel with toggleAiPanel', () => {
    expect(useAppStore.getState().isAiPanelOpen).toBe(true);
    
    useAppStore.getState().toggleAiPanel();
    expect(useAppStore.getState().isAiPanelOpen).toBe(false);
    
    useAppStore.getState().toggleAiPanel();
    expect(useAppStore.getState().isAiPanelOpen).toBe(true);
  });

  it('should toggle sidebar with toggleSidebar', () => {
    expect(useAppStore.getState().isSidebarOpen).toBe(true);
    
    useAppStore.getState().toggleSidebar();
    expect(useAppStore.getState().isSidebarOpen).toBe(false);
    
    useAppStore.getState().toggleSidebar();
    expect(useAppStore.getState().isSidebarOpen).toBe(true);
  });

  it('should set user with setUser', () => {
    const user = {
      id: 'user123',
      email: 'test@example.com',
      walletAddress: '0x1234567890123456789012345678901234567890',
    };
    
    useAppStore.getState().setUser(user);
    
    expect(useAppStore.getState().user).toEqual(user);
 });

  it('should clear user with clearUser', () => {
    const user = {
      id: 'user123',
      email: 'test@example.com',
    };
    
    useAppStore.getState().setUser(user);
    expect(useAppStore.getState().user).toEqual(user);
    
    useAppStore.getState().clearUser();
    expect(useAppStore.getState().user).toBeNull();
  });

  it('should reset to initial state with reset', () => {
    // Change some values first
    useAppStore.getState().setCode('different code');
    useAppStore.getState().setCompilerVersion('0.8.21');
    useAppStore.getState().setDeploymentStatus('success');
    useAppStore.getState().setDeployedAddress('0x1234567890123456789012345678901234567890');
    useAppStore.getState().toggleAiPanel();
    useAppStore.getState().toggleSidebar();
    
    // Verify values changed
    expect(useAppStore.getState().code).toBe('different code');
    expect(useAppStore.getState().compilerVersion).toBe('0.8.21');
    expect(useAppStore.getState().deploymentStatus).toBe('success');
    expect(useAppStore.getState().deployedAddress).toBe('0x1234567890123456789012345678901234567890');
    expect(useAppStore.getState().isAiPanelOpen).toBe(false);
    expect(useAppStore.getState().isSidebarOpen).toBe(false);
    
    // Reset and verify initial state
    useAppStore.getState().reset();
    
    expect(useAppStore.getState().code).toContain('HelloPolyForge');
    expect(useAppStore.getState().compilerVersion).toBe('0.8.20');
    expect(useAppStore.getState().deploymentStatus).toBe('idle');
    expect(useAppStore.getState().deployedAddress).toBeNull();
    expect(useAppStore.getState().isAiPanelOpen).toBe(true);
    expect(useAppStore.getState().isSidebarOpen).toBe(true);
  });

  it('should handle all deployment statuses', () => {
    const statuses: ('idle' | 'compiling' | 'deploying' | 'success' | 'error')[] = [
      'idle', 'compiling', 'deploying', 'success', 'error'
    ];
    
    statuses.forEach(status => {
      useAppStore.getState().setDeploymentStatus(status);
      expect(useAppStore.getState().deploymentStatus).toBe(status);
    });
  });

  it('should handle user with partial data', () => {
    const user = {
      id: 'user123',
      email: 'test@example.com',
      // walletAddress is optional
    };
    
    useAppStore.getState().setUser(user);
    expect(useAppStore.getState().user).toEqual(user);
  });

  it('should handle null user', () => {
    useAppStore.getState().setUser(null);
    expect(useAppStore.getState().user).toBeNull();
  });

  it('should handle all error types for deploymentError', () => {
    useAppStore.getState().setDeploymentError('Test error');
    expect(useAppStore.getState().deploymentError).toBe('Test error');
    
    useAppStore.getState().setDeploymentError(null);
    expect(useAppStore.getState().deploymentError).toBeNull();
  });
});