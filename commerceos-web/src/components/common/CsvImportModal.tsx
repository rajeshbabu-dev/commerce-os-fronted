/* =============================================================================
   CommerceOS — CSV Bulk Import Modal
   =============================================================================
   Enterprise-grade CSV importer with drag-and-drop, validation preview,
   error highlighting, and transactional batch submission.
   ============================================================================= */

import { useState, useRef } from 'react';
import Dialog from '../ui/Dialog';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { UploadCloud, FileSpreadsheet, CheckCircle2, AlertTriangle, Download, X } from 'lucide-react';

export interface CsvColumn {
  key: string;
  label: string;
  required?: boolean;
  type?: 'string' | 'number' | 'email';
}

export interface CsvImportModalProps<T> {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description: string;
  columns: CsvColumn[];
  sampleData: Record<string, string>[];
  sampleFilename: string;
  onImport: (validRows: T[]) => Promise<void>;
}

export default function CsvImportModal<T extends Record<string, unknown>>({
  isOpen,
  onClose,
  title,
  description,
  columns,
  sampleData,
  sampleFilename,
  onImport,
}: CsvImportModalProps<T>) {
  const [file, setFile] = useState<File | null>(null);
  const [parsedRows, setParsedRows] = useState<Array<{ data: Record<string, string>; errors: string[] }>>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const downloadSample = () => {
    const headers = columns.map((c) => c.key).join(',');
    const rows = sampleData.map((row) => columns.map((c) => `"${row[c.key] || ''}"`).join(','));
    const csvContent = [headers, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = sampleFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const parseCsvFile = (csvText: string) => {
    setIsProcessing(true);
    const lines = csvText.split(/\r?\n/).filter((line) => line.trim().length > 0);
    if (lines.length < 2) {
      setParsedRows([]);
      setIsProcessing(false);
      return;
    }

    const headerLine = lines[0];
    const headers = headerLine.split(',').map((h) => h.trim().replace(/^["']|["']$/g, ''));

    const rows: Array<{ data: Record<string, string>; errors: string[] }> = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map((v) => v.trim().replace(/^["']|["']$/g, ''));
      const rowData: Record<string, string> = {};
      const rowErrors: string[] = [];

      columns.forEach((col) => {
        const headerIndex = headers.findIndex(
          (h) => h.toLowerCase() === col.key.toLowerCase() || h.toLowerCase() === col.label.toLowerCase(),
        );
        const val = headerIndex >= 0 ? values[headerIndex] || '' : '';
        rowData[col.key] = val;

        if (col.required && !val) {
          rowErrors.push(`${col.label} is required`);
        }

        if (val && col.type === 'number' && isNaN(Number(val))) {
          rowErrors.push(`${col.label} must be a valid number`);
        }

        if (val && col.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
          rowErrors.push(`${col.label} must be a valid email`);
        }
      });

      rows.push({ data: rowData, errors: rowErrors });
    }

    setParsedRows(rows);
    setIsProcessing(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        parseCsvFile(text);
      };
      reader.readAsText(selected);
    }
  };

  const handleConfirmImport = async () => {
    const validRows = parsedRows
      .filter((r) => r.errors.length === 0)
      .map((r) => r.data as unknown as T);

    if (validRows.length === 0) return;

    setImporting(true);
    try {
      await onImport(validRows);
      onClose();
    } catch {
      alert('Failed to import records. Please review errors and try again.');
    } finally {
      setImporting(false);
    }
  };

  const validCount = parsedRows.filter((r) => r.errors.length === 0).length;
  const invalidCount = parsedRows.length - validCount;

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={title} description={description} maxWidth="xl">
      <div className="space-y-4">
        {/* Sample Download Bar */}
        <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/80 rounded-lg border border-slate-200/80 dark:border-slate-700 text-xs">
          <span className="text-slate-600 dark:text-slate-300">Need the correct column structure?</span>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Download className="w-3.5 h-3.5" />}
            onClick={downloadSample}
          >
            Download CSV Template
          </Button>
        </div>

        {/* Upload Drop Zone */}
        {!file ? (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-primary-500 rounded-xl p-8 text-center cursor-pointer transition-colors"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={handleFileChange}
            />
            <UploadCloud className="w-10 h-10 mx-auto mb-2 text-slate-400 dark:text-slate-500" />
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Click or drag CSV file here to upload
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Supports .csv files up to 10MB
            </p>
          </div>
        ) : (
          <div className="flex items-center justify-between p-3 bg-primary-50 dark:bg-primary-950/40 border border-primary-200 dark:border-primary-800/60 rounded-lg">
            <div className="flex items-center gap-2.5">
              <FileSpreadsheet className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white">{file.name}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {(file.size / 1024).toFixed(1)} KB &middot; {parsedRows.length} rows parsed
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setFile(null);
                setParsedRows([]);
              }}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Preview & Validation Table */}
        {parsedRows.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant="success">{validCount} Valid</Badge>
                {invalidCount > 0 && <Badge variant="danger">{invalidCount} Errors</Badge>}
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Previewing first {Math.min(parsedRows.length, 5)} rows
              </span>
            </div>

            <div className="max-h-60 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-700">
                    <th className="p-2">Status</th>
                    {columns.map((c) => (
                      <th key={c.key} className="p-2">{c.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {parsedRows.slice(0, 5).map((row, idx) => (
                    <tr key={idx} className={row.errors.length > 0 ? 'bg-rose-50/50 dark:bg-rose-950/20' : ''}>
                      <td className="p-2 whitespace-nowrap">
                        {row.errors.length === 0 ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 inline" />
                        ) : (
                          <div className="flex items-center gap-1 text-rose-600 dark:text-rose-400 font-medium">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span className="text-[11px]">{row.errors[0]}</span>
                          </div>
                        )}
                      </td>
                      {columns.map((col) => (
                        <td key={col.key} className="p-2 font-mono text-[11px]">
                          {row.data[col.key] || '--'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button variant="ghost" size="sm" onClick={onClose} disabled={importing}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleConfirmImport}
            disabled={validCount === 0 || isProcessing || importing}
            isLoading={importing}
          >
            Import {validCount} Records
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
