import * as XLSX from 'xlsx';

/**
 * Exports data to an Excel file.
 * @param {Array} data - The array of objects to export.
 * @param {string} fileName - The name of the file (without extension).
 */
export const exportToExcel = (data, fileName) => {
  // Format the data for Excel
  const formattedData = data.map(item => ({
    Date: new Date(item.date).toLocaleDateString(),
    Description: item.description || '',
    Category: item.category || '',
    Amount: item.amount,
    Type: item.type || (item.amount > 0 ? 'income' : 'expense')
  }));

  // Create a new workbook and worksheet
  const worksheet = XLSX.utils.json_to_sheet(formattedData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');

  // Set column widths (optional but recommended for readability)
  const wscols = [
    { wch: 15 }, // Date
    { wch: 30 }, // Description
    { wch: 20 }, // Category
    { wch: 15 }, // Amount
    { wch: 10 }, // Type
  ];
  worksheet['!cols'] = wscols;

  // Generate and download the file
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
};
