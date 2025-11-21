import React from 'react';
import { User } from '../types';

interface UserCardProps {
  user: User;
  isSelected: boolean;
  onClick: (user: User) => void;
}

const UserCard: React.FC<UserCardProps> = ({ user, isSelected, onClick }) => {
  return (
    <div
      onClick={() => onClick(user)}
      className={`p-4 mb-2 rounded-xl cursor-pointer transition-all duration-200 border ${
        isSelected
          ? 'bg-blue-50 border-blue-500 shadow-sm'
          : 'bg-white border-gray-200 hover:border-blue-300 hover:shadow-md'
      }`}
    >
      <div className="flex items-center space-x-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
            isSelected ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'
        }`}>
            {user.name.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-semibold truncate ${isSelected ? 'text-blue-900' : 'text-gray-900'}`}>
            {user.name}
          </p>
          <p className="text-xs text-gray-500 truncate">{user.email}</p>
        </div>
      </div>
    </div>
  );
};

export default UserCard;