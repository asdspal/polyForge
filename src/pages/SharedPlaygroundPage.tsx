import { useParams } from 'react-router-dom';

const SharedPlaygroundPage = () => {
  const { cid } = useParams<{ cid: string }>();

  return (
    <div className="h-full flex flex-col">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Shared Contract: {cid}</h1>
        <p className="text-gray-600">Read-only view of a shared contract</p>
      </div>
      
      <div className="bg-yellow-50 border-yellow-200 rounded-lg p-4 mb-4">
        <div className="flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-500 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 1-2 0 1 1 0 012 0zM9 9a1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <p>This is a read-only view. To edit this contract, you need to fork it to your workspace.</p>
        </div>
      </div>
      
      <div className="flex flex-1 gap-4">
        {/* Left sidebar - Contract Info */}
        <div className="w-1/4 bg-gray-100 rounded-lg p-4">
          <h2 className="font-semibold mb-3">Contract Info</h2>
          <div className="space-y-2 text-sm">
            <div>
              <span className="font-medium">ID:</span> {cid}
            </div>
            <div>
              <span className="font-medium">Author:</span> 0x742d35...f44e
            </div>
            <div>
              <span className="font-medium">Created:</span> Nov 5, 2025
            </div>
            <div>
              <span className="font-medium">Network:</span> Amoy
            </div>
          </div>
          
          <button className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded">
            Fork to My Workspace
          </button>
        </div>
        
        {/* Main content - Editor and Output */}
        <div className="flex-1 flex flex-col gap-4">
          <div className="flex-1 bg-gray-800 text-white rounded-lg p-4 font-mono text-sm overflow-auto">
            {/* Placeholder for code editor (read-only) */}
            <div className="h-full">
              <div className="mb-4 text-green-400">// SPDX-License-Identifier: MIT</div>
              <div><span className="text-blue-300">pragma solidity</span> <span className="text-purple-300">^0.8.0</span>;</div>
              
              <div className="mt-4"><span className="text-blue-300">contract</span> <span className="text-yellow-300">SharedContract </span>{"{"}</div>
                <div className="ml-4 mt-2">
                  <div><span className="text-blue-300">address</span> <span className="text-yellow-300">public</span> owner;</div>
                  <div><span className="text-blue-300">uint256</span> <span className="text-yellow-300">public</span> value;</div>
                  
                  <div className="mt-4"><span className="text-pink-300">constructor</span>() {"{"}</div>
                  <div className="ml-4">owner = <span className="text-pink-300">msg.sender</span>;</div>
                  <div className="ml-4">value = <span className="text-purple-300">0</span>;</div>
                  <div>{"}"}</div>
                </div>
              {"}"}</div>
            </div>
          </div>
          
          <div className="h-64 bg-gray-100 rounded-lg p-4">
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-semibold">Contract Interaction</h2>
            </div>
            <div className="h-full bg-gray-800 text-green-400 font-mono text-sm p-4 rounded overflow-auto">
              {/* Placeholder for output */}
              <div className="h-full flex items-center justify-center text-gray-400">
                <p>Interact with the deployed contract (read-only mode)</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Right sidebar - Contract Details */}
        <div className="w-1/4 bg-gray-100 rounded-lg p-4">
          <h2 className="font-semibold mb-3">Contract Details</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-sm mb-1">Compiler Version</label>
              <div className="p-2 bg-white border border-gray-300 rounded text-sm">
                0.8.24
              </div>
            
            <div>
              <label className="block text-sm mb-1">Optimization</label>
              <div className="p-2 bg-white border border-gray-300 rounded text-sm">
                Enabled (200 runs)
              </div>
            </div>
            
            <div>
              <label className="block text-sm mb-1">Deployment Status</label>
              <div className="p-2 bg-green-100 text-green-800 border border-green-20 rounded text-sm">
                Deployed
              </div>
            </div>
          
            <div className="mt-6">
              <h2 className="font-semibold mb-3">Read-Only Functions</h2>
              <div className="space-y-2">
                <button className="w-full bg-gray-200 hover:bg-gray-300 p-2 rounded text-sm" disabled>
                  owner() - view
                </button>
                <button className="w-full bg-gray-200 hover:bg-gray-300 p-2 rounded text-sm" disabled>
                  value() - view
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SharedPlaygroundPage;