import { create } from 'zustand';
import { User, Household } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (user: User) => void;
}

interface HouseholdState {
  selectedHousehold: Household | null;
  households: Household[];
  setSelectedHousehold: (household: Household | null) => void;
  setHouseholds: (households: Household[]) => void;
  addHousehold: (household: Household) => void;
  updateHousehold: (household: Household) => void;
  removeHousehold: (id: string) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),
  setAuth: (user, token) => {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', token);
    set({ user, token, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    set({ user: null, token: null, isAuthenticated: false });
  },
  updateUser: (user) => {
    localStorage.setItem('user', JSON.stringify(user));
    set({ user });
  },
}));

export const useHouseholdStore = create<HouseholdState>((set) => ({
  selectedHousehold: JSON.parse(localStorage.getItem('selectedHousehold') || 'null'),
  households: [],
  setSelectedHousehold: (household) => {
    if (household) {
      localStorage.setItem('selectedHousehold', JSON.stringify(household));
    } else {
      localStorage.removeItem('selectedHousehold');
    }
    set({ selectedHousehold: household });
  },
  setHouseholds: (households) => set({ households }),
  addHousehold: (household) =>
    set((state) => ({ households: [...state.households, household] })),
  updateHousehold: (household) =>
    set((state) => ({
      households: state.households.map((h) => (h._id === household._id ? household : h)),
      selectedHousehold:
        state.selectedHousehold?._id === household._id ? household : state.selectedHousehold,
    })),
  removeHousehold: (id) =>
    set((state) => ({
      households: state.households.filter((h) => h._id !== id),
      selectedHousehold: state.selectedHousehold?._id === id ? null : state.selectedHousehold,
    })),
}));
