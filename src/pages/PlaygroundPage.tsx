
const PlaygroundPage = () => {
  return (
    <div className="h-full flex flex-col">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Contract Playground</h1>
        <p className="text-gray-600">Write, compile, and test your smart contracts</p>
      </div>
      
      <div className="flex flex-1 gap-4">
        <div className="w-1/4 bg-gray-100 rounded-lg p-4">
          <h2 className="font-semibold mb-3">File Explorer</h2>
          <ul className="space-y-2">
            <li className="p-2 bg-white rounded cursor-pointer hover:bg-gray-50">Contract.sol</li>
            <li className="p-2 rounded cursor-pointer hover:bg-gray-50">Test.sol</li>
            <li className="p-2 rounded cursor-pointer hover:bg-gray-50">Script.sol</li>
          </ul>
          
          <div className="mt-6">
            <h2 className="font-semibold mb-3">Deployed Contracts</h2>
            <ul className="space-y-2">
              <li className="p-2 bg-white rounded text-sm">Contract.sol - 0x123...abc</li>
              <li className="p-2 bg-white rounded text-sm">Test.sol - 0x456...def</li>
            </ul>
          </div>
        </div>
        
        <div className="flex-1 flex flex-col gap-4">
          <div className="flex-1 bg-gray-800 text-white rounded-lg p-4 font-mono text-sm overflow-auto">
            {/* Placeholder for code editor */}
            <div className="h-full flex items-center justify-center text-gray-400">
              <div className="text-center">
                <div className="mb-4 text-5xl">📝</div>
                <h3 className="text-xl font-medium mb-2">Smart Contract Editor</h3>
                <p>Write your Solidity code here</p>
              </div>
            </div>
          </div>
          
          <div className="h-64 bg-gray-100 rounded-lg p-4">
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-semibold">Output</h2>
              <div className="flex space-x-2">
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1 rounded text-sm">
                  Compile
                </button>
                <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-1 rounded text-sm">
                  Deploy
                </button>
              </div>
            </div>
            <div className="h-full bg-gray-800 text-green-400 font-mono text-sm p-4 rounded overflow-auto">
              {/* Placeholder for output */}
              <div className="h-full flex items-center justify-center text-gray-400">
                <p>Compilation output will appear here</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="w-1/4 bg-gray-100 rounded-lg p-4">
          <h2 className="font-semibold mb-3">Compiler Settings</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-sm mb-1">Optimizer</label>
              <select className="w-full p-2 border border-gray-300 rounded text-sm">
                <option>Enabled</option>
                <option>Disabled</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm mb-1">Runs</label>
              <input 
                type="number" 
                defaultValue="200" 
                className="w-full p-2 border border-gray-300 rounded text-sm"
              />
            </div>
            
            <div>
              <label className="block text-sm mb-1">Libraries</label>
              <button className="w-full text-left p-2 border border-gray-300 rounded text-sm">
                + Add Library
              </button>
            </div>
          </div>
          
          <div className="mt-6">
            <h2 className="font-semibold mb-3">Interact</h2>
            <div className="space-y-2">
              <button className="w-full bg-gray-200 hover:bg-gray-300 p-2 rounded text-sm">
                Connect Wallet
              </button>
              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white p-2 rounded text-sm">
                Execute Function
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlaygroundPage;