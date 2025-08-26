
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Idea, Comment as CommentType, UserProfile } from '../types';
import { HeartIcon, ChatBubbleIcon, MoreHorizontalIcon } from './Icons';
import { Button, Input, TextArea, Tag } from './UI';
import { useAuth } from '../contexts/AuthContext';
import { mockApi } from '../services/mockApi';

const timeAgo = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.round((now.getTime() - date.getTime()) / 1000);
  const minutes = Math.round(seconds / 60);
  const hours = Math.round(minutes / 60);
  const days = Math.round(hours / 24);

  if (seconds < 60) return `${seconds}s ago`;
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
};

interface IdeaCardProps {
  idea: Idea;
  onLike: (ideaId: string) => void;
}

export const IdeaCard: React.FC<IdeaCardProps> = ({ idea, onLike }) => {
  const { user } = useAuth();
  const isLiked = user ? idea.likes.some(like => like.userId === user.id) : false;

  return (
    <div className="bg-secondary border border-gray-700 rounded-lg overflow-hidden mb-6">
      <div className="p-4">
        <div className="flex items-center justify-between">
            <Link to={`/profile/${idea.author.id}`} className="flex items-center">
                <img src={idea.author.avatarUrl} alt={idea.author.username} className="w-10 h-10 rounded-full mr-3" />
                <div>
                    <p className="font-bold">{idea.author.username}</p>
                    <p className="text-xs text-medium">{timeAgo(idea.createdAt)}</p>
                </div>
            </Link>
            <button className="text-medium hover:text-light"><MoreHorizontalIcon /></button>
        </div>
      </div>

      <div className="px-4 pb-4">
        <Link to={`/idea/${idea.id}`}>
            <h2 className="text-xl font-bold mb-2">{idea.title}</h2>
        </Link>
        <p className="text-gray-300 whitespace-pre-wrap mb-4 line-clamp-3">{idea.description}</p>
        <div className="flex flex-wrap items-center">
            {idea.tags.map(tag => <Tag key={tag}>#{tag}</Tag>)}
        </div>
      </div>
      
      <div className="border-t border-gray-700 px-4 py-2 flex items-center space-x-4">
          <button onClick={() => onLike(idea.id)} disabled={!user} className="flex items-center space-x-1 text-medium hover:text-light disabled:opacity-50 disabled:hover:text-medium">
              <HeartIcon filled={isLiked} className={`w-6 h-6 ${isLiked ? 'text-red-500' : ''}`} />
              <span>{idea.likes.length}</span>
          </button>
          <Link to={`/idea/${idea.id}`} className="flex items-center space-x-1 text-medium hover:text-light">
              <ChatBubbleIcon />
              <span>{idea.comments.length}</span>
          </Link>
      </div>
    </div>
  );
};

interface CommentProps {
    comment: CommentType;
}
export const Comment: React.FC<CommentProps> = ({comment}) => (
    <div className="flex items-start space-x-3 py-3">
        <img src={comment.author.avatarUrl} alt={comment.author.username} className="w-8 h-8 rounded-full" />
        <div className="flex-1">
            <p><span className="font-bold">{comment.author.username}</span> <span className="text-gray-400">{comment.content}</span></p>
            <p className="text-xs text-medium mt-1">{timeAgo(comment.createdAt)}</p>
        </div>
    </div>
);


interface IdeaFormProps {
    onSubmit: (idea: { title: string, description: string, tags: string, category: string, public: boolean }) => Promise<void>;
    initialData?: { title: string, description: string, tags: string, category: string, public: boolean };
    onClose: () => void;
}

export const IdeaForm: React.FC<IdeaFormProps> = ({ onSubmit, initialData, onClose }) => {
    const [title, setTitle] = useState(initialData?.title || '');
    const [description, setDescription] = useState(initialData?.description || '');
    const [tags, setTags] = useState(initialData?.tags || '');
    const [category, setCategory] = useState(initialData?.category || '');
    const [isPublic, setIsPublic] = useState(initialData?.public ?? true);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        await onSubmit({ title, description, tags, category, public: isPublic });
        setIsLoading(false);
        onClose();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Title" id="title" value={title} onChange={e => setTitle(e.target.value)} required />
            <TextArea label="Description (Markdown supported)" id="description" value={description} onChange={e => setDescription(e.target.value)} rows={5} required />
            <Input label="Tags (comma-separated)" id="tags" value={tags} onChange={e => setTags(e.target.value)} placeholder="e.g. ai,productivity,wellness" />
            <Input label="Category" id="category" value={category} onChange={e => setCategory(e.target.value)} required />
            <div className="flex items-center">
                <input type="checkbox" id="isPublic" checked={isPublic} onChange={e => setIsPublic(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-accent focus:ring-accent" />
                <label htmlFor="isPublic" className="ml-2 block text-sm text-light">Make this idea public</label>
            </div>
            <div className="flex justify-end space-x-2">
                <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                <Button type="submit" variant="primary" isLoading={isLoading}>Save Idea</Button>
            </div>
        </form>
    );
}
