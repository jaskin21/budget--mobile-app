// store/useAuthStore.ts
import { create } from "zustand";

type UserDetails = {
    fullname: string;
    username: string;
    bio?: string;
};

type AuthState = {
    isAuthenticated: boolean;
    user: UserDetails | null;
    signup: ( details: UserDetails ) => void;
    logout: () => void;
};

export const useAuthStore = create<AuthState>( ( set ) => ( {
    isAuthenticated: false,
    user: null,

    // fake signup - store details
    signup: ( details ) =>
        set( {
            isAuthenticated: true,
            user: details,
        } ),

    logout: () =>
        set( {
            isAuthenticated: false,
            user: null,
        } ),
} ) );