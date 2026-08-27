/* =============================================================================
   CommerceOS — Supplier List & Mapping Page
   =============================================================================
   Displays full-width, responsive supplier catalog with vendor performance ratings,
   payment terms, search filtering, and clean modal for viewing/mapping SKUs.
   ============================================================================= */

import { useState } from 'react';
import { useSupplierQuery, useSupplierProductsQuery } from '../hooks/useSupplierQuery';
import {
  createSupplier,
  mapSupplierProduct,
  listProductsForMapping,
  type SupplierResponse,
  type ProductOption,
} from '../api/supplier';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Dialog from '../components/ui/Dialog';
import StatCard from '../components/common/StatCard';
import CsvImportModal, { type CsvColumn } from '../components/common/CsvImportModal';
import { Plus, Link as LinkIcon, Building2, Search, Users, Star, Clock, Upload } from 'lucide-react';

const SUPPLIER_CSV_COLUMNS: CsvColumn[] = [
  { key: 'name', label: 'Supplier Name', required: true, type: 'string' },
  { key: 'contactEmail', label: 'Contact Email', required: true, type: 'email' },
  { key: 'phone', label: 'Phone', type: 'string' },
  { key: 'paymentTerms', label: 'Payment Terms', type: 'string' },
];

const SUPPLIER_SAMPLE_DATA = [
  { name: 'Apex Industrial Parts', contactEmail: 'sales@apexind.com', phone: '+1 555-0199', paymentTerms: 'NET_30' },
  { name: 'Global Logistics Hub', contactEmail: 'orders@globallog.com', phone: '+1 555-0144', paymentTerms: 'NET_60' },
];

function PerformanceBadge({ rate }: { rate: number | undefined }) {
  if (rate === undefined || rate === null) {
    return <span className="badge-neutral">N/A</span>;
  }
  let variantClass = 'badge-success';
  if (rate < 85) variantClass = 'badge-danger';
  else if (rate < 95) variantClass = 'badge-warning';

  return <span className={variantClass}>{rate}%</span>;
}

export default function SupplierListPage() {
  const { data: pagedData, isLoading, error, refetch } = useSupplierQuery();
  const suppliers = pagedData?.content ?? [];
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState<SupplierResponse | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);

  // Mapped products for selected supplier
  const { data: mappedProducts, refetch: refetchMappings } = useSupplierProductsQuery(
    selectedSupplier?.id ?? null,
  );

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('NET_30');

  // Mapping form states
  const [availableProducts, setAvailableProducts] = useState<ProductOption[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [unitCost, setUnitCost] = useState('');
  const [leadTimeDays, setLeadTimeDays] = useState('7');
  const [isPrimary, setIsPrimary] = useState(false);

  const handleCreateSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createSupplier({ name, contactEmail: email, phone, paymentTerms });
      setShowAddModal(false);
      setName('');
      setEmail('');
      setPhone('');
      refetch();
    } catch {
      alert('Failed to create supplier');
    }
  };

  const openDetails = (supplier: SupplierResponse) => {
    setSelectedSupplier(supplier);
    setShowDetailsModal(true);
  };

  const openMapModal = async (supplier?: SupplierResponse) => {
    if (supplier) setSelectedSupplier(supplier);
    try {
      const prods = await listProductsForMapping();
      setAvailableProducts(prods);
      if (prods.length > 0) setSelectedProductId(prods[0].id);
      setShowMapModal(true);
    } catch {
      alert('Failed to load products for mapping');
    }
  };

  const handleMapProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSupplier || !selectedProductId) return;
    try {
      await mapSupplierProduct(selectedSupplier.id, {
        productId: selectedProductId,
        unitCost: parseFloat(unitCost),
        leadTimeDays: parseInt(leadTimeDays, 10),
        isPrimary,
      });
      setShowMapModal(false);
      setUnitCost('');
      refetchMappings();
    } catch {
      alert('Failed to map product');
    }
  };

  const filteredSuppliers = suppliers.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.contactEmail && s.contactEmail.toLowerCase().includes(searchTerm.toLowerCase())),
  );

  return (
    <div className="page-container">
      {/* Page Header */}
      <PageHeader
        title="Supplier Network"
        subtitle="Vendor relationship directory, fulfillment ratings, and SKU catalog mappings"
        badge={<Badge variant="neutral">{suppliers.length} Vendors</Badge>}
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
              onClick={() => setShowAddModal(true)}
            >
              Add Supplier
            </Button>
          </div>
        }
      />

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard
          title="Active Vendors"
          value={suppliers.length}
          subtitle="Contracted suppliers"
          icon={<Users className="w-5 h-5 text-primary-600 dark:text-primary-400" />}
        />
        <StatCard
          title="Avg Fulfillment Rating"
          value="96.2%"
          subtitle="Weighted SLA score"
          delta={{ value: '+1.4%', isPositive: true }}
          icon={<Star className="w-5 h-5 text-amber-500" />}
        />
        <StatCard
          title="Avg Lead Time"
          value="5.8 days"
          subtitle="Across active catalogs"
          icon={<Clock className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
        />
      </div>

      {/* Search and Filters */}
      <Card className="p-4 mb-6">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search suppliers by name or email..."
            className="input-field pl-9"
          />
        </div>
      </Card>

      {/* Supplier Directory Table */}
      {isLoading ? (
        <Card className="p-8 text-center text-slate-500 dark:text-slate-400 text-sm">
          Loading suppliers...
        </Card>
      ) : error ? (
        <Card className="p-6 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60">
          Failed to load suppliers.
        </Card>
      ) : (
        <div className="w-full bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-card dark:shadow-card-dark">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">Supplier Name</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Payment Terms</th>
                  <th className="py-3.5 px-4 text-center">Fulfillment Rate</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {filteredSuppliers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400 dark:text-slate-500 text-sm">
                      No matching suppliers found.
                    </td>
                  </tr>
                ) : (
                  filteredSuppliers.map((supplier) => (
                    <tr
                      key={supplier.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            <Building2 className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white leading-tight">
                              {supplier.name}
                            </p>
                            <p className="text-xs font-mono text-slate-400 dark:text-slate-500 mt-0.5">
                              ID: {supplier.id.slice(0, 8)}...
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="text-slate-900 dark:text-slate-200">{supplier.contactEmail || '--'}</p>
                        <p className="text-xs text-slate-400 dark:text-slate-500">{supplier.phone || ''}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="badge-neutral">
                          {supplier.paymentTerms.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <PerformanceBadge rate={supplier.performance?.fulfillmentRate} />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => openDetails(supplier)}
                          >
                            Catalog
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            leftIcon={<LinkIcon className="w-3.5 h-3.5" />}
                            onClick={() => openMapModal(supplier)}
                          >
                            Map SKU
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Supplier Modal */}
      {showAddModal && (
        <Dialog
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          title="Add New Supplier"
          description="Register a new vendor and configure standard commercial terms"
        >
          <form onSubmit={handleCreateSupplier} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Company / Vendor Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Apex Industrial Supplies"
                className="input-field"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="vendor@company.com"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Phone
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Payment Terms
              </label>
              <select
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value)}
                className="input-field"
              >
                <option value="NET_15">Net 15</option>
                <option value="NET_30">Net 30</option>
                <option value="NET_60">Net 60</option>
                <option value="DUE_ON_RECEIPT">Due on Receipt</option>
                <option value="ADVANCE">Advance</option>
              </select>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Save Supplier
              </Button>
            </div>
          </form>
        </Dialog>
      )}

      {/* Supplier Catalog Details Modal */}
      {showDetailsModal && selectedSupplier && (
        <Dialog
          isOpen={showDetailsModal}
          onClose={() => setShowDetailsModal(false)}
          title={`${selectedSupplier.name} — Catalog SKUs`}
          description="Mapped products, pricing, and contracted lead times"
          maxWidth="lg"
        >
          <div className="space-y-4">
            <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800/80 p-3 rounded-lg border border-slate-200/80 dark:border-slate-700">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Payment Terms</p>
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  {selectedSupplier.paymentTerms.replace('_', ' ')}
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                onClick={() => {
                  setShowDetailsModal(false);
                  openMapModal(selectedSupplier);
                }}
              >
                Map New SKU
              </Button>
            </div>

            {mappedProducts && mappedProducts.length > 0 ? (
              <div className="max-h-72 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-800">
                {mappedProducts.map((item) => (
                  <div key={item.id} className="p-3 flex items-center justify-between text-xs hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">Product ID: {item.productId}</p>
                      <p className="text-slate-400 font-mono text-[11px]">{item.isPrimary ? 'Primary Vendor' : 'Secondary Vendor'}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold font-mono text-slate-900 dark:text-white">${item.unitCost?.toFixed(2)}</p>
                      <p className="text-slate-500 dark:text-slate-400">{item.leadTimeDays} days lead</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-slate-400 dark:text-slate-500 text-xs">
                No SKUs mapped to this supplier yet.
              </div>
            )}
          </div>
        </Dialog>
      )}

      {/* Map SKU Modal */}
      {showMapModal && selectedSupplier && (
        <Dialog
          isOpen={showMapModal}
          onClose={() => setShowMapModal(false)}
          title={`Map SKU to ${selectedSupplier.name}`}
          description="Establish unit cost and lead time parameters"
        >
          <form onSubmit={handleMapProduct} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Select Product SKU *
              </label>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="input-field"
                required
              >
                {availableProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.sku})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Unit Cost ($) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={unitCost}
                  onChange={(e) => setUnitCost(e.target.value)}
                  placeholder="45.00"
                  className="input-field font-mono"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Lead Time (Days)
                </label>
                <input
                  type="number"
                  min="1"
                  value={leadTimeDays}
                  onChange={(e) => setLeadTimeDays(e.target.value)}
                  className="input-field font-mono"
                  required
                />
              </div>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="isPrimary"
                checked={isPrimary}
                onChange={(e) => setIsPrimary(e.target.checked)}
                className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
              />
              <label htmlFor="isPrimary" className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                Set as Primary Vendor for this SKU
              </label>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowMapModal(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Confirm Mapping
              </Button>
            </div>
          </form>
        </Dialog>
      )}

      {/* CSV Import Modal */}
      {showCsvModal && (
        <CsvImportModal
          isOpen={showCsvModal}
          onClose={() => setShowCsvModal(false)}
          title="Import Suppliers from CSV"
          description="Bulk upload vendor accounts with automatic format validation"
          columns={SUPPLIER_CSV_COLUMNS}
          sampleData={SUPPLIER_SAMPLE_DATA}
          sampleFilename="commerceos-suppliers-sample.csv"
          onImport={async (rows) => {
            for (const row of rows) {
              await createSupplier({
                name: row.name as string,
                contactEmail: row.contactEmail as string,
                phone: (row.phone as string) || undefined,
                paymentTerms: (row.paymentTerms as string) || 'NET_30',
              });
            }
            refetch();
          }}
        />
      )}
    </div>
  );
}
