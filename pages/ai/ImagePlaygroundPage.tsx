import React, { useState } from 'react';
import Card from '../../components/ui/Card';
import ImageGenerator from './image/ImageGenerator';
import ImageAnalysis from './image/ImageAnalysis';
import ImageEditor from './image/ImageEditor';

type Tab = 'generate' | 'analyze' | 'edit';

const ImagePlaygroundPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('generate');

  const TabButton: React.FC<{ tab: Tab; label: string }> = ({ tab, label }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`px-4 py-2 text-sm font-medium rounded-md focus:outline-none transition-colors ${
        activeTab === tab
          ? 'bg-primary-600 text-white'
          : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
      }`}
    >
      {label}
    </button>
  );

  return (
    <Card>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Image Playground</h1>
      <div className="flex space-x-2 border-b dark:border-gray-700 mb-6">
        <TabButton tab="generate" label="Generate" />
        <TabButton tab="analyze" label="Analyze" />
        <TabButton tab="edit" label="Edit" />
      </div>
      <div>
        {activeTab === 'generate' && <ImageGenerator />}
        {activeTab === 'analyze' && <ImageAnalysis />}
        {activeTab === 'edit' && <ImageEditor />}
      </div>
    </Card>
  );
};

export default ImagePlaygroundPage;
