import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button, Input } from '../components/UI';
import { EyeIcon, EyeOffIcon } from '../components/Icons';

const AuthPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (isLogin) {
        await login(username, password);
      } else {
        await signup(username, email, password);
      }
      navigate('/');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleForm = () => {
      setIsLogin(!isLogin);
      setError(null);
      setUsername('');
      setEmail('');
      setPassword('');
  }

  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-primary">
        <div className="max-w-md w-full p-8 bg-secondary rounded-lg shadow-lg">
          <h2 className="text-3xl font-bold text-center text-light mb-2">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="text-center text-medium mb-8">
              {isLogin ? 'Log in to continue to Idea Logger' : 'Join the community of creators'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
                <Input
                  label="Email"
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
            )}
            <Input 
              label="Username" 
              id="username" 
              type="text" 
              value={username} 
              onChange={(e) => setUsername(e.target.value)} 
              required 
            />
            <Input 
              label="Password" 
              id="password" 
              type={showPassword ? "text" : "password"}
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required
              endIcon={
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-medium hover:text-light">
                    {showPassword ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                </button>
              }
            />
            
            {error && <p className="text-red-500 text-sm">{error}</p>}
            
            <div className="h-5">
                {/* Space for forgot password link was here */}
            </div>

            <Button type="submit" className="w-full" isLoading={loading}>
              {isLogin ? 'Log In' : 'Sign Up'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-medium">
            {isLogin ? "Don't have an account?" : 'Already have an account?'}
            <button onClick={toggleForm} className="font-semibold text-accent hover:underline ml-1">
              {isLogin ? 'Sign up' : 'Log in'}
            </button>
          </p>
        </div>
      </div>
    </>
  );
};

export default AuthPage;