'use client';

import { useState } from 'react';
import { AnamnesisTemplate } from '@/types';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Label } from '@/components/ui/Label';
import { supabase } from '@/lib/supabase';

interface FormBuilderProps {
  template: AnamnesisTemplate;
}

export default function FormBuilder({ template }: FormBuilderProps) {
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (id: string, value: any) => {
    setAnswers((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    // Validate Checkboxes manually since HTML5 'required' on a group of checkboxes is not standard
    for (const question of template.questions) {
      if (question.type === 'checkbox' && question.required) {
        const value = answers[question.id];
        if (!value || !Array.isArray(value) || value.length === 0) {
          setError(`O campo "${question.label}" é obrigatório.`);
          setIsSubmitting(false);
          return;
        }
      }
    }

    try {
      const { error: submitError } = await supabase
        .from('anamnesis_responses')
        .insert({
          template_id: template.id,
          answers: answers,
        });

      if (submitError) throw submitError;

      setIsSuccess(true);
    } catch (err) {
      console.error(err);
      setError('Ocorreu um erro ao enviar suas respostas. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
          <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900">Respostas enviadas!</h3>
        <p className="mt-2 text-sm text-gray-500">
          Obrigado por preencher o formulário. Suas informações foram salvas com sucesso.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {template.questions.map((question) => (
        <div key={question.id} className="space-y-2">
          <Label htmlFor={question.id}>
            {question.label}
            {question.required && <span className="text-red-500 ml-1">*</span>}
          </Label>
          
          {question.type === 'text' && (
            <Input
              id={question.id}
              required={question.required}
              placeholder={question.placeholder}
              value={answers[question.id] || ''}
              onChange={(e) => handleChange(question.id, e.target.value)}
            />
          )}

          {question.type === 'number' && (
            <Input
              id={question.id}
              type="number"
              required={question.required}
              placeholder={question.placeholder}
              value={answers[question.id] || ''}
              onChange={(e) => handleChange(question.id, e.target.value)}
            />
          )}

          {question.type === 'textarea' && (
            <Textarea
              id={question.id}
              required={question.required}
              placeholder={question.placeholder}
              value={answers[question.id] || ''}
              onChange={(e) => handleChange(question.id, e.target.value)}
            />
          )}

          {question.type === 'select' && question.options && (
            <Select
              id={question.id}
              required={question.required}
              placeholder={question.placeholder}
              options={question.options}
              value={answers[question.id] || ''}
              onChange={(e) => handleChange(question.id, e.target.value)}
            />
          )}

          {question.type === 'checkbox' && question.options && (
            <div className="space-y-2">
               {question.options.map((option) => (
                 <div key={option} className="flex items-center">
                   <input
                    type="checkbox"
                    id={`${question.id}-${option}`}
                    value={option}
                    checked={(answers[question.id] || []).includes(option)}
                    onChange={(e) => {
                      const current = answers[question.id] || [];
                      let updated;
                      if (e.target.checked) {
                        updated = [...current, option];
                      } else {
                        updated = current.filter((item: string) => item !== option);
                      }
                      handleChange(question.id, updated);
                    }}
                    className="h-4 w-4 rounded border-gray-300 text-nutrimatic-600 focus:ring-nutrimatic-500"
                   />
                   <label htmlFor={`${question.id}-${option}`} className="ml-2 block text-sm text-gray-900">
                     {option}
                   </label>
                 </div>
               ))}
            </div>
          )}
        </div>
      ))}

      {error && (
        <div className="rounded-md bg-red-50 p-4">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Erro</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{error}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="pt-4">
        <Button type="submit" isLoading={isSubmitting}>
          Enviar Respostas
        </Button>
      </div>
    </form>
  );
}
