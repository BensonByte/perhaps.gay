import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Mail01Icon,
  SmartPhone01Icon,
  ComputerIcon,
  RefreshIcon,
  Copy01Icon,
  CheckmarkCircle02Icon,
  ArrowRight01Icon,
} from '@hugeicons/core-free-icons';
import toast from 'react-hot-toast';
import AdminLayout from '@/components/layout/AdminLayout';
import { EMAIL_TEMPLATES_LIST, TEMPLATE_CATEGORIES } from '@/lib/email-templates';

const CATEGORIES = ['All', ...TEMPLATE_CATEGORIES];

const CATEGORY_COLORS = {
  Onboarding: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Marketing: 'bg-violet-50 text-violet-700 border-violet-200',
  Authentication: 'bg-blue-50 text-blue-700 border-blue-200',
  Security: 'bg-red-50 text-red-700 border-red-200',
  Account: 'bg-amber-50 text-amber-700 border-amber-200',
  Billing: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  Collaboration: 'bg-pink-50 text-pink-700 border-pink-200',
};

export default function EmailPreview() {
  const router = useRouter();
  const [selectedTemplate, setSelectedTemplate] = useState(EMAIL_TEMPLATES_LIST[0]);
  const [previewHtml, setPreviewHtml] = useState('');
  const [viewMode, setViewMode] = useState('desktop');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedTemplate) {
      loadPreview();
    }
  }, [selectedTemplate]);

  const loadPreview = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/internal/email-preview?template=${selectedTemplate.id}`);
      setPreviewHtml(response.data.html);
    } catch (error) {
      toast.error('Failed to load preview');
    } finally {
      setLoading(false);
    }
  };

  const copyHtml = () => {
    navigator.clipboard.writeText(previewHtml);
    setCopied(true);
    toast.success('HTML copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredTemplates = selectedCategory === 'All'
    ? EMAIL_TEMPLATES_LIST
    : EMAIL_TEMPLATES_LIST.filter((t) => t.category === selectedCategory);

  return (
    <AdminLayout title="Email Templates">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">Email Templates</h1>
            <p className="text-sm text-gray-500 mt-0.5">{EMAIL_TEMPLATES_LIST.length} templates across {TEMPLATE_CATEGORIES.length} categories</p>
          </div>
          <button
            onClick={() => router.push('/internal/marketing')}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors"
          >
            <HugeiconsIcon icon={Mail01Icon} size={16} strokeWidth={1.5} />
            Send Marketing Email
          </button>
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-3 py-1.5 text-xs font-medium rounded-full border whitespace-nowrap transition-colors ${
                selectedCategory === category
                  ? 'bg-gray-900 text-white border-gray-900'
                  : 'text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              {category}
              {category !== 'All' && (
                <span className="ml-1.5 opacity-60">
                  {EMAIL_TEMPLATES_LIST.filter(t => t.category === category).length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Template Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filteredTemplates.map((template) => (
            <button
              key={template.id}
              onClick={() => setSelectedTemplate(template)}
              className={`text-left p-4 rounded-xl border transition-all group ${
                selectedTemplate?.id === template.id
                  ? 'bg-gray-900 border-gray-900 ring-2 ring-gray-900/10'
                  : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-sm'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  selectedTemplate?.id === template.id ? 'bg-white/10' : 'bg-gray-100'
                }`}>
                  <HugeiconsIcon
                    icon={Mail01Icon}
                    size={16}
                    strokeWidth={1.5}
                    className={selectedTemplate?.id === template.id ? 'text-white' : 'text-gray-400'}
                  />
                </div>
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  size={14}
                  strokeWidth={2}
                  className={`transition-opacity ${
                    selectedTemplate?.id === template.id ? 'text-white/60 opacity-100' : 'text-gray-300 opacity-0 group-hover:opacity-100'
                  }`}
                />
              </div>
              <p className={`text-sm font-medium mb-1 ${
                selectedTemplate?.id === template.id ? 'text-white' : 'text-gray-900'
              }`}>
                {template.name}
              </p>
              <p className={`text-xs leading-relaxed line-clamp-2 ${
                selectedTemplate?.id === template.id ? 'text-gray-400' : 'text-gray-500'
              }`}>
                {template.description}
              </p>
              <span className={`inline-block mt-2 px-2 py-0.5 text-[10px] font-medium rounded-full border ${
                selectedTemplate?.id === template.id
                  ? 'bg-white/10 text-gray-300 border-white/10'
                  : CATEGORY_COLORS[template.category] || 'bg-gray-50 text-gray-600 border-gray-200'
              }`}>
                {template.category}
              </span>
            </button>
          ))}
        </div>

        {/* Preview Section */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {/* Preview Toolbar */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 bg-gray-50/50">
            <div className="flex items-center gap-3">
              <p className="text-sm font-medium text-gray-900">{selectedTemplate?.name}</p>
              <span className={`px-2 py-0.5 text-[10px] font-medium rounded-full border ${
                CATEGORY_COLORS[selectedTemplate?.category] || 'bg-gray-50 text-gray-600 border-gray-200'
              }`}>
                {selectedTemplate?.category}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="flex items-center bg-gray-100 rounded-lg p-0.5 mr-1">
                <button
                  onClick={() => setViewMode('desktop')}
                  className={`p-1.5 rounded-md transition-colors ${
                    viewMode === 'desktop'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                  title="Desktop view"
                >
                  <HugeiconsIcon icon={ComputerIcon} size={16} strokeWidth={1.5} />
                </button>
                <button
                  onClick={() => setViewMode('mobile')}
                  className={`p-1.5 rounded-md transition-colors ${
                    viewMode === 'mobile'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                  title="Mobile view"
                >
                  <HugeiconsIcon icon={SmartPhone01Icon} size={16} strokeWidth={1.5} />
                </button>
              </div>
              <button
                onClick={loadPreview}
                className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                title="Refresh preview"
              >
                <HugeiconsIcon icon={RefreshIcon} size={16} strokeWidth={1.5} />
              </button>
              <button
                onClick={copyHtml}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 border border-gray-200 bg-white rounded-lg hover:bg-gray-50 transition-colors"
              >
                <HugeiconsIcon
                  icon={copied ? CheckmarkCircle02Icon : Copy01Icon}
                  size={14}
                  strokeWidth={1.5}
                  className={copied ? 'text-green-500' : ''}
                />
                {copied ? 'Copied' : 'Copy HTML'}
              </button>
            </div>
          </div>

          {/* Preview Canvas */}
          <div className="p-6 bg-gray-100/50 flex justify-center" style={{ minHeight: '700px' }}>
            <div
              className={`transition-all duration-300 ${
                viewMode === 'mobile' ? 'w-[375px]' : 'w-full max-w-[680px]'
              }`}
              style={viewMode === 'mobile' ? {
                boxShadow: '0 0 0 10px #1f2937, 0 0 0 12px #374151, 0 25px 50px -12px rgba(0,0,0,0.25)',
                borderRadius: '36px',
                overflow: 'hidden',
              } : {
                boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                borderRadius: '8px',
                overflow: 'hidden',
                border: '1px solid #e5e7eb',
              }}
            >
              {viewMode === 'mobile' && (
                <div className="bg-gray-900 h-6 flex items-center justify-center">
                  <div className="w-16 h-4 bg-gray-800 rounded-full" />
                </div>
              )}
              <div className="bg-white">
                {loading ? (
                  <div className="h-[600px] flex items-center justify-center bg-gray-50">
                    <div className="flex flex-col items-center gap-3">
                      <div className="animate-spin rounded-full h-6 w-6 border-2 border-gray-200 border-t-gray-600" />
                      <p className="text-xs text-gray-400">Loading preview...</p>
                    </div>
                  </div>
                ) : (
                  <iframe
                    srcDoc={previewHtml}
                    className="w-full border-0"
                    style={{ minHeight: viewMode === 'mobile' ? '640px' : '700px', height: '100%' }}
                    title="Email Preview"
                    sandbox="allow-same-origin"
                  />
                )}
              </div>
              {viewMode === 'mobile' && (
                <div className="bg-gray-900 h-5 flex items-center justify-center">
                  <div className="w-20 h-1 bg-gray-700 rounded-full" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
