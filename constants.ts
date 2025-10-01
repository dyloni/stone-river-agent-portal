// constants.ts
import { faker } from '@faker-js/faker';
import { Agent, Admin, Customer, PolicyStatus, FuneralPackage, MedicalPackage, CashBasedAddon, Participant, RequestStatus, RequestType, AppRequest, ChatMessage, MakePaymentRequest, PaymentMethod, EditCustomerDetailsRequest, PolicyType } from './types';

// NOTE: This data is now used to SEED the firebaseService simulation, not as a direct state export.

const MOCK_AGENTS: Agent[] = [
  { id: 1, agentCode: `AG${faker.number.int({ min: 100000, max: 999999 })}`, firstName: 'Tonderai', surname: 'Moyo', type: 'agent', profilePicture: faker.image.avatarGitHub(), status: 'active', region: 'Harare', email: 'tonderai.m@stoneriver.com', phone: faker.phone.number(), address: faker.location.streetAddress(), dateOfBirth: faker.date.birthdate({ min: 25, max: 50, mode: 'age' }).toISOString().split('T')[0], assigningAdminId: 101, nationalId: `${faker.number.int({ min: 10, max: 99 })}-${faker.number.int({ min: 100000, max: 999999 })}-${faker.string.alpha(1).toUpperCase()}-${faker.number.int({ min: 10, max: 99 })}`, startDate: faker.date.past({ years: 2 }).toISOString().split('T')[0], position: 'Senior Agent', idCopyImage: faker.image.urlLoremFlickr({ category: 'abstract' }), proofOfResidenceImage: faker.image.urlLoremFlickr({ category: 'city' }) },
  { id: 2, agentCode: `AG${faker.number.int({ min: 100000, max: 999999 })}`, firstName: 'Sipho', surname: 'Ndlovu', type: 'agent', profilePicture: faker.image.avatarGitHub(), status: 'active', region: 'Harare', email: 'sipho.n@stoneriver.com', phone: faker.phone.number(), address: faker.location.streetAddress(), dateOfBirth: faker.date.birthdate({ min: 25, max: 50, mode: 'age' }).toISOString().split('T')[0], assigningAdminId: 101, nationalId: `${faker.number.int({ min: 10, max: 99 })}-${faker.number.int({ min: 100000, max: 999999 })}-${faker.string.alpha(1).toUpperCase()}-${faker.number.int({ min: 10, max: 99 })}`, startDate: faker.date.past({ years: 1 }).toISOString().split('T')[0], position: 'Field Agent' },
  { id: 3, agentCode: `AG${faker.number.int({ min: 100000, max: 999999 })}`, firstName: 'Rudo', surname: 'Chirau', type: 'agent', profilePicture: faker.image.avatarGitHub(), status: 'active', region: 'Bulawayo', email: 'rudo.c@stoneriver.com', phone: faker.phone.number(), address: faker.location.streetAddress(), dateOfBirth: faker.date.birthdate({ min: 25, max: 50, mode: 'age' }).toISOString().split('T')[0], assigningAdminId: 101, nationalId: `${faker.number.int({ min: 10, max: 99 })}-${faker.number.int({ min: 100000, max: 999999 })}-${faker.string.alpha(1).toUpperCase()}-${faker.number.int({ min: 10, max: 99 })}`, startDate: faker.date.past({ years: 3 }).toISOString().split('T')[0], position: 'Team Lead' },
  { id: 4, agentCode: `AG${faker.number.int({ min: 100000, max: 999999 })}`, firstName: 'Farai', surname: 'Gumbo', type: 'agent', profilePicture: faker.image.avatarGitHub(), status: 'inactive', region: 'Bulawayo', email: 'farai.g@stoneriver.com', phone: faker.phone.number(), address: faker.location.streetAddress(), dateOfBirth: faker.date.birthdate({ min: 25, max: 50, mode: 'age' }).toISOString().split('T')[0], assigningAdminId: 101, nationalId: `${faker.number.int({ min: 10, max: 99 })}-${faker.number.int({ min: 100000, max: 999999 })}-${faker.string.alpha(1).toUpperCase()}-${faker.number.int({ min: 10, max: 99 })}`, startDate: faker.date.past({ years: 1 }).toISOString().split('T')[0], position: 'Field Agent' },
];

const MOCK_ADMINS: Admin[] = [
  { id: 101, adminCode: `AD${faker.number.int({ min: 100000, max: 999999 })}`, firstName: 'Admin', surname: 'User', type: 'admin', profilePicture: faker.image.avatarGitHub(), email: 'admin@stoneriver.com' },
];

const SHONA_MALE_FIRST_NAMES = ['Tafadzwa', 'Tinashe', 'Takunda', 'Tapiwa', 'Tendai', 'Tanaka', 'Farai', 'Kudakwashe', 'Simba', 'Tariro'];
const SHONA_FEMALE_FIRST_NAMES = ['Rudo', 'Chipo', 'Fadzai', 'Nyasha', 'Tariro', 'Danai', 'Tendai', 'Vimbai', 'Fungai', 'Rutendo'];
const SHONA_SURNAMES = ['Moyo', 'Ndlovu', 'Gumbo', 'Sibanda', 'Ncube', 'Dube', 'Shumba', 'Mutasa', 'Chikore', 'Mhlanga', 'Chiwenga', 'Mugabe', 'Tsvangirai', 'Nkomo'];

const getRandomItem = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

// Pricing Information
export const FUNERAL_PRICING: Record<FuneralPackage, { family: number, single: number }> = {
    [FuneralPackage.CHITOMBORWIZI_LITE]: { family: 5.00, single: 2.50 },
    [FuneralPackage.CHITOMBORWIZI_BASIC]: { family: 6.00, single: 3.00 },
    [FuneralPackage.CHITOMBORWIZI_STANDARD]: { family: 8.00, single: 4.00 },
    [FuneralPackage.CHITOMBORWIZI_PREMIUM]: { family: 15.00, single: 7.50 },
    [FuneralPackage.CHITOMBORWIZI_MUSLIM_STANDARD]: { family: 5.00, single: 2.50 },
    [FuneralPackage.CHITOMBORWIZI_MUSLIM_PREMIUM]: { family: 10.00, single: 5.00 },
};
export const MEDICAL_PRICING: Record<MedicalPackage, number> = {
    [MedicalPackage.NONE]: 0,
    [MedicalPackage.PACKAGE_1_HEALTH]: 1.00,
    [MedicalPackage.ALKANE_LITE]: 7.00,
    [MedicalPackage.ALKANE]: 18.00,
};
export const CASH_BASED_ADDON_PRICING: Record<CashBasedAddon, { premium: number, payout: number }> = {
    [CashBasedAddon.NONE]: { premium: 0, payout: 0 },
    [CashBasedAddon.CB1]: { premium: 1.00, payout: 250 },
    [CashBasedAddon.CB2]: { premium: 2.00, payout: 500 },
    [CashBasedAddon.CB3]: { premium: 3.00, payout: 750 },
    [CashBasedAddon.CB4]: { premium: 4.00, payout: 1000 },
};

const generateCustomersAndRequests = (agents: Agent[]): { customers: Customer[], requests: AppRequest[] } => {
    const customers: Customer[] = [];
    const requests: AppRequest[] = [];

    for (let i = 1; i <= 100; i++) {
        const gender: 'Male' | 'Female' = getRandomItem(['Male', 'Female']);
        const firstName = gender === 'Male' ? getRandomItem(SHONA_MALE_FIRST_NAMES) : getRandomItem(SHONA_FEMALE_FIRST_NAMES);
        const surname = getRandomItem(SHONA_SURNAMES);
        const assignedAgent = getRandomItem(agents);
        const policyStartDate = faker.date.past({ years: 3 });
        const policyType = getRandomItem(Object.values(PolicyType));
        const id = `cust_${i}`;

        // Weighted selection for packages to favor minimums
        let funeralPackage: FuneralPackage;
        const standardPackages = [FuneralPackage.CHITOMBORWIZI_LITE, FuneralPackage.CHITOMBORWIZI_BASIC, FuneralPackage.CHITOMBORWIZI_STANDARD, FuneralPackage.CHITOMBORWIZI_PREMIUM];
        const hybridPackages = [FuneralPackage.CHITOMBORWIZI_MUSLIM_STANDARD, FuneralPackage.CHITOMBORWIZI_MUSLIM_PREMIUM];
        if (policyType === PolicyType.HYBRID) {
             funeralPackage = getRandomItem(hybridPackages);
        } else {
            if (Math.random() < 0.7) funeralPackage = FuneralPackage.CHITOMBORWIZI_LITE;
            else funeralPackage = getRandomItem(standardPackages);
        }

        let policyholderMedicalPackage: MedicalPackage;
        const medRand = Math.random();
        if (medRand < 0.6) policyholderMedicalPackage = MedicalPackage.NONE;
        else if (medRand < 0.9) policyholderMedicalPackage = MedicalPackage.PACKAGE_1_HEALTH;
        else policyholderMedicalPackage = getRandomItem([MedicalPackage.ALKANE_LITE, MedicalPackage.ALKANE]);

        let policyholderCashBackAddon: CashBasedAddon;
        if (Math.random() < 0.8) policyholderCashBackAddon = CashBasedAddon.NONE;
        else policyholderCashBackAddon = getRandomItem(Object.values(CashBasedAddon).filter(c => c !== CashBasedAddon.NONE));

        const policyholderMedicalPrice = MEDICAL_PRICING[policyholderMedicalPackage as MedicalPackage];
        const validDependentMedicalPackages = Object.values(MedicalPackage).filter(pkg => MEDICAL_PRICING[pkg as MedicalPackage] <= policyholderMedicalPrice);

        const policyholderCashBackPrice = CASH_BASED_ADDON_PRICING[policyholderCashBackAddon].premium;
        const validDependentCashBackAddons = Object.values(CashBasedAddon).filter(pkg => CASH_BASED_ADDON_PRICING[pkg].premium <= policyholderCashBackPrice);

        let spouseCount = 0, childCount = 0, dependentCount = 0;

        const self: Omit<Participant, 'id'> = {
            memberSuffix: '000', firstName, surname, relationship: 'Self', dateOfBirth: faker.date.birthdate({ min: 18, max: 64, mode: 'age' }).toISOString().split('T')[0],
            idNumber: `${faker.number.int({ min: 10, max: 99 })}-${faker.number.int({ min: 100000, max: 999999 })}-${faker.string.alpha(1).toUpperCase()}-${faker.number.int({ min: 10, max: 99 })}`,
            gender, branch: getRandomItem(['Harare', 'Bulawayo', 'Mutare', 'Gweru']), phone: faker.phone.number(), phone2: Math.random() > 0.5 ? faker.phone.number() : undefined,
            email: faker.internet.email({ firstName, lastName: surname }), streetAddress: faker.location.streetAddress(), town: faker.location.city(), postalAddress: `P.O. Box ${faker.number.int({ min: 100, max: 999 })}`,
            medicalPackage: policyholderMedicalPackage, cashBackAddon: policyholderCashBackAddon,
        };
        
        const participants: Omit<Participant, 'id'>[] = [self];
        
        if (Math.random() > 0.5) {
            const spouseGender = gender === 'Male' ? 'Female' : 'Male';
            participants.push({
                memberSuffix: (101 + spouseCount++).toString(), firstName: spouseGender === 'Male' ? getRandomItem(SHONA_MALE_FIRST_NAMES) : getRandomItem(SHONA_FEMALE_FIRST_NAMES), surname, relationship: 'Spouse',
                dateOfBirth: faker.date.birthdate({ min: 18, max: 64, mode: 'age' }).toISOString().split('T')[0], idNumber: `${faker.number.int({ min: 10, max: 99 })}-${faker.number.int({ min: 100000, max: 999999 })}-${faker.string.alpha(1).toUpperCase()}-${faker.number.int({ min: 10, max: 99 })}`,
                gender: spouseGender, branch: self.branch, medicalPackage: getRandomItem(validDependentMedicalPackages), cashBackAddon: getRandomItem(validDependentCashBackAddons),
            });
        }
        
        const numChildren = Math.floor(Math.random() * 5);
        for(let j=0; j < numChildren; j++) {
            const childGender: 'Male' | 'Female' = getRandomItem(['Male', 'Female']);
            participants.push({
                memberSuffix: (201 + childCount++).toString(), firstName: childGender === 'Male' ? getRandomItem(SHONA_MALE_FIRST_NAMES) : getRandomItem(SHONA_FEMALE_FIRST_NAMES), surname, relationship: 'Child',
                dateOfBirth: faker.date.birthdate({ min: 1, max: 17, mode: 'age' }).toISOString().split('T')[0], idNumber: 'N/A',
                gender: childGender, branch: self.branch, medicalPackage: getRandomItem(validDependentMedicalPackages), cashBackAddon: getRandomItem(validDependentCashBackAddons),
            });
        }
        
        const statusDistribution = [PolicyStatus.ACTIVE, PolicyStatus.ACTIVE, PolicyStatus.ACTIVE, PolicyStatus.OVERDUE, PolicyStatus.INACTIVE, PolicyStatus.CANCELLED];
        const status = getRandomItem(statusDistribution);

        // FIX: The type of customer.participants is now an array of Participant objects.
        const customer: Omit<Customer, 'id'> = {
            firstName: self.firstName, surname: self.surname, dateOfBirth: self.dateOfBirth, idNumber: self.idNumber, gender: self.gender, branch: self.branch!, phone: self.phone!, phone2: self.phone2,
            email: self.email!, streetAddress: self.streetAddress!, town: self.town!, postalAddress: self.postalAddress!, policyNumber: self.idNumber.replace(/-/g, ''),
            policyStartDate: policyStartDate.toISOString(), policyType, assignedAgentId: assignedAgent.id, status, participants: [], funeralPackage,
        };
        // FIX: The participants need to have their 'id' property added before being assigned.
        customers.push({ ...customer, id, participants: participants.map((p, idx) => ({...p, id: `p_${id}_${idx}`})) });

        const today = new Date();
        const startDate = new Date(customer.policyStartDate);
        const monthsSinceStart = (today.getFullYear() - startDate.getFullYear()) * 12 + (today.getMonth() - startDate.getMonth());
        let numPaymentsToGenerate = 0;
        if (status === PolicyStatus.ACTIVE) numPaymentsToGenerate = monthsSinceStart;
        else if (status === PolicyStatus.OVERDUE) numPaymentsToGenerate = Math.max(0, monthsSinceStart - 1);
        else if (status === PolicyStatus.INACTIVE) numPaymentsToGenerate = Math.max(0, monthsSinceStart - faker.number.int({ min: 2, max: 5 }));

        for (let k = 0; k < numPaymentsToGenerate; k++) {
            const paymentDate = new Date(startDate);
            paymentDate.setMonth(startDate.getMonth() + k);
            const paymentReq: Omit<MakePaymentRequest, 'id'> = {
                agentId: assignedAgent.id, customerId: id, requestType: RequestType.MAKE_PAYMENT, status: RequestStatus.APPROVED, createdAt: paymentDate.toISOString(),
                paymentAmount: faker.number.float({ min: 20, max: 50, fractionDigits: 2 }), paymentType: k === 0 ? 'Initial' : 'Renewal',
                paymentMethod: getRandomItem(Object.values(PaymentMethod)), paymentPeriod: paymentDate.toLocaleString('default', { month: 'long', year: 'numeric' }), receiptFilename: `REC${i}00${k}.pdf`
            };
            requests.push({ ...paymentReq, id: `req_${i}_${k}` });
        }
    }
    return { customers, requests };
};

const { customers, requests: generatedRequests } = generateCustomersAndRequests(MOCK_AGENTS);
const MOCK_CUSTOMERS: Customer[] = customers;

const MOCK_REQUESTS: AppRequest[] = [
    ...generatedRequests,
    {
        id: 'req_edit_1', agentId: 2, customerId: MOCK_CUSTOMERS[1].id, requestType: RequestType.EDIT_CUSTOMER_DETAILS, status: RequestStatus.PENDING, createdAt: new Date().toISOString(),
        oldValues: { phone: '0772987650' }, newValues: { phone: '0772987654' }
    } as EditCustomerDetailsRequest,
];

const MOCK_MESSAGES: ChatMessage[] = [
    { id: 'msg_1', senderId: 1, senderName: `${MOCK_AGENTS[0].firstName} ${MOCK_AGENTS[0].surname}`, recipientId: 'admin', text: 'Good morning, I have a new policy request that needs approval.', timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), status: 'read' },
    { id: 'msg_2', senderId: 'admin', senderName: 'Admin User', recipientId: 1, text: 'Good morning Tonderai, I will look at it shortly.', timestamp: new Date(Date.now() - 1000 * 60 * 4).toISOString(), status: 'read' },
    { id: 'msg_3', senderId: 2, senderName: `${MOCK_AGENTS[1].firstName} ${MOCK_AGENTS[1].surname}`, recipientId: 'admin', text: 'Please check request #2.', timestamp: new Date(Date.now() - 1000 * 60 * 2).toISOString(), status: 'unread' },
];

export const initialDbState = { MOCK_AGENTS, MOCK_ADMINS, MOCK_CUSTOMERS, MOCK_REQUESTS, MOCK_MESSAGES };

export const FUNERAL_PACKAGE_DETAILS: Record<FuneralPackage, { description: string, benefits: string[] }> = {
    [FuneralPackage.CHITOMBORWIZI_LITE]: { description: 'Basic funeral cover.', benefits: ['Standard coffin', 'Local transportation'] },
    [FuneralPackage.CHITOMBORWIZI_BASIC]: { description: 'Improved basic cover.', benefits: ['$500 cash payout', 'Standard coffin', 'Nationwide transportation'] },
    [FuneralPackage.CHITOMBORWIZI_STANDARD]: { description: 'Standard funeral cover with additional benefits.', benefits: ['$1000 cash payout', 'Standard coffin', 'Nationwide transportation', 'Groceries voucher'] },
    [FuneralPackage.CHITOMBORWIZI_PREMIUM]: { description: 'Comprehensive funeral cover.', benefits: ['$2000 cash payout', 'Executive coffin', 'Nationwide transportation', 'Catering services', '$200 groceries voucher'] },
    [FuneralPackage.CHITOMBORWIZI_MUSLIM_STANDARD]: { description: 'Standard cover adhering to Muslim burial rites.', benefits: ['Burial rites support', 'Local transportation'] },
    [FuneralPackage.CHITOMBORWIZI_MUSLIM_PREMIUM]: { description: 'Premium cover adhering to Muslim burial rites.', benefits: ['$1000 cash payout', 'Burial rites support', 'Nationwide transportation'] },
};
