// utils/firebaseService.ts
// This file SIMULATES a Firebase backend for demonstration purposes.
// It uses an in-memory object as the "database" and mimics the async nature of Firebase.

import { initialDbState } from '../constants';
// FIX: Added missing imports
import { Agent, Admin, Customer, AppRequest, ChatMessage, RequestStatus, PolicyStatus, Participant, RequestType, MakePaymentRequest, AddDependentRequestType, EditCustomerDetailsRequest, PolicyAdjustmentRequest, PaymentMethod, MedicalPackage, CashBasedAddon, PolicyType, FuneralPackage } from '../types';
import { faker } from '@faker-js/faker';

// --- In-memory Database ---
let db = {
    agents: initialDbState.MOCK_AGENTS.reduce((acc, agent) => ({ ...acc, [agent.id]: agent }), {} as { [key: number]: Agent }),
    admins: initialDbState.MOCK_ADMINS.reduce((acc, admin) => ({ ...acc, [admin.id]: admin }), {} as { [key: number]: Admin }),
    // FIX: Updated to handle participants as an array directly.
    customers: initialDbState.MOCK_CUSTOMERS.reduce((acc, customer) => {
        return ({ ...acc, [customer.id]: customer });
    }, {} as { [key: string]: Customer }),
    requests: initialDbState.MOCK_REQUESTS.reduce((acc, req) => ({ ...acc, [req.id]: req }), {} as { [key: string]: AppRequest }),
    messages: initialDbState.MOCK_MESSAGES.reduce((acc, msg) => ({ ...acc, [msg.id]: msg }), {} as { [key: string]: ChatMessage }),
};

type DbShape = typeof db;

let currentUser: Agent | Admin | null = null;
const FAKE_LATENCY = 300;

// --- Listeners for real-time updates ---
const listeners: { [key: string]: ((data: any) => void)[] } = {};

const notifyListeners = (path: keyof DbShape) => {
    if (listeners[path]) {
        const dataAsArray = Object.values(db[path]);
        listeners[path].forEach(callback => callback(dataAsArray));
    }
};

// --- Helper Functions ---
const simulateRequest = (data?: any) => new Promise(resolve => setTimeout(() => resolve(data), FAKE_LATENCY));
const generateId = () => `id_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// --- Public API ---

// AUTHENTICATION
export const onAuthStateChanged = (callback: (user: Agent | Admin | null) => void): (() => void) => {
    // This is a simplified listener. In real Firebase, this is a powerful real-time listener.
    const interval = setInterval(() => {
       // In a real app, you wouldn't poll like this. Firebase SDK handles it.
       // This just ensures the UI updates if `currentUser` changes.
       callback(currentUser);
    }, 1000);
    callback(currentUser);
    return () => clearInterval(interval);
};

export const signInWithEmailAndPassword = async (email: string, password: string): Promise<void> => {
    await simulateRequest();
    if (password !== 'password123') { // Simple password check for demo
        throw new Error("Invalid password.");
    }

    // FIX: Explicitly cast the result of Object.values to the correct type.
    const allUsers: (Agent | Admin)[] = [...Object.values(db.agents) as Agent[], ...Object.values(db.admins) as Admin[]];
    const user = allUsers.find(u => u.email === email);

    if (!user) {
        throw new Error("User not found.");
    }
    
    if (user.type === 'agent' && user.status === 'inactive') {
        throw new Error("Your account is inactive. Please contact an administrator.");
    }
    
    currentUser = user;
    // Real Firebase would trigger onAuthStateChanged. We'll rely on the polling for the simulation.
    return;
};

export const signOut = async (): Promise<void> => {
    await simulateRequest();
    currentUser = null;
    window.location.reload();
};

export const updatePassword = async (newPassword: string): Promise<void> => {
    await simulateRequest();
    console.log("Password updated successfully (simulation).");
    return;
};

// REAL-TIME DATA
export const listenToData = (path: keyof DbShape, callback: (data: any) => void): (() => void) => {
    if (!listeners[path]) listeners[path] = [];
    listeners[path].push(callback);
    
    callback(Object.values(db[path]));

    return () => {
        listeners[path] = listeners[path].filter(l => l !== callback);
    };
};

// --- WRITE OPERATIONS ---

// Agents
// FIX: Corrected the type of agentData to match what is passed from the modal.
export const createAgent = async (agentData: Omit<Agent, 'id' | 'type' | 'profilePicture' | 'status' | 'assigningAdminId' | 'idCopyImage' | 'proofOfResidenceImage'>, assigningAdminId: number, idCopyImage?: string, proofOfResidenceImage?: string) => {
    await simulateRequest();
    const newId = Math.max(...(Object.values(db.agents) as Agent[]).map(a => a.id), 0) + 1;
    const newAgent: Agent = {
        ...agentData,
        id: newId,
        type: 'agent',
        status: 'inactive',
        profilePicture: '',
        assigningAdminId,
        idCopyImage,
        proofOfResidenceImage,
        agentCode: `AG${faker.number.int({ min: 100000, max: 999999 })}`
    };
    db.agents[newId] = newAgent;
    notifyListeners('agents');
    return newAgent;
};

export const updateAgentStatus = async (agentId: number, status: 'active' | 'inactive') => {
    await simulateRequest();
    if (db.agents[agentId]) {
        db.agents[agentId].status = status;
        notifyListeners('agents');
    }
};

export const updateAgentDetails = async (agentId: number, details: Partial<Agent>) => {
     await simulateRequest();
     if (db.agents[agentId]) {
        db.agents[agentId] = { ...db.agents[agentId], ...details };
        notifyListeners('agents');
    }
};

// Customers
export const reassignCustomers = async (fromAgentId: number, toAgentId: number) => {
    await simulateRequest();
    // FIX: Explicitly cast the result of Object.values to Customer[].
    (Object.values(db.customers) as Customer[]).forEach(customer => {
        if (customer.assignedAgentId === fromAgentId) {
            db.customers[customer.id].assignedAgentId = toAgentId;
        }
    });
    notifyListeners('customers');
};

export const createCustomer = async (payload: { agentId: number, customerData: any, participants: Omit<Participant, 'id' | 'memberSuffix'>[], paymentAmount: number, paymentMethod: PaymentMethod, receiptImage?: string }) => {
    await simulateRequest();
    const { agentId, customerData, participants, paymentAmount, paymentMethod, receiptImage } = payload;
    const newCustomerId = generateId();

    const selfParticipantData = { ...customerData, relationship: 'Self' as const };
    const allParticipantsData = [selfParticipantData, ...participants];
    const newParticipants: Participant[] = [];

    let spouseCount = 0, childCount = 0, dependentCount = 0;
    allParticipantsData.forEach(p => {
        const pId = generateId();
        let memberSuffix = '';
        if (p.relationship === 'Self') memberSuffix = '000';
        else if (p.relationship === 'Spouse') memberSuffix = (101 + spouseCount++).toString();
        else if (p.relationship === 'Child') memberSuffix = (201 + childCount++).toString();
        else if (p.relationship === 'Dependent') memberSuffix = (301 + dependentCount++).toString();
        newParticipants.push({ ...p, id: pId, memberSuffix });
    });

    const newCustomer: Customer = {
        ...customerData,
        id: newCustomerId,
        policyNumber: customerData.idNumber.replace(/-/g, ''),
        assignedAgentId: agentId,
        status: PolicyStatus.ACTIVE,
        participants: newParticipants,
    };
    db.customers[newCustomerId] = newCustomer;
    notifyListeners('customers');

    const initialPaymentRequest: Omit<MakePaymentRequest, 'id'> = {
        agentId, customerId: newCustomerId, requestType: RequestType.MAKE_PAYMENT,
        status: RequestStatus.APPROVED, createdAt: new Date().toISOString(),
        paymentAmount, paymentType: 'Initial', paymentMethod,
        paymentPeriod: new Date(newCustomer.policyStartDate).toLocaleString('default', { month: 'long', year: 'numeric' }),
        receiptFilename: 'Initial Payment', receiptImage
    };
    const reqId = generateId();
    db.requests[reqId] = { ...initialPaymentRequest, id: reqId };
    notifyListeners('requests');
};

export const bulkAddCustomers = async (data: any[], assignedAgentId: number) => {
    await simulateRequest();
    data.forEach(row => {
        const newId = generateId();
        const selfParticipantId = generateId();
        const selfParticipant: Participant = {
            id: selfParticipantId, memberSuffix: '000', relationship: 'Self', ...row,
            medicalPackage: MedicalPackage.NONE, cashBackAddon: CashBasedAddon.NONE
        };
        const newCustomer: Customer = {
            ...row, id: newId, assignedAgentId, branch: '',
            policyNumber: String(row.idNumber).replace(/-/g, ''),
            policyStartDate: new Date().toISOString(), policyType: PolicyType.STANDARD, status: PolicyStatus.ACTIVE,
            participants: [selfParticipant],
            funeralPackage: FuneralPackage.CHITOMBORWIZI_LITE,
        };
        db.customers[newId] = newCustomer;
    });
    notifyListeners('customers');
};

// Requests
export const addRequest = async (payload: Omit<AppRequest, 'id' | 'status' | 'createdAt' | 'adminNotes'>) => {
    await simulateRequest();
    const newId = generateId();
    const newRequest = { ...payload, id: newId, status: RequestStatus.PENDING, createdAt: new Date().toISOString() } as AppRequest;
    db.requests[newId] = newRequest;
    notifyListeners('requests');
};

export const updateRequest = async (requestId: string, newStatus: RequestStatus, adminNotes: string) => {
    await simulateRequest();
    const requestToUpdate = db.requests[requestId];
    if (requestToUpdate) {
        requestToUpdate.status = newStatus;
        requestToUpdate.adminNotes = adminNotes;
        if (newStatus === RequestStatus.APPROVED) {
            // Apply changes for approved requests
            switch(requestToUpdate.requestType) {
                 case RequestType.ADD_DEPENDENT: {
                    const req = requestToUpdate as AddDependentRequestType;
                    const customer = db.customers[req.customerId];
                    if (customer) {
                        const { relationship } = req.dependentData;
                        const existingCount = customer.participants.filter(p => p.relationship === relationship).length;
                        let baseSuffix = 0;
                        if (relationship === 'Spouse') baseSuffix = 101;
                        else if (relationship === 'Child') baseSuffix = 201;
                        else if (relationship === 'Dependent') baseSuffix = 301;
                        const newParticipant: Participant = { ...req.dependentData, id: generateId(), memberSuffix: (baseSuffix + existingCount).toString() };
                        // FIX: Push to the participants array.
                        customer.participants.push(newParticipant);
                        notifyListeners('customers');
                    }
                    break;
                }
                case RequestType.EDIT_CUSTOMER_DETAILS: {
                    const req = requestToUpdate as EditCustomerDetailsRequest;
                    if(db.customers[req.customerId]) {
                        db.customers[req.customerId] = { ...db.customers[req.customerId], ...req.newValues };
                        notifyListeners('customers');
                    }
                    break;
                }
                 case RequestType.ADJUST_POLICY: {
                    const req = requestToUpdate as PolicyAdjustmentRequest;
                    if(db.customers[req.customerId]) {
                        db.customers[req.customerId].funeralPackage = req.newValues.funeralPackage;
                        // FIX: newValues.participants is now an array.
                        db.customers[req.customerId].participants = req.newValues.participants;
                        notifyListeners('customers');
                    }
                    break;
                }
            }
        }
        notifyListeners('requests');
    }
};

// Users
export const updateUserPhoto = async (userId: number, userType: 'agent' | 'admin', photo: string) => {
    await simulateRequest();
    const userDb = userType === 'agent' ? db.agents : db.admins;
    if(userDb[userId]) {
        userDb[userId].profilePicture = photo;
        notifyListeners(userType === 'agent' ? 'agents' : 'admins');
    }
};

export const updateUserDetails = async (userId: number, userType: 'agent' | 'admin', firstName: string, surname: string) => {
    await simulateRequest();
    const userDb = userType === 'agent' ? db.agents : db.admins;
     if(userDb[userId]) {
        userDb[userId].firstName = firstName;
        userDb[userId].surname = surname;
        notifyListeners(userType === 'agent' ? 'agents' : 'admins');
    }
};

// Messages
export const sendMessage = async (payload: Omit<ChatMessage, 'id' | 'timestamp' | 'status'>) => {
    await simulateRequest();
    const newId = generateId();
    const newMessage: ChatMessage = { ...payload, id: newId, timestamp: new Date().toISOString(), status: 'sent' };
    db.messages[newId] = newMessage;
    notifyListeners('messages');
};

export const markMessagesAsRead = async (chatPartnerId: number | 'admin', currentUserId: number | 'admin') => {
    await simulateRequest();
    // FIX: Explicitly cast the result of Object.values to ChatMessage[].
    (Object.values(db.messages) as ChatMessage[]).forEach(msg => {
        if(msg.senderId === chatPartnerId && msg.recipientId === currentUserId && msg.status === 'unread') {
            msg.status = 'read';
        }
    });
    notifyListeners('messages');
};
