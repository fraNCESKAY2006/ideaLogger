
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Idea, Comment as CommentType, UserProfile } from '../types';
import { mockApi } from '../services/mockApi';
import { Spinner, Tag, Button } from '../components/UI';
import { HeartIcon, ChatBubbleIcon } from '../components/Icons';
import { useAuth } from '../contexts/AuthContext';
import { Comment } from '../components/Idea';
// You might need a markdown renderer. Let's assume a simple one for now.
// In a real app, use a library like 'react-markdown'.
const MarkdownRenderer = ({ content }: { content: string }) => (
    <div className="prose prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: content.replace(/\n/g, '<br/>') }}></div>
);


const IdeaPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { user } = useAuth();
    const [idea, setIdea] = useState<Idea | null>(null);
    const [loading, setLoading] = useState(true);
    const [commentText, setCommentText] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchIdea = useCallback(async () => {
        if (!id) return;
        try {
            setLoading(true);
            const data = await mockApi.fetchIdeaById(id);
            setIdea(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchIdea();
    }, [fetchIdea]);

    const handleLike = async () => {
        if (!id || !user || !idea) return;
        const originalIdea = {...idea};

        // Optimistic update
        const isLiked = idea.likes.some(l => l.userId === user.id);
        const newLikes = isLiked 
            ? idea.likes.filter(l => l.userId !== user.id) 
            : [...idea.likes, { id: Math.random().toString(), ideaId: id, userId: user.id }];
        setIdea({...idea, likes: newLikes});

        try {
            await mockApi.toggleLike(id, user.id);
        } catch (error) {
            setIdea(originalIdea);
            alert("Failed to update like status.");
        }
    };

    const handleAddComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!id || !user || !commentText.trim()) return;

        setIsSubmitting(true);
        try {
            const newComment = await mockApi.addComment(id, commentText, user);
            setIdea(prev => prev ? { ...prev, comments: [...prev.comments, newComment] } : null);
            setCommentText('');
        } catch (error) {
            alert('Failed to add comment.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) return <div className="flex justify-center items-center h-screen"><Spinner /></div>;
    if (!idea) return <div className="text-center mt-10">Idea not found.</div>;

    const isLiked = user ? idea.likes.some(l => l.userId === user.id) : false;

    return (
        <div className="max-w-3xl mx-auto py-8 px-4">
            <div className="bg-secondary border border-gray-700 rounded-lg">
                <div className="p-6 border-b border-gray-700">
                    <div className="flex items-center mb-4">
                        <Link to={`/profile/${idea.author.id}`} className="flex items-center">
                            <img src={idea.author.avatarUrl} alt={idea.author.username} className="w-12 h-12 rounded-full mr-4" />
                            <div>
                                <p className="font-bold text-lg">{idea.author.username}</p>
                                <p className="text-sm text-medium">{new Date(idea.createdAt).toLocaleDateString()}</p>
                            </div>
                        </Link>
                    </div>
                    <h1 className="text-3xl font-bold mb-3">{idea.title}</h1>
                    <div className="flex items-center space-x-4 mb-4">
                        <span className="text-sm text-medium bg-gray-700 px-2 py-1 rounded">{idea.category}</span>
                        <div className="flex flex-wrap items-center">
                            {idea.tags.map(tag => <Tag key={tag}>#{tag}</Tag>)}
                        </div>
                    </div>
                     <div className="text-gray-300">
                        <MarkdownRenderer content={idea.description} />
                    </div>
                </div>

                <div className="p-4 flex items-center space-x-6">
                     <button onClick={handleLike} disabled={!user} className="flex items-center space-x-2 text-medium hover:text-light disabled:opacity-50 disabled:hover:text-medium">
                        <HeartIcon filled={isLiked} className={`w-6 h-6 ${isLiked ? 'text-red-500' : ''}`} />
                        <span className="font-semibold">{idea.likes.length} Likes</span>
                    </button>
                    <div className="flex items-center space-x-2 text-medium">
                        <ChatBubbleIcon />
                        <span className="font-semibold">{idea.comments.length} Comments</span>
                    </div>
                </div>

                <div className="p-6 border-t border-gray-700">
                    <h3 className="font-bold text-lg mb-4">Comments</h3>
                    <div className="space-y-4">
                        {idea.comments.map(comment => <Comment key={comment.id} comment={comment}/>)}
                    </div>
                    {user && (
                        <form onSubmit={handleAddComment} className="mt-6 flex items-start space-x-3">
                            <img src={user.avatarUrl} alt={user.username} className="w-10 h-10 rounded-full" />
                            <div className="flex-1">
                                <textarea
                                    value={commentText}
                                    onChange={e => setCommentText(e.target.value)}
                                    placeholder="Add a comment..."
                                    className="w-full bg-primary border border-gray-600 rounded-md p-2 text-light focus:ring-2 focus:ring-accent focus:border-accent"
                                    rows={2}
                                ></textarea>
                                <Button type="submit" isLoading={isSubmitting} className="mt-2">Post</Button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default IdeaPage;
