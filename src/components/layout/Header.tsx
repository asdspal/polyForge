import { useAuth } from '../../hooks/useAuth';
import { truncateAddress } from '../../utils/formatCode';

interface HeaderProps {
 isSidebarOpen: boolean;
  toggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ isSidebarOpen, toggleSidebar }) => {
  const { isReady, isAuthenticated, user, login, logout } = useAuth();

  const handleLogin = () => {
    login();
  };

  const handleLogout = () => {
    void logout();
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <button 
          onClick={toggleSidebar}
          className="text-gray-500 hover:text-gray-700 focus:outline-none"
        >
          {isSidebarOpen ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          )}
        </button>
        <div className="flex items-center">
          <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-8" /> {/* Placeholder for logo */}
          <span className="ml-2 text-xl font-bold text-gray-800">PolyForge</span>
          <span className="ml-2 px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">Beta</span>
        </div>
      </div>
      
      <div className="flex items-center space-x-4">
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 005 10a6 6 0 0012 0c0-.35-.036-.687-.101-1.016A5 5 0 0010 11z" clipRule="evenodd" />
          </svg>
          AI Assistant
        </button>
        
        {isAuthenticated ? (
          <div className="flex items-center space-x-2">
            <div className="text-sm text-gray-700 truncate max-w-xs">
              {user?.wallet?.address ? truncateAddress(user.wallet.address) : user?.email?.address || 'User'}
            </div>
            <button 
              onClick={handleLogout}
              className="text-sm bg-gray-200 hover:bg-gray-300 px-3 py-1 rounded"
              disabled={!isReady}
            >
              Sign Out
            </button>
          </div>
        ) : (
          <button 
            onClick={handleLogin}
            className="text-sm bg-gray-800 text-white px-3 py-1 rounded hover:bg-gray-700"
            disabled={!isReady}
          >
            Sign In
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;