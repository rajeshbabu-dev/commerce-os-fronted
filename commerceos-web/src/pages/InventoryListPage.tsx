/* =============================================================================
   CommerceOS — Inventory List Page
   =============================================================================
   Inspired by Reference 2 (Dribbble 22278875).
   Table showing product, quantity on hand, reorder point, and status badge.
   Uses TanStack Query for live data fetching.
   Includes "Add Inventory" modal to create products & stock items with live refresh.
   ============================================================================= */

import { useState } from 'react';
import { useInventoryQuery } from '../hooks/useInventoryQuery';
import {
  createProduct,
  createStockItem,
  listProducts,
  type StockItemResponse,
  type ProductResponse,
} from '../api/inventory';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Dialog from '../components/ui/Dialog';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import CsvImportModal, { type CsvColumn } from '../components/common/CsvImportModal';
import { Search, Plus, Package, Boxes, CheckCircle2, AlertTriangle, XCircle, Upload, Sparkles } from 'lucide-react';

const INVENTORY_CSV_COLUMNS: CsvColumn[] = [
  { key: 'name', label: 'Product Name', required: true, type: 'string' },
  { key: 'sku', label: 'SKU Code', required: true, type: 'string' },
  { key: 'quantityOnHand', label: 'Quantity On Hand', required: true, type: 'number' },
  { key: 'reorderPoint', label: 'Reorder Point', type: 'number' },
  { key: 'safetyStock', label: 'Safety Stock', type: 'number' },
  { key: 'unitOfMeasure', label: 'Unit of Measure', type: 'string' },
];

const INVENTORY_SAMPLE_DATA = [
  { name: 'Industrial Servo Motor 24V', sku: 'A7K291', quantityOnHand: '150', reorderPoint: '25', safetyStock: '10', unitOfMeasure: 'UNIT' },
  { name: 'High-Precision Pressure Sensor', sku: 'P4X8M2', quantityOnHand: '80', reorderPoint: '15', safetyStock: '5', unitOfMeasure: 'UNIT' },
];

function getItemStatus(item: StockItemResponse): 'HEALTHY' | 'LOW_STOCK' | 'OUT_OF_STOCK' {
  if (item.status) return item.status;
  if (item.quantityOnHand <= 0) return 'OUT_OF_STOCK';
  if (item.quantityOnHand <= item.reorderPoint) return 'LOW_STOCK';
  return 'HEALTHY';
}

function SummaryCards({ items }: { items: StockItemResponse[] }) {
  const total = items.length;
  const healthy = items.filter((i) => getItemStatus(i) === 'HEALTHY').length;
  const lowStock = items.filter((i) => getItemStatus(i) === 'LOW_STOCK').length;
  const outOfStock = items.filter((i) => getItemStatus(i) === 'OUT_OF_STOCK').length;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <StatCard
        title="Total SKUs"
        value={total}
        subtitle="Catalog tracked"
        icon={<Boxes className="w-5 h-5 text-primary-600 dark:text-primary-400" />}
      />
      <StatCard
        title="Healthy"
        value={healthy}
        subtitle="Above reorder threshold"
        icon={<CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
      />
      <StatCard
        title="Low Stock"
        value={lowStock}
        subtitle="Needs replenishment"
        icon={<AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />}
      />
      <StatCard
        title="Out of Stock"
        value={outOfStock}
        subtitle="Immediate deficit"
        icon={<XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />}
      />
    </div>
  );
}

export default function InventoryListPage() {
  const { data: pagedData, isLoading, error, refetch } = useInventoryQuery();
  const stockItems = pagedData?.content ?? [];
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'HEALTHY' | 'LOW_STOCK' | 'OUT_OF_STOCK'>('ALL');

  // Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [mode, setMode] = useState<'NEW_PRODUCT' | 'EXISTING_PRODUCT'>('NEW_PRODUCT');
  const [existingProducts, setExistingProducts] = useState<ProductResponse[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');

  // Form Fields
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [description, setDescription] = useState('');
  const [unitOfMeasure, setUnitOfMeasure] = useState('UNITS');
  const [quantityOnHand, setQuantityOnHand] = useState('100');
  const [reorderPoint, setReorderPoint] = useState('20');
  const [safetyStock, setSafetyStock] = useState('10');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const openAddModal = async () => {
    setFormError(null);
    try {
      const res = await listProducts({ page: 0, size: 100 });
      setExistingProducts(res.content ?? []);
      if (res.content?.length > 0) {
        setSelectedProductId(res.content[0].id);
      }
    } catch {
      // Ignore if products cannot be fetched
    }
    setShowAddModal(true);
  };

  const handleCreateInventory = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setIsSubmitting(true);

    try {
      let productId = selectedProductId;

      if (mode === 'NEW_PRODUCT') {
        if (!name.trim() || !sku.trim()) {
          setFormError('Product Name and SKU are required');
          setIsSubmitting(false);
          return;
        }

        const newProd = await createProduct({
          name: name.trim(),
          sku: sku.trim().toUpperCase(),
          description: description.trim(),
          unitOfMeasure,
        });
        productId = newProd.id;
      }

      if (!productId) {
        setFormError('Please select or create a valid product');
        setIsSubmitting(false);
        return;
      }

      await createStockItem({
        productId,
        quantityOnHand: parseInt(quantityOnHand, 10) || 0,
        reorderPoint: parseInt(reorderPoint, 10) || 0,
        safetyStock: parseInt(safetyStock, 10) || 0,
      });

      // Reset & Refresh
      setShowAddModal(false);
      setName('');
      setSku('');
      setDescription('');
      refetch();
    } catch (err: unknown) {
      const axiosError = err as { response?: { data?: { detail?: string; message?: string } } };
      const message =
        axiosError?.response?.data?.detail ??
        axiosError?.response?.data?.message ??
        'Failed to create inventory item. SKU may already exist.';
      setFormError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredItems = stockItems.filter((item) => {
    const productName = item.product?.name || '';
    const productSku = item.product?.sku || '';
    const matchesSearch =
      productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      productSku.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (statusFilter === 'ALL') return matchesSearch;
    return matchesSearch && getItemStatus(item) === statusFilter;
  });

  return (
    <div className="page-container">
      {/* Page Header */}
      <PageHeader
        title="Inventory Management"
        subtitle="Real-time stock levels, SKU movements, and autonomous reorder triggers"
        badge={<Badge variant="neutral">{stockItems.length} SKUs</Badge>}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="md"
              leftIcon={<Upload className="w-4 h-4" />}
              onClick={() => setShowCsvModal(true)}
            >
              Import CSV
            </Button>
            <Button
              variant="primary"
              size="md"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={openAddModal}
            >
              Add Inventory
            </Button>
          </div>
        }
      />

      {/* Summary Cards */}
      <SummaryCards items={stockItems} />

      {/* Filter and Search Bar */}
      <Card className="p-4 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by Product Name or SKU..."
              className="input-field pl-9"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            {(['ALL', 'HEALTHY', 'LOW_STOCK', 'OUT_OF_STOCK'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  statusFilter === tab
                    ? 'bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 border border-primary-200/80 dark:border-primary-800'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {tab.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Inventory Data Table */}
      {isLoading ? (
        <Card className="p-8 text-center text-slate-500 dark:text-slate-400 text-sm">
          Loading inventory...
        </Card>
      ) : error ? (
        <Card className="p-6 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60">
          Failed to load inventory data. Please try again.
        </Card>
      ) : (
        <div className="w-full bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-card dark:shadow-card-dark">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">Product / SKU</th>
                  <th className="py-3.5 px-4 text-right">On Hand</th>
                  <th className="py-3.5 px-4 text-right">Reorder Point</th>
                  <th className="py-3.5 px-4 text-right">Safety Stock</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400 dark:text-slate-500 text-sm">
                      No inventory items found.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => {
                    const status = getItemStatus(item);
                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="relative w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center font-bold text-xs shrink-0">
                              <Package className="w-4 h-4" />
                              <div className="absolute -top-1 -right-1 p-0.5 bg-primary-600 text-white rounded-full" title="AI Catalog Active">
                                <Sparkles className="w-2 h-2" />
                              </div>
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-white leading-tight">
                                {item.product?.name || 'Unnamed Product'}
                              </p>
                              <p className="text-xs font-mono text-slate-400 dark:text-slate-500 mt-0.5">
                                {item.product?.sku || 'NO-SKU'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-900 dark:text-white">
                          {item.quantityOnHand}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-slate-500 dark:text-slate-400">
                          {item.reorderPoint}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-slate-500 dark:text-slate-400">
                          {item.safetyStock}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <StatusBadge status={status} />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Inventory Modal */}
      {showAddModal && (
        <Dialog
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          title="Add Inventory Item"
          description="Create a product or assign stock tracking parameters"
        >
          <div className="space-y-4">
            {formError && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-xs rounded-md">
                {formError}
              </div>
            )}

            {/* Mode Switcher */}
            <div className="flex rounded-lg p-1 bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setMode('NEW_PRODUCT')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  mode === 'NEW_PRODUCT'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                New Product & Stock
              </button>
              <button
                type="button"
                onClick={() => setMode('EXISTING_PRODUCT')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  mode === 'EXISTING_PRODUCT'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Existing Catalog SKU
              </button>
            </div>

            <form onSubmit={handleCreateInventory} className="space-y-3.5">
              {mode === 'NEW_PRODUCT' ? (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Industrial Drill Bit Set"
                      className="input-field"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        SKU Identifier *
                      </label>
                      <input
                        type="text"
                        value={sku}
                        onChange={(e) => setSku(e.target.value)}
                        placeholder="e.g. IND-DRL-001"
                        className="input-field uppercase font-mono"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Unit of Measure
                      </label>
                      <select
                        value={unitOfMeasure}
                        onChange={(e) => setUnitOfMeasure(e.target.value)}
                        className="input-field"
                      >
                        <option value="UNITS">Units (pcs)</option>
                        <option value="BOXES">Boxes</option>
                        <option value="KG">Kilograms (kg)</option>
                        <option value="LITERS">Liters (L)</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Description
                    </label>
                    <input
                      type="text"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Optional specifications..."
                      className="input-field"
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Select Catalog Product
                  </label>
                  <select
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="input-field"
                  >
                    {existingProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.sku})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Stock Parameters */}
              <div className="grid grid-cols-3 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    value={quantityOnHand}
                    onChange={(e) => setQuantityOnHand(e.target.value)}
                    min="0"
                    className="input-field font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Reorder Point
                  </label>
                  <input
                    type="number"
                    value={reorderPoint}
                    onChange={(e) => setReorderPoint(e.target.value)}
                    min="0"
                    className="input-field font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Safety Stock
                  </label>
                  <input
                    type="number"
                    value={safetyStock}
                    onChange={(e) => setSafetyStock(e.target.value)}
                    min="0"
                    className="input-field font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={isSubmitting}
                >
                  Save Inventory Item
                </Button>
              </div>
            </form>
          </div>
        </Dialog>
      )}

      {/* CSV Import Modal */}
      {showCsvModal && (
        <CsvImportModal
          isOpen={showCsvModal}
          onClose={() => setShowCsvModal(false)}
          title="Import Products & Inventory from CSV"
          description="Bulk create catalog SKUs and initialize warehouse stock levels"
          columns={INVENTORY_CSV_COLUMNS}
          sampleData={INVENTORY_SAMPLE_DATA}
          sampleFilename="commerceos-inventory-sample.csv"
          onImport={async (rows) => {
            for (const row of rows) {
              const product = await createProduct({
                name: row.name as string,
                sku: row.sku as string,
                unitOfMeasure: (row.unitOfMeasure as string) || 'UNIT',
              });
              await createStockItem({
                productId: product.id,
                quantityOnHand: parseInt(row.quantityOnHand as string, 10) || 0,
                reorderPoint: parseInt(row.reorderPoint as string, 10) || 10,
                safetyStock: parseInt(row.safetyStock as string, 10) || 5,
              });
            }
            refetch();
          }}
        />
      )}
    </div>
  );
}
