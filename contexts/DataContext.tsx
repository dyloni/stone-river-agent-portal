// contexts/DataContext.tsx
import React, { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import { Agent, Admin, Customer, AppRequest, ChatMessage, Action, AppData } from '../types';
import * as firebaseService from '../utils/firebaseService';

type AppState = AppData;

const initialState: AppState = {
  agents: [],
  admins: [],
  customers: [],
  requests: [],
  messages: [],
};

const dataReducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'SET_DATA':
      return {
        ...state,
        [action.payload.path]: action.payload.data,
      };
    default:
      return state;
  }
};

interface DataContextType {
  state: AppState;
  // Dispatch is kept for potential local UI state, but data modification goes through firebaseService
  dispatch: React.Dispatch<Action>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(dataReducer, initialState);

  useEffect(() => {
    // This effect subscribes to the "real-time database"
    const listeners = [
      firebaseService.listenToData('agents', (data: Agent[]) => dispatch({ type: 'SET_DATA', payload: { path: 'agents', data } })),
      firebaseService.listenToData('admins', (data: Admin[]) => dispatch({ type: 'SET_DATA', payload: { path: 'admins', data } })),
      firebaseService.listenToData('customers', (data: Customer[]) => dispatch({ type: 'SET_DATA', payload: { path: 'customers', data } })),
      firebaseService.listenToData('requests', (data: AppRequest[]) => dispatch({ type: 'SET_DATA', payload: { path: 'requests', data } })),
      firebaseService.listenToData('messages', (data: ChatMessage[]) => dispatch({ type: 'SET_DATA', payload: { path: 'messages', data } })),
    ];

    // Cleanup listeners on unmount
    return () => {
      listeners.forEach(unsubscribe => unsubscribe());
    };
  }, []);

  return (
    <DataContext.Provider value={{ state, dispatch }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};