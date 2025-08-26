import { UserProfile, Idea, Comment, Notification, NotificationType, Like, UserProfileWithStats } from '../types';

// NOTE: In a real app, never store plaintext passwords. This is for demo purposes only.
interface UserWithPassword extends UserProfile {
    password_insecure: string;
}

interface Follow {
    followerId: string;
    followingId: string;
}

const DB_KEY = 'idea_logger_db';
const SESSION_KEY = 'idea_logger_session_userid';

interface MockDB {
    users: UserWithPassword[];
    ideas: Idea[];
    notifications: Notification[];
    follows: Follow[];
}

// Initial Data for when localStorage is empty
const initialUsers: UserWithPassword[] = [
  { id: '1', username: 'alex_dev', email: 'alex@example.com', password_insecure: 'password123', avatarUrl: 'https://picsum.photos/seed/alex/100', bio: 'Frontend developer passionate about React and beautiful UIs.' },
  { id: '2', username: 'sara_designs', email: 'sara@example.com', password_insecure: 'password123', avatarUrl: 'https://picsum.photos/seed/sara/100', bio: 'UI/UX designer creating intuitive digital experiences.' },
  { id: '3', username: 'mike_p_manager', email: 'mike@example.com', password_insecure: 'password123', avatarUrl: 'https://picsum.photos/seed/mike/100', bio: 'Product Manager turning ideas into reality.' },
];

const initialIdeas: Idea[] = [
  {
    id: '101',
    title: 'AI-Powered Personal Journal',
    description: 'An intelligent journal app that analyzes your entries to provide mood tracking, pattern recognition, and positive affirmations. Uses NLP to understand context.\n\n*   Feature 1: Mood analysis\n*   Feature 2: Goal tracking',
    tags: ['ai', 'productivity', 'wellness'],
    category: 'Software',
    author: initialUsers[0],
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    public: true,
    archived: false,
    likes: [{id: 'l1', ideaId: '101', userId: '2'}, {id: 'l2', ideaId: '101', userId: '3'}],
    comments: [
      { id: 'c1', ideaId: '101', author: initialUsers[1], content: 'This sounds amazing! I would totally use this.', createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString() },
    ],
  },
  {
    id: '102',
    title: 'Community Garden Exchange Platform',
    description: 'A mobile app to connect local gardeners. Users can trade produce, share seeds, and organize community gardening events. Think "Nextdoor" but for gardening.',
    tags: ['community', 'sustainability', 'mobile'],
    category: 'Community Project',
    author: initialUsers[1],
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    public: true,
    archived: false,
    likes: [{id: 'l3', ideaId: '102', userId: '1'}],
    comments: [],
  },
  {
    id: '103',
    title: 'Gamified Coding Tutorial for Kids',
    description: 'An interactive platform that teaches programming concepts through a fantasy RPG. Kids level up by solving coding challenges.',
    tags: ['education', 'gaming', 'kids'],
    category: 'EdTech',
    author: initialUsers[0],
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    public: true,
    archived: false,
    likes: [],
    comments: [],
  },
   {
    id: '104',
    title: 'Subscription Box for Rare Teas',
    description: 'A curated monthly subscription box that delivers rare and artisanal teas from around the world directly to your door. Each box includes tasting notes and the story of the tea growers.',
    tags: ['ecommerce', 'subscription', 'food'],
    category: 'Business',
    author: initialUsers[2],
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    public: true,
    archived: false,
    likes: [{id: 'l4', ideaId: '104', userId: '1'}, {id: 'l5', ideaId: '104', userId: '2'}],
    comments: [
        { id: 'c2', ideaId: '104', author: initialUsers[0], content: 'I love tea! This is a fantastic business idea.', createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() }
    ],
  },
];

const initialNotifications: Notification[] = [
    { id: 'n1', userId: '1', type: NotificationType.COMMENT, idea: {id: '101', title: 'AI-Powered Personal Journal'}, actor: initialUsers[1], createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), seen: false },
    { id: 'n2', userId: '1', type: NotificationType.LIKE, idea: {id: '102', title: 'Community Garden Exchange Platform'}, actor: initialUsers[1], createdAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(), seen: true },
];

const getDb = (): MockDB => {
    const dbJson = localStorage.getItem(DB_KEY);
    if (dbJson) {
        const db = JSON.parse(dbJson);
        // Ensure new tables exist for backwards compatibility
        if (!db.follows) db.follows = [];
        return db;
    }
    const initialDb: MockDB = {
        users: initialUsers,
        ideas: initialIdeas,
        notifications: initialNotifications,
        follows: [
            { followerId: '1', followingId: '2' },
            { followerId: '2', followingId: '1' },
            { followerId: '3', followingId: '1' },
        ]
    };
    localStorage.setItem(DB_KEY, JSON.stringify(initialDb));
    return initialDb;
}

const saveDb = (db: MockDB) => {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
}

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

// Mock API Functions
export const mockApi = {
  async login(username: string, pass: string) {
    await delay(500);
    const db = getDb();
    const user = db.users.find(u => u.username === username);
    if (user && user.password_insecure === pass) {
        localStorage.setItem(SESSION_KEY, user.id);
        const { password_insecure, ...userProfile } = user;
        return { user: userProfile, session: { access_token: 'fake-token' } };
    }
    throw new Error('Invalid username or password');
  },
  async signup(username: string, email: string, pass: string) {
    await delay(500);
    const db = getDb();
    if (db.users.find(u => u.username === username)) throw new Error('Username already exists');
    if (db.users.find(u => u.email === email)) throw new Error('Email already in use');

    const newUser: UserWithPassword = {
      id: String(Date.now()),
      username,
      email,
      password_insecure: pass,
      avatarUrl: `https://picsum.photos/seed/${username}/100`,
      bio: 'New Idea Logger user!',
    };
    db.users.push(newUser);
    saveDb(db);
    localStorage.setItem(SESSION_KEY, newUser.id);
    const { password_insecure, ...userProfile } = newUser;
    return { user: userProfile, session: { access_token: 'fake-token' } };
  },
  async getSession() {
      await delay(100);
      const userId = localStorage.getItem(SESSION_KEY);
      if(userId) {
          const db = getDb();
          const user = db.users.find(u => u.id === userId);
          if (user) {
              const { password_insecure, ...userProfile } = user;
              return { user: userProfile, session: { access_token: 'fake-token' } };
          }
      }
      return { user: null, session: null };
  },
  async logout() {
      await delay(100);
      localStorage.removeItem(SESSION_KEY);
      return;
  },
  async fetchPublicIdeas(page: number = 1, limit: number = 10) {
    await delay(500);
    const db = getDb();
    const publicIdeas = db.ideas.filter(idea => idea.public && !idea.archived).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    const start = (page - 1) * limit;
    const end = start + limit;
    return publicIdeas.slice(start, end);
  },
  async searchPublicIdeas(query: string) {
    await delay(400);
    const db = getDb();
    const lowerCaseQuery = query.toLowerCase();
    const publicIdeas = db.ideas.filter(idea => idea.public && !idea.archived);
    
    return publicIdeas.filter(idea => 
        idea.title.toLowerCase().includes(lowerCaseQuery) ||
        idea.description.toLowerCase().includes(lowerCaseQuery) ||
        idea.tags.some(tag => tag.toLowerCase().includes(lowerCaseQuery))
    );
  },
  async fetchIdeaById(id: string) {
    await delay(300);
    const db = getDb();
    const idea = db.ideas.find(i => i.id === id);
    if (!idea) throw new Error('Idea not found');
    return idea;
  },
  async fetchUserIdeas(userId: string) {
    await delay(500);
    const db = getDb();
    return db.ideas.filter(i => i.author.id === userId);
  },
  async fetchUserProfile(userId: string, currentUserId?: string): Promise<UserProfileWithStats> {
    await delay(300);
    const db = getDb();
    const user = db.users.find(u => u.id === userId);
    if (!user) throw new Error('User not found');

    const followersCount = db.follows.filter(f => f.followingId === userId).length;
    const followingCount = db.follows.filter(f => f.followerId === userId).length;
    const isFollowedByCurrentUser = currentUserId ? db.follows.some(f => f.followerId === currentUserId && f.followingId === userId) : false;

    const { password_insecure, ...userProfile } = user;
    return { ...userProfile, followersCount, followingCount, isFollowedByCurrentUser };
  },
  async updateUserProfile(userId: string, updates: { avatarUrl: string }) {
    await delay(400);
    const db = getDb();
    const user = db.users.find(u => u.id === userId);
    if (!user) throw new Error('User not found');

    user.avatarUrl = updates.avatarUrl;

    db.ideas.forEach(idea => {
        if (idea.author.id === userId) idea.author.avatarUrl = updates.avatarUrl;
        idea.comments.forEach(comment => {
            if (comment.author.id === userId) comment.author.avatarUrl = updates.avatarUrl;
        });
    });

    db.notifications.forEach(notification => {
        if (notification.actor.id === userId) notification.actor.avatarUrl = updates.avatarUrl;
    });

    saveDb(db);
    const { password_insecure, ...userProfile } = user;
    return userProfile;
  },
  async createIdea(ideaData: Omit<Idea, 'id' | 'author' | 'createdAt' | 'likes' | 'comments'>, author: UserProfile) {
    await delay(600);
    const db = getDb();
    const newIdea: Idea = {
        ...ideaData,
        id: String(Date.now()),
        author,
        createdAt: new Date().toISOString(),
        likes: [],
        comments: [],
    };
    db.ideas.unshift(newIdea);
    saveDb(db);
    return newIdea;
  },
  async toggleLike(ideaId: string, userId: string) {
      await delay(200);
      const db = getDb();
      const idea = db.ideas.find(i => i.id === ideaId);
      if (!idea) throw new Error('Idea not found');
      
      const existingLikeIndex = idea.likes.findIndex(l => l.userId === userId);

      if (existingLikeIndex > -1) {
          idea.likes.splice(existingLikeIndex, 1);
      } else {
          idea.likes.push({ id: String(Date.now()), ideaId, userId });
          if (userId !== idea.author.id) {
            const user = db.users.find(u => u.id === userId);
            if(user) {
                 const { password_insecure, ...actor } = user;
                 db.notifications.unshift({
                    id: String(Date.now()),
                    userId: idea.author.id,
                    type: NotificationType.LIKE,
                    idea: { id: idea.id, title: idea.title },
                    actor,
                    createdAt: new Date().toISOString(),
                    seen: false
                });
            }
          }
      }
      saveDb(db);
      return idea;
  },
  async addComment(ideaId: string, content: string, author: UserProfile) {
    await delay(400);
    const db = getDb();
    const idea = db.ideas.find(i => i.id === ideaId);
    if (!idea) throw new Error('Idea not found');
    const newComment: Comment = {
      id: String(Date.now()),
      ideaId,
      author,
      content,
      createdAt: new Date().toISOString(),
    };
    idea.comments.push(newComment);

    if (author.id !== idea.author.id) {
         db.notifications.unshift({
            id: String(Date.now()),
            userId: idea.author.id,
            type: NotificationType.COMMENT,
            idea: { id: idea.id, title: idea.title },
            actor: author,
            createdAt: new Date().toISOString(),
            seen: false
        });
    }
    saveDb(db);
    return newComment;
  },
   async toggleFollow(currentUserId: string, profileUserId: string) {
    await delay(300);
    if (currentUserId === profileUserId) throw new Error("Cannot follow yourself");

    const db = getDb();
    const existingFollowIndex = db.follows.findIndex(f => f.followerId === currentUserId && f.followingId === profileUserId);

    if (existingFollowIndex > -1) {
        db.follows.splice(existingFollowIndex, 1);
    } else {
        db.follows.push({ followerId: currentUserId, followingId: profileUserId });
        const currentUser = db.users.find(u => u.id === currentUserId);
        if (currentUser) {
            const { password_insecure, ...actor } = currentUser;
            db.notifications.unshift({
                id: String(Date.now()),
                userId: profileUserId,
                type: NotificationType.FOLLOW,
                actor,
                createdAt: new Date().toISOString(),
                seen: false
            });
        }
    }
    saveDb(db);
    return { success: true };
  },
  async getNotifications(userId: string) {
      await delay(300);
      const db = getDb();
      return db.notifications.filter(n => n.userId === userId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  async markNotificationsSeen(userId: string) {
      await delay(100);
      const db = getDb();
      db.notifications.forEach(n => {
          if (n.userId === userId) {
              n.seen = true;
          }
      });
      saveDb(db);
      return db.notifications.filter(n => n.userId === userId);
  },
};