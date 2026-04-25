import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';
import { signalIframe } from '@/utils/helpers';
import { CheckMark } from '@/components/utils/checkmark';
import useCurrentUser from '@/hooks/useCurrentUser';

const templates = [
  {
    name: 'Classic',
    preview: '/templates/classic.png',
    style: {
      avatarSize: 'lg:w-[96px] lg:h-[96px]',
      bioStyle: 'lg:text-xl lg:w-[600px]',
      buttonStyle: 'rounded-md',
      spacing: 'gap-6'
    }
  },
  {
    name: 'Minimal',
    preview: '/templates/minimal.png',
    style: {
      avatarSize: 'lg:w-[80px] lg:h-[80px]',
      bioStyle: 'lg:text-lg lg:w-[500px]',
      buttonStyle: 'rounded-full',
      spacing: 'gap-4'
    }
  },
  {
    name: 'Modern',
    preview: '/templates/modern.png',
    style: {
      avatarSize: 'lg:w-[120px] lg:h-[120px]',
      bioStyle: 'lg:text-2xl lg:w-[700px]',
      buttonStyle: 'rounded-xl shadow',
      spacing: 'gap-8'
    }
  },
  {
    name: 'Compact',
    preview: '/templates/compact.png', 
    style: {
      avatarSize: 'lg:w-[64px] lg:h-[64px]',
      bioStyle: 'lg:text-base lg:w-[400px]',
      buttonStyle: 'rounded-sm',
      spacing: 'gap-3'
    }
  }
];

const ProfileTemplates = () => {
  const { data: currentUser } = useCurrentUser();
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const queryClient = useQueryClient();

  const mutateTemplate = useMutation(
    async (template) => {
      await axios.patch('/api/customize', {
        profileTemplate: template
      });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users');
        signalIframe();
      }
    }
  );

  const handleTemplateSelect = async (template) => {
    await toast.promise(mutateTemplate.mutateAsync(template), {
      loading: 'Applying template',
      success: 'Template applied successfully',
      error: 'An error occurred'
    });
    setSelectedTemplate(template);
    localStorage.setItem('selectedTemplate', template.name);
  };

  return (
    <div className="max-w-[640px] mx-auto my-6">
      <h3 className="text-xl font-semibold">Profile Templates</h3>
      <div className="mt-4 grid grid-cols-2 lg:grid-cols-2 rounded-2xl auto-rows-max gap-4 max-w-md md:gap-6 md:max-w-2xl lg:max-w-3xl p-4 mx-auto md:basis-3/5 w-full overflow-y-auto bg-white">
        {templates.map((template) => (
          <div
            key={template.name}
            className={`rounded-2xl overflow-hidden cursor-pointer relative z-0 duration-200 w-full border-2 ${
              selectedTemplate?.name === template.name
                ? 'border-[2.5px] border-blue-500'
                : 'border-primary'
            }`}
            onClick={() => handleTemplateSelect(template)}
          >
            <div className="h-48 bg-gray-100 flex items-center justify-center">
              <span className="text-lg font-medium text-gray-500">{template.name}</span>
            </div>
            <div className="p-3 bg-white">
              <h4 className="font-medium">{template.name}</h4>
              <p className="text-sm text-gray-500 mt-1">Click to apply this template</p>
            </div>
            {selectedTemplate?.name === template.name && (
              <span className="absolute top-2 right-2 z-10">
                <CheckMark />
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProfileTemplates; 