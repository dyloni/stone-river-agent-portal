// FIX: Imported the AppRequest union type.
import { Customer, AppRequest, RequestType, RequestStatus, FuneralPackage, MedicalPackage, CashBasedAddon, Participant, MakePaymentRequest } from '../types';
import { FUNERAL_PRICING, MEDICAL_PRICING, CASH_BASED_ADDON_PRICING } from '../constants';

export const calculatePremium = (policyData: {
    participants?: Partial<Participant>[];
    funeralPackage?: FuneralPackage | null;
}): number => {
    if (!policyData.funeralPackage || !policyData.participants || policyData.participants.length === 0) {
        return 0;
    }

    let total = 0;
    const { participants, funeralPackage } = policyData;
    
    // 1. Calculate Funeral Premium
    const pricing = FUNERAL_PRICING[funeralPackage];
    const hasSpouse = participants.some(p => p.relationship === 'Spouse');
    const childrenCount = participants.filter(p => p.relationship === 'Child').length;
    const dependentsCount = participants.filter(p => p.relationship === 'Dependent').length;

    let funeralTotal = 0;
    // FIX: Check if policyholder exists before calculating their premium portion.
    const hasPolicyholder = participants.some(p => p.relationship === 'Self');
    if (hasSpouse) {
        // Family rate covers policyholder + spouse
        funeralTotal = pricing.family;
    } else if (hasPolicyholder) {
        // Just the policyholder pays the single rate
        funeralTotal = pricing.single;
    }

    // Each child adds the single rate
    funeralTotal += childrenCount * pricing.single;

    // Each other dependent adds the single rate
    funeralTotal += dependentsCount * pricing.single;
    
    total += funeralTotal;

    // 2. Calculate Medical Add-on (per head for all participants)
    let medicalTotal = 0;
    for (const participant of participants) {
        if (participant.medicalPackage && participant.medicalPackage !== MedicalPackage.NONE) {
            medicalTotal += MEDICAL_PRICING[participant.medicalPackage];
        }
    }
    total += medicalTotal;

    // 3. Calculate Cash-Based Add-on (per head for all participants)
    let cashBackTotal = 0;
    for (const participant of participants) {
        if (participant.cashBackAddon && participant.cashBackAddon !== CashBasedAddon.NONE) {
            cashBackTotal += CASH_BASED_ADDON_PRICING[participant.cashBackAddon].premium;
        }
    }
    total += cashBackTotal;


    return total;
};

export const getNextPaymentPeriod = (customer: Customer, requests: AppRequest[]): string => {
    const policyStartDate = new Date(customer.policyStartDate);
    
    const approvedPayments = requests.filter((req): req is MakePaymentRequest =>
        req.requestType === RequestType.MAKE_PAYMENT &&
        'customerId' in req &&
        req.customerId === customer.id &&
        req.status === RequestStatus.APPROVED
    );

    const nextPaymentMonth = new Date(policyStartDate);
    nextPaymentMonth.setDate(1); // Avoid date overflow
    nextPaymentMonth.setMonth(nextPaymentMonth.getMonth() + approvedPayments.length);

    return nextPaymentMonth.toLocaleString('default', { month: 'long', year: 'numeric' });
};

export const calculateOutstandingBalance = (customer: Customer, requests: AppRequest[]): { monthsDue: number, balance: number, cappedMonths: number } => {
    // FIX: Pass the customer object which contains participants and funeralPackage.
    const premium = calculatePremium(customer);
    if (premium <= 0) return { monthsDue: 0, balance: 0, cappedMonths: 0 };

    const startDate = new Date(customer.policyStartDate);
    const today = new Date();
    
    // Ensure start date is not in the future
    if(startDate > today) return { monthsDue: 0, balance: 0, cappedMonths: 0 };

    const monthsSinceStart = (today.getFullYear() - startDate.getFullYear()) * 12 + (today.getMonth() - startDate.getMonth());

    const approvedPayments = requests.filter((req): req is MakePaymentRequest =>
        req.requestType === RequestType.MAKE_PAYMENT &&
        'customerId' in req &&
        req.customerId === customer.id &&
        req.status === RequestStatus.APPROVED
    );
    
    const totalMonthsPaid = approvedPayments.length;
    const actualMonthsDue = Math.max(0, monthsSinceStart - totalMonthsPaid);
    
    const cappedMonthsDue = Math.min(actualMonthsDue, 2);
    const finalBalance = cappedMonthsDue * premium;
    
    if (isNaN(actualMonthsDue) || isNaN(finalBalance)) {
        return { monthsDue: 0, balance: 0, cappedMonths: 0 };
    }

    return { monthsDue: actualMonthsDue, balance: finalBalance, cappedMonths: cappedMonthsDue };
};
