export interface User {
  id: number;
  username: string;
  full_name: string;
  email: string;
  is_admin: boolean;
}

export interface AdminUserItem extends User {
  files_count: number;
  total_size: number;
}

export interface StoredFile {
  id: number;
  original_name: string;
  comment: string;
  size: number;
  uploaded_at: string;
  last_downloaded_at: string | null;
  public_token: string;
  share_url?: string;
}

export interface RegisterPayload {
  username: string;
  full_name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  username: string;
  password: string;
}
