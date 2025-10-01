import React, { useState, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { useData } from '../../contexts/DataContext';
import { useToast } from '../../contexts/ToastContext';
import { NewCustomerImport } from '../../types';
import Button from '../ui/Button';

interface ImportCustomersModalProps {
    onClose: () => void;
}

const REQUIRED_COLUMNS = [
    'firstName', 'surname', 'dateOfBirth', 'idNumber', 'gender',
    'phone', 'email', 'streetAddress', 'town', 'postalAddress'
];

const ImportCustomersModal: React.FC<ImportCustomersModalProps> = ({ onClose }) => {
    const { state, dispatchWithOffline } = useData();
    const { showToast } = useToast();

    const [file, setFile] = useState<File | null>(null);
    const [parsedData, setParsedData] = useState<any[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [assignedAgentId, setAssignedAgentId] = useState<number | ''>('');

    const activeAgents = useMemo(() => state.agents.filter(a => a.status === 'active'), [state.agents]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            parseFile(selectedFile);
        }
    };

    const parseFile = (fileToParse: File) => {
        setIsLoading(true);
        setError(null);
        setParsedData([]);

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target?.result as ArrayBuffer);
                const workbook = XLSX.read(data, { type: 'array' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const json = XLSX.utils.sheet_to_json(worksheet);

                // Validate headers
                const headers = Object.keys(json[0] || {});
                const missingColumns = REQUIRED_COLUMNS.filter(col => !headers.includes(col));

                if (missingColumns.length > 0) {
                    setError(`The following required columns are missing: ${missingColumns.join(', ')}`);
                    setIsLoading(false);
                    return;
                }
                
                setParsedData(json);
            } catch (err) {
                setError('Failed to parse the file. Please ensure it is a valid .xlsx or .csv file.');
                console.error(err);
            }
            setIsLoading(false);
        };
        reader.onerror = () => {
            setError('Error reading the file.');
            setIsLoading(false);
        };
        reader.readAsArrayBuffer(fileToParse);
    };
    
    const handleDownloadTemplate = () => {
        const csvContent = REQUIRED_COLUMNS.join(',') + '\n';
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute("href", url);
            link.setAttribute("download", "customer_import_template.csv");
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    const handleImport = () => {
        if (!assignedAgentId) {
            setError('Please assign an agent for the imported customers.');
            return;
        }
        if (parsedData.length === 0) {
            setError('No data to import.');
            return;
        }

        const newCustomers: NewCustomerImport[] = parsedData.map(row => ({
            firstName: row.firstName,
            surname: row.surname,
            dateOfBirth: row.dateOfBirth,
            idNumber: String(row.idNumber),
            gender: row.gender,
            phone: String(row.phone),
            email: row.email,
            streetAddress: row.streetAddress,
            town: row.town,
            postalAddress: row.postalAddress,
            // FIX: Add missing 'branch' property to satisfy the NewCustomerImport type.
            branch: '',
            assignedAgentId: Number(assignedAgentId),
        }));

        dispatchWithOffline({
            type: 'BULK_ADD_CUSTOMERS',
            payload: newCustomers,
        });

        showToast(`${newCustomers.length} customers imported successfully!`, 'success');
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-40 flex justify-center items-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl">
                <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Import Customers</h3>
                    
                    {/* Instructions and Template */}
                    <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg mb-4 text-sm text-gray-700 dark:text-gray-300">
                        <p className="font-semibold">Instructions:</p>
                        <ul className="list-disc list-inside mt-2 space-y-1">
                            <li>Upload an Excel (.xlsx) or CSV (.csv) file.</li>
                            <li>The file must contain the following columns: {REQUIRED_COLUMNS.join(', ')}.</li>
                            <li>Click below to download a template with the correct headers.</li>
                        </ul>
                         <Button type="button" variant="secondary" className="!text-xs !py-1 !px-2 mt-3" onClick={handleDownloadTemplate}>
                           Download CSV Template
                         </Button>
                    </div>

                    {/* File Upload and Agent Assignment */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label htmlFor="file-upload" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Upload File</label>
                            <input id="file-upload" type="file" accept=".xlsx, .csv" onChange={handleFileChange} className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-pink-50 file:text-pink-700 hover:file:bg-pink-100" />
                        </div>
                        <div>
                            <label htmlFor="agent-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Assign to Agent</label>
                            <select
                                id="agent-select"
                                value={assignedAgentId}
                                onChange={(e) => setAssignedAgentId(Number(e.target.value))}
                                className="mt-1 block w-full pl-3 pr-10 py-2 text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm rounded-md"
                            >
                                <option value="" disabled>Select an agent</option>
                                {activeAgents.map(agent => (
                                    <option key={agent.id} value={agent.id}>{`${agent.firstName} ${agent.surname}`}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {isLoading && <p className="text-center text-gray-500">Parsing file...</p>}
                    {error && <p className="text-center text-red-600 bg-red-50 dark:bg-red-900/50 dark:text-red-300 p-3 rounded-md">{error}</p>}
                    
                    {/* Data Preview */}
                    {parsedData.length > 0 && (
                        <div>
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Data Preview (first 5 rows):</p>
                            <div className="overflow-x-auto border dark:border-gray-600 rounded-lg max-h-48">
                                <table className="min-w-full text-sm">
                                    <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0">
                                        <tr>
                                            {Object.keys(parsedData[0]).map(key => <th key={key} className="p-2 text-left font-medium text-gray-600 dark:text-gray-300">{key}</th>)}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                                        {parsedData.slice(0, 5).map((row, i) => (
                                            <tr key={i} className="bg-white dark:bg-gray-800">
                                                {Object.values(row).map((val, j) => <td key={j} className="p-2 whitespace-nowrap text-gray-800 dark:text-gray-300">{String(val)}</td>)}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>

                <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-3 flex justify-end space-x-2 rounded-b-lg">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="button" onClick={handleImport} disabled={isLoading || !!error || parsedData.length === 0 || !assignedAgentId}>
                        Import {parsedData.length > 0 ? `${parsedData.length} Customers` : ''}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default ImportCustomersModal;