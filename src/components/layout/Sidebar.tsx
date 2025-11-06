import { useState } from 'react';

const Sidebar = () => {
  const [network, setNetwork] = useState('Amoy');
  const [compilerVersion, setCompilerVersion] = useState('0.8.24');

  const networks = ['Amoy', 'Polygon Mainnet', 'Mumbai', 'Sepolia', 'Ethereum Mainnet'];
 const compilerVersions = ['0.8.24', '0.8.21', '0.8.19', '0.8.17', '0.8.15'];

  return (
    <aside className="w-64 bg-white shadow-sm h-full border-r border-gray-200 p-4 overflow-y-auto">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Network</h2>
        <select 
          value={network}
          onChange={(e) => setNetwork(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {networks.map(net => (
            <option key={net} value={net}>{net}</option>
          ))}
        </select>
      </div>
      
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Compiler Version</h2>
        <select 
          value={compilerVersion}
          onChange={(e) => setCompilerVersion(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {compilerVersions.map(version => (
            <option key={version} value={version}>{version}</option>
          ))}
        </select>
      </div>
      
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Projects</h2>
        <ul className="space-y-2">
          <li className="p-2 hover:bg-gray-100 rounded cursor-pointer">Project 1</li>
          <li className="p-2 hover:bg-gray-100 rounded cursor-pointer">Project 2</li>
          <li className="p-2 hover:bg-gray-100 rounded cursor-pointer">Project 3</li>
        </ul>
      </div>
      
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Templates</h2>
        <ul className="space-y-2">
          <li className="p-2 hover:bg-gray-100 rounded cursor-pointer">ERC-20 Token</li>
          <li className="p-2 hover:bg-gray-100 rounded cursor-pointer">ERC-721 NFT</li>
          <li className="p-2 hover:bg-gray-100 rounded cursor-pointer">Governance</li>
        </ul>
      </div>
    </aside>
  );
};

export default Sidebar;