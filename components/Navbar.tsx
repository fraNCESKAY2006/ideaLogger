import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { HomeIcon, CompassIcon, PlusCircleIcon, BellIcon, SearchIcon } from './Icons';
import { Notification, NotificationType } from '../types';
import { mockApi } from '../services/mockApi';

const NotificationItem = ({ notification }: { notification: Notification }) => {
  let message = '';
  let link = `/profile/${notification.actor.id}`;

  switch (notification.type) {
    case NotificationType.LIKE:
      message = `liked your idea "${notification.idea?.title}"`;
      if(notification.idea) link = `/idea/${notification.idea.id}`;
      break;
    case NotificationType.COMMENT:
      message = `commented on your idea "${notification.idea?.title}"`;
       if(notification.idea) link = `/idea/${notification.idea.id}`;
      break;
    case NotificationType.FOLLOW:
      message = `started following you.`;
      break;
    default:
      message = 'has a new notification for you.';
  }
  
  return (
    <Link to={link} className="block p-3 hover:bg-gray-700 rounded-md">
      <div className="flex items-start">
        <img src={notification.actor.avatarUrl} alt={notification.actor.username} className="w-8 h-8 rounded-full mr-3"/>
        <div>
            <p className="text-sm">
                <span className="font-bold">{notification.actor.username}</span> {message}
            </p>
            <p className="text-xs text-medium">{new Date(notification.createdAt).toLocaleString()}</p>
        </div>
      </div>
    </Link>
  );
};


const NotificationDropdown = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const unreadCount = notifications.filter(n => !n.seen).length;

  useEffect(() => {
    if (user) {
      mockApi.getNotifications(user.id).then(setNotifications);
    }
  }, [user]);

  const handleToggle = () => {
    setIsOpen(!isOpen);
    if (!isOpen && unreadCount > 0 && user) {
        mockApi.markNotificationsSeen(user.id).then(setNotifications);
    }
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!user) return null;

  return (
    <div className="relative" ref={dropdownRef}>
      <button onClick={handleToggle} className="relative text-light hover:text-accent p-2 rounded-full">
        <BellIcon />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-secondary"></span>
        )}
      </button>
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-secondary border border-gray-700 rounded-lg shadow-lg z-20">
          <div className="p-3 font-bold border-b border-gray-700">Notifications</div>
          <div className="max-h-96 overflow-y-auto">
            {notifications.length > 0 ? (
              notifications.map(n => <NotificationItem key={n.id} notification={n} />)
            ) : (
              <p className="p-4 text-center text-medium">No notifications yet.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};


const Navbar = ({ onNewIdeaClick }: { onNewIdeaClick: () => void }) => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearchSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (searchQuery.trim()) {
          navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
          setSearchQuery('');
      }
  };

  return (
    <header className="bg-secondary border-b border-gray-700 sticky top-0 z-40">
      <nav className="container mx-auto px-4 py-2 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold text-accent">
          Idea Logger
        </Link>
        <div className="flex-1 max-w-xs mx-4">
             <form onSubmit={handleSearchSubmit} className="relative">
                <input
                    type="search"
                    placeholder="Search ideas..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-primary border border-gray-600 rounded-full py-1.5 pl-10 pr-4 text-sm text-light focus:ring-2 focus:ring-accent focus:border-accent"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <SearchIcon className="w-4 h-4 text-medium" />
                </div>
            </form>
        </div>
        <div className="flex items-center space-x-4">
          {user ? (
            <>
              <Link to="/" className="text-light hover:text-accent p-2 rounded-full"><HomeIcon /></Link>
              <Link to="/explore" className="text-light hover:text-accent p-2 rounded-full"><CompassIcon /></Link>
              <button onClick={onNewIdeaClick} className="text-light hover:text-accent p-2 rounded-full"><PlusCircleIcon /></button>
              <NotificationDropdown />
              <Link to={`/profile/${user.id}`}>
                <img src={user.avatarUrl} alt={user.username} className="w-8 h-8 rounded-full ring-2 ring-accent" />
              </Link>
            </>
          ) : (
            <Link to="/auth" className="text-light font-semibold hover:text-accent">Login</Link>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;