import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Idea } from '../types';
import { mockApi } from '../services/mockApi';
import { IdeaCard } from '../components/Idea';
import { Spinner } from '../components/UI';
import { useAuth } from '../contexts/AuthContext';

const SearchResultsPage: React.FC = () => {
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q');
    
    const [ideas, setIdeas] = useState<Idea[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { user } = useAuth();

    const fetchSearchResults = useCallback(async () => {
        if (!query) {
            setIdeas([]);
            setLoading(false);
            return;
        }
        try {
            setLoading(true);
            setError(null);
            const data = await mockApi.searchPublicIdeas(query);
            setIdeas(data);
        } catch (err) {
            setError('Failed to fetch search results.');
        } finally {
            setLoading(false);
        }
    }, [query]);

    useEffect(() => {
        fetchSearchResults();
    }, [fetchSearchResults]);

    const handleLike = async (ideaId: string) => {
        if (!user) return;
        
        const originalIdeas = [...ideas];
        
        setIdeas(prevIdeas => prevIdeas.map(idea => {
            if (idea.id === ideaId) {
                const isLiked = idea.likes.some(l => l.userId === user.id);
                const newLikes = isLiked 
                    ? idea.likes.filter(l => l.userId !== user.id) 
                    : [...idea.likes, { id: Math.random().toString(), ideaId, userId: user.id }];
                return { ...idea, likes: newLikes };
            }
            return idea;
        }));

        try {
            await mockApi.toggleLike(ideaId, user.id);
        } catch (error) {
            setIdeas(originalIdeas);
            alert('Failed to update like status.');
        }
    };

    const renderContent = () => {
        if (loading) {
            return <div className="flex justify-center items-center h-64"><Spinner /></div>;
        }

        if (error) {
            return <div className="text-center mt-10 text-red-500">{error}</div>;
        }

        if (ideas.length === 0) {
            return <p className="text-center text-medium mt-10">No ideas found for "{query}".</p>
        }

        return ideas.map(idea => (
            <IdeaCard key={idea.id} idea={idea} onLike={handleLike} />
        ));
    };

    return (
        <div className="max-w-2xl mx-auto py-8">
            <h1 className="text-2xl font-bold mb-6">Search Results for "<span className="text-accent">{query}</span>"</h1>
            {renderContent()}
        </div>
    );
};

export default SearchResultsPage;