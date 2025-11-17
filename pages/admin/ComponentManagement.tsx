import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
// FIX: Changed import from mockApi to apiService to use the persistent backend.
import { api } from '../../services/apiService';
import { ComponentData } from '../../types';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import Modal from '../../components/ui/Modal';
import { exportComponentsToExcel } from '../../utils/excel';
import { PANELS, CATEGORIES } from '../../constants';

const Highlight: React.FC<{ text: string; highlight: string }> = ({ text, highlight }) => {
  if (!highlight.trim()) {
    return <span>{text}</span>;
  }
  const regex = new RegExp(`(${highlight})`, 'gi');
  const parts = text.split(regex);
  return (
    <span>
      {parts.map((part, i) =>
        part.toLowerCase() === highlight.toLowerCase() ? (
          <mark key={i} className="bg-yellow-200 dark:bg-yellow-600 rounded px-1 text-black">
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </span>
  );
};


const ComponentManagement: React.FC = () => {
  const [components, setComponents] = useState<ComponentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [panelFilter, setPanelFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  const headerCheckboxRef = useRef<HTMLInputElement>(null);

  const fetchComponents = async () => {
    setLoading(true);
    const data = await api.getComponents();
    setComponents(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchComponents();
  }, []);

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this component?')) {
      await api.deleteComponent(id);
      fetchComponents();
    }
  };
  
  const handleDeleteSelected = () => {
    setIsDeleteModalOpen(true);
  };

  const confirmDeleteSelected = async () => {
    await api.deleteComponents(selectedIds);
    setSelectedIds([]);
    setIsDeleteModalOpen(false);
    fetchComponents();
  };


  const filteredComponents = useMemo(() => {
    const lowercasedFilter = searchTerm.toLowerCase();
    if (!lowercasedFilter) {
        return components.filter(c => 
            (panelFilter === 'All' || c.panel === panelFilter) &&
            (categoryFilter === 'All' || c.category === categoryFilter)
        );
    }
    return components.filter(c => 
      (
        c.name.toLowerCase().includes(lowercasedFilter) || 
        c.item_code.toLowerCase().includes(lowercasedFilter) ||
        (c.part_number && c.part_number.toLowerCase().includes(lowercasedFilter)) ||
        (c.manufacturer && c.manufacturer.toLowerCase().includes(lowercasedFilter))
      ) &&
      (panelFilter === 'All' || c.panel === panelFilter) &&
      (categoryFilter === 'All' || c.category === categoryFilter)
    );
  }, [components, searchTerm, panelFilter, categoryFilter]);
  
  useEffect(() => {
    if (headerCheckboxRef.current) {
      const allVisibleSelected = filteredComponents.length > 0 && selectedIds.length === filteredComponents.length;
      headerCheckboxRef.current.checked = allVisibleSelected;
      headerCheckboxRef.current.indeterminate = !allVisibleSelected && selectedIds.length > 0;
    }
  }, [selectedIds, filteredComponents]);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filteredComponents.map(c => c.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: number) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };
  
  if (loading) return <Spinner size="lg" />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">📦 Manage Components</h1>
        <div className="space-x-2">
            {selectedIds.length > 0 && (
                <Button variant="danger" onClick={handleDeleteSelected}>
                  Delete Selected ({selectedIds.length})
                </Button>
            )}
            <Button onClick={() => exportComponentsToExcel(filteredComponents)}>Export to Excel</Button>
            <Link to="/admin/components/new">
              <Button>➕ Add Component</Button>
            </Link>
        </div>
      </div>

      <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow space-y-4 md:space-y-0 md:flex md:justify-between md:items-center">
          <input 
            type="text"
            placeholder="Search by name, code, part #, or manufacturer..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 w-full md:w-1/3"
          />
          <div className="flex space-x-4">
            <select value={panelFilter} onChange={e => setPanelFilter(e.target.value)} className="p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600">
                {PANELS.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600">
                <option value="All">All Categories</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
      </div>

      <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th scope="col" className="p-4">
                 <input
                    type="checkbox"
                    ref={headerCheckboxRef}
                    onChange={handleSelectAll}
                    className="form-checkbox h-4 w-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                  />
              </th>
              <th scope="col" className="py-3 px-6">Item Code</th>
              <th scope="col" className="py-3 px-6">Name</th>
              <th scope="col" className="py-3 px-6">Category</th>
              <th scope="col" className="py-3 px-6">Panel</th>
              <th scope="col" className="py-3 px-6">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredComponents.map(component => (
              <tr key={component.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                <td className="w-4 p-4">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(component.id)}
                    onChange={() => handleSelectOne(component.id)}
                    className="form-checkbox h-4 w-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                  />
                </td>
                <td className="py-4 px-6 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                  <Highlight text={component.item_code} highlight={searchTerm} />
                </td>
                <td className="py-4 px-6">
                  <Highlight text={component.name} highlight={searchTerm} />
                </td>
                <td className="py-4 px-6">{component.category}</td>
                <td className="py-4 px-6">{component.panel}</td>
                <td className="py-4 px-6 space-x-2">
                  <Link to={`/admin/components/${component.id}/edit`}><Button size="sm" variant="secondary">Edit</Button></Link>
                  <Button size="sm" variant="danger" onClick={() => handleDelete(component.id)}>Delete</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredComponents.length === 0 && <p className="p-4 text-center">No components found.</p>}
      </div>
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Bulk Deletion"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDeleteSelected}>
              Delete
            </Button>
          </>
        }
      >
        <p className="text-gray-700 dark:text-gray-300">
          Are you sure you want to permanently delete the <strong>{selectedIds.length}</strong> selected components? This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
};

export default ComponentManagement;