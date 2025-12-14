import {
  GripVertical,
  BarChart2,
  Copy,
  Archive,
  ExternalLink,
  Pin,
} from 'lucide-react';
import PopoverDesktop from '../../shared/popovers/popover-desktop';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { getApexDomain, timeAgo } from '@/utils/helpers';
import Image from 'next/image';
import toast from 'react-hot-toast';

const LinkCard = (props) => {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({
      id: props.id,
    });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const apexDomain = getApexDomain(props.url);

  const handleCopyLink = (e) => {
    e.preventDefault();
    navigator.clipboard.writeText(props.url);
    toast.success('Copied');
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 p-3 rounded-md border ${
        props.archived
          ? 'bg-gray-50 border-gray-100'
          : 'bg-white border-gray-200'
      }`}
    >
      {/* Drag Handle */}
      <button
        className="p-1 text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="w-4 h-4" />
      </button>

      {/* Favicon */}
      {!props.archived ? (
        <Image
          src={`https://www.google.com/s2/favicons?domain=${apexDomain}&sz=128`}
          alt={apexDomain}
          className="w-8 h-8 rounded"
          unoptimized
          width={32}
          height={32}
        />
      ) : (
        <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center">
          <Archive className="w-4 h-4 text-gray-400" />
        </div>
      )}

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          {props.isFeatured && (
            <span className="flex items-center gap-1 text-[10px] font-medium text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">
              <Pin className="w-2.5 h-2.5" />
              Pinned
            </span>
          )}
          <span
            className={`text-sm font-medium truncate ${
              props.archived ? 'text-gray-500' : 'text-gray-900'
            }`}
          >
            {props.title}
          </span>
          {props.archived && (
            <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
              Archived
            </span>
          )}
        </div>
        <a
          href={props.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-gray-500 truncate block hover:text-gray-700"
        >
          {props.url}
        </a>
      </div>

      {/* Stats & Actions */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400 hidden sm:block">
          {timeAgo(props.createdAt, true)}
        </span>

        <div className="flex items-center gap-1">
          <button
            onClick={handleCopyLink}
            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-center gap-1 px-2 py-1 bg-gray-50 rounded text-xs text-gray-500">
            <BarChart2 className="w-3 h-3" />
            <span>{props.clicks}</span>
          </div>
        </div>

        <PopoverDesktop {...props} />
      </div>
    </div>
  );
};

export default LinkCard;
