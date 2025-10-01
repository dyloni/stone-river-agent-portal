// contexts/DataContext.tsx
import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Agent, Admin, Customer, AppRequest, ChatMessage, Action, RequestStatus, RequestType, PolicyStatus, Participant, MakePaymentRequest, FuneralPackage, MedicalPackage, CashBasedAddon, EditCustomerDetailsRequest, AddDependentRequestType } from '../types';
import { MOCK_AGENTS, MOCK_ADMINS, MOCK_CUSTOMERS, MOCK_REQUESTS, MOCK_MESSAGES } from '../constants';
import * as db from '../utils/db';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { initApi } from '../utils/api';

interface AppState {
  agents: Agent[];
  admins: Admin[];
  customers: Customer[];
  requests: AppRequest[];
  messages: ChatMessage[];
}

const initialState: AppState = {
  agents: MOCK_AGENTS,
  admins: MOCK_ADMINS,
  customers: MOCK_CUSTOMERS,
  requests: MOCK_REQUESTS,
  messages: MOCK_MESSAGES,
};

const dataReducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'ADD_AGENT': {
        const newAgent: Agent = {
            id: state.agents.length > 0 ? Math.max(...state.agents.map(a => a.id)) + 1 : 1,
            type: 'agent',
            status: 'inactive',
            profilePicture: '',
            ...action.payload,
        };
        return { ...state, agents: [...state.agents, newAgent] };
    }
    case 'UPDATE_AGENT_STATUS':
        return {
            ...state,
            agents: state.agents.map(agent =>
                agent.id === action.payload.agentId ? { ...agent, status: action.payload.status } : agent
            ),
        };
    case 'ADMIN_UPDATE_AGENT_DETAILS':
        return {
            ...state,
            agents: state.agents.map(agent =>
                agent.id === action.payload.agentId ? { ...agent, ...action.payload.details } : agent
            )
        };
    case 'ADD_CUSTOMER': {
        const { agentId, customerData, paymentAmount, paymentMethod, receiptFilename, receiptImage } = action.payload;
        const newCustomerId = state.customers.length > 0 ? Math.max(...state.customers.map(c => c.id)) + 1 : 1;
        
        let spouseCount = 0;
        let childCount = 0;
        let dependentCount = 0;

        const newParticipants: Participant[] = customerData.participants.map((p, index) => {
            let memberSuffix = '';
            if (p.relationship === 'Self') {
                memberSuffix = '000';
            } else if (p.relationship === 'Spouse') {
                memberSuffix = (101 + spouseCount++).toString();
            } else if (p.relationship === 'Child') {
                memberSuffix = (201 + childCount++).toString();
            } else if (p.relationship === 'Dependent') {
                memberSuffix = (301 + dependentCount++).toString();
            }

            return {
                ...p,
                id: (newCustomerId * 100) + index,
                memberSuffix,
            };
        });

        const newCustomer: Customer = {
            ...customerData,
            id: newCustomerId,
            policyNumber: customerData.idNumber.replace(/-/g, ''),
            assignedAgentId: agentId,
            status: PolicyStatus.ACTIVE,
            participants: newParticipants,
        };

        const initialPaymentRequest: MakePaymentRequest = {
            id: state.requests.length > 0 ? Math.max(...state.requests.map(r => r.id)) + 1 : 1,
            agentId: agentId,
            customerId: newCustomerId,
            requestType: RequestType.MAKE_PAYMENT,
            status: RequestStatus.APPROVED,
            createdAt: new Date().toISOString(),
            paymentAmount: paymentAmount,
            paymentType: 'Initial',
            paymentMethod: paymentMethod,
            paymentPeriod: new Date(newCustomer.policyStartDate).toLocaleString('default', { month: 'long', year: 'numeric' }),
            receiptFilename: receiptFilename,
            receiptImage: receiptImage
        };

        return {
            ...state,
            customers: [...state.customers, newCustomer],
            requests: [...state.requests, initialPaymentRequest],
        };
    }
    case 'BULK_ADD_CUSTOMERS': {
        const maxId = state.customers.length > 0 ? Math.max(...state.customers.map(c => c.id)) : 0;
        const newCustomers: Customer[] = action.payload.map((newCustomerData, index) => {
            const newId = maxId + index + 1;
            const selfParticipant: Participant = {
                id: newId * 100 + 1,
                memberSuffix: '000',
                relationship: 'Self',
                firstName: newCustomerData.firstName,
                surname: newCustomerData.surname,
                dateOfBirth: newCustomerData.dateOfBirth,
                idNumber: newCustomerData.idNumber,
                gender: newCustomerData.gender,
                branch: '',
                phone: newCustomerData.phone,
                email: newCustomerData.email,
                streetAddress: newCustomerData.streetAddress,
                town: newCustomerData.town,
                postalAddress: newCustomerData.postalAddress,
                medicalPackage: MedicalPackage.NONE,
            };

            return {
                ...newCustomerData,
                id: newId,
                branch: '', // Default branch for imported
                policyNumber: newCustomerData.idNumber.replace(/-/g, ''),
                policyStartDate: new Date().toISOString(),
                status: PolicyStatus.ACTIVE,
                participants: [selfParticipant],
                funeralPackage: FuneralPackage.CHITOMBORWIZI_LITE,
                cashBackAddon: CashBasedAddon.NONE,
            };
        });

        return { ...state, customers: [...state.customers, ...newCustomers] };
    }
     case 'REASSIGN_CUSTOMERS': {
        const { fromAgentId, toAgentId } = action.payload;
        return {
            ...state,
            customers: state.customers.map(c =>
                c.assignedAgentId === fromAgentId ? { ...c, assignedAgentId: toAgentId } : c
            ),
        };
    }
    case 'ADD_REQUEST': {
        const newRequest = {
            id: state.requests.length > 0 ? Math.max(...state.requests.map(r => r.id)) + 1 : 1,
            status: RequestStatus.PENDING,
            createdAt: new Date().toISOString(),
            ...action.payload,
        } as AppRequest;
        return { ...state, requests: [...state.requests, newRequest] };
    }
    case 'UPDATE_REQUEST': {
        const { requestId, newStatus, adminNotes } = action.payload;
        const requests = state.requests.map(req =>
            req.id === requestId ? { ...req, status: newStatus, adminNotes } : req
        );
        let customers = state.customers;

        const requestToUpdate = state.requests.find(r => r.id === requestId);
        if (requestToUpdate?.requestType === RequestType.EDIT_CUSTOMER_DETAILS && newStatus === RequestStatus.APPROVED) {
            const editReq = requestToUpdate as EditCustomerDetailsRequest;
            customers = state.customers.map(c =>
                c.id === editReq.customerId ? { ...c, ...editReq.newValues } : c
            );
        }
         if (requestToUpdate?.requestType === RequestType.ADD_DEPENDENT && newStatus === RequestStatus.APPROVED) {
            const addDepReq = requestToUpdate as AddDependentRequestType;
            customers = state.customers.map(c => {
                if(c.id === addDepReq.customerId) {
                    const { relationship } = addDepReq.dependentData;
                    const existingCount = c.participants.filter(p => p.relationship === relationship).length;
                    
                    let baseSuffix = 0;
                    if (relationship === 'Spouse') baseSuffix = 101;
                    else if (relationship === 'Child') baseSuffix = 201;
                    else if (relationship === 'Dependent') baseSuffix = 301;

                    const newParticipant: Participant = {
                        ...addDepReq.dependentData,
                        id: (c.id * 100) + c.participants.length + 1,
                        memberSuffix: (baseSuffix + existingCount).toString(),
                    };
                    return {...c, participants: [...c.participants, newParticipant]};
                }
                return c;
            });
        }

        return { ...state, requests, customers };
    }
    case 'SEND_MESSAGE': {
      const newMessage: ChatMessage = {
        id: state.messages.length > 0 ? Math.max(...state.messages.map(m => m.id)) + 1 : 1,
        timestamp: new Date().toISOString(),
        status: 'sent',
        ...action.payload,
      };
      return { ...state, messages: [...state.messages, newMessage] };
    }
    case 'MARK_MESSAGES_AS_READ': {
        const { chatPartnerId, currentUserId } = action.payload;
        return {
            ...state,
            messages: state.messages.map(msg =>
                msg.senderId === chatPartnerId && msg.recipientId === currentUserId && msg.status === 'unread'
                    ? { ...msg, status: 'read' }
                    : msg
            ),
        };
    }
    case 'UPDATE_USER_PHOTO': {
        const { userId, userType, photo } = action.payload;
        if (userType === 'agent') {
            return {
                ...state,
                agents: state.agents.map(a => a.id === userId ? { ...a, profilePicture: photo } : a)
            };
        } else {
            return {
                ...state,
                admins: state.admins.map(a => a.id === userId ? { ...a, profilePicture: photo } : a)
            };
        }
    }
    case 'UPDATE_USER_DETAILS': {
        const { userId, userType, firstName, surname } = action.payload;
        if (userType === 'agent') {
            return {
                ...state,
                agents: state.agents.map(a => a.id === userId ? { ...a, firstName, surname } : a)
            };
        } else {
            return {
                ...state,
                admins: state.admins.map(a => a.id === userId ? { ...a, firstName, surname } : a)
            };
        }
    }
    default:
      return state;
  }
};

interface DataContextType {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  dispatchWithOffline: (action: Action) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(dataReducer, initialState);
  const isOnline = useOnlineStatus();

  initApi(dispatch, () => state);

  const dispatchWithOffline = (action: Action) => {
    if (isOnline) {
      dispatch(action);
    } else {
      console.log('Offline: Queuing action', action);
      db.addToQueue(action);
    }
  };

  return (
    <DataContext.Provider value={{ state, dispatch, dispatchWithOffline }}>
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