import React, { useState, useEffect, useRef } from 'react';
import { User, Post } from '../types';
import { fetchUsers, fetchUserPosts } from '../services/api';
import UserCard from './UserCard';
import PostCard from './PostCard';
import Spinner from './Spinner';

// Icons (Simple SVG icons to avoid external dependencies like lucide for this exercise)
const SearchIcon = () => (
  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const ChevronLeftIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
    </svg>
);

const UserManagement: React.FC = () => {
  // State Management
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Loading & Error States
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [isLoadingPosts, setIsLoadingPosts] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Mobile responsive view state
  const [showMobileDetails, setShowMobileDetails] = useState(false);

  // ---------------------------------------------------------------------------
  // Effect 1: Fetch Initial Data (Mount only)
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const initData = async () => {
      try {
        setIsLoadingUsers(true);
        const data = await fetchUsers();
        setUsers(data);
        setFilteredUsers(data); // Initial set
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
      } finally {
        setIsLoadingUsers(false);
      }
    };

    initData();
  }, []);

  // ---------------------------------------------------------------------------
  // Effect 2: Advanced Filtering with Debounce
  // Use case: Filters the user list based on search input, but waits 300ms 
  // after user stops typing to avoid unnecessary state updates on every keystroke.
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const handler = setTimeout(() => {
      if (!searchQuery.trim()) {
        setFilteredUsers(users);
      } else {
        const lowerQuery = searchQuery.toLowerCase();
        const filtered = users.filter(
          user => 
            user.name.toLowerCase().includes(lowerQuery) || 
            user.email.toLowerCase().includes(lowerQuery)
        );
        setFilteredUsers(filtered);
      }
    }, 300); // 300ms debounce

    // Cleanup function to clear timeout if dependencies change (user types again)
    return () => {
      clearTimeout(handler);
    };
  }, [searchQuery, users]);

  // ---------------------------------------------------------------------------
  // Effect 3: Fetch Posts on Selection with Cleanup (AbortController)
  // Use case: Fetches posts when a user is selected. Aborts the previous request
  // if a new user is selected quickly to prevent race conditions.
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (!selectedUser) {
      setPosts([]);
      return;
    }

    const abortController = new AbortController();
    
    const getPosts = async () => {
      setIsLoadingPosts(true);
      try {
        const userPosts = await fetchUserPosts(selectedUser.id, abortController.signal);
        setPosts(userPosts);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          console.log('Fetch aborted');
        } else {
          console.error('Error fetching posts:', err);
          // Optionally set a post-specific error here
        }
      } finally {
        // Only turn off loading if we haven't aborted (component is still mounted/active)
        if (!abortController.signal.aborted) {
          setIsLoadingPosts(false);
        }
      }
    };

    getPosts();

    // Cleanup: Abort the fetch if component unmounts or selectedUser changes
    return () => {
      abortController.abort();
    };
  }, [selectedUser]);


  // Handlers
  const handleUserSelect = (user: User) => {
    setSelectedUser(user);
    setShowMobileDetails(true);
    // Reset scroll on details view
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToMobileList = () => {
    setShowMobileDetails(false);
    // We keep the selected user in state, but hide the view
  };

  if (isLoadingUsers && users.length === 0) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <Spinner size="lg" className="mb-4" />
          <p className="text-gray-500 font-medium">Loading Users...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-red-50">
        <div className="text-center p-8 bg-white rounded-2xl shadow-xl max-w-md">
          <div className="text-red-500 mb-4">
            <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Something went wrong</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden relative">
      
      {/* Left Sidebar - User List */}
      <aside 
        className={`
          absolute inset-0 z-10 md:static md:z-0
          w-full md:w-1/3 lg:w-1/4 bg-white border-r border-gray-200 flex flex-col
          transition-transform duration-300 ease-in-out
          ${showMobileDetails ? '-translate-x-full md:translate-x-0' : 'translate-x-0'}
        `}
      >
        <div className="p-6 border-b border-gray-100 bg-white z-10">
          <h1 className="text-2xl font-bold text-gray-800 mb-1">Users</h1>
          <p className="text-sm text-gray-500 mb-4">Select a user to view details</p>
          
          <div className="relative">
            <input
              type="text"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
            />
            <div className="absolute left-3 top-3">
              <SearchIcon />
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar">
          {filteredUsers.length === 0 ? (
             <div className="text-center py-10 text-gray-400">
               <p>No users found matching "{searchQuery}"</p>
             </div>
          ) : (
            filteredUsers.map(user => (
              <UserCard
                key={user.id}
                user={user}
                isSelected={selectedUser?.id === user.id}
                onClick={handleUserSelect}
              />
            ))
          )}
        </div>
        
        <div className="p-4 border-t border-gray-100 text-xs text-center text-gray-400 bg-gray-50">
            {filteredUsers.length} users loaded
        </div>
      </aside>

      {/* Right Panel - User Details & Posts */}
      <main 
        className={`
          absolute inset-0 z-20 md:static md:z-0
          w-full md:w-2/3 lg:w-3/4 bg-gray-50 flex flex-col
          transition-transform duration-300 ease-in-out
          ${showMobileDetails ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}
        `}
      >
        {selectedUser ? (
          <div className="flex flex-col h-full">
            {/* Mobile Header */}
            <div className="md:hidden bg-white p-4 border-b border-gray-200 flex items-center shadow-sm">
                <button 
                    onClick={handleBackToMobileList}
                    className="mr-3 p-2 rounded-full hover:bg-gray-100 text-gray-600"
                >
                    <ChevronLeftIcon />
                </button>
                <h2 className="font-semibold text-gray-800">User Details</h2>
            </div>

            <div className="flex-1 overflow-y-auto p-6 md:p-10">
              <div className="max-w-4xl mx-auto space-y-8">
                
                {/* User Profile Header */}
                <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 flex flex-col md:flex-row items-start md:items-center gap-6">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold shadow-md">
                    {selectedUser.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <h2 className="text-3xl font-bold text-gray-900">{selectedUser.name}</h2>
                    <p className="text-blue-600 font-medium mb-4">@{selectedUser.username}</p>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                         <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                         {selectedUser.email}
                      </div>
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                        {selectedUser.phone}
                      </div>
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>
                        <a href={`https://${selectedUser.website}`} target="_blank" rel="noreferrer" className="hover:underline text-blue-500">
                          {selectedUser.website}
                        </a>
                      </div>
                      <div className="flex items-center gap-2">
                         <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                         {selectedUser.company.name}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Posts Section */}
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-800">Posts by {selectedUser.name}</h3>
                    <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">
                        {posts.length} Posts
                    </span>
                  </div>

                  {isLoadingPosts ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[1, 2, 3, 4].map(n => (
                            <div key={n} className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 h-40 animate-pulse">
                                <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                                <div className="h-3 bg-gray-200 rounded mb-2"></div>
                                <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                            </div>
                        ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in duration-500">
                      {posts.map(post => (
                        <PostCard key={post.id} post={post} />
                      ))}
                    </div>
                  )}
                </div>

              </div>
            </div>
          </div>
        ) : (
            // Empty State
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8 text-center">
            <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mb-6">
                <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No User Selected</h3>
            <p className="max-w-sm">Select a user from the list on the left to view their full profile, contact details, and recent posts.</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default UserManagement;