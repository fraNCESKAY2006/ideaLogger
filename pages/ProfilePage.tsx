import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { UserProfileWithStats, Idea } from '../types';
import { mockApi } from '../services/mockApi';
import { useAuth } from '../contexts/AuthContext';
import { Spinner, Button } from '../components/UI';
import { Link } from 'react-router-dom';
import { CameraIcon } from '../components/Icons';

const ProfileIdeaCard = ({ idea }: { idea: Idea }) => (
    <Link to={`/idea/${idea.id}`} className="bg-secondary p-4 rounded-lg hover:bg-gray-700 transition-colors block">
        <h3 className="font-bold truncate">{idea.title}</h3>
        <p className="text-sm text-medium mt-1 line-clamp-2">{idea.description}</p>
        <div className="mt-2 text-xs text-gray-400">
            {idea.likes.length} likes · {idea.comments.length} comments
        </div>
    </Link>
);

const ProfilePage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { user: currentUser, logout, updateAvatar } = useAuth();
    const navigate = useNavigate();
    const [profile, setProfile] = useState<UserProfileWithStats | null>(null);
    const [ideas, setIdeas] = useState<Idea[]>([]);
    const [loading, setLoading] = useState(true);
    const [avatarLoading, setAvatarLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const isOwnProfile = currentUser?.id === id;

    const fetchData = useCallback(async () => {
        if (!id) return;
        setLoading(true);
        try {
            const [profileData, ideasData] = await Promise.all([
                mockApi.fetchUserProfile(id, currentUser?.id),
                mockApi.fetchUserIdeas(id)
            ]);
            setProfile(profileData);
            setIdeas(ideasData);
        } catch (error) {
            console.error("Failed to fetch profile data", error);
        } finally {
            setLoading(false);
        }
    }, [id, currentUser?.id]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // This effect is to ensure that if the user data in the context changes (e.g., avatar update),
    // it's reflected on the profile page without needing a full refetch.
    // The previous implementation had `profile` in the dependency array, causing an infinite render loop.
    // By removing it, the effect only runs when `currentUser` or `isOwnProfile` changes, breaking the loop.
    useEffect(() => {
        if (isOwnProfile && currentUser) {
            setProfile(prev => (prev ? { ...prev, ...currentUser } : null));
        }
    }, [currentUser, isOwnProfile]);


    const handleLogout = async () => {
        await logout();
        navigate('/auth');
    };
    
    const handleFollowToggle = async () => {
        if (!currentUser || !profile || isOwnProfile) return;

        const originalProfile = { ...profile };

        // Optimistic update
        setProfile(prev => {
            if (!prev) return null;
            const isFollowed = prev.isFollowedByCurrentUser;
            return {
                ...prev,
                isFollowedByCurrentUser: !isFollowed,
                followersCount: isFollowed ? prev.followersCount - 1 : prev.followersCount + 1
            };
        });

        try {
            await mockApi.toggleFollow(currentUser.id, profile.id);
        } catch (error) {
            console.error("Failed to toggle follow", error);
            setProfile(originalProfile); // Revert on error
            alert("Failed to update follow status.");
        }
    };

    const handleAvatarClick = () => {
        if (isOwnProfile && !avatarLoading) {
            fileInputRef.current?.click();
        }
    };

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            alert('Please select an image file.');
            return;
        }

        setAvatarLoading(true);
        const reader = new FileReader();
        reader.readAsDataURL(file);
        
        reader.onloadend = async () => {
            try {
                const base64String = reader.result as string;
                await updateAvatar(base64String);
            } catch (error) {
                console.error("Failed to update avatar", error);
                alert("Failed to update avatar. Please try again.");
            } finally {
                setAvatarLoading(false);
            }
        };
        
        reader.onerror = () => {
            console.error('Error reading file');
            alert('Failed to read file.');
            setAvatarLoading(false);
        };
    };

    if (loading) return <div className="flex justify-center items-center h-screen"><Spinner /></div>;
    if (!profile) return <div className="text-center mt-10">User not found.</div>;

    const displayUser = isOwnProfile && currentUser ? { ...profile, ...currentUser } : profile;

    return (
        <div className="max-w-4xl mx-auto py-8 px-4">
            <header className="grid grid-cols-3 gap-4 md:gap-8 p-4 mb-8">
                <div
                    className="col-span-1 flex justify-center items-center"
                    onClick={handleAvatarClick}
                    style={{ cursor: isOwnProfile ? 'pointer' : 'default' }}
                >
                    <div className="relative w-24 h-24 md:w-32 md:h-32 group">
                        <img src={displayUser.avatarUrl} alt={displayUser.username} className="w-full h-full rounded-full ring-4 ring-accent object-cover" />
                        {isOwnProfile && (
                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 rounded-full flex items-center justify-center transition-opacity">
                                {avatarLoading ? <Spinner /> : <CameraIcon className="w-8 h-8 text-white opacity-0 group-hover:opacity-100" />}
                            </div>
                        )}
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            className="hidden"
                            accept="image/png, image/jpeg, image/gif"
                        />
                    </div>
                </div>
                <div className="col-span-2">
                    <div className="flex items-center space-x-4 mb-4">
                        <h1 className="text-2xl md:text-3xl font-light">{displayUser.username}</h1>
                        {isOwnProfile ? (
                             <Button variant="secondary" onClick={handleLogout}>Logout</Button>
                        ) : (
                             <Button variant={displayUser.isFollowedByCurrentUser ? 'secondary' : 'primary'} onClick={handleFollowToggle}>
                                {displayUser.isFollowedByCurrentUser ? 'Following' : 'Follow'}
                            </Button>
                        )}
                    </div>
                    <div className="flex space-x-6 mb-4">
                        <span><span className="font-bold">{ideas.length}</span> ideas</span>
                        <span><span className="font-bold">{displayUser.followersCount}</span> followers</span>
                        <span><span className="font-bold">{displayUser.followingCount}</span> following</span>
                    </div>
                    <p className="text-medium">{displayUser.bio}</p>
                </div>
            </header>

            <main>
                <h2 className="text-xl font-bold border-t border-gray-700 pt-4 text-center">Ideas</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
                    {ideas.map(idea => (
                        <ProfileIdeaCard key={idea.id} idea={idea} />
                    ))}
                </div>
                {ideas.length === 0 && <p className="text-center text-medium mt-6">No ideas yet.</p>}
            </main>
        </div>
    );
};

export default ProfilePage;