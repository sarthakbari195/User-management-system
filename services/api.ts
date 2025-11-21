import { User, Post } from '../types';

const BASE_URL = 'https://jsonplaceholder.typicode.com';

export const fetchUsers = async (): Promise<User[]> => {
  const response = await fetch(`${BASE_URL}/users`);
  if (!response.ok) {
    throw new Error(`Failed to fetch users: ${response.statusText}`);
  }
  
  return response.json();
};

export const fetchUserPosts = async (userId: number, signal?: AbortSignal): Promise<Post[]> => {
  const response = await fetch(`${BASE_URL}/users/${userId}/posts`, { signal });
  if (!response.ok) {
    throw new Error(`Failed to fetch posts: ${response.statusText}`);
  }
  return response.json();
};