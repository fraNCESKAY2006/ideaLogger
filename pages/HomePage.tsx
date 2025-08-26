import React, { useState, useEffect, useCallback } from 'react';
import { Idea } from '../types';
import { mockApi } from '../services/mockApi';
import { IdeaCard } from '../components/Idea';
import { Spinner } from '../components/UI';
import { useAuth } from '../contexts/AuthContext';

const HomePage: React.FC = () => {
    const [ideas, setIdeas] = useState<Idea[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { user } = useAuth();

    const fetchIdeas = useCallback(async () => {
        try {
            setLoading(true);
            const data = await mockApi.fetchPublicIdeas();
            setIdeas(data);
        } catch (err) {
            setError('Failed to fetch ideas.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchIdeas();
    }, [fetchIdeas]);

    const handleLike = async (ideaId: string) => {
        if (!user) {
            alert("You need to be logged in to like an idea.");
            return;
        }
        
        const userId = user.id;
        
        // This is an optimistic update for a better UX
        const originalIdeas = [...ideas];
        
        setIdeas(prevIdeas => prevIdeas.map(idea => {
            if (idea.id === ideaId) {
                const isLiked = idea.likes.some(l => l.userId === userId);
                const newLikes = isLiked 
                    ? idea.likes.filter(l => l.userId !== userId) 
                    : [...idea.likes, { id: Math.random().toString(), ideaId, userId }];
                return { ...idea, likes: newLikes };
            }
            return idea;
        }));

        try {
            await mockApi.toggleLike(ideaId, userId);
        } catch (error) {
            // Revert on error
            setIdeas(originalIdeas);
            alert('Failed to update like status.');
        }
    };


    if (loading) {
        return <div className="flex justify-center items-center h-screen"><Spinner /></div>;
    }

    if (error) {
        return <div className="text-center mt-10 text-red-500">{error}</div>;
    }

    return (
        <div className="max-w-2xl mx-auto py-8">
            {ideas.map(idea => (
                <IdeaCard key={idea.id} idea={idea} onLike={handleLike} />
            ))}
        </div>
    );
};

export default HomePage;