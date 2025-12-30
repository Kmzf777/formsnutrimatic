import { supabase } from '@/lib/supabase';
import { notFound } from 'next/navigation';
import FormBuilder from './FormBuilder';
import { AnamnesisTemplate } from '@/types';

interface PageProps {
  params: {
    id: string;
  };
}

// Ensure dynamic rendering
export const dynamic = 'force-dynamic';

export default async function Page({ params }: PageProps) {
  const { id } = params;

  // Validate UUID to prevent invalid input errors from Supabase
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(id)) {
    return notFound();
  }

  const { data, error } = await supabase
    .from('anamnesis_templates')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !data) {
    console.error('Error fetching template:', error);
    return notFound();
  }

  const template = data as AnamnesisTemplate;

  return (
    <main className="bg-white shadow-sm rounded-xl p-6 md:p-8 border border-gray-100">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{template.title}</h1>
        {template.description && (
          <p className="text-gray-500">{template.description}</p>
        )}
      </div>
      
      <FormBuilder template={template} />
    </main>
  );
}
