export type Role = 'admin' | 'user';

export interface AppUser {
  uid: string;
  email: string;
  name: string;
  photoURL: string;
  role: Role;
}
