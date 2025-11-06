
const HomePage = () => {
  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Welcome to PolyForge</h1>
        <p className="text-xl text-gray-600 mb-8">
          The ultimate platform for creating, testing, and deploying smart contracts on Polygon
        </p>
        <div className="flex justify-center space-x-4">
          <button className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg text-lg">
            Create New Contract
          </button>
          <button className="border border-gray-300 hover:bg-gray-100 text-gray-700 font-medium py-3 px-6 rounded-lg text-lg">
            Browse Templates
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-xl font-semibold mb-2">Create</h3>
          <p className="text-gray-600">Build smart contracts from scratch with our intuitive editor</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-xl font-semibold mb-2">Test</h3>
          <p className="text-gray-600">Run simulations and verify your contracts before deployment</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-xl font-semibold mb-2">Deploy</h3>
          <p className="text-gray-600">Deploy directly to Polygon networks with one click</p>
        </div>
      </div>

      <div className="bg-gray-50 p-8 rounded-lg">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Recent Activity</h2>
        <div className="space-y-4">
          <div className="bg-white p-4 rounded border border-gray-200">
            <div className="flex justify-between">
              <h4 className="font-medium">ERC-20 Token Contract</h4>
              <span className="text-gray-500 text-sm">2 hours ago</span>
            </div>
            <p className="text-gray-600 text-sm mt-1">Deployed successfully to Amoy testnet</p>
          </div>
          <div className="bg-white p-4 rounded border border-gray-200">
            <div className="flex justify-between">
              <h4 className="font-medium">NFT Marketplace</h4>
              <span className="text-gray-500 text-sm">1 day ago</span>
            </div>
            <p className="text-gray-600 text-sm mt-1">Test suite passed with 100% coverage</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;