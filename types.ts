// types.ts

// User Types
export interface BaseUser {
  id: number;
  firstName: string;
  surname: string;
  profilePicture?: string;
}

export interface Agent extends BaseUser {
  type: 'agent';
  agentCode: string;
  status: 'active' | 'inactive';
  region: string;
  email: string;
  phone: string;
  address: string;
  dateOfBirth: string;
  assigningAdminId: number;
  nationalId: string;
  startDate: string;
  position: string;
  idCopyImage?: string;
  proofOfResidenceImage?: string;
}

export interface Admin extends BaseUser {
  type: 'admin';
  adminCode: string;
  email: string;
}

// Policy & Customer Types
export enum PolicyStatus {
    ACTIVE = 'Active',
    OVERDUE = 'Overdue',
    INACTIVE = 'Inactive',
    CANCELLED = 'Cancelled',
}

export enum PolicyType {
    STANDARD = 'Standard',
    HYBRID = 'Hybrid',
}

export enum FuneralPackage {
    CHITOMBORWIZI_LITE = 'Chitomborwizi Lite',
    CHITOMBORWIZI_BASIC = 'Chitomborwizi Basic',
    CHITOMBORWIZI_STANDARD = 'Chitomborwizi Standard',
    CHITOMBORWIZI_PREMIUM = 'Chitomborwizi Premium',
    CHITOMBORWIZI_MUSLIM_STANDARD = 'Chitomborwizi Muslim Standard',
    CHITOMBORWIZI_MUSLIM_PREMIUM = 'Chitomborwizi Muslim Premium',
}

export enum MedicalPackage {
    NONE = 'None',
    PACKAGE_1_HEALTH = 'Package 1 Health',
    ALKANE_LITE = 'Alkane Lite',
    ALKANE = 'Alkane',
}

export enum CashBasedAddon {
    NONE = 'None',
    CB1 = 'CB1',
    CB2 = 'CB2',
    CB3 = 'CB3',
    CB4 = 'CB4',
}

export interface Participant {
  id: string; // Firebase keys are strings
  memberSuffix: string;
  firstName: string;
  surname: string;
  relationship: 'Self' | 'Spouse' | 'Child' | 'Dependent';
  dateOfBirth: string;
  idNumber: string;
  gender: 'Male' | 'Female';
  branch: string;
  phone?: string;
  phone2?: string;
  email?: string;
  streetAddress?: string;
  town?: string;
  postalAddress?: string;
  medicalPackage: MedicalPackage;
  cashBackAddon: CashBasedAddon;
}

export interface Customer {
  id: string; // Firebase keys are strings
  firstName: string;
  surname: string;
  dateOfBirth: string;
  idNumber: string;
  gender: 'Male' | 'Female';
  branch: string;
  phone: string;
  phone2?: string;
  email: string;
  streetAddress: string;
  town: string;
  postalAddress: string;
  policyNumber: string;
  policyStartDate: string;
  policyType: PolicyType;
  assignedAgentId: number;
  status: PolicyStatus;
  // FIX: Changed participants from an object to an array of Participant objects.
  participants: Participant[];
  funeralPackage: FuneralPackage;
  idDocumentImage?: string;
  signatureImage?: string;
}

export interface NewCustomerImport extends Omit<Customer, 'id' | 'policyNumber' | 'policyStartDate' | 'status' | 'participants' | 'funeralPackage' | 'policyType'> {
    // This type is used for bulk import, so it will only have the core fields.
}

// Request Types
export enum RequestStatus {
    PENDING = 'Pending',
    APPROVED = 'Approved',
    REJECTED = 'Rejected',
}

export enum RequestType {
    MAKE_PAYMENT = 'Make Payment',
    EDIT_CUSTOMER_DETAILS = 'Edit Customer Details',
    ADD_DEPENDENT = 'Add Dependent',
    FILE_CLAIM = 'File Claim',
    ADJUST_POLICY = 'Adjust Policy'
}

export enum PaymentMethod {
    ECOCASH = 'Ecocash',
    ONEMONEY = 'OneMoney',
    CASH = 'Cash',
    BANK_TRANSFER = 'Bank Transfer',
}

export interface BaseRequest {
    id: string; // Firebase keys are strings
    agentId: number;
    status: RequestStatus;
    createdAt: string;
    adminNotes?: string;
}

export interface MakePaymentRequest extends BaseRequest {
    requestType: RequestType.MAKE_PAYMENT;
    customerId: string;
    paymentAmount: number;
    paymentType: 'Initial' | 'Renewal';
    paymentMethod: PaymentMethod;
    paymentPeriod: string;
    receiptFilename: string;
    receiptImage?: string;
}

export interface EditCustomerDetailsRequest extends BaseRequest {
    requestType: RequestType.EDIT_CUSTOMER_DETAILS;
    customerId: string;
    oldValues: Partial<Customer>;
    newValues: Partial<Customer>;
}

export interface AddDependentRequestType extends BaseRequest {
    requestType: RequestType.ADD_DEPENDENT;
    customerId: string;
    dependentData: Omit<Participant, 'id' | 'memberSuffix'>;
}

export interface FileClaimRequest extends BaseRequest {
    requestType: RequestType.FILE_CLAIM;
    customerId: string;
    participantId: string;
    claimType: 'Death' | 'Medical';
    incidentDate: string;
    details: string;
}

export interface PolicyAdjustmentRequest extends BaseRequest {
    requestType: RequestType.ADJUST_POLICY;
    customerId: string;
    oldValues: {
        funeralPackage: FuneralPackage;
        // FIX: Changed participants from an object to an array.
        participants: Participant[];
    };
    newValues: {
        funeralPackage: FuneralPackage;
        // FIX: Changed participants from an object to an array.
        participants: Participant[];
    };
}


export type AppRequest = MakePaymentRequest | EditCustomerDetailsRequest | AddDependentRequestType | FileClaimRequest | PolicyAdjustmentRequest;

// Chat/Message Types
export interface ChatMessage {
    id: string; // Firebase keys are strings
    senderId: number | 'admin';
    senderName: string;
    recipientId: number | 'admin';
    text: string;
    timestamp: string;
    status: 'sent' | 'read' | 'unread';
}

// Reducer Action Types
export type AppData = {
  agents: Agent[];
  admins: Admin[];
  customers: Customer[];
  requests: AppRequest[];
  messages: ChatMessage[];
};

export type Action =
  | { type: 'SET_DATA'; payload: { path: keyof AppData, data: any } };
