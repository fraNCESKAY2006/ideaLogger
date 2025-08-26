
import React, { useState, useEffect, useCallback } from 'react';
import { Idea } from '../types';
import { mockApi } from '../services/mockApi';
import { Spinner } from '../components/UI';
import { Link } from 'react-router-dom';

const TrendingIdeaCard = ({ idea }: { idea: Idea }) => (
    <Link to={`/idea/${idea.id}`} className="bg-secondary p-4 rounded-lg hover:bg-gray-700 transition-colors block">
        <div className="flex items-center mb-2">
            <img src={idea.author.avatarUrl} alt={idea.author.username} className="w-6 h-6 rounded-full mr-2" />
            <span className="text-sm font-semibold">{idea.author.username}</span>
        </div>
        <h3 className="font-bold truncate">{idea.title}</h3>
        <p className="text-sm text-medium mt-1 line-clamp-2">{idea.description}</p>
        <div className="mt-2 text-xs text-gray-400">
            {idea.likes.length} likes · {idea.comments.length} comments
        </div>
    </Link>
);


const ExplorePage: React.FC = () => {
    const [trendingIdeas, setTrendingIdeas] = useState<Idea[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchTrending = useCallback(async () => {
        setLoading(true);
        try {
            // Fetch all ideas and sort by popularity (likes + comments)
            const allIdeas = await mockApi.fetchPublicIdeas(1, 50); // get a larger pool
            const sortedIdeas = allIdeas.sort((a, b) => (b.likes.length + b.comments.length) - (a.likes.length + a.comments.length));
            setTrendingIdeas(sortedIdeas.slice(0, 12)); // Take top 12
        } catch (error) {
            console.error("Failed to fetch trending ideas", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTrending();
    }, [fetchTrending]);

    if (loading) return <div className="flex justify-center items-center h-screen"><Spinner /></div>;

    return (
        <div className="max-w-6xl mx-auto py-8 px-4">
            <h1 className="text-3xl font-bold mb-6 text-center">Trending Ideas</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {trendingIdeas.map(idea => (
                    <TrendingIdeaCard key={idea.id} idea={idea} />
                ))}
            </div>
        </div>
    );
};

export default ExplorePage;
