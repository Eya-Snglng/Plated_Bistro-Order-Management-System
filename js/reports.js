// Reports and transaction history functions

function renderTransactions(dateStart = null, dateEnd = null) {
    const transactionsContainer = document.getElementById('transactions-container');
    if (!transactionsContainer) return;

    let orders = getOrders();
    const products = getProducts();
    const users = getUsers();

    // Filter by date range if provided
    if (dateStart && dateEnd) {
        const startDate = new Date(dateStart);
        const endDate = new Date(dateEnd);
        endDate.setHours(23, 59, 59, 999); // Include the entire end date

        orders = orders.filter(order => {
            const orderDate = new Date(order.date_added);
            return orderDate >= startDate && orderDate <= endDate;
        });
    }

    // Sort by date (newest first)
    orders.sort((a, b) => new Date(b.date_added) - new Date(a.date_added));

    // Calculate total
    let grandTotal = 0;
    orders.forEach(order => {
        grandTotal += order.total_amount;
    });

    // Render table
    renderTransactionsTable(orders, users, grandTotal);

    // Store filtered orders for PDF export
    window.filteredOrders = orders;
}

function renderTransactionsTable(orders, users, grandTotal) {
    const transactionsContainer = document.getElementById('transactions-container');
    if (!transactionsContainer) return;

    transactionsContainer.innerHTML = '';

    if (orders.length === 0) {
        transactionsContainer.innerHTML = '<p style="text-align: center; padding: 20px;">No transactions found for the selected date range.</p>';
        return;
    }

    const table = document.createElement('table');
    table.className = 'transactions-table';
    table.innerHTML = `
        <thead>
            <tr>
                <th>Order ID</th>
                <th>Date</th>
                <th>Cashier</th>
                <th>Items</th>
                <th>Total Amount</th>
            </tr>
        </thead>
        <tbody>
            ${orders.map(order => {
                const cashier = users.find(u => u.id === order.cashier_id);
                const cashierName = cashier ? cashier.username : 'Unknown';
                const itemsSummary = order.items.map(item => 
                    `${item.product_name} (${item.quantity}x)`
                ).join(', ');
                
                return `
                    <tr>
                        <td>#${order.id}</td>
                        <td>${formatDate(order.date_added)}</td>
                        <td>${cashierName}</td>
                        <td>${itemsSummary}</td>
                        <td>${formatCurrency(order.total_amount)}</td>
                    </tr>
                `;
            }).join('')}
        </tbody>
        <tfoot>
            <tr>
                <td colspan="4" style="text-align: right; font-weight: bold;">Total:</td>
                <td style="font-weight: bold;">${formatCurrency(grandTotal)}</td>
            </tr>
        </tfoot>
    `;

    transactionsContainer.appendChild(table);
}

function handleDateFilter() {
    const dateStart = document.getElementById('date-start').value;
    const dateEnd = document.getElementById('date-end').value;

    if (dateStart && dateEnd && dateStart > dateEnd) {
        alert('Start date cannot be later than end date.');
        return;
    }

    renderTransactions(dateStart || null, dateEnd || null);
}

function generatePDFReport() {
    // Load jsPDF library dynamically if not already loaded
    if (typeof window.jspdf === 'undefined') {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
        script.onload = () => {
            setTimeout(() => generatePDF(), 100); // Small delay to ensure library is fully loaded
        };
        document.head.appendChild(script);
    } else {
        generatePDF();
    }
}

function generatePDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const orders = window.filteredOrders || getOrders();
    const users = getUsers();
    const products = getProducts();

    // Get date range
    const dateStart = document.getElementById('date-start')?.value || '';
    const dateEnd = document.getElementById('date-end')?.value || '';

    // Title
    doc.setFontSize(18);
    doc.text('Transaction Report', 14, 20);
    
    // Date range
    doc.setFontSize(10);
    if (dateStart && dateEnd) {
        doc.text(`Date Range: ${dateStart} to ${dateEnd}`, 14, 30);
    } else {
        doc.text('Date Range: All Transactions', 14, 30);
    }
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 36);

    // Table data
    let yPos = 50;
    const pageHeight = doc.internal.pageSize.height;
    const margin = 14;
    const rowHeight = 8;

    // Table header
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text('Order ID', margin, yPos);
    doc.text('Date', margin + 25, yPos);
    doc.text('Cashier', margin + 70, yPos);
    doc.text('Items', margin + 100, yPos);
    doc.text('Amount', margin + 160, yPos);
    yPos += rowHeight;

    // Draw line under header
    doc.setLineWidth(0.5);
    doc.line(margin, yPos, margin + 190, yPos);
    yPos += 3;

    // Table rows
    doc.setFont(undefined, 'normal');
    doc.setFontSize(9);
    
    let grandTotal = 0;

    orders.forEach((order, index) => {
        // Check if we need a new page
        if (yPos > pageHeight - 30) {
            doc.addPage();
            yPos = 20;
        }

        const cashier = users.find(u => u.id === order.cashier_id);
        const cashierName = cashier ? cashier.username : 'Unknown';
        const itemsSummary = order.items.map(item => 
            `${item.product_name} (${item.quantity}x)`
        ).join(', ');
        
        const orderId = `#${order.id}`;
        const date = formatDate(order.date_added);
        const amount = formatCurrency(order.total_amount);
        
        grandTotal += order.total_amount;

        // Truncate long text
        const maxWidth = 50;
        const truncatedItems = doc.splitTextToSize(itemsSummary, maxWidth);
        const truncatedCashier = doc.splitTextToSize(cashierName, 30);

        doc.text(orderId, margin, yPos);
        doc.text(date, margin + 25, yPos);
        doc.text(truncatedCashier, margin + 70, yPos);
        doc.text(truncatedItems, margin + 100, yPos);
        doc.text(amount, margin + 160, yPos);
        
        yPos += Math.max(rowHeight, truncatedItems.length * rowHeight);
    });

    // Total row
    yPos += 5;
    if (yPos > pageHeight - 30) {
        doc.addPage();
        yPos = 20;
    }
    
    doc.setFont(undefined, 'bold');
    doc.setFontSize(10);
    doc.text('Total:', margin + 130, yPos);
    doc.text(formatCurrency(grandTotal), margin + 160, yPos);

    // Save PDF
    const fileName = dateStart && dateEnd 
        ? `transaction-report-${dateStart}-to-${dateEnd}.pdf`
        : `transaction-report-all.pdf`;
    doc.save(fileName);
}

// Initialize reports when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('transactions-container')) {
        renderTransactions();
        
        const filterBtn = document.getElementById('filter-btn');
        if (filterBtn) {
            filterBtn.addEventListener('click', handleDateFilter);
        }
        
        const printBtn = document.getElementById('print-pdf-btn');
        if (printBtn) {
            printBtn.addEventListener('click', generatePDFReport);
        }
    }
});

