import React, { useState } from 'react';
import { HashRouter, Routes, Route, Navigate, useNavigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { mockApi } from './services/mockApi';

import HomePage from './pages/HomePage';
import IdeaPage from './pages/IdeaPage';
import ProfilePage from './pages/ProfilePage';
import ExplorePage from './pages/ExplorePage';
import AuthPage from './pages/AuthPage';
import SearchResultsPage from './pages/SearchResultsPage';
import Navbar from './components/Navbar';
import { Modal } from './components/UI';
import { IdeaForm } from './components/Idea';

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>; // Or a spinner
  return user ? <>{children}</> : <Navigate to="/auth" />;
};

const Layout: React.FC = () => {
    const [isCreateModalOpen, setCreateModalOpen] = useState(false);
    const { user } = useAuth();
    const navigate = useNavigate();

    const handleCreateIdea = async (ideaData: { title: string, description: string, tags: string, category: string, public: boolean }) => {
        if (!user) {
            alert("You must be logged in to create an idea.");
            return;
        }
        const ideaToCreate = {
            ...ideaData,
            tags: ideaData.tags.split(',').map(tag => tag.trim()).filter(Boolean),
            archived: false,
        };
        const newIdea = await mockApi.createIdea(ideaToCreate, user);
        navigate(`/idea/${newIdea.id}`);
    };

    return (
        <div className="min-h-screen bg-primary">
            <Navbar onNewIdeaClick={() => setCreateModalOpen(true)} />
            <main className="container mx-auto px-4">
                <Outlet />
            </main>
             <Modal isOpen={isCreateModalOpen} onClose={() => setCreateModalOpen(false)} title="Create a New Idea">
                <IdeaForm onSubmit={handleCreateIdea} onClose={() => setCreateModalOpen(false)} />
            </Modal>
        </div>
    );
};


const App = () => {
    return (
        <AuthProvider>
            <HashRouter>
               <Routes>
                    {/* Routes with Layout */}
                    <Route element={<Layout />}>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/search" element={<SearchResultsPage />} />
                        <Route path="/idea/:id" element={<IdeaPage />} />
                        <Route path="/explore" element={<ExplorePage />} />
                        <Route path="/profile/:id" element={
                            <PrivateRoute>
                                <ProfilePage />
                            </PrivateRoute>
                        }/>
                    </Route>

                    {/* Standalone Route */}
                    <Route path="/auth" element={<AuthPage />} />
                    
                    {/* Catch all */}
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </HashRouter>
        </AuthProvider>
    );
};

export default App;