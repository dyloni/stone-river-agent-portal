import React, { useState } from 'react';
import { AppRequest, RequestType, AddDependentRequestType, EditCustomerDetailsRequest, MakePaymentRequest, RequestStatus, PolicyAdjustmentRequest } from '../../types';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import { calculatePremium } from '../../utils/policyHelpers';

interface ViewRequestModalProps {
    request: AppRequest;
    onClose: () => void;
    isAdmin?: boolean;
    // FIX: Changed requestId to string to match the AppRequest id type.
    onUpdateRequest?: (requestId: string, newStatus: RequestStatus, adminNotes?: string) => void;
}

const DetailRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
    <div className="py-2 sm:grid sm:grid-cols-3 sm:gap-4">
        <dt className="text-sm font-medium text-gray-500">{label}</dt>
        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{value}</dd>
    </div>
);

const renderRequestDetails = (request: AppRequest) => {
    switch (request.requestType) {
        case RequestType.ADD_DEPENDENT: {
            const req = request as AddDependentRequestType;
            const dep = req.dependentData;
            return (
                <>
                    <DetailRow label="Customer ID" value={req.customerId} />
                    <DetailRow label="Dependent Name" value={`${dep.firstName} ${dep.surname}`} />
                    <DetailRow label="Relationship" value={dep.relationship} />
                    <DetailRow label="Date of Birth" value={new Date(dep.dateOfBirth).toLocaleDateString()} />
                </>
            );
        }
        case RequestType.EDIT_CUSTOMER_DETAILS: {
            const req = request as EditCustomerDetailsRequest;
            return (
                <>
                    <DetailRow label="Customer ID" value={req.customerId} />
                    {Object.keys(req.newValues).map(key => {
                        const oldValue = req.oldValues[key as keyof typeof req.oldValues];
                        const newValue = req.newValues[key as keyof typeof req.newValues];
                        return (
                            <DetailRow key={key} label={`Change ${key}`} value={
                                <>
                                    {/* FIX: Handle objects and arrays in a user-friendly way. */}
                                    From: <strong>{typeof oldValue === 'object' ? `[Complex Data]` : (oldValue || 'N/A')}</strong>
                                    <br/> 
                                    To: <strong>{typeof newValue === 'object' ? `[Complex Data]` : newValue}</strong>
                                </>
                            } />
                        );
                    })}
                </>
            );
        }
        case RequestType.ADJUST_POLICY: {
             const req = request as PolicyAdjustmentRequest;
             // FIX: calculatePremium now works correctly as participants is an array.
             const oldPremium = calculatePremium(req.oldValues);
             const newPremium = calculatePremium(req.newValues);
             return (
                 <>
                    <DetailRow label="Customer ID" value={req.customerId} />
                    <DetailRow label="Funeral Package" value={
                        <>
                            From: <strong>{req.oldValues.funeralPackage}</strong><br/>
                            To: <strong>{req.newValues.funeralPackage}</strong>
                        </>
                    }/>
                     <DetailRow label="Monthly Premium" value={
                        <>
                            From: <strong>${oldPremium.toFixed(2)}</strong><br/>
                            To: <strong>${newPremium.toFixed(2)}</strong>
                        </>
                    }/>
                     <DetailRow label="Participant Changes" value="Medical/Cash-back details may have been updated." />
                 </>
             )
        }
        case RequestType.MAKE_PAYMENT: {
            const req = request as MakePaymentRequest;
            return (
                <>
                    <DetailRow label="Customer ID" value={req.customerId} />
                    <DetailRow label="Payment Amount" value={`$${req.paymentAmount.toFixed(2)}`} />
                    <DetailRow label="Payment For" value={req.paymentPeriod} />
                    <DetailRow label="Payment Method" value={req.paymentMethod} />
                    <DetailRow label="Receipt Ref" value={req.receiptFilename} />
                    {req.receiptImage && (
                        <DetailRow label="Receipt Image" value={
                            <img src={req.receiptImage} alt="Receipt" className="max-w-xs rounded border" />
                        } />
                    )}
                </>
            );
        }
        default:
            return <p>Details for this request type are not available.</p>;
    }
}

const ViewRequestModal: React.FC<ViewRequestModalProps> = ({ request, onClose, isAdmin, onUpdateRequest }) => {
    const [adminNotes, setAdminNotes] = useState('');

    const handleApprove = () => {
        // FIX: request.id is a string, which now matches the expected type.
        onUpdateRequest?.(request.id, RequestStatus.APPROVED, adminNotes);
    };

    const handleReject = () => {
        if (!adminNotes) {
            alert('Please provide a reason for rejection in the notes.');
            return;
        }
        // FIX: request.id is a string, which now matches the expected type.
        onUpdateRequest?.(request.id, RequestStatus.REJECTED, adminNotes);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-40 flex justify-center items-center p-4">
            <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto p-0" title="Request Details">
                <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h4 className="text-lg font-bold">{request.requestType}</h4>
                            <p className="text-sm text-gray-500">ID: {request.id}</p>
                        </div>
                        <Badge status={request.status} />
                    </div>
                    <dl className="divide-y divide-gray-200">
                        <DetailRow label="Date Submitted" value={new Date(request.createdAt).toLocaleString()} />
                        <DetailRow label="Agent ID" value={request.agentId} />
                        {renderRequestDetails(request)}
                        {request.adminNotes && <DetailRow label="Admin Notes" value={<span className="text-red-600">{request.adminNotes}</span>} />}
                    </dl>
                </div>
                 {isAdmin && request.status === RequestStatus.PENDING && (
                    <div className="p-6 border-t border-gray-200">
                        <h4 className="text-md font-semibold text-gray-800 mb-2">Admin Actions</h4>
                        <textarea
                            value={adminNotes}
                            onChange={(e) => setAdminNotes(e.target.value)}
                            placeholder="Add notes (required for rejection)..."
                            className="w-full p-2 border border-gray-300 rounded-md"
                            rows={3}
                        ></textarea>
                        <div className="flex justify-end gap-2 mt-2">
                            <Button variant="danger" onClick={handleReject}>Reject</Button>
                            <Button variant="primary" onClick={handleApprove}>Approve</Button>
                        </div>
                    </div>
                )}
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse rounded-b-xl">
                    <Button onClick={onClose}>Close</Button>
                </div>
            </Card>
        </div>
    );
};

export default ViewRequestModal;
