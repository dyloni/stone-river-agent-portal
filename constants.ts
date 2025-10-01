// constants.ts
import { faker } from '@faker-js/faker';
import { Agent, Admin, Customer, PolicyStatus, FuneralPackage, MedicalPackage, CashBasedAddon, Participant, RequestStatus, RequestType, AppRequest, ChatMessage, MakePaymentRequest, PaymentMethod, EditCustomerDetailsRequest } from './types';

export const MOCK_AGENTS: Agent[] = [
  { id: 1, agentCode: `AG${faker.number.int({ min: 100000, max: 999999 })}`, firstName: 'Tonderai', surname: 'Moyo', type: 'agent', profilePicture: faker.image.avatarGitHub(), status: 'active', region: 'Harare', email: 'tonderai.m@stoneriver.com', phone: faker.phone.number(), address: faker.location.streetAddress(), dateOfBirth: faker.date.birthdate({ min: 25, max: 50, mode: 'age' }).toISOString().split('T')[0], assigningAdminId: 101, nationalId: `${faker.number.int({ min: 10, max: 99 })}-${faker.number.int({ min: 100000, max: 999999 })}-${faker.string.alpha(1).toUpperCase()}-${faker.number.int({ min: 10, max: 99 })}`, startDate: faker.date.past({ years: 2 }).toISOString().split('T')[0], position: 'Senior Agent', idCopyImage: faker.image.urlLoremFlickr({ category: 'abstract' }), proofOfResidenceImage: faker.image.urlLoremFlickr({ category: 'city' }) },
  { id: 2, agentCode: `AG${faker.number.int({ min: 100000, max: 999999 })}`, firstName: 'Sipho', surname: 'Ndlovu', type: 'agent', profilePicture: faker.image.avatarGitHub(), status: 'active', region: 'Harare', email: 'sipho.n@stoneriver.com', phone: faker.phone.number(), address: faker.location.streetAddress(), dateOfBirth: faker.date.birthdate({ min: 25, max: 50, mode: 'age' }).toISOString().split('T')[0], assigningAdminId: 101, nationalId: `${faker.number.int({ min: 10, max: 99 })}-${faker.number.int({ min: 100000, max: 999999 })}-${faker.string.alpha(1).toUpperCase()}-${faker.number.int({ min: 10, max: 99 })}`, startDate: faker.date.past({ years: 1 }).toISOString().split('T')[0], position: 'Field Agent' },
  { id: 3, agentCode: `AG${faker.number.int({ min: 100000, max: 999999 })}`, firstName: 'Rudo', surname: 'Chirau', type: 'agent', profilePicture: faker.image.avatarGitHub(), status: 'active', region: 'Bulawayo', email: 'rudo.c@stoneriver.com', phone: faker.phone.number(), address: faker.location.streetAddress(), dateOfBirth: faker.date.birthdate({ min: 25, max: 50, mode: 'age' }).toISOString().split('T')[0], assigningAdminId: 101, nationalId: `${faker.number.int({ min: 10, max: 99 })}-${faker.number.int({ min: 100000, max: 999999 })}-${faker.string.alpha(1).toUpperCase()}-${faker.number.int({ min: 10, max: 99 })}`, startDate: faker.date.past({ years: 3 }).toISOString().split('T')[0], position: 'Team Lead' },
  { id: 4, agentCode: `AG${faker.number.int({ min: 100000, max: 999999 })}`, firstName: 'Farai', surname: 'Gumbo', type: 'agent', profilePicture: faker.image.avatarGitHub(), status: 'inactive', region: 'Bulawayo', email: 'farai.g@stoneriver.com', phone: faker.phone.number(), address: faker.location.streetAddress(), dateOfBirth: faker.date.birthdate({ min: 25, max: 50, mode: 'age' }).toISOString().split('T')[0], assigningAdminId: 101, nationalId: `${faker.number.int({ min: 10, max: 99 })}-${faker.number.int({ min: 100000, max: 999999 })}-${faker.string.alpha(1).toUpperCase()}-${faker.number.int({ min: 10, max: 99 })}`, startDate: faker.date.past({ years: 1 }).toISOString().split('T')[0], position: 'Field Agent' },
];

export const MOCK_ADMINS: Admin[] = [
  { id: 101, adminCode: `AD${faker.number.int({ min: 100000, max: 999999 })}`, firstName: 'Admin', surname: 'User', type: 'admin', profilePicture: faker.image.avatarGitHub() },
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
    [MedicalPackage.ZIMHEALTH]: 1.00,
    [MedicalPackage.FAMILY_LIFE]: 7.00,
    [MedicalPackage.ALKAANE]: 18.00,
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

        // Weighted selection for packages to favor minimums
        let funeralPackage: FuneralPackage;
        if (Math.random() < 0.7) { // 70% chance for the cheapest
            funeralPackage = FuneralPackage.CHITOMBORWIZI_LITE;
        } else {
            funeralPackage = getRandomItem(Object.values(FuneralPackage));
        }

        let policyholderMedicalPackage: MedicalPackage;
        const medRand = Math.random();
        if (medRand < 0.6) { // 60% chance for None
            policyholderMedicalPackage = MedicalPackage.NONE;
        } else if (medRand < 0.9) { // 30% chance for cheapest
            policyholderMedicalPackage = MedicalPackage.ZIMHEALTH;
        } else { // 10% for others
            policyholderMedicalPackage = getRandomItem([MedicalPackage.FAMILY_LIFE, MedicalPackage.ALKAANE]);
        }

        let cashBackAddon: CashBasedAddon;
        if (Math.random() < 0.8) { // 80% chance for None
            cashBackAddon = CashBasedAddon.NONE;
        } else {
            cashBackAddon = getRandomItem(Object.values(CashBasedAddon).filter(c => c !== CashBasedAddon.NONE));
        }

        const policyholderMedicalPrice = MEDICAL_PRICING[policyholderMedicalPackage as MedicalPackage];
        const validDependentMedicalPackages = Object.values(MedicalPackage).filter(pkg => MEDICAL_PRICING[pkg as MedicalPackage] <= policyholderMedicalPrice);

        let spouseCount = 0;
        let childCount = 0;
        let dependentCount = 0;

        const self: Participant = {
            id: i * 100 + 1,
            memberSuffix: '000',
            firstName,
            surname,
            relationship: 'Self',
            dateOfBirth: faker.date.birthdate({ min: 18, max: 64, mode: 'age' }).toISOString().split('T')[0],
            idNumber: `${faker.number.int({ min: 10, max: 99 })}-${faker.number.int({ min: 100000, max: 999999 })}-${faker.string.alpha(1).toUpperCase()}-${faker.number.int({ min: 10, max: 99 })}`,
            gender,
            branch: getRandomItem(['Harare', 'Bulawayo', 'Mutare', 'Gweru']),
            phone: faker.phone.number(),
            phone2: Math.random() > 0.5 ? faker.phone.number() : undefined,
            email: faker.internet.email({ firstName, lastName: surname }),
            streetAddress: faker.location.streetAddress(),
            town: faker.location.city(),
            postalAddress: `P.O. Box ${faker.number.int({ min: 100, max: 999 })}`,
            medicalPackage: policyholderMedicalPackage,
        };
        
        const participants: Participant[] = [self];
        
        if (Math.random() > 0.5) {
            const spouseGender = gender === 'Male' ? 'Female' : 'Male';
            const spouseFirstName = spouseGender === 'Male' ? getRandomItem(SHONA_MALE_FIRST_NAMES) : getRandomItem(SHONA_FEMALE_FIRST_NAMES);
            participants.push({
                id: i * 100 + 2,
                memberSuffix: (101 + spouseCount++).toString(),
                firstName: spouseFirstName,
                surname,
                relationship: 'Spouse',
                dateOfBirth: faker.date.birthdate({ min: 18, max: 64, mode: 'age' }).toISOString().split('T')[0],
                idNumber: `${faker.number.int({ min: 10, max: 99 })}-${faker.number.int({ min: 100000, max: 999999 })}-${faker.string.alpha(1).toUpperCase()}-${faker.number.int({ min: 10, max: 99 })}`,
                gender: spouseGender,
                branch: self.branch,
                medicalPackage: getRandomItem(validDependentMedicalPackages),
            });
        }
        
        const numChildren = Math.floor(Math.random() * 5);
        for(let j=0; j < numChildren; j++) {
            const childGender: 'Male' | 'Female' = getRandomItem(['Male', 'Female']);
            const childFirstName = childGender === 'Male' ? getRandomItem(SHONA_MALE_FIRST_NAMES) : getRandomItem(SHONA_FEMALE_FIRST_NAMES);
            participants.push({
                id: i * 100 + 3 + j,
                memberSuffix: (201 + childCount++).toString(),
                firstName: childFirstName,
                surname,
                relationship: 'Child',
                dateOfBirth: faker.date.birthdate({ min: 1, max: 17, mode: 'age' }).toISOString().split('T')[0],
                idNumber: 'N/A',
                gender: childGender,
                branch: self.branch,
                medicalPackage: getRandomItem(validDependentMedicalPackages),
            });
        }
        
        const statusDistribution = [
            PolicyStatus.ACTIVE, PolicyStatus.ACTIVE, PolicyStatus.ACTIVE, PolicyStatus.ACTIVE,
            PolicyStatus.ACTIVE, PolicyStatus.ACTIVE, PolicyStatus.ACTIVE, PolicyStatus.ACTIVE,
            PolicyStatus.ACTIVE, PolicyStatus.ACTIVE, PolicyStatus.ACTIVE, PolicyStatus.ACTIVE,
            PolicyStatus.ACTIVE, PolicyStatus.ACTIVE, PolicyStatus.ACTIVE,
            PolicyStatus.OVERDUE, 
            PolicyStatus.INACTIVE, 
            PolicyStatus.CANCELLED 
        ];
        const status = getRandomItem(statusDistribution);

        const customer: Customer = {
            id: i,
            firstName: self.firstName,
            surname: self.surname,
            dateOfBirth: self.dateOfBirth,
            idNumber: self.idNumber,
            gender: self.gender,
            branch: self.branch!,
            phone: self.phone!,
            phone2: self.phone2,
            email: self.email!,
            streetAddress: self.streetAddress!,
            town: self.town!,
            postalAddress: self.postalAddress!,
            policyNumber: self.idNumber.replace(/-/g, ''),
            policyStartDate: policyStartDate.toISOString(),
            assignedAgentId: assignedAgent.id,
            status,
            participants,
            funeralPackage,
            cashBackAddon,
        };

        const today = new Date();
        const startDate = new Date(customer.policyStartDate);
        const monthsSinceStart = (today.getFullYear() - startDate.getFullYear()) * 12 + (today.getMonth() - startDate.getMonth());

        let numPaymentsToGenerate = 0;
        if (status === PolicyStatus.ACTIVE) {
            numPaymentsToGenerate = monthsSinceStart;
        } else if (status === PolicyStatus.OVERDUE) {
            numPaymentsToGenerate = Math.max(0, monthsSinceStart - 1);
        } else if (status === PolicyStatus.INACTIVE) {
            numPaymentsToGenerate = Math.max(0, monthsSinceStart - faker.number.int({ min: 2, max: 5 }));
        }

        for (let k = 0; k < numPaymentsToGenerate; k++) {
            const paymentDate = new Date(startDate);
            paymentDate.setMonth(startDate.getMonth() + k);
            
            const paymentPeriod = paymentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

            const paymentReq: MakePaymentRequest = {
                id: (i * 1000) + k + 10000, // Unique ID
                agentId: assignedAgent.id,
                customerId: customer.id,
                requestType: RequestType.MAKE_PAYMENT,
                status: RequestStatus.APPROVED,
                createdAt: paymentDate.toISOString(),
                paymentAmount: faker.number.float({ min: 20, max: 50, fractionDigits: 2 }),
                paymentType: k === 0 ? 'Initial' : 'Renewal',
                paymentMethod: getRandomItem(Object.values(PaymentMethod)),
                paymentPeriod,
                receiptFilename: `REC${i}00${k}.pdf`
            };
            requests.push(paymentReq);
        }
        customers.push(customer);
    }
    return { customers, requests };
};

const { customers, requests: generatedRequests } = generateCustomersAndRequests(MOCK_AGENTS);
export const MOCK_CUSTOMERS: Customer[] = customers;

export const MOCK_REQUESTS: AppRequest[] = [
    ...generatedRequests,
    {
        id: 2, agentId: 2, customerId: MOCK_CUSTOMERS[1].id, requestType: RequestType.EDIT_CUSTOMER_DETAILS, status: RequestStatus.PENDING, createdAt: new Date().toISOString(),
        oldValues: { phone: '0772987650' }, newValues: { phone: '0772987654' }
    } as EditCustomerDetailsRequest,
];

export const MOCK_MESSAGES: ChatMessage[] = [
    { id: 1, senderId: 1, senderName: `${MOCK_AGENTS[0].firstName} ${MOCK_AGENTS[0].surname}`, recipientId: 'admin', text: 'Good morning, I have a new policy request that needs approval.', timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), status: 'read' },
    { id: 2, senderId: 'admin', senderName: 'Admin User', recipientId: 1, text: 'Good morning Tonderai, I will look at it shortly.', timestamp: new Date(Date.now() - 1000 * 60 * 4).toISOString(), status: 'read' },
    { id: 3, senderId: 2, senderName: `${MOCK_AGENTS[1].firstName} ${MOCK_AGENTS[1].surname}`, recipientId: 'admin', text: 'Please check request #2.', timestamp: new Date(Date.now() - 1000 * 60 * 2).toISOString(), status: 'unread' },
];


export const FUNERAL_PACKAGE_DETAILS: Record<FuneralPackage, { description: string, benefits: string[] }> = {
    [FuneralPackage.CHITOMBORWIZI_LITE]: { description: 'Basic funeral cover.', benefits: ['Standard coffin', 'Local transportation'] },
    [FuneralPackage.CHITOMBORWIZI_BASIC]: { description: 'Improved basic cover.', benefits: ['$500 cash payout', 'Standard coffin', 'Nationwide transportation'] },
    [FuneralPackage.CHITOMBORWIZI_STANDARD]: { description: 'Standard funeral cover with additional benefits.', benefits: ['$1000 cash payout', 'Standard coffin', 'Nationwide transportation', 'Groceries voucher'] },
    [FuneralPackage.CHITOMBORWIZI_PREMIUM]: { description: 'Comprehensive funeral cover.', benefits: ['$2000 cash payout', 'Executive coffin', 'Nationwide transportation', 'Catering services', '$200 groceries voucher'] },
    [FuneralPackage.CHITOMBORWIZI_MUSLIM_STANDARD]: { description: 'Standard cover adhering to Muslim burial rites.', benefits: ['Burial rites support', 'Local transportation'] },
    [FuneralPackage.CHITOMBORWIZI_MUSLIM_PREMIUM]: { description: 'Premium cover adhering to Muslim burial rites.', benefits: ['$1000 cash payout', 'Burial rites support', 'Nationwide transportation'] },
};