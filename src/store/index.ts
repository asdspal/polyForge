import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { CompilationResult } from '@/types/index';

// Define the user interface
interface User {
  id: string;
 email?: string;
 walletAddress?: string;
}

// Define the AppState interface
interface AppState {
  // Editor state
  code: string;
  compilerVersion: string;
  compilationResult: CompilationResult | null;

  // Deployment state
  selectedChainId: number;
  deployedAddress: string | null;
  deploymentStatus: 'idle' | 'compiling' | 'deploying' | 'success' | 'error';
  deploymentError: string | null;

  // UI state
  isAiPanelOpen: boolean;
  isSidebarOpen: boolean;

  // User state
  user: User | null;

  // Actions
 setCode: (code: string) => void;
  setCompilerVersion: (version: string) => void;
  setCompilationResult: (result: CompilationResult | null) => void;
 setDeploymentStatus: (status: 'idle' | 'compiling' | 'deploying' | 'success' | 'error') => void;
  setDeployedAddress: (address: string | null) => void;
  setDeploymentError: (error: string | null) => void;
  toggleAiPanel: () => void;
  toggleSidebar: () => void;
  setUser: (user: User | null) => void;
  clearUser: () => void;
  reset: () => void;
}

// Default contract code
const DEFAULT_CONTRACT_CODE = `// SPDX-License-Identifier: MIT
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
}`;

// Create the store with Zustand
export const useAppStore = create<AppState>()(
  devtools(
    (set) => ({
      // Initial state
      code: DEFAULT_CONTRACT_CODE,
      compilerVersion: '0.8.20',
      compilationResult: null,
      selectedChainId: 80002, // Polygon Amoy testnet
      deployedAddress: null,
      deploymentStatus: 'idle',
      deploymentError: null,
      isAiPanelOpen: true,
      isSidebarOpen: true,
      user: null,

      // Actions
      setCode: (code: string) => set({ code }),
      setCompilerVersion: (version: string) => set({ compilerVersion: version }),
      setCompilationResult: (result: CompilationResult | null) => set({ compilationResult: result }),
      setDeploymentStatus: (status: 'idle' | 'compiling' | 'deploying' | 'success' | 'error') => 
        set({ deploymentStatus: status }),
      setDeployedAddress: (address: string | null) => set({ deployedAddress: address }),
      setDeploymentError: (error: string | null) => set({ deploymentError: error }),
      toggleAiPanel: () => set((state) => ({ isAiPanelOpen: !state.isAiPanelOpen })),
      toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
      setUser: (user: User | null) => set({ user }),
      clearUser: () => set({ user: null }),
      reset: () => set({
        code: DEFAULT_CONTRACT_CODE,
        compilerVersion: '0.8.20',
        compilationResult: null,
        selectedChainId: 80002,
        deployedAddress: null,
        deploymentStatus: 'idle',
        deploymentError: null,
        isAiPanelOpen: true,
        isSidebarOpen: true,
        user: null,
      })
    }),
    {
      name: 'polyforge-store', // Devtools name
      serialize: { options: true } // Enable serialization for devtools
    }
  )
);