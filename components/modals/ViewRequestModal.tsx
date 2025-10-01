import React, { useState } from 'react';
// FIX: Added RequestStatus to imports
import { AppRequest, RequestType, AddDependentRequestType, EditCustomerDetailsRequest, MakePaymentRequest, RequestStatus } from '../../types';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Badge from '../ui/Badge';

interface ViewRequestModalProps {
    request: AppRequest;
    onClose: () => void;
    // FIX: Added optional props for admin actions
    isAdmin?: boolean;
    onUpdateRequest?: (requestId: number, newStatus: RequestStatus, adminNotes?: string) => void;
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

                        // FIX: Handle rendering of array values (like participants) to prevent React errors.
                        // This avoids trying to render an array of objects, which is not a valid ReactNode.
                        return (
                            <DetailRow key={key} label={`Change ${key}`} value={
                                <>
                                    From: <strong>{Array.isArray(oldValue) ? `${oldValue.length} items` : (oldValue || 'N/A')}</strong>
                                    <br/> 
                                    To: <strong>{Array.isArray(newValue) ? `${newValue.length} items` : newValue}</strong>
                                </>
                            } />
                        );
                    })}
                </>
            );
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
        onUpdateRequest?.(request.id, RequestStatus.APPROVED, adminNotes);
    };

    const handleReject = () => {
        if (!adminNotes) {
            alert('Please provide a reason for rejection in the notes.');
            return;
        }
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