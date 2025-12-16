import { useState, useEffect } from 'react';
import Layout from '@/components/layout/Layout';
import Head from 'next/head';
import useCurrentUser from '@/hooks/useCurrentUser';
import useEditableUser from '@/hooks/useEditableUser';
import { useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';
import { signalIframe } from '@/utils/helpers';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, User, MessageCircle, Link2, Mail } from 'lucide-react';
import { HugeiconsIcon } from '@hugeicons/react';
import { SparklesIcon } from '@hugeicons/core-free-icons';

const Section = ({ title, children }) => (
  <div className="mb-8">
    <h2 className="text-sm font-medium text-gray-900 mb-3">{title}</h2>
    {children}
  </div>
);

const Card = ({ children }) => (
  <div className="border border-gray-200 rounded-lg bg-white p-4">
    {children}
  </div>
);

// Layout preview icons for the layout picker
const LayoutPreviewIcon = ({ layout, isActive }) => {
  const bgColor = isActive ? '#e5e7eb' : '#f3f4f6';
  
  switch (layout) {
    case 'list':
      return (
        <div className="flex flex-col gap-1 w-full">
          <div className="h-2 rounded-sm w-full" style={{ backgroundColor: bgColor }} />
          <div className="h-2 rounded-sm w-full" style={{ backgroundColor: bgColor }} />
          <div className="h-2 rounded-sm w-full" style={{ backgroundColor: bgColor }} />
        </div>
      );
    case 'compact':
      return (
        <div className="flex flex-col gap-0.5 w-full">
          <div className="h-1.5 rounded-sm w-full" style={{ backgroundColor: bgColor }} />
          <div className="h-1.5 rounded-sm w-full" style={{ backgroundColor: bgColor }} />
          <div className="h-1.5 rounded-sm w-full" style={{ backgroundColor: bgColor }} />
          <div className="h-1.5 rounded-sm w-full" style={{ backgroundColor: bgColor }} />
        </div>
      );
    case 'grid':
      return (
        <div className="grid grid-cols-2 gap-1 w-full">
          <div className="h-4 rounded-sm" style={{ backgroundColor: bgColor }} />
          <div className="h-4 rounded-sm" style={{ backgroundColor: bgColor }} />
          <div className="h-4 rounded-sm" style={{ backgroundColor: bgColor }} />
          <div className="h-4 rounded-sm" style={{ backgroundColor: bgColor }} />
        </div>
      );
    case 'bento':
      return (
        <div className="grid grid-cols-2 gap-1 w-full">
          <div className="h-6 rounded-sm col-span-2" style={{ backgroundColor: bgColor }} />
          <div className="h-4 rounded-sm" style={{ backgroundColor: bgColor }} />
          <div className="h-4 rounded-sm" style={{ backgroundColor: bgColor }} />
        </div>
      );
    case 'cards':
      return (
        <div className="flex flex-col gap-1 w-full">
          <div className="h-5 rounded-md border-2 border-dashed" style={{ borderColor: bgColor }} />
          <div className="h-5 rounded-md border-2 border-dashed" style={{ borderColor: bgColor }} />
        </div>
      );
    default:
      return null;
  }
};

// Header layout preview icons
const HeaderPreviewIcon = ({ layout, isActive }) => {
  const bgColor = isActive ? '#d1d5db' : '#e5e7eb';
  const accentColor = isActive ? '#6b7280' : '#9ca3af';
  
  switch (layout) {
    case 'centered':
      return (
        <div className="flex flex-col items-center gap-1 w-full h-8">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: accentColor }} />
          <div className="h-1 w-8 rounded-sm" style={{ backgroundColor: bgColor }} />
          <div className="h-0.5 w-6 rounded-sm" style={{ backgroundColor: bgColor }} />
        </div>
      );
    case 'left_aligned':
      return (
        <div className="flex items-center gap-1.5 w-full h-8">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: accentColor }} />
          <div className="flex flex-col gap-0.5 flex-1">
            <div className="h-1 w-6 rounded-sm" style={{ backgroundColor: bgColor }} />
            <div className="h-0.5 w-4 rounded-sm" style={{ backgroundColor: bgColor }} />
          </div>
        </div>
      );
    case 'right_aligned':
      return (
        <div className="flex items-center gap-1.5 w-full h-8 justify-end">
          <div className="flex flex-col gap-0.5 items-end flex-1">
            <div className="h-1 w-6 rounded-sm" style={{ backgroundColor: bgColor }} />
            <div className="h-0.5 w-4 rounded-sm" style={{ backgroundColor: bgColor }} />
          </div>
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: accentColor }} />
        </div>
      );
    case 'banner':
      return (
        <div className="w-full h-8 relative">
          <div className="absolute inset-x-0 top-0 h-4 rounded-sm" style={{ backgroundColor: bgColor }} />
          <div className="absolute left-1/2 -translate-x-1/2 top-2 w-3 h-3 rounded-full border-2 border-white" style={{ backgroundColor: accentColor }} />
        </div>
      );
    case 'minimal':
      return (
        <div className="flex items-center justify-center gap-1 w-full h-8">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: accentColor }} />
          <div className="h-1 w-6 rounded-sm" style={{ backgroundColor: bgColor }} />
        </div>
      );
    case 'card':
      return (
        <div className="w-full h-8 rounded-md border-2 flex items-center justify-center gap-1" style={{ borderColor: bgColor }}>
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: accentColor }} />
          <div className="h-0.5 w-4 rounded-sm" style={{ backgroundColor: bgColor }} />
        </div>
      );
    default:
      return null;
  }
};

// Discord layout preview icons
const DiscordPreviewIcon = ({ layout, isActive }) => {
  const bgColor = isActive ? '#e5e7eb' : '#f3f4f6';
  const accentColor = isActive ? '#5865F2' : '#9ca3af';
  
  switch (layout) {
    case 'full':
      return (
        <div className="flex flex-col gap-1 w-full h-8 p-1 rounded-sm" style={{ backgroundColor: bgColor }}>
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: accentColor }} />
            <div className="h-1 flex-1 rounded-sm bg-gray-300" />
          </div>
          <div className="h-1.5 w-full rounded-sm bg-gray-200" />
        </div>
      );
    case 'compact':
      return (
        <div className="flex items-center gap-1 w-full h-8 px-1 rounded-sm" style={{ backgroundColor: bgColor }}>
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: accentColor }} />
          <div className="h-1.5 flex-1 rounded-sm bg-gray-300" />
        </div>
      );
    case 'inline':
      return (
        <div className="flex items-center gap-1 w-full h-8 justify-center">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: accentColor }} />
          <div className="h-1 w-8 rounded-sm" style={{ backgroundColor: bgColor }} />
        </div>
      );
    case 'header':
      return (
        <div className="w-full h-8 flex flex-col items-center justify-center gap-0.5">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: bgColor }} />
          <div className="flex items-center gap-0.5">
            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentColor }} />
            <div className="h-0.5 w-4 rounded-sm bg-gray-300" />
          </div>
        </div>
      );
    case 'floating':
      return (
        <div className="w-full h-8 relative">
          <div className="absolute bottom-0 right-0 w-6 h-4 rounded-sm shadow-sm" style={{ backgroundColor: bgColor }}>
            <div className="flex items-center gap-0.5 p-0.5">
              <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentColor }} />
              <div className="h-0.5 flex-1 rounded-sm bg-gray-300" />
            </div>
          </div>
        </div>
      );
    default:
      return null;
  }
};

// Shouts layout preview icons
const ShoutsPreviewIcon = ({ layout, isActive }) => {
  const bgColor = isActive ? '#e5e7eb' : '#f3f4f6';
  
  switch (layout) {
    case 'feed':
      return (
        <div className="flex flex-col gap-1 w-full h-8">
          <div className="flex-1 rounded-sm" style={{ backgroundColor: bgColor }} />
          <div className="flex-1 rounded-sm" style={{ backgroundColor: bgColor }} />
        </div>
      );
    case 'compact_list':
      return (
        <div className="flex flex-col gap-0.5 w-full h-8">
          <div className="h-1.5 rounded-sm w-full" style={{ backgroundColor: bgColor }} />
          <div className="h-1.5 rounded-sm w-full" style={{ backgroundColor: bgColor }} />
          <div className="h-1.5 rounded-sm w-full" style={{ backgroundColor: bgColor }} />
        </div>
      );
    case 'single_featured':
      return (
        <div className="flex flex-col gap-1 w-full h-8">
          <div className="flex-1 rounded-sm border-2 border-dashed" style={{ borderColor: bgColor, backgroundColor: `${bgColor}40` }} />
        </div>
      );
    default:
      return null;
  }
};

// Section info for drag-and-drop
const SECTION_INFO = {
  header: { name: 'Profile Header', icon: User, color: 'bg-blue-100 text-blue-600' },
  discord: { name: 'Discord Presence', icon: SparklesIcon, color: 'bg-indigo-100 text-indigo-600', isHugeicon: true },
  shouts: { name: 'Shouts', icon: MessageCircle, color: 'bg-purple-100 text-purple-600' },
  links: { name: 'Links', icon: Link2, color: 'bg-green-100 text-green-600' },
  contact: { name: 'Contact Info', icon: Mail, color: 'bg-amber-100 text-amber-600' },
};

// Default section order with visibility
const DEFAULT_SECTION_ORDER = [
  { id: 'header', visible: true },
  { id: 'discord', visible: true },
  { id: 'shouts', visible: true },
  { id: 'links', visible: true },
  { id: 'contact', visible: true },
];

// Helper to normalize section order (convert old format to new)
const normalizeSectionOrder = (sectionOrder) => {
  if (!sectionOrder || !Array.isArray(sectionOrder)) {
    return DEFAULT_SECTION_ORDER;
  }
  
  // Check if it's the old format (array of strings)
  if (typeof sectionOrder[0] === 'string') {
    return sectionOrder.map(id => ({ id, visible: true }));
  }
  
  // It's already the new format
  return sectionOrder;
};

// Sortable Section Item with visibility toggle
const SortableSectionItem = ({ id, visible, onToggleVisibility }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : visible ? 1 : 0.5,
  };
  
  const section = SECTION_INFO[id];
  if (!section) return null;
  
  const Icon = section.icon;
  
  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 p-2.5 rounded-lg border bg-white ${isDragging ? 'shadow-lg border-gray-300' : 'border-gray-200'} ${!visible ? 'bg-gray-50' : ''}`}
    >
      <button {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing p-1 -ml-1 text-gray-400 hover:text-gray-600">
        <GripVertical className="w-4 h-4" />
      </button>
      <div className={`w-7 h-7 rounded-md flex items-center justify-center ${section.color} ${!visible ? 'opacity-50' : ''}`}>
        {section.isHugeicon ? (
          <HugeiconsIcon icon={Icon} size={14} strokeWidth={1.5} />
        ) : (
          <Icon className="w-3.5 h-3.5" />
        )}
      </div>
      <span className={`text-sm font-medium flex-1 ${visible ? 'text-gray-700' : 'text-gray-400'}`}>{section.name}</span>
      <button
        type="button"
        onClick={() => onToggleVisibility(id)}
        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
          visible ? 'bg-gray-900' : 'bg-gray-200'
        }`}
        title={visible ? 'Hide section' : 'Show section'}
      >
        <span
          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
            visible ? 'translate-x-[18px]' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
};

// Section Order List with DnD
const SectionOrderList = ({ sectionOrder, onOrderChange, onToggleVisibility }) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Normalize section order to new format
  const sections = normalizeSectionOrder(sectionOrder);

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = sections.findIndex(s => s.id === active.id);
      const newIndex = sections.findIndex(s => s.id === over.id);
      const newOrder = arrayMove(sections, oldIndex, newIndex);
      onOrderChange(newOrder);
    }
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={sections.map(s => s.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {sections.map((section) => (
            <SortableSectionItem 
              key={section.id} 
              id={section.id} 
              visible={section.visible}
              onToggleVisibility={onToggleVisibility}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
};

export default function LayoutPage() {
  const { data: currentUser } = useCurrentUser();
  const { data: editableUser, targetUserId } = useEditableUser();
  const displayUser = editableUser || currentUser;
  const queryClient = useQueryClient();
  const [domain, setDomain] = useState('');

  // Layout states
  const [linksLayout, setLinksLayout] = useState('list');
  const [headerLayout, setHeaderLayout] = useState('centered');
  const [discordLayout, setDiscordLayout] = useState('full');
  const [shoutsLayout, setShoutsLayout] = useState('feed');
  const [sectionOrder, setSectionOrder] = useState(DEFAULT_SECTION_ORDER);

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  // Initialize state from displayUser
  useEffect(() => {
    if (displayUser) {
      setLinksLayout(displayUser.linksLayout || 'list');
      setHeaderLayout(displayUser.headerLayout || 'centered');
      setDiscordLayout(displayUser.discordLayout || 'full');
      setShoutsLayout(displayUser.shoutsLayout || 'feed');
      // Parse sectionOrder if it's a JSON string and normalize to new format
      const parsedSectionOrder = displayUser.sectionOrder
        ? (typeof displayUser.sectionOrder === 'string'
            ? JSON.parse(displayUser.sectionOrder)
            : displayUser.sectionOrder)
        : DEFAULT_SECTION_ORDER;
      setSectionOrder(normalizeSectionOrder(parsedSectionOrder));
    }
  }, [displayUser]);

  // Handlers
  const handleLinksLayoutChange = async (layout) => {
    setLinksLayout(layout);
    try {
      await axios.patch('/api/customize', { linksLayout: layout, targetUserId });
      queryClient.invalidateQueries('users');
      queryClient.invalidateQueries(['currentUser']);
      queryClient.invalidateQueries(['targetUser', targetUserId]);
      toast.success('Links layout saved');
      signalIframe();
    } catch {
      setLinksLayout(displayUser?.linksLayout || 'list');
      toast.error('Failed to save links layout');
    }
  };

  const handleHeaderLayoutChange = async (layout) => {
    setHeaderLayout(layout);
    try {
      await axios.patch('/api/customize', { headerLayout: layout, targetUserId });
      queryClient.invalidateQueries('users');
      queryClient.invalidateQueries(['currentUser']);
      queryClient.invalidateQueries(['targetUser', targetUserId]);
      toast.success('Header layout saved');
      signalIframe();
    } catch {
      setHeaderLayout(displayUser?.headerLayout || 'centered');
      toast.error('Failed to save header layout');
    }
  };

  const handleDiscordLayoutChange = async (layout) => {
    setDiscordLayout(layout);
    try {
      await axios.patch('/api/customize', { discordLayout: layout, targetUserId });
      queryClient.invalidateQueries('users');
      queryClient.invalidateQueries(['currentUser']);
      queryClient.invalidateQueries(['targetUser', targetUserId]);
      toast.success('Discord layout saved');
      signalIframe();
    } catch {
      setDiscordLayout(displayUser?.discordLayout || 'full');
      toast.error('Failed to save Discord layout');
    }
  };

  const handleShoutsLayoutChange = async (layout) => {
    setShoutsLayout(layout);
    try {
      await axios.patch('/api/customize', { shoutsLayout: layout, targetUserId });
      queryClient.invalidateQueries('users');
      queryClient.invalidateQueries(['currentUser']);
      queryClient.invalidateQueries(['targetUser', targetUserId]);
      toast.success('Shouts layout saved');
      signalIframe();
    } catch {
      setShoutsLayout(displayUser?.shoutsLayout || 'feed');
      toast.error('Failed to save Shouts layout');
    }
  };

  const handleSectionOrderChange = async (newOrder) => {
    setSectionOrder(newOrder);
    try {
      await axios.patch('/api/customize', { sectionOrder: newOrder, targetUserId });
      queryClient.invalidateQueries('users');
      queryClient.invalidateQueries(['currentUser']);
      queryClient.invalidateQueries(['targetUser', targetUserId]);
      toast.success('Section order saved');
      signalIframe();
    } catch {
      const fallback = displayUser?.sectionOrder 
        ? (typeof displayUser.sectionOrder === 'string' 
            ? JSON.parse(displayUser.sectionOrder) 
            : displayUser.sectionOrder)
        : DEFAULT_SECTION_ORDER;
      setSectionOrder(normalizeSectionOrder(fallback));
      toast.error('Failed to save section order');
    }
  };

  const handleToggleSectionVisibility = async (sectionId) => {
    const currentSections = normalizeSectionOrder(sectionOrder);
    const newOrder = currentSections.map(section => 
      section.id === sectionId 
        ? { ...section, visible: !section.visible }
        : section
    );
    setSectionOrder(newOrder);
    try {
      await axios.patch('/api/customize', { sectionOrder: newOrder, targetUserId });
      queryClient.invalidateQueries('users');
      queryClient.invalidateQueries(['currentUser']);
      queryClient.invalidateQueries(['targetUser', targetUserId]);
      const section = SECTION_INFO[sectionId];
      const isNowVisible = newOrder.find(s => s.id === sectionId)?.visible;
      toast.success(`${section?.name || sectionId} ${isNowVisible ? 'shown' : 'hidden'}`);
      signalIframe();
    } catch {
      const fallback = displayUser?.sectionOrder 
        ? (typeof displayUser.sectionOrder === 'string' 
            ? JSON.parse(displayUser.sectionOrder) 
            : displayUser.sectionOrder)
        : DEFAULT_SECTION_ORDER;
      setSectionOrder(normalizeSectionOrder(fallback));
      toast.error('Failed to update section visibility');
    }
  };

  return (
    <>
      <Head>
        <title>Layout – {domain}</title>
      </Head>
      <Layout>
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="mb-6">
            <h1 className="text-lg font-semibold text-gray-900">Layout</h1>
            <p className="text-sm text-gray-500">Customize how your profile sections are organized and displayed.</p>
          </div>

          <Section title="Section Order & Visibility">
            <Card>
              <p className="text-sm text-gray-600 mb-1">Arrange your profile sections</p>
              <p className="text-xs text-gray-400 mb-4">Drag to reorder, toggle to show or hide sections on your profile</p>
              <SectionOrderList
                sectionOrder={sectionOrder}
                onOrderChange={handleSectionOrderChange}
                onToggleVisibility={handleToggleSectionVisibility}
              />
            </Card>
          </Section>

          <Section title="Links Layout">
            <Card>
              <p className="text-sm text-gray-600 mb-3">Choose how your links are displayed</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {[
                  { id: 'list', name: 'List', description: 'Standard stacked' },
                  { id: 'compact', name: 'Compact', description: 'Space saving' },
                  { id: 'grid', name: 'Grid', description: '2-column grid' },
                  { id: 'bento', name: 'Bento', description: 'Mixed sizes' },
                  { id: 'cards', name: 'Cards', description: 'With previews' },
                ].map((layout) => (
                  <button
                    key={layout.id}
                    onClick={() => handleLinksLayoutChange(layout.id)}
                    className={`relative p-3 rounded-lg border-2 transition-all text-center ${
                      linksLayout === layout.id
                        ? 'border-gray-900 bg-gray-50'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className="mb-2">
                      <LayoutPreviewIcon layout={layout.id} isActive={linksLayout === layout.id} />
                    </div>
                    <p className={`text-sm font-medium ${linksLayout === layout.id ? 'text-gray-900' : 'text-gray-700'}`}>
                      {layout.name}
                    </p>
                    <p className="text-[10px] text-gray-500 mt-0.5">{layout.description}</p>
                    {linksLayout === layout.id && (
                      <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-gray-900" />
                    )}
                  </button>
                ))}
              </div>
            </Card>
          </Section>

          <Section title="Profile Header">
            <Card>
              <p className="text-sm text-gray-600 mb-3">Choose how your name, avatar, and bio appear</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { id: 'centered', name: 'Centered', description: 'Default centered' },
                  { id: 'left_aligned', name: 'Left', description: 'Avatar on left' },
                  { id: 'right_aligned', name: 'Right', description: 'Avatar on right' },
                  { id: 'banner', name: 'Banner', description: 'Cover image style' },
                  { id: 'minimal', name: 'Minimal', description: 'Compact inline' },
                  { id: 'card', name: 'Card', description: 'Contained box' },
                ].map((layout) => (
                  <button
                    key={layout.id}
                    onClick={() => handleHeaderLayoutChange(layout.id)}
                    className={`relative p-2.5 rounded-lg border-2 transition-all text-left ${
                      headerLayout === layout.id
                        ? 'border-gray-900 bg-gray-50'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className="mb-1.5">
                      <HeaderPreviewIcon layout={layout.id} isActive={headerLayout === layout.id} />
                    </div>
                    <p className={`text-xs font-medium ${headerLayout === layout.id ? 'text-gray-900' : 'text-gray-700'}`}>
                      {layout.name}
                    </p>
                    {headerLayout === layout.id && (
                      <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-gray-900" />
                    )}
                  </button>
                ))}
              </div>
            </Card>
          </Section>

          <Section title="Discord Presence">
            <Card>
              <p className="text-sm text-gray-600 mb-3">How your Discord status is displayed</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                {[
                  { id: 'full', name: 'Full', description: 'Full card with activity' },
                  { id: 'compact', name: 'Compact', description: 'Single row' },
                  { id: 'inline', name: 'Inline', description: 'Status dot only' },
                  { id: 'header', name: 'In Header', description: 'Within profile header' },
                  { id: 'floating', name: 'Floating', description: 'Corner widget' },
                ].map((layout) => (
                  <button
                    key={layout.id}
                    onClick={() => handleDiscordLayoutChange(layout.id)}
                    className={`relative p-2.5 rounded-lg border-2 transition-all text-left ${
                      discordLayout === layout.id
                        ? 'border-gray-900 bg-gray-50'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className="mb-1.5">
                      <DiscordPreviewIcon layout={layout.id} isActive={discordLayout === layout.id} />
                    </div>
                    <p className={`text-xs font-medium ${discordLayout === layout.id ? 'text-gray-900' : 'text-gray-700'}`}>
                      {layout.name}
                    </p>
                    {discordLayout === layout.id && (
                      <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-gray-900" />
                    )}
                  </button>
                ))}
              </div>
            </Card>
          </Section>

          <Section title="Shouts">
            <Card>
              <p className="text-sm text-gray-600 mb-3">How your shouts are displayed</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'feed', name: 'Feed', description: 'Full posts' },
                  { id: 'compact_list', name: 'Compact', description: 'List view' },
                  { id: 'single_featured', name: 'Featured', description: 'Latest only' },
                ].map((layout) => (
                  <button
                    key={layout.id}
                    onClick={() => handleShoutsLayoutChange(layout.id)}
                    className={`relative p-2.5 rounded-lg border-2 transition-all text-left ${
                      shoutsLayout === layout.id
                        ? 'border-gray-900 bg-gray-50'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className="mb-1.5">
                      <ShoutsPreviewIcon layout={layout.id} isActive={shoutsLayout === layout.id} />
                    </div>
                    <p className={`text-xs font-medium ${shoutsLayout === layout.id ? 'text-gray-900' : 'text-gray-700'}`}>
                      {layout.name}
                    </p>
                    {shoutsLayout === layout.id && (
                      <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-gray-900" />
                    )}
                  </button>
                ))}
              </div>
            </Card>
          </Section>
        </div>
      </Layout>
    </>
  );
}
