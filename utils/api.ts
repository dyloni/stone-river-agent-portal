import { Action, Agent, AppRequest, ChatMessage, Customer, RequestStatus, RequestType } from '../types';
import * as db from './db';
import { socket } from './socket';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useToast } from '../contexts/ToastContext';

let dispatch: React.Dispatch<Action> | null = null;
let getState: (() => any) | null = null;

export const initApi = (dispatcher: React.Dispatch<Action>, stateGetter: () => any) => {
    dispatch = dispatcher;
    getState = stateGetter;
};

const FAKE_LATENCY = 300;
const simulateRequest = (data?: any) => new Promise(resolve => setTimeout(() => resolve(data), FAKE_LATENCY));

async function handleAction(action: Action, eventName?: string, eventPayload?: any) {
    // For this simulation, we assume online status is checked by the component
    // and this function is called directly. A real implementation would check here.
    if (!dispatch || !getState) {
        console.error("API not initialized!");
        return Promise.reject("API not initialized");
    }

    await simulateRequest();

    // The action is dispatched to update the local state immediately
    dispatch(action);

    // After dispatch, get the newly created object from state if needed for the event
    // This is a bit of a hack for simulation; a real backend would return the new object.
    if (eventName) {
        let finalPayload = eventPayload;
        if (!finalPayload) {
            // This logic is to find the object that was just created by the reducer
            if(action.type === 'SEND_MESSAGE') {
                const messages = getState().messages;
                finalPayload = messages[messages.length -1];
            }
             if(action.type === 'ADD_AGENT') {
                const agents = getState().agents;
                finalPayload = agents[agents.length -1];
            }
            if(action.type === 'ADD_REQUEST') {
                const requests = getState().requests;
                finalPayload = requests[requests.length -1];
            }
        }
        if (finalPayload) {
            socket.emit(eventName, finalPayload);
        }
    }
}

export const sendMessage = async (payload: Omit<ChatMessage, 'id' | 'timestamp' | 'status'>) => {
    return handleAction({ type: 'SEND_MESSAGE', payload }, 'newMessage');
};

// FIX: Correctly extract the payload type from the Action union type.
export const addRequest = async (payload: Extract<Action, { type: 'ADD_REQUEST' }>['payload']) => {
    return handleAction({ type: 'ADD_REQUEST', payload }, 'newRequest');
};

export const updateRequest = async (payload: { requestId: number, newStatus: RequestStatus, adminNotes: string }) => {
    return handleAction({ type: 'UPDATE_REQUEST', payload }, 'requestUpdated', payload);
};

export const addAgent = async (payload: Omit<Agent, 'id' | 'type' | 'profilePicture' | 'status'>) => {
    return handleAction({ type: 'ADD_AGENT', payload }, 'newAgent');
}

export const updateAgentStatus = async (payload: { agentId: number; status: 'active' | 'inactive' }) => {
     return handleAction({ type: 'UPDATE_AGENT_STATUS', payload }); // No broadcast needed for this one in this simulation
}

// FIX: Expanded the Pick type to match the properties required by the ADMIN_UPDATE_AGENT_DETAILS action.
export const updateAgentDetails = async (payload: { agentId: number; details: Partial<Agent> }) => {
    return handleAction({ type: 'ADMIN_UPDATE_AGENT_DETAILS', payload });
}

export const reassignCustomers = async (payload: { fromAgentId: number; toAgentId: number }) => {
    return handleAction({ type: 'REASSIGN_CUSTOMERS', payload });
}

// FIX: Correctly extract the payload type from the Action union type.
export const addCustomer = async (payload: Extract<Action, { type: 'ADD_CUSTOMER' }>['payload']) => {
     return handleAction({ type: 'ADD_CUSTOMER', payload }); // This internally creates a customer and a payment request
}

export const updateUserPhoto = async (payload: { userId: number; userType: 'agent' | 'admin'; photo: string; }) => {
    return handleAction({ type: 'UPDATE_USER_PHOTO', payload });
}

export const updateUserDetails = async (payload: { userId: number; userType: 'agent' | 'admin'; firstName: string; surname: string; }) => {
    return handleAction({ type: 'UPDATE_USER_DETAILS', payload });
}
