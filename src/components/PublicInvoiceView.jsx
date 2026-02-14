import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import { Loader2, Download, AlertCircle, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { generateInvoicePDF } from '@/lib/pdfGenerator';

const PublicInvoiceView = () => {
    // In a real router we'd use useParams(), but here we parse window location for the mock route
    // Assumes path /portal/:token
    const [invoice, setInvoice] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const path = window.location.pathname;
        const token = path.split('/portal/')[1];
        if (token) fetchInvoice(token);
        else setError("Invalid Link");
    }, []);

    const fetchInvoice = async (token) => {
        try {
            const { data, error } = await supabase.functions.invoke('get-public-invoice', {
                body: { publicToken: token }
            });
            
            if (error) throw error;
            if (data.error) throw new Error(data.error);
            setInvoice(data.invoice);
        } catch (err) {
            console.error(err);
            setError("Invoice not found or link expired.");
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin w-8 h-8 text-purple-600" /></div>;

    if (error) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
            <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
            <h1 className="text-2xl font-bold text-gray-900">Unable to load invoice</h1>
            <p className="text-gray-600">{error}</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
                <div className="bg-white shadow-xl rounded-2xl overflow-hidden">
                    <div className="bg-purple-600 p-6 flex justify-between items-center text-white">
                        <div className="flex items-center gap-2">
                            <Building2 className="w-6 h-6" />
                            <span className="font-bold text-lg">{invoice.business_snapshot?.business_name || 'Invoice'}</span>
                        </div>
                        <Button variant="secondary" size="sm" onClick={() => generateInvoicePDF(invoice, invoice.business_snapshot)}>
                            <Download className="w-4 h-4 mr-2" /> Download PDF
                        </Button>
                    </div>
                    
                    <div className="p-8">
                        <div className="flex justify-between mb-8">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">INVOICE</h1>
                                <p className="text-gray-500">#{invoice.invoice_number}</p>
                            </div>
                            <div className="text-right">
                                <div className={`inline-block px-3 py-1 rounded-full text-sm font-bold mb-2 ${invoice.payment_status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}`}>
                                    {invoice.payment_status?.toUpperCase() || 'UNPAID'}
                                </div>
                                <p className="text-2xl font-bold text-gray-900">${invoice.grand_total.toFixed(2)}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-8 mb-8 text-sm">
                            <div>
                                <p className="font-bold text-gray-900 mb-1">Bill To:</p>
                                <p>{invoice.customer_snapshot?.name}</p>
                                <p>{invoice.customer_snapshot?.email}</p>
                            </div>
                            <div className="text-right">
                                <p><span className="font-bold">Date:</span> {new Date(invoice.date).toLocaleDateString()}</p>
                                {invoice.due_date && <p><span className="font-bold">Due:</span> {new Date(invoice.due_date).toLocaleDateString()}</p>}
                            </div>
                        </div>

                        <table className="w-full mb-8">
                            <thead>
                                <tr className="border-b border-gray-200">
                                    <th className="text-left py-3 text-sm font-bold text-gray-900">Description</th>
                                    <th className="text-right py-3 text-sm font-bold text-gray-900">Qty</th>
                                    <th className="text-right py-3 text-sm font-bold text-gray-900">Price</th>
                                    <th className="text-right py-3 text-sm font-bold text-gray-900">Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoice.items.map((item, i) => (
                                    <tr key={i} className="border-b border-gray-100">
                                        <td className="py-3 text-sm text-gray-600">{item.description}</td>
                                        <td className="py-3 text-sm text-gray-600 text-right">{item.quantity}</td>
                                        <td className="py-3 text-sm text-gray-600 text-right">${item.price.toFixed(2)}</td>
                                        <td className="py-3 text-sm text-gray-900 text-right font-medium">${(item.quantity * item.price).toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <div className="flex justify-end">
                            <div className="w-64 space-y-2">
                                <div className="flex justify-between text-sm"><span>Subtotal</span> <span>${invoice.subtotal.toFixed(2)}</span></div>
                                <div className="flex justify-between text-sm"><span>Tax</span> <span>${((invoice.subtotal * invoice.tax_rate)/100).toFixed(2)}</span></div>
                                <div className="flex justify-between text-lg font-bold border-t pt-2"><span>Total</span> <span>${invoice.grand_total.toFixed(2)}</span></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PublicInvoiceView;