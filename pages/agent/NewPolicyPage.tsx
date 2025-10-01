import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { FuneralPackage, MedicalPackage, CashBasedAddon, Participant, PaymentMethod } from '../../types';
import { calculatePremium } from '../../utils/policyHelpers';
import { FUNERAL_PACKAGE_DETAILS, MEDICAL_PRICING, CASH_BASED_ADDON_PRICING } from '../../constants';
import CameraCaptureModal from '../../components/modals/CameraCaptureModal';
import SignatureModal from '../../components/modals/SignatureModal';

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, id, ...props }) => (
    <div className="flex-1 min-w-[48%]">
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        <input id={id} {...props} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm" />
    </div>
);

const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { label: string }> = ({ label, id, children, ...props }) => (
    <div className="flex-1 min-w-[48%]">
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        <select id={id} {...props} className="mt-1 block w-full pl-3 pr-10 py-2 text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm rounded-md">
            {children}
        </select>
    </div>
);

// The TempParticipant type should omit `memberSuffix` as this is generated later by the data reducer.
type TempParticipant = Omit<Participant, 'id' | 'memberSuffix'> & { _tempId: number };
const emptyParticipant: Omit<TempParticipant, '_tempId' | 'relationship'> = { 
    firstName: '', surname: '', dateOfBirth: '', idNumber: '', gender: 'Male',
    branch: '', phone: '', phone2: '', email: '', streetAddress: '', town: '', postalAddress: '', medicalPackage: MedicalPackage.NONE,
};

const NewPolicyPage: React.FC = () => {
    const { user } = useAuth();
    const { dispatchWithOffline } = useData();
    const { showToast } = useToast();
    const navigate = useNavigate();

    const [policyStartDate, setPolicyStartDate] = useState(new Date().toISOString().split('T')[0]);
    const [customerData, setCustomerData] = useState({
        firstName: '', surname: '', dateOfBirth: '', idNumber: '', gender: 'Male' as 'Male' | 'Female',
        branch: '', phone: '', phone2: '', email: '', streetAddress: '', town: '', postalAddress: '', medicalPackage: MedicalPackage.NONE,
    });
    const [participants, setParticipants] = useState<TempParticipant[]>([]);
    const [packages, setPackages] = useState({
        funeralPackage: FuneralPackage.CHITOMBORWIZI_LITE,
        cashBackAddon: CashBasedAddon.NONE,
    });
    const [paymentMethod, setPaymentMethod] = useState(PaymentMethod.ECOCASH);
    const [idDocumentImage, setIdDocumentImage] = useState<string | null>(null);
    const [receiptImage, setReceiptImage] = useState<string | null>(null);
    const [signatureImage, setSignatureImage] = useState<string | null>(null);
    const [isCameraOpen, setIsCameraOpen] = useState<'id' | 'receipt' | null>(null);
    const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);

    const participantCounts = useMemo(() => ({
        spouse: participants.filter(p => p.relationship === 'Spouse').length,
        child: participants.filter(p => p.relationship === 'Child').length,
        dependent: participants.filter(p => p.relationship === 'Dependent').length,
    }), [participants]);

    const policyDataForPremium = useMemo(() => {
        const allParticipantsForCalc = [
            { relationship: 'Self' as const, medicalPackage: customerData.medicalPackage },
            ...participants.map(p => ({ relationship: p.relationship, medicalPackage: p.medicalPackage }))
        ];
        return { ...packages, participants: allParticipantsForCalc };
    }, [packages, participants, customerData.medicalPackage]);

    const premium = calculatePremium(policyDataForPremium);

    const handleCustomerChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setCustomerData({ ...customerData, [e.target.name]: e.target.value });
    };

    const handlePackageChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
        setPackages({ ...packages, [e.target.name]: e.target.value });
    };

    const handleParticipantChange = (tempId: number, e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const newParticipants = participants.map(p => {
            if (p._tempId === tempId) {
                const field = e.target.name as keyof Omit<Participant, 'id'>;
                return { ...p, [field]: e.target.value };
            }
            return p;
        });
        setParticipants(newParticipants);
    };

    const addParticipant = (relationship: 'Spouse' | 'Child' | 'Dependent') => {
        if (relationship === 'Spouse' && participantCounts.spouse >= 1) {
            showToast('Only one spouse can be added.', 'error'); return;
        }
        if (relationship === 'Child' && participantCounts.child >= 4) {
            showToast('A maximum of four children can be added.', 'error'); return;
        }
        if (relationship === 'Dependent' && participantCounts.dependent >= 4) {
            showToast('A maximum of four dependents can be added.', 'error'); return;
        }
        setParticipants([...participants, { ...emptyParticipant, surname: customerData.surname, branch: customerData.branch, relationship, _tempId: Date.now() + Math.random() }]);
    };
    const removeParticipant = (tempId: number) => setParticipants(participants.filter(p => p._tempId !== tempId));

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || user.type !== 'agent') return;
        
        const selfParticipant: Omit<Participant, 'id' | 'memberSuffix'> = {
            ...customerData,
            relationship: 'Self',
        };

        const allParticipantsData = [
             selfParticipant,
             ...participants.map(({ _tempId, ...p }) => p)
        ];

        const fullCustomerData = {
            firstName: customerData.firstName, surname: customerData.surname, dateOfBirth: customerData.dateOfBirth,
            idNumber: customerData.idNumber, gender: customerData.gender, branch: customerData.branch,
            phone: customerData.phone, phone2: customerData.phone2, email: customerData.email,
            streetAddress: customerData.streetAddress, town: customerData.town, postalAddress: customerData.postalAddress,
            // FIX: Add policyNumber derived from idNumber to satisfy the Omit<Customer, ...> type for the ADD_CUSTOMER action.
            policyNumber: customerData.idNumber.replace(/-/g, ''),
            ...packages,
            policyStartDate,
            participants: allParticipantsData,
            idDocumentImage: idDocumentImage || undefined,
            signatureImage: signatureImage || undefined,
        };

        dispatchWithOffline({
            type: 'ADD_CUSTOMER',
            payload: {
                agentId: user.id,
                customerData: fullCustomerData,
                paymentAmount: premium,
                paymentMethod,
                receiptFilename: 'Initial Payment',
                receiptImage: receiptImage || undefined,
            }
        });
        showToast('New policy opened successfully!', 'success');
        navigate('/customers');
    };

    const dependentMedicalOptions = useMemo(() => {
        const policyholderPrice = MEDICAL_PRICING[customerData.medicalPackage as MedicalPackage];
        return Object.values(MedicalPackage).filter(pkg => MEDICAL_PRICING[pkg as MedicalPackage] <= policyholderPrice);
    }, [customerData.medicalPackage]);

    return (
        <form onSubmit={handleSubmit} className="space-y-8 pb-32">
            <h2 className="text-3xl font-extrabold text-gray-800 dark:text-gray-100">Create New Policy</h2>

            <Card title="Policyholder Details (Section A)">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><span className="text-sm font-medium text-gray-500">Agent:</span> <span className="font-semibold">{user?.firstName} {user?.surname}</span></div>
                    <Input label="Inception Date" name="policyStartDate" type="date" value={policyStartDate} onChange={(e) => setPolicyStartDate(e.target.value)} required />
                </div>
                <div className="flex flex-wrap gap-4 mt-4">
                    <Input label="First Name" name="firstName" value={customerData.firstName} onChange={handleCustomerChange} required />
                    <Input label="Surname" name="surname" value={customerData.surname} onChange={handleCustomerChange} required />
                    <Input label="Date of Birth" name="dateOfBirth" type="date" value={customerData.dateOfBirth} onChange={handleCustomerChange} required />
                    <Input label="National ID Number" name="idNumber" value={customerData.idNumber} onChange={handleCustomerChange} required />
                    <div className="flex-1 min-w-[48%] self-end">
                        <Button type="button" variant="secondary" className="w-full" onClick={() => setIsCameraOpen('id')}>Scan ID Document</Button>
                        {idDocumentImage && (
                            <div className="mt-2">
                                <p className="text-xs font-medium text-gray-700 dark:text-gray-300">Preview:</p>
                                <img src={idDocumentImage} alt="ID preview" className="h-16 w-auto rounded border" />
                            </div>
                        )}
                    </div>
                    <Select label="Gender" name="gender" value={customerData.gender} onChange={handleCustomerChange} required>
                        <option value="Male">Male</option><option value="Female">Female</option>
                    </Select>
                    <Select label="Medical Package" name="medicalPackage" value={customerData.medicalPackage} onChange={handleCustomerChange}>
                        {Object.values(MedicalPackage).map(p => <option key={p} value={p}>{p} (+${MEDICAL_PRICING[p as MedicalPackage]}/person)</option>)}
                    </Select>
                    <Input label="Branch" name="branch" value={customerData.branch} onChange={handleCustomerChange} required />
                    <Input label="Contact Number 1" name="phone" value={customerData.phone} onChange={handleCustomerChange} required />
                    <Input label="Contact Number 2 (Optional)" name="phone2" value={customerData.phone2} onChange={handleCustomerChange} />
                    <Input label="Email" name="email" type="email" value={customerData.email} onChange={handleCustomerChange} required />
                    <Input label="Residential Address" name="streetAddress" value={customerData.streetAddress} onChange={handleCustomerChange} required />
                    <Input label="Town" name="town" value={customerData.town} onChange={handleCustomerChange} required />
                    <Input label="Postal Address" name="postalAddress" value={customerData.postalAddress} onChange={handleCustomerChange} />
                </div>
            </Card>

            <Card title="Package Participants Details (Section D)">
                {participants.map((p) => (
                    <div key={p._tempId} className="flex flex-wrap gap-4 p-4 mb-4 border dark:border-gray-700 rounded-lg relative">
                         <button type="button" onClick={() => removeParticipant(p._tempId)} className="absolute top-2 right-2 text-red-500 hover:text-red-700 font-bold text-xl">&times;</button>
                        <Input label="First Name" name="firstName" value={p.firstName} onChange={(e) => handleParticipantChange(p._tempId, e)} required />
                        <Input label="Surname" name="surname" value={p.surname} onChange={(e) => handleParticipantChange(p._tempId, e)} required />
                        <Select label="Relationship" name="relationship" value={p.relationship} onChange={(e) => handleParticipantChange(p._tempId, e)}>
                            <option value={p.relationship}>{p.relationship}</option>
                        </Select>
                         <Select label="Medical Package" name="medicalPackage" value={p.medicalPackage} onChange={(e) => handleParticipantChange(p._tempId, e)}>
                            {dependentMedicalOptions.map(pkg => <option key={pkg} value={pkg}>{pkg} (+${MEDICAL_PRICING[pkg as MedicalPackage]})</option>)}
                        </Select>
                        <Input label="Date of Birth" name="dateOfBirth" type="date" value={p.dateOfBirth} onChange={(e) => handleParticipantChange(p._tempId, e)} required />
                        <Input label="National ID Number" name="idNumber" value={p.idNumber} onChange={(e) => handleParticipantChange(p._tempId, e)} />
                         <Select label="Gender" name="gender" value={p.gender} onChange={(e) => handleParticipantChange(p._tempId, e)} required>
                            <option value="Male">Male</option><option value="Female">Female</option>
                        </Select>
                        <Input label="Branch" name="branch" value={p.branch} onChange={(e) => handleParticipantChange(p._tempId, e)} />
                        <Input label="Contact Number 1" name="phone" value={p.phone} onChange={(e) => handleParticipantChange(p._tempId, e)} />
                        <Input label="Contact Number 2 (Optional)" name="phone2" value={p.phone2} onChange={(e) => handleParticipantChange(p._tempId, e)} />
                        <Input label="Email" name="email" type="email" value={p.email} onChange={(e) => handleParticipantChange(p._tempId, e)} />
                        <Input label="Residential Address" name="streetAddress" value={p.streetAddress} onChange={(e) => handleParticipantChange(p._tempId, e)} />
                        <Input label="Town" name="town" value={p.town} onChange={(e) => handleParticipantChange(p._tempId, e)} />
                        <Input label="Postal Address" name="postalAddress" value={p.postalAddress} onChange={(e) => handleParticipantChange(p._tempId, e)} />
                    </div>
                ))}
                <div className="flex gap-2">
                    {participantCounts.spouse < 1 && <Button type="button" variant="secondary" onClick={() => addParticipant('Spouse')}>Add Spouse</Button>}
                    {participantCounts.child < 4 && <Button type="button" variant="secondary" onClick={() => addParticipant('Child')}>Add Child</Button>}
                    {participantCounts.dependent < 4 && <Button type="button" variant="secondary" onClick={() => addParticipant('Dependent')}>Add Dependent</Button>}
                </div>
            </Card>

            <Card title="Package Selection">
                <div className="grid grid-cols-1 gap-6">
                    <Select label="Funeral Package" name="funeralPackage" value={packages.funeralPackage} onChange={handlePackageChange}>
                        {Object.values(FuneralPackage).map(p => <option key={p} value={p}>{p}</option>)}
                    </Select>
                </div>

                {packages.funeralPackage && FUNERAL_PACKAGE_DETAILS[packages.funeralPackage] && (
                    <div className="mt-6 p-4 bg-pink-50 dark:bg-pink-900/50 rounded-lg">
                        <h4 className="font-bold text-pink-800 dark:text-pink-200">{packages.funeralPackage} Details</h4>
                        <p className="mt-2 text-sm text-pink-700 dark:text-pink-300">{FUNERAL_PACKAGE_DETAILS[packages.funeralPackage].description}</p>
                        <ul className="mt-2 list-disc list-inside text-sm text-pink-700 dark:text-pink-300 space-y-1">
                            {FUNERAL_PACKAGE_DETAILS[packages.funeralPackage].benefits.map(b => <li key={b}>{b}</li>)}
                        </ul>
                    </div>
                )}
                
                <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Cash-Based Add-On</label>
                    <div className="space-y-2">
                        {Object.values(CashBasedAddon).map(addon => (
                            <label key={addon} className="flex items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-md border dark:border-gray-600 has-[:checked]:bg-pink-50 has-[:checked]:border-pink-400 dark:has-[:checked]:bg-pink-900/50 dark:has-[:checked]:border-pink-500">
                                <input 
                                    type="radio"
                                    name="cashBackAddon"
                                    value={addon}
                                    checked={packages.cashBackAddon === addon}
                                    onChange={handlePackageChange}
                                    className="h-4 w-4 text-pink-600 border-gray-300 focus:ring-pink-500"
                                />
                                <span className="ml-3 text-sm font-medium text-gray-800 dark:text-gray-300">{addon} (+${CASH_BASED_ADDON_PRICING[addon].premium.toFixed(2)})</span>
                            </label>
                        ))}
                    </div>
                </div>
            </Card>

            <Card title="Payment & Submission">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    <div>
                        <Select label="Initial Payment Method" id="paymentMethod" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}>
                             {Object.values(PaymentMethod).map(p => <option key={p} value={p}>{p}</option>)}
                        </Select>
                         <div className="mt-4">
                            <h4 className="block text-sm font-medium text-gray-700 dark:text-gray-300">Policyholder Signature</h4>
                            <div className="mt-1 p-2 border-2 border-dashed dark:border-gray-600 rounded-md h-28 flex justify-center items-center">
                                {signatureImage ? (
                                    <img src={signatureImage} alt="Signature" className="max-h-full max-w-full" />
                                ) : (
                                    <p className="text-gray-500">Signature not provided</p>
                                )}
                            </div>
                            <Button type="button" variant="secondary" className="w-full mt-2" onClick={() => setIsSignatureModalOpen(true)}>
                                Capture Signature
                            </Button>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Button type="button" variant="secondary" className="w-full" onClick={() => setIsCameraOpen('receipt')}>Scan Proof of Payment</Button>
                        {receiptImage && (
                            <div>
                                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Receipt Preview:</p>
                                <img src={receiptImage} alt="Receipt preview" className="mt-1 h-24 w-auto rounded border" />
                            </div>
                        )}
                    </div>
                </div>
                 <Button type="submit" className="w-full mt-6">Open Policy</Button>
            </Card>
            
            <Card title="Terms and Conditions ⚖️">
                <div className="text-sm text-gray-600 dark:text-gray-400 space-y-4">
                    <div>
                        <h4 className="font-bold text-base text-gray-800 dark:text-gray-200">Policy Application Form</h4>
                        <p>The policy application form is divided into several sections. Section (A) is for Policy Holder Details, where you would enter your personal information like your name, ID number, and contact details. Section (D) is for Package Participants Details, where you list the people covered under the policy, including the policyholder, spouse, children, and dependents. The policy covers the policyholder, their spouse, and up to four children. It also allows for up to four dependents to be covered.</p>
                    </div>

                    <div>
                        <h4 className="font-bold text-base text-gray-800 dark:text-gray-200">Package Selection and Costs</h4>
                        <p>The policy offers different packages and add-ons.</p>
                        <h5 className="font-semibold mt-2">Funeral Packages</h5>
                        <ul className="list-disc list-inside ml-4">
                            <li>Chitomborwizi Lite: $5.00 (family), $2.50 (single/dependents)</li>
                            <li>Chitomborwizi Basic: $6.00 (family), $3.00 (single/dependents)</li>
                            <li>Chitomborwizi Standard: $8.00 (family), $4.00 (single/dependents)</li>
                            <li>Chitomborwizi Premium: $15.00 (family), $7.50 (single/dependents)</li>
                        </ul>
                        <h5 className="font-semibold mt-2">Muslim Funeral Packages</h5>
                         <ul className="list-disc list-inside ml-4">
                            <li>Chitomborwizi Muslim Standard: $5.00 (family), $2.50 (single/dependents)</li>
                            <li>Chitomborwizi Muslim Premium: $10.00 (family), $5.00 (single/dependents)</li>
                        </ul>
                        <h5 className="font-semibold mt-2">Medical Packages (Per Head)</h5>
                         <ul className="list-disc list-inside ml-4">
                            <li>ZimHealth: $1.00</li>
                            <li>Family Life: $7.00</li>
                            <li>Alkaane: $18.00</li>
                        </ul>
                         <h5 className="font-semibold mt-2">Cash-Based Add-Ons</h5>
                         <p>You can add a cash-back option to your chosen package. The cost of the add-on is in addition to the package premium. The available options are:</p>
                         <ul className="list-disc list-inside ml-4">
                            <li>CB1: $250 payout for a $1.00 add-on premium.</li>
                            <li>CB2: $500 payout for a $2.00 add-on premium.</li>
                            <li>CB3: $750 payout for a $3.00 add-on premium.</li>
                            <li>CB4: $1000 payout for a $4.00 add-on premium.</li>
                        </ul>
                    </div>

                    <div>
                        <p><strong>Waiting Period:</strong> All insured lives have a 3-month waiting period. There's a separate 24-month waiting period on suicidal deaths.</p>
                        <p><strong>Grace Period:</strong> A 30-day grace period is given for non-payment of premiums. If a policy lapses, it can be reinstated after all due premiums are paid, but a new waiting period may apply.</p>
                        <p><strong>Age Limits:</strong> The principal member must be between 18 and 64 at the time of policy inception. Children are covered up to age 18, or 25 if they are full-time tertiary students. The maximum age for dependents is 65 years at policy inception.</p>
                        <p><strong>Claims Procedure:</strong> In the event of a death, you must notify Stone River within 48 hours. The claim will be processed upon receipt of required documents, including the deceased's national identity card or birth certificate. Claims for medical services will be paid in cash in lieu of a service.</p>
                    </div>
                </div>
            </Card>

            <div className="fixed bottom-16 md:bottom-6 left-0 right-0 md:left-auto md:right-6 bg-white dark:bg-gray-800 border-t md:border border-gray-200 dark:border-gray-700 md:rounded-full shadow-lg p-3 md:py-3 md:px-6 z-40">
                <div className="container mx-auto px-4 md:px-0 flex items-center justify-between md:gap-4">
                    <span className="text-lg font-semibold text-gray-800 dark:text-gray-200">Total Premium:</span>
                    <span className="text-3xl font-bold text-pink-600 dark:text-pink-400">${premium.toFixed(2)}</span>
                </div>
            </div>

            {isCameraOpen && (
                <CameraCaptureModal
                    onClose={() => setIsCameraOpen(null)}
                    onCapture={(imageDataUrl) => {
                        if (isCameraOpen === 'id') setIdDocumentImage(imageDataUrl);
                        else if (isCameraOpen === 'receipt') setReceiptImage(imageDataUrl);
                        setIsCameraOpen(null);
                    }}
                />
            )}
            {isSignatureModalOpen && (
                <SignatureModal 
                    onClose={() => setIsSignatureModalOpen(false)}
                    onSave={(signatureDataUrl) => {
                        setSignatureImage(signatureDataUrl);
                        setIsSignatureModalOpen(false);
                    }}
                />
            )}
        </form>
    );
};

export default NewPolicyPage;