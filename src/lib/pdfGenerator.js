import jsPDF from 'jspdf';
import 'jspdf-autotable';
import QRCode from 'qrcode';

export const generateInvoicePDF = async (invoice, businessProfile) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  
  const template = invoice.template || 'standard';

  // Define styles based on template
  const styles = {
    standard: {
      primaryColor: [111, 76, 255], // Purple
      accentColor: [240, 240, 240],
      font: 'helvetica',
      headerAlign: 'right'
    },
    minimal: {
      primaryColor: [0, 0, 0], // Black
      accentColor: [255, 255, 255],
      font: 'courier',
      headerAlign: 'left'
    },
    professional: {
      primaryColor: [15, 23, 42], // Slate 900
      accentColor: [226, 232, 240],
      font: 'times',
      headerAlign: 'center'
    }
  }[template];

  // Helpers
  const formatCurrency = (val) => `$${Number(val || 0).toFixed(2)}`;
  const primaryColor = styles.primaryColor;
  const grayColor = [100, 100, 100];

  doc.setFont(styles.font);

  // --- HEADER ---
  if (businessProfile?.logo_url) {
     try {
       const img = new Image();
       img.src = businessProfile.logo_url;
       await new Promise((resolve) => {
           img.onload = resolve;
           img.onerror = resolve;
       });
       // Adjust logo position based on template
       const logoX = template === 'professional' ? (pageWidth / 2) - 15 : 14;
       doc.addImage(img, 'PNG', logoX, 10, 30, 30); 
     } catch (e) {
       console.error("Logo load failed", e);
     }
  }

  // Title
  doc.setFontSize(20);
  doc.setTextColor(...primaryColor);
  let titleX = pageWidth - 14;
  if (template === 'minimal') titleX = 14;
  if (template === 'professional') titleX = pageWidth / 2;
  
  const titleAlign = template === 'professional' ? 'center' : (template === 'minimal' ? 'left' : 'right');
  const titleY = template === 'minimal' ? 50 : 20;

  doc.text("INVOICE", titleX, titleY, { align: titleAlign });
  
  doc.setFontSize(10);
  doc.setTextColor(...grayColor);
  doc.text(`#${invoice.invoice_number}`, titleX, titleY + 6, { align: titleAlign });

  // Payment Status Stamp if paid
  if (invoice.payment_status === 'paid') {
      doc.setTextColor(0, 150, 0);
      doc.setFontSize(14);
      doc.text("PAID", titleX, titleY + 14, { align: titleAlign });
  }

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  
  // Layout logic for addresses
  let yPos = 50;
  if (template === 'minimal') yPos = 70;
  if (template === 'professional') yPos = 60;

  // From
  const bName = businessProfile?.business_name || invoice.business_snapshot?.business_name || 'Business Name';
  doc.setFont(undefined, 'bold');
  doc.text("From:", 14, yPos);
  doc.setFont(undefined, 'normal');
  doc.text(bName, 14, yPos + 5);
  doc.text(businessProfile?.email || '', 14, yPos + 10);
  const bAddressLines = doc.splitTextToSize(businessProfile?.address || '', 80);
  doc.text(bAddressLines, 14, yPos + 15);

  // To
  const toX = pageWidth - 90;
  doc.setFont(undefined, 'bold');
  doc.text("Bill To:", toX, yPos);
  doc.setFont(undefined, 'normal');
  const cName = invoice.customer_snapshot?.name || 'Customer';
  doc.text(cName, toX, yPos + 5);
  doc.text(invoice.customer_snapshot?.email || '', toX, yPos + 10);
  const cAddressLines = doc.splitTextToSize(invoice.customer_snapshot?.address || '', 80);
  doc.text(cAddressLines, toX, yPos + 15);

  // Dates
  const dateY = yPos + 35;
  doc.text(`Date: ${new Date(invoice.date).toLocaleDateString()}`, 14, dateY);
  if (invoice.due_date) {
      doc.text(`Due Date: ${new Date(invoice.due_date).toLocaleDateString()}`, toX, dateY);
  }

  // Items Table
  const tableBody = (invoice.items || []).map(item => [
    item.description,
    item.quantity,
    formatCurrency(item.price),
    formatCurrency(item.quantity * item.price)
  ]);

  doc.autoTable({
    startY: dateY + 10,
    head: [['Description', 'Qty', 'Price', 'Total']],
    body: tableBody,
    theme: template === 'minimal' ? 'plain' : 'striped',
    headStyles: { fillColor: template === 'minimal' ? [200, 200, 200] : primaryColor, textColor: template === 'minimal' ? 0 : 255 },
    styles: { fontSize: 9, font: styles.font },
  });

  // Totals
  let finalY = doc.lastAutoTable.finalY + 10;
  const rightColX = pageWidth - 50;
  
  doc.text("Subtotal:", rightColX, finalY);
  doc.text(formatCurrency(invoice.subtotal), pageWidth - 14, finalY, { align: "right" });
  finalY += 7;
  
  if (invoice.tax_rate > 0) {
    doc.text(`Tax (${invoice.tax_rate}%):`, rightColX, finalY);
    doc.text(formatCurrency((invoice.subtotal * invoice.tax_rate) / 100), pageWidth - 14, finalY, { align: "right" });
    finalY += 7;
  }

  if (invoice.shipping > 0) {
      doc.text("Shipping:", rightColX, finalY);
      doc.text(formatCurrency(invoice.shipping), pageWidth - 14, finalY, { align: "right" });
      finalY += 7;
  }
  
  doc.setFont(undefined, 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...primaryColor);
  doc.text("Grand Total:", rightColX, finalY + 5);
  doc.text(formatCurrency(invoice.grand_total), pageWidth - 14, finalY + 5, { align: "right" });

  // Notes
  if (invoice.notes) {
      doc.setFont(undefined, 'normal');
      doc.setFontSize(10);
      doc.setTextColor(0);
      doc.text("Notes:", 14, finalY + 5);
      const noteLines = doc.splitTextToSize(invoice.notes, 120);
      doc.text(noteLines, 14, finalY + 10);
  }

  // Footer / QR
  try {
    const qrData = `Invoice: ${invoice.invoice_number}\nTotal: ${formatCurrency(invoice.grand_total)}`;
    const qrDataUrl = await QRCode.toDataURL(qrData);
    doc.addImage(qrDataUrl, 'PNG', 14, pageHeight - 35, 20, 20);
  } catch (e) {}

  doc.setFontSize(8);
  doc.setTextColor(...grayColor);
  doc.text("Thank you for your business!", 14, pageHeight - 10);
  
  doc.save(`Invoice-${invoice.invoice_number}.pdf`);
};