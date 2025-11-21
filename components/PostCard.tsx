import React from 'react';
import { Post } from '../types';

interface PostCardProps {
  post: Post;
}

const PostCard: React.FC<PostCardProps> = ({ post }) => {
  return (
    <div className="bg-white rounded-lg p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-200">
      <h3 className="font-bold text-gray-800 mb-2 capitalize text-lg leading-tight">
        {post.title}
      </h3>
      <p className="text-gray-600 text-sm leading-relaxed">
        {post.body}
      </p>
    </div>
  );
};

export default PostCard;