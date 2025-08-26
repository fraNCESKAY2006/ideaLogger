export interface UserProfile {
  id: string;
  username: string;
  email: string;
  avatarUrl: string;
  bio: string;
}

export interface UserProfileWithStats extends UserProfile {
  followersCount: number;
  followingCount: number;
  isFollowedByCurrentUser: boolean;
}

export interface Comment {
  id: string;
  ideaId: string;
  author: UserProfile;
  content: string;
  createdAt: string;
}

export interface Like {
  id: string;
  ideaId: string;
  userId: string;
}

export interface Idea {
  id: string;
  title: string;
  description: string;
  tags: string[];
  category: string;
  author: UserProfile;
  createdAt: string;
  public: boolean;
  archived: boolean;
  likes: Like[];
  comments: Comment[];
}

export enum NotificationType {
  LIKE = 'like',
  COMMENT = 'comment',
  FOLLOW = 'follow',
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  idea?: { id: string, title: string };
  actor: UserProfile;
  createdAt: string;
  seen: boolean;
}